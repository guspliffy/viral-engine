// Manananggal: THE WINGS (Tala's, Mateo's, the blanket, the burning one). D1, 22 Dec 2026. Truth: key-I1, key-I7, manananggal-sheet. Skin over five bones, torn edge, real holes, a hook at the wrist.
// ============================== USAGE ==============================
//   import { wing, blanket, fallingWing, wristAt } from "./folklore/cast/mnn-wings.mjs";      MN.resetIds(), MN.mood() first
//   const w = wing({ root: [x, y] (shoulder blade, hidden behind the body), wrist: [x, y] (the highest point; leave it out = wristAt()), k (px per hh), side 1 | -1 (screen side it opens to), state, ... })
//      -> { back, front, svg, at: { wrist, tips: [5], elbow, claw }, lift }      back = skin + bones, BEHIND the body; front = the wrist hook alone (draw it over a beam or post she hangs from;
//         nothing in between: put it straight after back). svg = both. One wing 20-30 KB.
//   state   "spread" (key-I1, to both picture edges) | "hang" (the wrist hook grips a point above, all bones hang down) | "fold" (bones together, down her back) | "beat" (spread + flap 1) or the numbers themselves:
//           spread 0..1, hang 0..1, fold 0..1 (blend them for every change: bones only turn, they never get longer), rot deg (turns the whole fan clockwise), len 1 (all bones longer: 1.3 fills I1 to the edge)
//   view    "front" | "side" (a narrower fan, key-I7).  far: true = the wing behind the other one: darker, no veins
//   flap    0..1 how hard she beats, clock t (one beat = 23 f: up 14, down 9; the tips come 5 f later). `lift` = px the BODY should rise at that moment (add it to y yourself). beatAt(t) -> -1 (down) .. 1 (up)
//   light   0..1 light through the skin (veins + the bright lower skin show only then), default .7;  colours: { skin, dark, light, vein, bone, boneS } override;  seed (other tears and holes; left 1, right 2);  t = life: she creaks
//   attach  [x, y] where the skin ends on the back, default 1.1 hh under root (bring it to the waist for a real pair)
//   burn    0..1 (31-32): an ember line eats the skin from the edge, the bones stand a moment longer, then go from the tips. glow 1..0 = the embers go out
//   blanket(u, { t, W, H, cx, light, top })  -> { back, front }  shot 17: both wings close from outside round two people. 0 = only the hooks at the picture's edges, 1 = shut. back = behind the pair (covers the
//           whole frame edge to edge at 1), front = the two lower ends that fold over their waists from the frame's sides (heads and hands above y .60 H stay free). Ease u yourself over 34-44 f
//   fallingWing(u, { x, y0, y1 (ground), k, side, t })  -> { svg, at: { pos }, glow }  32: one burning wing sails down (0..0.62), lands, folds and goes out (1). Linear u over 50-70 f
// Pure functions of the numbers: no state, no random.
import * as MN from "../../legend-mnn-look.mjs";
import { path, sample, tubePts, f1 } from "./re-hands.mjs";
const { M, E, hash, clamp, lerp, mix, uid } = MN, D = Math.PI / 180, TAU = Math.PI * 2;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const F = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`, S = (d, w, c = E.ink, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;

// ---------- the five bones: lengths (hh) and angles (deg, side 1, 90 = down), bone 1 = the leading one, 5 = next to the body
const LEN = [[1.15, 1.0, 1.15], [1.1, 1.15, 1.15], [1.05, 1.05, 1.0], [0.95, 0.85, 0.8], [0.8, 0.7, 0.6]];
const FAN = {
  spread: [[6, 36, 62], [32, 53, 82], [58, 73, 98], [84, 92, 110], [109, 108, 122]],
  side: [[12, 48, 78], [38, 62, 94], [62, 77, 104], [84, 93, 112], [106, 107, 120]],
  hang: [[62, 78, 102], [73, 88, 106], [82, 95, 110], [93, 99, 112], [108, 112, 118]],
  fold: [[66, 88, 104], [72, 91, 105], [80, 93, 106], [88, 95, 106], [96, 98, 106]],
};
const mixFan = (a, b, u) => a.map((r, i) => r.map((v, j) => lerp(v, b[i][j], u)));
// torn edges, [u across the panel, v along the bones, 1 = a cut point]
const TEAR = [
  [[.08, .9], [.17, .77], [.24, .77], [.33, .95, 1], [.4, .74], [.52, .69], [.6, .74], [.7, .88, 1], [.76, .75], [.87, .82], [.95, .93]],
  [[.07, .87], [.17, .73], [.28, .7], [.38, .87, 1], [.46, .67], [.57, .67], [.66, .77], [.77, .98, 1], [.83, .8], [.94, .92]],
  [[.07, .9], [.13, .82], [.23, .98, 1], [.32, .74], [.43, .68], [.52, .72], [.61, .86, 1], [.69, .71], [.82, .79], [.94, .91]],
  [[.1, .86], [.25, .73], [.4, .73], [.53, .93, 1], [.63, .73], [.78, .78], [.93, .9]],
  [[.1, .9], [.22, .8], [.33, .97, 1], [.44, .77], [.54, .78], [.65, .92, 1], [.75, .77], [.88, .82]],
];
// where the dark upper skin ends (same coordinates)
const DARK = [[[0, .6], [.12, .5], [.2, .58, 1], [.32, .47], [.44, .52], [.5, .62, 1], [.6, .49], [.74, .45], [.82, .56, 1], [.9, .52], [1, .58]], [[0, .52], [.1, .55, 1], [.24, .44], [.38, .47], [.45, .57, 1], [.56, .45], [.72, .5], [.79, .6, 1], [.88, .49], [1, .55]]];
const VEIN = [
  [[[.5, .04], [.47, .2], [.55, .36], [.44, .5], [.5, .66]], [[.55, .36], [.72, .44], [.85, .42]], [[.47, .2], [.26, .3], [.14, .42]], [[.44, .5], [.27, .55], [.2, .68]], [[.72, .44], [.76, .58], [.7, .7]], [[.26, .3], [.3, .42]]],
  [[[.45, .05], [.52, .22], [.42, .38], [.55, .54], [.52, .64]], [[.52, .22], [.74, .3], [.86, .27]], [[.42, .38], [.22, .43], [.12, .56]], [[.55, .54], [.75, .6], [.84, .72]], [[.22, .43], [.26, .56], [.2, .64]], [[.74, .3], [.78, .44]]],
];
// holes per panel [u, v, half width, half height (of the panel), turn]
const HOLES = [[[.3, .6, .075, .06, .3], [.7, .55, .05, .038, -.4]], [[.62, .55, .1, .062, .4]], [[.36, .54, .07, .052, -.3], [.7, .64, .06, .03, .2]], [], [[.5, .64, .1, .045, .2]]];

// ---------- one sheet of skin over given bones: bones = [polyline sampled 13 pts], trail = the skin's last side (wrist .. back), both screen px
function sheet(B, trail, o) {
  const { k, t = 0, seed = 1, light = .7, burn = 0, glow = 1, c, w, lw, bw = 1, holes = true } = o, all = [...B, trail], N = B.length;
  const on = (L, v) => { const m = L.length - 1, q = clamp(v) * m, i = Math.min(m - 1, Math.floor(q)); return l2(L[i], L[i + 1], q - i); };
  const rem = clamp(1 - burn * 1.12), sag = (i, u) => Math.sin(u * Math.PI) * (.018 + .012 * Math.sin(t * 1.5 + i * 1.9 + seed));
  const eat = (i, u) => burn > .001 ? rem * (1 - .3 * Math.min(1, burn * 5) * Math.min(1, u * 9, (1 - u) * 9) * hash(i * 13 + Math.round(u * 40), seed)) : 1;
  const P = (i, u, v) => { const a = on(all[i], v), b = on(all[i + 1], v), q = l2(a, b, u); return [q[0], q[1] - sag(i, u) * k * v]; };
  let edge = [];
  for (let i = 0; i < N; i++) { const T = TEAR[(i + seed) % 4], tr = i === N - 1 ? TEAR[4] : T;
    edge.push([...on(all[i], rem), 1]);
    for (const [u, v, cut] of tr) { const wob = cut ? .012 * Math.sin(t * 2.1 + i * 2.3 + u * 9) : 0, q = P(i, u + wob, v * eat(i, u)); edge.push(cut ? [...q, 1] : q); } }
  edge.push([...on(trail, rem), 1]);
  const cut = (L) => { const n = Math.max(1, Math.round((L.length - 1) * rem)); return L.slice(0, n + 1); };
  const rim = [...cut(B[0]).slice(0, -1).filter((_, i) => i % 2 === 0), ...edge, ...cut(trail).reverse().slice(1, -1).filter((_, i) => i % 2 === 0)];
  rim[0] = [...rim[0].slice(0, 2), 1];
  const hs = [];
  if (holes) for (let i = 0; i < N; i++) for (const [q, [u, v, a, b, r]] of (HOLES[(i + seed + 4) % 5] ?? []).entries()) if (v * 1.12 < rem) { const g = 1 + burn * 1.6, n = 7; hs.push(Array.from({ length: n }, (_, j) => { const an = j / n * TAU, rr = .82 + .36 * hash(j + q * 7, i + seed), x = Math.cos(an) * a * rr * g, y = Math.sin(an) * b * rr * g; return [...P(i, u + x + r * y, v + y - r * x * .5), j === 0 || j === 4 ? 1 : 0]; })); }
  const area = (L) => L.reduce((v, p, i) => { const q = L[(i + 1) % L.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0), sg = area(rim) > 0, d = path(rim), dAll = d + hs.map((h) => path(area(h) > 0 === sg ? h.slice().reverse() : h)).join(""), id = uid("w"); let s = "";
  if (rem > .03) {
    s += `<clipPath id="${id}"><path d="${dAll}"/></clipPath><path id="${id}p" d="${dAll}" fill="${c.skin}" stroke="${E.ink}" stroke-width="${f1(w * 1.5)}" stroke-linejoin="round"/><g clip-path="url(#${id})">`;
    // bright skin hanging low where light passes, one ragged piece per panel
    let lt = "", dk = "", ve = "", vt = "", fold = "";
    for (let i = 0; i < N; i++) {
      const Dk = DARK[(i + seed) % 2], top = [0, .25, .5, .75, 1];
      dk += path([...Dk.map(([u, v, q]) => { const p = P(i, u, v * lerp(1, rem, .5) + (i === N - 1 ? .12 : 0)); return q ? [...p, 1] : p; }), [...P(i, 1, 0), 1], [...P(i, 0, 0), 1]]);
      lt += path([[.12, .74], [.2, .62, 1], [.3, .72], [.42, .6, 1], [.52, .7], [.66, .64, 1], [.72, .75], [.9, .74, 1], [.8, .98], [.5, .96], [.2, 1]].map(([u, v, q]) => { const p = P(i, u, v); return q ? [...p, 1] : p; }));
      const V = VEIN[(i + seed) % 2]; V.forEach((L, j) => { const q = path(L.map(([u, v]) => P(i, u, v)), false); if (j === 0) ve += q; else vt += q; });
      fold += path([[.03, .1], [.1, .34], [.05, .62], [.09, .8], [.0, .84], [0, .1]].map(([u, v]) => P(i, u, v)));      // the shadow each bone throws
    }
    s += F(lt, c.light, ` opacity="${f1(.35 + .5 * light)}"`) + F(dk, c.dark, ' opacity=".8"') + F(fold, mix(c.dark, E.ink, .35), ' opacity=".55"');
    if (light > .04 && !o.far) s += S(ve, .022 * k * bw, mix(c.dark, c.vein, light)) + S(vt, .0125 * k * bw, mix(c.dark, c.vein, light * .85));
    if (burn > .001) s += S(d, .16 * k, "#120a14", ' opacity=".9"') + S(d, .055 * k, mix("#1a0d16", E.emberD, glow));
    s += `</g>`;
  }
  // bones, tips first gone
  const be = 1 - sm(.62, 1, burn);
  if (be > .03) for (let i = N - 1; i >= 0; i--) {
    const n = Math.max(2, Math.round(12 * be)), C = B[i].slice(0, n + 1), f = 12 / n, w0 = [.046, .036, .029, .024, .02][i] * k * bw;
    const bw2 = (u) => { const v = u / f, j = Math.exp(-(((v - .335) / .035) ** 2)) * .42 + Math.exp(-(((v - .665) / .03) ** 2)) * .34; return w0 * (lerp(.92, .2, v) * (1 + j)); };
    const q = tubePts(C, bw2), hi = tubePts(C, (u) => bw2(u) * .42).map((p, j) => p), ch = burn > .001 ? mix(c.bone, "#2a1822", sm(.1, .5, burn)) : c.bone, m = C.length;
    s += `<path d="${path(q)}" fill="${ch}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/>` + F(path([...q.slice(0, m), ...C.slice().reverse().filter((_, j) => j % 2 === 0)]), burn > .001 ? mix(c.boneS, "#140a12", sm(.1, .5, burn)) : c.boneS);
    if (n > 5 && burn < .3) { const J = C[4], a = Math.atan2(C[5][1] - C[3][1], C[5][0] - C[3][0]), r = w0 * .62; s += F(path([[-1.2, -.1], [0, -.85], [1.3, -.2], [.9, .5], [-.7, .6]].map(([x, y]) => [J[0] + (x * Math.cos(a) - y * Math.sin(a)) * r, J[1] + (x * Math.sin(a) + y * Math.cos(a)) * r])), mix(c.bone, "#ffe6dc", .34)); }
  }
  // embers + small tongues of fire along the eaten edge
  if (burn > .001 && rem > .03 && glow > .02) {
    const step = Math.floor(t * 12), E2 = path(edge, false); let fl = "", co = "";
    s += S(E2, .042 * k, E.ember, ` opacity="${f1(glow)}"`) + S(E2, .016 * k, E.flameCore, ` opacity="${f1(glow)}"`);
    edge.forEach((p, i) => { if (i % 2 || hash(i, seed + 3) < .25) return; const h = (.07 + .2 * hash(i, step) ** 2) * k * glow * Math.min(1, burn * 6), x = p[0], y = p[1] + .012 * k, b = h * .16 + .022 * k, sw = (hash(i + 5, step) - .5) * h * .9; fl += path([[x - b, y, 1], [x - b * .55 - sw * .3, y - h * .4], [x + sw, y - h, 1], [x + b * .3 - sw * .2, y - h * .45], [x + b, y, 1]]); co += path([[x - b * .5, y], [x - b * .3, y - h * .2], [x + sw * .4, y - h * .5, 1], [x + b * .4, y - h * .2], [x + b * .5, y]]); });
    s += F(fl, E.ember) + F(co, E.flameCore);
  }
  return { svg: s, tips: B.map((b) => b[b.length - 1]), edge };
}
const cols = (o) => { const c = { skin: M.wing, dark: M.wingD, light: M.wingL, vein: M.wingV, bone: M.boneW, boneS: M.boneWS, ...(o.colours ?? {}) }; if (o.far) for (const q of Object.keys(c)) c[q] = mix(c[q], M.wingD, .5); return c; };
const lineW = (k) => Math.max(3.2, .017 * k);
function hook(x, y, k, side, rot, c, w, o = {}) {
  const r = rot * D, T = ([a, b, q]) => { const X = a * side * k, Y = b * k, p = [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]; return q ? [...p, 1] : p; }, P = (L, cl = true) => path(L.map(T), cl);
  const claw = P([[-.1, -.12], [-.22, -.11], [-.33, -.01], [-.365, .13], [-.33, .27, 1], [-.29, .13], [-.225, .045], [-.12, .03]]), cap = P([[-.15, -.115], [-.04, -.17], [.08, -.155], [.19, -.1], [.27, -.03], [.31, .1, 1], [.22, .05], [.16, .04], [.1, .075], [.075, .17], [0, .2], [-.055, .13], [-.08, .05], [-.145, .025], [-.17, -.05]]);
  const pale = mix(c.bone, M.tskinL, .55);
  return { svg: `<path d="${claw}" fill="${E.claw}" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"/>` + S(P([[-.17, -.075], [-.265, -.03], [-.315, .07]], false), .016 * k, E.clawL) + `<path d="${cap}" fill="${pale}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/>` +
    F(P([[.31, .1, 1], [.22, .05], [.16, .04], [.1, .075], [.075, .17], [0, .2], [-.05, .13], [.02, .06], [.1, -.03], [.2, -.02]]), mix(pale, c.boneS, .62)) + S(P([[-.085, -.13], [-.055, -.07], [-.07, -.01]], false) + P([[.03, -.14], [.05, -.085], [.03, -.03]], false), w * .55), tip: T([-.33, .27]) };
}
// one beat: 23 frames, up 14 (eased), down 9 (hard)
export function beatAt(t) { const q = (((t * 30) % 23) + 23) % 23; return q < 14 ? -Math.cos(q / 14 * Math.PI) : Math.cos((q - 14) / 9 * Math.PI); }
export const wristAt = (root, k, side, state = "spread") => { const [x, y] = { spread: [.95, -1.25], beat: [.95, -1.15], hang: [.25, -1.5], fold: [.42, -.75], side: [.55, -1.3] }[state] ?? [.95, -1.25]; return [root[0] + x * side * k, root[1] + y * k]; };
const STATE = { spread: { spread: 1 }, hang: { hang: 1 }, fold: { spread: 0 }, beat: { spread: .88, flap: 1 } };
export function wing(o) {
  const p = { ...STATE[o.state ?? "spread"], ...o }, k = p.k ?? 300, side = p.side ?? 1, t = p.t ?? 0, len = (p.len ?? 1) * k, fl = p.flap ?? 0, ph = p.phase ?? 0, w = p.w ?? lineW(k), root = p.root;
  if (!root) throw new Error("mnn wing: root [x, y] is missing");
  const b0 = fl * beatAt(t + ph), b1 = fl * beatAt(t + ph - 2.5 / 30), b2 = fl * beatAt(t + ph - 5 / 30), wr0 = p.wrist ?? wristAt(root, k, side, p.view === "side" ? "side" : p.state), wr = [wr0[0] - side * .14 * k * Math.max(0, b0), wr0[1] - b0 * .3 * k];
  let A = mixFan(FAN.fold, p.view === "side" ? FAN.side : FAN.spread, clamp(p.spread ?? 1)); if (p.hang) A = mixFan(A, FAN.hang, clamp(p.hang)); if (p.fold) A = mixFan(A, FAN.fold, clamp(p.fold));
  const creak = (i) => (1.3 * Math.sin(t * .9 + i * .8 + side) + .8 * Math.sin(t * 2.3 + i * 2.1)) * (1 - fl), rot = p.rot ?? 0;
  const B = A.map((r, i) => { let [x, y] = wr; const P = [[x, y]]; r.forEach((a, j) => { const an = (a + creak(i) * (.5 + j * .4) - [b0, b1, b2][j] * [13, 17, 22][j] * (1 - i * .14)) * D, X = Math.cos(an) * side, Y = Math.sin(an), c = Math.cos(rot * D), s = Math.sin(rot * D), L = LEN[i][j] * len; x += (X * c - Y * s) * L; y += (X * s + Y * c) * L; P.push([x, y]); }); return sample(P, 4); });
  const dx = root[0] - wr[0], dy = root[1] - wr[1], L = Math.hypot(dx, dy) || 1, sag = side * .13 * L, el = [wr[0] + dx * .5 - dy / L * -sag * 1, wr[1] + dy * .5 + dx / L * -sag * 1], att = p.attach ?? [root[0] + side * .05 * k, root[1] + 1.1 * k];
  const c = cols(p), trail = sample([wr, el, root, att], 4), sh = sheet(B, trail, { k, t, seed: p.seed ?? (side > 0 ? 2 : 1), light: p.light ?? .7, burn: p.burn ?? 0, glow: p.glow ?? 1, c, w, far: p.far, bw: p.bw ?? 1 });
  // the arm: skin above the elbow, then the two bones
  const armSkin = path([[...wr, 1], l2(wr, root, .5), [...root, 1], [...el, 0]]), up = sample([wr, el, root], 6), aw = (v) => .062 * k * (1 + .5 * Math.exp(-(((v - .5) / .07) ** 2))), tube = tubePts(up, aw), m = up.length, burn = p.burn ?? 0;
  const arm = `<path d="${armSkin}" fill="${c.skin}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>` + `<path d="${path(tube)}" fill="${burn ? mix(c.bone, "#2a1822", sm(.2, .7, burn)) : c.bone}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round" paint-order="stroke"/>` + F(path([...tube.slice(side > 0 ? 0 : m, side > 0 ? m : tube.length), ...(side > 0 ? up.slice().reverse() : up)]), burn ? mix(c.boneS, "#140a12", sm(.2, .7, burn)) : c.boneS);
  const h = hook(wr[0], wr[1], k * .68 * (p.bw ?? 1), side, rot + (p.hang ? 0 : 0), c, w);
  const back = arm + sh.svg;
  return { back, front: h.svg, svg: back + h.svg, at: { wrist: wr, tips: sh.tips, elbow: el, claw: h.tip }, lift: -b1 * .11 * k * -1 };
}

// ---------- shot 17: the blanket. Typed for 1080 x 1920, both wings from outside; bones = [wrist, joint, joint, tip] open -> shut (side 1 = the RIGHT wing, x measured from the frame's middle)
const BL = {
  back: { wr: [[500, 40], [330, 120]], trail: [[760, 700], [760, 2100]], bones: [[[560, 420], [600, 1000], [560, 1700], [-10, 300], [-120, 900], [-40, 1550]], [[590, 520], [640, 1100], [640, 1900], [150, 520], [70, 1130], [140, 1850]], [[620, 520], [690, 1200], [710, 2000], [290, 600], [270, 1300], [340, 2080]], [[660, 520], [740, 1200], [780, 2000], [420, 640], [490, 1400], [580, 2150]]] },
  front: { wr: [[760, 960], [610, 1010]], trail: [[1000, 1600], [760, 2300]], bones: [[[660, 1400], [640, 1750], [560, 2100], [310, 1180], [20, 1400], [-240, 1800]], [[700, 1450], [690, 1800], [640, 2200], [390, 1330], [140, 1640], [-60, 2090]], [[740, 1520], [740, 1900], [730, 2300], [470, 1440], [300, 1790], [180, 2230]]] },
};
export function blanket(u, { t = 0, W = 1080, H = 1920, cx = W / 2, light = .55, k = 400 } = {}) {
  const c = cols({}), fx = W / 1080, fy = H / 1920, w = lineW(k);
  const make = (Q, side, lag, seed) => {
    const e = clamp(u * (1 + lag) - lag), pt = (a, b, i, v = e) => [cx + side * (lerp(a[0], b[0], v) + 5 * Math.sin(t * 1.1 + i)) * fx, (lerp(a[1], b[1], v) + 4 * Math.sin(t * .9 + i * 2)) * fy], wr = pt(...Q.wr, 0);
    const B = Q.bones.map((b, i) => sample([wr, ...[0, 1, 2].map((j) => { const v = clamp(e * (1.02 + j * .14) - j * .12 - i * .02); return pt(b[j], b[j + 3], i + j, v); })], 4));
    const tr = sample([wr, pt([Q.trail[0][0], (Q.wr[0][1] + Q.trail[0][1]) / 2], [Q.trail[0][0], (Q.wr[1][1] + Q.trail[0][1]) / 2], 7), pt(Q.trail[0], Q.trail[0], 8), pt(Q.trail[1], Q.trail[1], 9)], 4), s = sheet(B, tr, { k, t, seed, light, c, w, holes: false, bw: 1.15 }), h = hook(wr[0], wr[1], k * .9, side, 0, c, w);
    // skin from the wrist up and out of the picture
    const cap = `<path d="${path([[...wr, 1], [wr[0] + side * 40, wr[1] - 330], [cx + side * 900, wr[1] - 420], [cx + side * 900, wr[1] + 700], [...tr[4], 0]])}" fill="${c.dark}" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}"/>`;
    return cap + s.svg + h.svg;
  };
  const e = sm(.8, .97, u), yT = lerp(1250, -160, e) * fy, shut = e > 0 ? `<path d="${path([[cx - 330 * fx, yT - 90 * fy], [cx, yT + 130 * fy], [cx + 330 * fx, yT - 90 * fy], [cx + 300 * fx, yT + 500 * fy], [cx + 180 * fx, 1960 * fy], [cx - 180 * fx, 1960 * fy], [cx - 300 * fx, yT + 500 * fy]])}" fill="${c.dark}"/>` : "";   // the dark rises from below behind the pair, never a bar from the top
  return { back: shut + make(BL.back, -1, 0, 1) + make(BL.back, 1, .08, 2), front: u > .02 ? make(BL.front, 1, .28, 3) + make(BL.front, -1, .2, 4) : "" };
}

// ---------- shot 32: one burning wing sails down and goes out
export function fallingWing(u, { x = 700, y0 = 200, y1 = 1500, k = 200, side = 1, t = 0, colours } = {}) {
  const a = clamp(u / .62), fall = a * a * (1.6 - .6 * a), land = sm(.58, .7, u), out = sm(.72, .97, u), rot = lerp(-34 + 26 * Math.sin(a * 5.2), side * -86, sm(.42, .66, u)), px = x + Math.sin(a * 5.2) * .8 * k * (1 - a * .6), py = lerp(y0, y1, fall);
  const r = rot * D, R = (q) => [px + q[0] * Math.cos(r) - q[1] * Math.sin(r), py + q[0] * Math.sin(r) + q[1] * Math.cos(r)], glow = 1 - out, burn = .16 + .5 * sm(0, .95, u);
  const w = wing({ root: R([side * -.62 * k, .5 * k]), wrist: [px, py], attach: R([side * -.5 * k, 1.2 * k]), k, side, rot, spread: 1 - .72 * land, burn, glow, light: .9 * glow, t, colours, seed: 2 });
  const smk = out > .02 ? S(path([0, 1, 2, 3, 4, 5].map((i) => [px - side * 1.1 * k + Math.sin(i * 1.4 + t * 1.6) * .1 * k * i, py - i * .42 * k * out]), false), .06 * k, M.smoke, ` opacity="${f1(.5 * Math.sin(out * Math.PI))}"`) : "";
  return { svg: w.svg + smk, at: { pos: [px, py] }, glow };
}
