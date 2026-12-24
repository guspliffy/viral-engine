// ============================== USAGE ==============================
//   The flying canoe, scenes A (the air and the canoe): shots 1, 2, 3, 9, 17-27, 29, 31.  Called only by the clip's board.mjs: draw(shot, t, x) -> svg body (set, canoe, people, light).
//   Every framing = one function of a plain STATE (s = seconds inside the framing, plus word times from x). Numbers of the pictures: legend-fc-plan.mjs, legend-fc-crew.mjs (CR.VIEW), cast/chasse.mjs.
// ===================================================================
import * as FC from "./legend-fc-look.mjs";
import * as FP from "./legend-fc-plan.mjs";
import * as PP from "./legend-fc-people.mjs";
import * as FR from "./legend-fc-props.mjs";
import * as FS from "./legend-fc-sky.mjs";
import * as FL from "./legend-fc-land.mjs";
import * as CR from "./legend-fc-crew.mjs";
import * as CH from "./folklore/cast/chasse.mjs";
const { M, E, INK, mix, hash } = FC, clamp = FC.clamp, lerp = FC.lerp, V = CR.VIEW;
// ---------------------------------------------------------------- time
const ez = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, out = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 2;
const on = (s, a, b, f = ez) => f((s - a) / (b - a));                    // 0 -> 1 between a and b
const keys = (s, K, f = ez) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i], u = f((s - a) / (b - a)); return Array.isArray(p) ? p.map((v, j) => lerp(v, q[j], u)) : lerp(p, q, u); } return K[K.length - 1][1]; };
const over = (s, a, b, over = .12) => { const u = clamp((s - a) / (b - a)); return u <= 0 ? 0 : 1 - Math.cos(u * Math.PI * 1.5) * (1 - u) + over * Math.sin(u * Math.PI) * u; };   // runs past its end and settles
const wave = (t, hz, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, rot = (s, a, x, y) => `<g transform="rotate(${a.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
const stage = (S, mid, tr) => G(tr ?? FP.push(1), S.back + mid + S.front + S.light);
// ---------------------------------------------------------------- small things
function breath(s, x, y, k, dx = 1, seed = 1) {      // a cloud of breath: s = seconds since it left the mouth (1.1 s)
  if (s <= 0 || s >= 1.1) return ""; const u = s / 1.1, a = .62 * Math.min(1, u * 5) * (1 - u) ** 1.1; let d = "";
  for (let i = 0; i < 5; i++) { const q = i / 5, r = k * (.07 + .17 * u) * (.75 + .5 * hash(seed + i)), X = x + dx * k * (.12 + 1.0 * out(u) * (.45 + .6 * q)), Y = y + k * (.06 - .3 * u * q + .13 * (hash(seed * 3 + i) - .5)); d += FR.oval(X, Y, r, r * .74); }
  return `<path d="${d}" fill="${M.snowL}" opacity="${a.toFixed(3)}"/>`;
}
function flakes(t, n, o = {}) {      // a few big flakes that pass near us, outward from [540, 1000]
  let d = ""; for (let i = 0; i < n; i++) { const p = ((t * (o.v ?? .55) + hash(i * 7 + 3)) % 1 + 1) % 1, a = hash(i * 13 + 5) * 6.283, r = 160 + 1100 * p * p, X = 540 + Math.cos(a) * r, Y = (o.cy ?? 1000) + Math.sin(a) * r * 1.3; if (Y < 430 || (o.skip && o.skip.some(([x0, y0, x1, y1]) => X > x0 && X < x1 && Y > y0 && Y < y1))) continue; d += FR.oval(X, Y, 3 + 12 * p * p); }
  return `<path d="${d}" fill="${M.snowL}" opacity=".85"/>`;
}
// ================================================================ 1, 3A, 23: the canoe comes at us (key-i1)
function hero(q) {
  const z = q.z ?? 1, bob = 7 * wave(q.t, .38), S = FS.sky("ATUS", { t: q.t + 20, speed: q.speed ?? 1, spire: !!q.spire, snowOn: q.snowOn ?? 1, spireAt: q.spireAt, snow: q.snow ?? 0 });
  const canoe = { ...V.hero.canoe, eyes: q.eyes ?? 0, look: q.look, wind: q.wind ?? [.5, -.25], breath: q.breath ?? 1, still: q.still ?? 0 }, r = CH.prow({ t: q.t, ...canoe }).at.rail("R", .4);
  const c = CR.crew({ ...V.hero, t: q.t, canoe, paddle: q.paddle, men: { ...q.men, louis: { yaw: -6, frost: .8, hands: { R: { at: [r[0] + 40, r[1] - 10], pose: "grip", aim: [-.6, .8, .2] } }, ...q.men.louis } } });
  const L = c.men[0].at;
  return S.back + G(FP.push(z, [440, 1050], 0, bob), c.svg + (q.after?.(c) ?? "")) + S.front + S.light;
}
const BEHIND = ["leon", "tom", "pierre"];
function s1(s, t, x) {
  const f = x.word("L01", "fall.") - x.t0, d = on(s, f - .05, f + .12), dn = on(s, f + .06, f + .32), look = [lerp(.12, -.1, d), lerp(-.12, 1, d)];
  return hero({ t: s, z: lerp(1, 1.07, s / x.d), spire: true, spireAt: [128 - 14 * s, 1300 + 34 * s, .86 + .03 * s], snowOn: 1 - on(s, .15, 1, (u) => u), paddle: { phase: s * .8, who: BEHIND },
    men: { all: { expr: "afraid", look, pitch: 12 * dn }, louis: { expr: "terror", mouthHand: "L", mouthU: 1, look, pitch: 9 * dn }, leon: { expr: "afraid", look, headYaw: -10, pitch: 12 * on(s, f + .1, f + .36) } } }) + flakes(s, 9, { skip: [[230, 430, 760, 860]] });
}
// ================================================================ 2: one dash of the bark is an eye
function s2(s, t, x) {
  const tr = on(s, .5, .6) * (1 - on(s, .8, .9)), open = .0 + .1 * tr * (0.5 + .5 * wave(s, 11)) + on(s, .8, 1.15, out), lk = keys(s, [[1.1, [0, 0]], [1.22, [-.75, .1]], [1.36, [-.7, .2]], [1.52, [.85, -.8]], [2, [.85, -.8]]]);
  const br = 1 + .006 * wave(s, .3), mit = PP.openMitten({ x: 800, y: 590 + 5 * wave(s, .3), k: 470, ang: 172, t: s, u: 0, side: 1 });
  const kn = FR.form(FR.C([[1240, 1130], [1010, 1190], [890, 1330], [900, 1480], [1010, 1700], [1040, 2060], [1240, 2060]]), M.coatL, 13, FR.fill(FR.C([[1240, 1330], [1060, 1420], [1040, 1620], [1090, 2060], [1240, 2060]]), M.coatLS) + FR.line(FR.O([[1010, 1270], [950, 1370], [970, 1500]]), M.coatLL, 9), 3);
  return G(FP.push((1.02 + .05 * ez(s / 2)) * br, [470, 1000]), CH.barkWall({ t: s, k: 300, eye: { x: 470, y: 1000 + 5 * tr * wave(s, 13), r: 210, open, look: lk }, dark: .12 }) + kn + mit.svg);
}
// ================================================================ 3A: the eye stays on him.  3B: far ahead one window
function s3a(s, t, x) {
  const dn = on(s, .15, .85), up = on(s, .95, 1.3), face = dn < .75 ? "afraid" : "relief";
  return hero({ t: s + 2.6, z: lerp(1.1, 1.15, s / 1.7), eyes: (e) => (e.big ? .5 : 0), look: [470, 720], paddle: { phase: s * .8, who: BEHIND },
    men: { all: { expr: "calm" }, leon: { expr: "calm", look: [-.6, 0] }, louis: { mouthHand: "L", mouthU: 1 - .7 * dn, expr: { from: "afraid", to: "smile", u: on(s, .5, 1.1) }, look: [lerp(0, -.1, up), lerp(.6, -.8, up)], pitch: lerp(4, -8, on(s, 1, 1.45)) } },
    after: (c) => breath(s - .75, ...c.men[0].at.mouth, 300, -.7, 4) }) + flakes(s + 5, 7, { skip: [[230, 430, 760, 860]] });
}
function s3b(s, t, x) {
  const S = FS.sky("AHEAD", { t: s + 30, speed: 1.1, part: on(s, -.1, 1.4), window: true }), bob = 5 * wave(s, .4);
  const c = CR.crew({ ...V.ahead, t: s + 4, canoe: { fit: { seat: 1, x: 640, y: 1530 + bob, k: 165 }, yaw: 173, pitch: 21, D: 13, eyes: 0 }, paddle: s * .8 + .1, men: { all: { frost: .3 }, louis: { headYaw: 150 }, pierre: { hide: true } } });
  return stage(S, c.svg, FP.push(1 + .05 * ez(s / 1.7), [560, 1090]));
}
// ================================================================ 9A: the ribs close round their boots.  9B: up through the tree tops into the moon
// a rib that bends in like a finger: B its foot on the rail, T its tip when closed, u 0 it lies along the rail .. 1 closed
function rib(B, T, u, sd, w = 40) {
  const K = [lerp(B[0] + sd * 6, B[0] + sd * 92, u), lerp(B[1] - 150, B[1] - 118, u)], t0 = [B[0] + sd * 22, B[1] - 262], bow = Math.sin(u * Math.PI) * 60, tip = [lerp(t0[0], T[0], u), lerp(t0[1], T[1], u) - bow], q = (a, b, r0, r1) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an), ny = Math.cos(an); return FR.C([[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] + Math.cos(an) * r1, b[1] + Math.sin(an) * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]], true, .25); };
  const li = (a, b, r) => FR.line(FR.O([[a[0] - r * .3, a[1] - r * .3], [b[0] - r * .3, b[1] - r * .3]]), M.woodL, 6);
  return FR.form(q(K, tip, w * .42, w * .16), M.wood, 9, li(K, tip, w * .4), 3) + FR.form(q(B, K, w * .5, w * .46), M.wood, 9, li(B, K, w * .5), 5) + FR.form(FR.oval(K[0], K[1], w * .6, w * .56), M.woodL, 9, "", 7);
}
function s9a(s, t, x) {
  const cl = (i) => .8 * on(s, .1 + .04 * i, .6 + .04 * i), hg = (at) => ({ at, pose: "relax" });
  const c = CR.crew({ t: s + 2, canoe: { fit: { seat: 0, x: 540, y: 330, k: 205 }, yaw: 10, pitch: 50, D: 12, eyes: 0, clench: cl }, men: { all: { legs: true, expr: "afraid", pitch: 22, look: [0, 1] }, louis: { yaw: 6, pitch: 24 }, pierre: { hide: true } } });
  return stage(FS.sky("CLOSE", { t: s }), c.svg + [[[232, 1050], [545, 1175], 1, .3], [[938, 1010], [600, 1190], -1, .36], [[322, 1262], [548, 1290], 1, .42], [[955, 1240], [605, 1300], -1, .48]].map(([B, T, sd, a]) => rib(B, T, on(s, a, a + .42), sd)).join(""), FP.push(1 + .05 * ez(s / 1.13), [540, 1200]));
}
function burstSnow(s, x, y, k, seed, n = 34) {      // clods and dust that fly up and fall back: s = seconds since the burst
  if (s <= 0 || s > 1.5) return ""; let a = "", b = ""; for (let i = 0; i < n; i++) { const g = -Math.PI / 2 + (hash(seed + i) - .5) * 2.7, v = k * (.6 + 1.5 * hash(seed * 2 + i)), X = x + Math.cos(g) * v * out(s / 1.1), Y = y + Math.sin(g) * v * out(s / 1.1) + k * .75 * s * s, r = k * (.02 + .055 * hash(seed * 5 + i)) * (1 - s / 1.6); (i % 3 ? (a += FR.oval(X, Y, r, r * .85)) : (b += FR.oval(X, Y, r * 1.9, r * 1.4))); }
  return `<path d="${b}" fill="${M.snowS}" opacity="${(.7 * (1 - s / 1.5)).toFixed(3)}"/><path d="${a}" fill="${M.snowL}" opacity="${Math.min(1, 2.4 * (1 - s / 1.5)).toFixed(3)}"/>`;
}
function s9b(s, t, x) {
  const S = FS.sky("UP", { t: s, near: on(s, .1, 1, out), up: true, snow: .8 }), go = on(s, .12, 1.0, out), k = keys(s, [[.1, 30], [.75, 62], [1.77, 34]]), px = keys(s, [[.1, 470], [.75, 520], [1.77, 590]]), py = keys(s, [[.1, 2150], [.72, 1050], [1.77, 730]], (u) => 1 - (1 - clamp(u)) ** 2);
  const c = CR.crew({ t: s + 5, canoe: { fit: { seat: "mid", x: px, y: py, k }, yaw: 68, pitch: -12, D: 36, nose: keys(s, [[.1, 35], [.9, 28], [1.77, 10]]), eyes: 0, clench: .5, wind: [-.8, .5] }, paddle: s * 1.1, men: { all: { expr: "laugh" }, louis: { expr: "laugh" }, pierre: { expr: "afraid" } } });
  return stage(S, burstSnow(s - .18, 500, 1500, 560, 11) + c.svg + burstSnow(s - .3, 540, 1420, 420, 29, 20), FP.push(lerp(1.08, 1, out(s / .9)), [540, 1000]));
}
// ================================================================ 17A: he leans out and waves.  17B: his pocket lies on the bark
const rail = (o, fit) => fit;
function s17a(s, t, x) {
  const S = FS.sky("SIDE", { t: t, light: true, wave: 1 }), lean = over(s, 0, .5), wv = wave(s, 2.3), bob = 5 * wave(s, .5), X = 520 + 26 * lean, Y = 840 + bob;
  const c = CR.crew({ t: s + 3, canoe: { fit: { seat: 0, x: 510, y: 860 + bob, k: 150 }, yaw: 62, pitch: 9, D: 24, nose: 6 - 2 * lean, roll: 3 * lean, eyes: 0, clench: .5 }, paddle: { phase: .2, up: .5, a: .3, who: BEHIND }, men: { all: { expr: "smile", look: [.7, 0] },
    louis: { yaw: 22, headYaw: 12, dx: .18 * lean, dy: .06 * lean, bow: 16 * lean, lean: 10 * lean, expr: "laugh", look: [-.5, .8], hands: { R: { at: [X + 235 + 75 * wv, Y - 150 + 22 * Math.abs(wv)], pose: "flat", palm: "us", aim: [.35 * wv, -1, 0], z: .5 }, L: { at: [X - 150, Y + 330], pose: "grip" } } }, pierre: { expr: "stern" } } });
  return stage(S, c.svg, FP.push(1 + .03 * s, [540, 960]));
}
const HEM = (dy) => [[-160, -400], [1240, -400], [1240, 1290 + dy], [1010, 1352 + dy], [760, 1385 + dy], [520, 1370 + dy], [300, 1392 + dy], [120, 1340 + dy], [-160, 1300 + dy]];
function coatOn(s, hit, t) {      // his coat over the rail, the pocket with the little cross in it; at `hit` it lies flat on the bark
  const d = 1 - on(s, hit - .4, hit, inn), dy = -46 * d + 5 * wave(s, .9) * d + 4 * on(s, hit, hit + .06) * (1 - on(s, hit + .06, hit + .25)), id = FC.uid("coat"), P = PP.pocket({ x: 520, y: 780 + dy, k: 1000, t, open: 0 }), path = FR.C(HEM(dy), true, .4);
  const X0 = "M-15 -84h30v54h50v30h-50v104h-30v-104h-50v-30h50Z", cr = `<g transform="translate(522 ${1108 + dy}) rotate(12)"><path d="${X0}" transform="translate(9 10)" fill="${M.coatLS}" stroke="${M.coatLS}" stroke-width="16" stroke-linejoin="round" opacity=".75"/><path d="${X0}" fill="${mix(M.coatL, M.coatLL, .55)}" stroke="${mix(M.coatL, M.coatLL, .55)}" stroke-width="10" stroke-linejoin="round"/><path d="M-13 -80v50h-48M-13 4v92" fill="none" stroke="${M.coatLL}" stroke-width="6" stroke-linecap="round"/></g>`;
  return { dy, svg: `<path d="${FR.C(HEM(dy).map(([X, Y]) => [X + 16 + 26 * d, Y + 20 + 70 * d]), true, .4)}" fill="${INK}" opacity="${(.62 - .3 * d).toFixed(3)}"/><clipPath id="${id}"><path d="${path}"/></clipPath><g clip-path="url(#${id})">${P.svg}${cr}</g><path d="${path}" fill="none" stroke="${INK}" stroke-width="14"/>` };
}
function smokeUp(s, x, y, k, a, seed = 1) {      // pale threads of smoke that curl up from one spot: s = seconds since the first one
  if (s <= 0) return ""; let o = "", g = clamp(s / .75); for (let j = 0; j < 3; j++) { const L = [], Rr = [], h = k * (2.6 - .5 * j) * out(g) * (.8 + .3 * hash(seed + j)); for (let i = 0; i <= 9; i++) { const u = i / 9, w = k * (.05 + .17 * u) * Math.sin(Math.PI * Math.min(1, .12 + u * .88)) ** .8 * (1 - .25 * j), sw = k * .34 * u * Math.sin(u * 5.2 - s * 5 + j * 2.1 + seed), X = x + (j - 1) * k * .12 + sw, Y = y - h * u; L.push([X - w, Y]); Rr.unshift([X + w, Y]); } o += `<path d="${FR.C([...L, ...Rr])}" fill="${j ? M.cloudL : M.snowL}" opacity="${(a * (.62 - .14 * j)).toFixed(2)}"/>`; }
  return o;
}
function s17b(s, t, x) {
  const hit = .35, c = coatOn(s, hit, t), h = on(s, .42, .95), jolt = s > hit ? 6 * Math.exp(-(s - hit) * 9) * Math.cos((s - hit) * 40) : 0;
  const hot = `<path d="${FR.O([[330, 1398], [430, 1386], [520, 1376], [620, 1380], [720, 1392]])}" fill="none" stroke="${E.smoulder}" stroke-width="${(44 * h).toFixed(1)}" stroke-linecap="round" opacity="${(.9 * h).toFixed(2)}"/><path d="${FR.O([[410, 1390], [520, 1378], [640, 1384]])}" fill="none" stroke="${E.smoulderL}" stroke-width="${(20 * h * (.8 + .2 * wave(s, 7))).toFixed(1)}" stroke-linecap="round"/>`;
  return G(FP.push(1.02 + .07 * ez(s / 1.73), [540, 1150], 0, jolt), CH.barkWall({ t: s, k: 260, dark: .14, more: [{ x: 250, y: 1620, r: 90, open: 0 }, { x: 790, y: 1590, r: 105, open: .12 * on(s, .8, 1) * (1 - on(s, 1.1, 1.3)) }] }) + (h > 0 ? hot : "") + c.svg + smokeUp(s - .55, 330, 1392, 210, 1) + smokeUp(s - .8, 770, 1392, 170, .9, 3));
}
// ================================================================ 18: it burns, it rears, all look at Leon
function s18a(s, t, x) {
  const u = on(s, 0, .6, out), sh = 5 * wave(s, 13) * u, fl = (p) => .2 * Math.max(0, wave(s, 5, p)) * u;
  return G(FP.push(1.04 + .06 * u, [540, 1000], sh, 0), CH.barkWall({ t: s, k: 270, dark: .2, burn: { x: 520, y: 1010, r: 60 + 230 * u, u: .35 + .65 * u }, more: [{ x: 210, y: 660, r: 110, open: fl(0) }, { x: 860, y: 1330, r: 125, open: fl(.4) }, { x: 240, y: 1420, r: 95, open: fl(.7) }, { x: 850, y: 640, r: 85, open: fl(.2) }] }) + smokeUp(s + .4, 480, 900, 250, .95) + smokeUp(s + .1, 620, 920, 190, .85, 4));
}
function s18b(s, t, x) {
  const up = over(s, .05, .6, .25), S = FS.sky("SIDE", { t, light: false, smoulder: { x: 560, y: 1330, r: 620, a: .75 } }), jx = 9 * wave(s, 9) * Math.exp(-s * 2.5);
  const th = { L: { at: null }, R: {} };
  const c = CR.crew({ t: s + 3, canoe: { fit: { seat: 1, x: 540, y: 1050 - 40 * up, k: 100 }, yaw: 66, pitch: 5, D: 26, nose: 5 + 29 * up, roll: 6 * up, eyes: (e) => .18 * Math.max(0, wave(s, 5, e.u)), clench: .5 + .5 * on(s, .1, .35), light: "below", burn: { s: .3, q: .5, side: 1, u: .7 } },
    men: { all: { expr: "terror", bow: -16 * up, roll: -8 * up, look: [.4, .4] }, louis: { bow: -20 * up } } });
  return stage(S, G(FP.push(1, [540, 960], jx, 0), c.svg), FP.push(1.02, [540, 960]));
}
function s18c(s, t, x) {
  const S = FS.sky("CLOSE", { t, smoulder: { x: 540, y: 1750, r: 900, a: .6 } }), tn = (a) => on(s, a, a + .16), hu = on(s, .3, .55, out), sk = s < .42 ? 0 : 22 * Math.sin((s - .42) * Math.PI * 2 * 3.4) * Math.min(1, (1.33 - s) * 3), L = { from: [540, 1900], col: E.smoulderL, a: .5 };
  const P = (w, o) => PP.person(w, { pose: "sit", legs: false, t: s + 1, light: L, ...o });
  const c = CH.canoe({ t: s + 3, fit: { seat: 1, x: 520, y: 800, k: 300 }, yaw: 80, pitch: 6, D: 22, eyes: (e) => .14 * Math.max(0, wave(s, 4, e.u)), clench: 1, light: "below" });
  const pi = P("pierre", { x: 830, y: 650, k: 190, yaw: lerp(20, -34, tn(.17)), headYaw: lerp(30, -48, tn(.17)), expr: "stern", look: [-.8, .3] }), to = P("tom", { x: 960, y: 880, k: 225, yaw: lerp(0, -40, tn(.08)), headYaw: lerp(10, -58, tn(.08)), expr: "afraid", look: [-.9, 0] }), lo = P("louis", { x: 135, y: 800, k: 240, yaw: lerp(0, 40, tn(0)), headYaw: lerp(-10, 58, tn(0)), expr: "suspicious", look: [.9, 0] });
  const le = P("leon", { x: 520, y: 800, k: 300, gag: 1, expr: "terror", yaw: sk * .25, headYaw: sk, look: [-sk / 40, 0], talk: .5 * (s > .4) * (.5 + .5 * wave(s, 5)), hands: { L: { at: [lerp(300, 270, hu), lerp(1450, 1130, hu)], pose: "flat", palm: "us", aim: [-.2, -1, 0], z: .8 }, R: { at: [lerp(740, 775, hu), lerp(1450, 1140, hu)], pose: "flat", palm: "us", aim: [.2, -1, 0], z: .8 } } });
  return stage(S, c.back + pi.svg + to.svg + lo.svg + le.front + c.front + le.hands, FP.push(1.01 + .04 * ez(s / 1.33), [540, 850]));
}
// ================================================================ 19: every pocket turned out; his hand stops
function lining(p, k, s, side) { const w = k * .13, y = p[1], X = p[0], sw = 5 * wave(s, .8, side); return FR.form(FR.C([[X - w * .8, y - w * .4], [X + w * .8, y - w * .4], [X + w + sw, y + w * 1.4], [X + sw, y + w * 2.1], [X - w + sw, y + w * 1.4]]), M.patch, 5, "", 7); }
function s19(s, t, x) {
  const S = FS.sky("AHEAD", { t: t + 40, smoulder: { x: 420, y: 1500, r: 800, a: .7 } }), inn_ = on(s, .4, 1.0), stop = s > 1.1, fr = 1 - on(s, 1.05, 1.15), bob = 6 * wave(s, .6) * (stop ? .4 : 1);
  const canoe = { fit: { seat: 0, x: 640, y: 960 + bob, k: 235 }, yaw: 26, pitch: 17, D: 13, nose: 8, eyes: (e) => .12 * Math.max(0, wave(s, 4, e.u)), clench: 1, light: "below" }, seats = CH.canoe({ t: s + 3, ...canoe }).at.seats, H = (i, a, b) => [seats[i].x + a * seats[i].k, seats[i].y + b * seats[i].k], pull = on(s, .05, .4), L = { from: [500, 1900], col: E.smoulderL, a: .45 };
  const c = CR.crew({ t: s + 3, canoe, men: { all: { light: L }, louis: { yaw: 14, headYaw: 6, expr: { from: "afraid", to: "freeze", u: on(s, 1.05, 1.2) }, look: keys(s, [[0, [-.6, 0]], [.4, [-.5, .2]], [1.1, [0, .3]], [1.32, [-.45, 1]], [1.6, [-.45, 1]]]), hands: { L: { at: H(0, lerp(-.75, -.5, inn_), lerp(1.4, 1.95, inn_)), pose: "relax", aim: [.35, 1, -.3], z: .55 }, R: { at: H(0, .8, 1.75), pose: "fist", z: .8 } } },
    leon: { yaw: 12, headYaw: 4 + 14 * wave(s, .9), expr: "afraid", hands: { L: { at: H(1, -.75, 1.75 - .12 * pull), pose: "hold", z: .7 }, R: { at: H(1, .75, 1.7 - .12 * pull), pose: "hold", z: .7 } } }, tom: { yaw: 6, headYaw: -16, expr: "afraid", look: [.4, .3], hands: { L: { at: H(2, -.7, 1.45), pose: "hold", z: .7 }, R: { at: H(2, .7, 1.45), pose: "hold", z: .7 } } },
    pierre: { headYaw: 24 - 44 * on(s, .15, .7), expr: "stern", talk: x.talk("L18", t), hands: { R: { at: H(3, lerp(.9, .45, on(s, .15, .7)), 1.0), pose: "fist", z: 1 } } } } });
  const at = (i, h) => c.men[i].at[h];
  const lo = c.men[0].at.handL, flap = FR.form(FR.C([[lo[0] - 62, lo[1] - 6], [lo[0] + 78, lo[1] - 26], [lo[0] + 92, lo[1] + 96], [lo[0] - 48, lo[1] + 110]], true, .3), M.coatL, 6, FR.line(FR.O([[lo[0] - 50, lo[1] + 16], [lo[0] + 74, lo[1] - 4]]), M.coatLS, 5), 5);
  return stage(S, c.back + lining(at(1, "handL"), 215, s, 1) + lining(at(2, "handL"), 190, s, 2) + c.front + `<g opacity="${on(s, .75, .95).toFixed(2)}">${flap}</g>`, FP.push(1 + .08 * on(s, .7, 1.9), [600, 1000]));
}
// ================================================================ 20: her cross in his mitten
function s20(s, t, x) {
  const why = x.word("L19", "why.") - x.t0, u = 1 - on(s, .2, .9) + .16 * on(s, why, why + .5), S = FS.sky("CLOSE", { t: t + 9, smoulder: { x: 560, y: 1850, r: 980 + 60 * wave(s, 3.1), a: .62 + .14 * wave(s, 2.3) * wave(s, 5.1) } }), bob = 6 * wave(s, .5);
  const m = PP.openMitten({ x: 590, y: 1010 + bob, k: 960, ang: -80, t: s, u: clamp(u) }), q0 = m.at.palm, p = [q0[0], q0[1] + 130 * on(u, .45, .95)], sw = 16 * wave(s, .55);
  const cr = PP.crossPendant({ x: p[0] + 6, y: p[1] - 130, k: 1180, ang: 6, t: s, glow: .55 * on(s, .7, 1.1) * (1 - .4 * on(s, 1.6, 2.4)), chain: [[p[0] - 236 + sw, p[1] + 400], [p[0] - 244 + sw * .6, p[1] + 230], [p[0] - 222, p[1] + 60], [p[0] - 150, p[1] - 90], [p[0] - 60, p[1] - 160], [p[0] + 6, p[1] - 130]] });
  return stage(S, m.back + cr.svg + m.front, FP.push(1 + .07 * ez(s / x.d), [530, 960]));
}
// ================================================================ 21A: the bow drops.  21B: he lets it go
function s21a(s, t, x) {
  const dn = over(s, 0, .5, .2), S = FS.sky("SIDE", { t: t + 4, light: true, smoulder: { x: 760, y: 1250, r: 640, a: .75 } }), jx = 11 * wave(s, 11) * Math.exp(-s * 2), tk = x.talk("L20", t);
  const c = CR.crew({ t: s + 5, canoe: { fit: { seat: 1, x: 500, y: 960 + 60 * dn, k: 112 }, yaw: 62, pitch: 7, D: 26, nose: 8 - 38 * dn, clench: 1, wounds: 1, gape: .3 * on(s, .15, .45), burn: { s: .3, q: .5, side: 1, u: 1 }, light: "below", eyes: (e) => .2 * Math.max(0, wave(s, 5, e.u)), wind: [-.6, -.8] },
    men: { all: { expr: "terror", bow: 6 * dn, look: [.6, .6] }, tom: { expr: "shout", talk: tk, look: [.9, .3], yaw: 40, headYaw: 48, hands: { R: { at: [500, 860], pose: "flat", aim: [1, .1, 0], z: .8 } } } } });
  return stage(S, G(FP.push(1, [540, 960], jx, 0), c.svg), FP.push(1.02, [540, 960]));
}
function s21b(s, t, x) {
  const S = FS.sky("AHEAD", { t: t + 50, moon: true, smoulder: { x: 380, y: 1650, r: 860, a: .62 } }), chest = on(s, 0, .3), shut = on(s, .2, .36) * (1 - on(s, .98, 1.14)), dn = on(s, 1.02, 1.3), go = on(s, 1.1, 1.62), open = on(s, 1.68, 1.84), fall = Math.max(0, s - 1.8), bob = 5 * wave(s, .6), L = { from: [420, 1900], col: E.smoulderL, a: .5 };
  const h = [lerp(lerp(470, 560, chest), 850, go), lerp(lerp(1420, 1215, chest), 1330, go) - 60 * Math.sin(go * Math.PI)], nod = 10 * shut;
  const c = CR.crew({ t: s + 6, canoe: { fit: { seat: 0, x: 470, y: 800 + bob, k: 320 }, yaw: 26, pitch: 14, D: 13, nose: -8, roll: 5, clench: 1, wounds: 1, light: "below", eyes: 0 }, men: { all: { light: L }, tom: { hide: true }, pierre: { hide: true }, leon: { expr: "terror", look: [-.3, .5] },
    louis: { yaw: 8, headYaw: 4 + 14 * go, pitch: nod + 16 * dn, roll: -5 * shut, expr: { from: "sad", to: "love", u: .35 * shut }, blink: shut, tear: .8 * on(s, .7, 1.2), look: [lerp(0, .5, go), lerp(.2, 1, dn)], hands: { R: { at: h, pose: open > .5 ? "flat" : "fist", palm: open > .5 ? "down" : undefined, aim: open > .5 ? [.6, .5, .3] : go > .5 ? [.6, .4, .2] : [-.5, -.8, 0], z: .95 } } } } });
  const g = c.men[0].at.handR, sw = 14 * wave(s, .9) * (1 - .5 * go), y = g[1] + 22 + 2600 * fall * fall, cr = PP.crossPendant(fall > 0 ? { x: g[0] + 4, y, k: 430, len: 105, swing: sw, t: s, glow: .4 } : { x: g[0] + 4, y: g[1] + 22, k: 430, len: 105, swing: sw, t: s, glow: .3 * go });
  return stage(S, c.back + c.front.replace(/$/, "") + (y < 2300 ? cr.svg : ""), FP.push(1 + .05 * ez(s / 2.4), [540, 950]));
}
// ================================================================ 22: down with the cross, into the snow at her feet
function s22a(s, t, x) {
  const u = s / 1.733, S = FS.sky("FALL", { t: s, rot: -20 + 46 * u, near: inn(u) * .96 }), k = lerp(1900, 1050, ez(u)), a = -24 + 58 * u, r = a * Math.PI / 180, X = 540 + 26 * wave(s, .55), Y = 800 + 40 * u, up = (d, w) => [X + Math.sin(r) * -d * .2 + w * Math.sin(d / 60 - s * 7), Y - d];
  const cr = PP.crossPendant({ x: X, y: Y, k, ang: a, t: s, glow: .5, chain: [[X - 40, Y - k * .22], up(k * .3, 34), up(k * .22, 26), up(k * .12, 16), [X, Y]] });
  return S.back + S.front + S.light + cr.svg;
}
function s22b(s, t, x) {
  const hit = .24, S = FL.field("SNOWFEET", { t, feet: true, hole: on(s, hit, hit + .08), warm: 1 }), d = [540, 1080], y = lerp(-260, d[1] - 40, inn(s / hit)), sink = on(s, hit, hit + .12, out);
  const cr = PP.crossPendant({ x: d[0] - 6, y: y + 34 * sink, k: 820, ang: lerp(-30, 24, clamp(s / hit)), t: s, glow: .5 * on(s, hit, hit + .1), chain: s < hit ? [[d[0] + 20, y - 190], [d[0] - 20, y - 90], [d[0] - 6, y]] : [[d[0] + 96, d[1] - 12], [d[0] + 62, d[1] - 40], [d[0] + 20, d[1] - 26], [d[0] - 6, d[1] - 6]] });
  return stage(S, cr.svg + burstSnow(s - hit, d[0], d[1] + 10, 130, 5, 22), FP.push(1 + .04 * ez(s / .77), d));
}
// ================================================================ 23: calm
function s23(s, t, x) {
  const sink = on(s, .15, .8), wipe = on(s, 1.0, 1.35) * (1 - on(s, 2.2, 2.6)), sl = lerp(0, 1, on(s, 1.35, 1.6)) - lerp(0, 1, on(s, 1.75, 2.05)), ph = Math.max(0, s - 1.5) * .42;
  const bob = 0;
  return hero({ t: s + 9, z: lerp(1.02, 1.07, s / x.d), speed: .55, wind: [.25, -.1], breath: .7, paddle: { phase: ph, who: BEHIND, a: on(s, 1.4, 1.9), up: .15 * (1 - on(s, 1.4, 1.9)) },
    men: { all: { dy: .05 * sink, expr: { from: "afraid", to: "relief", u: on(s, .1, .6) } }, leon: { dy: .05 * sink, expr: { from: "afraid", to: "laugh", u: on(s, .4, .8) }, shake: .9 * on(s, .6, .9), headYaw: -14, pitch: -6 * on(s, .6, 1) }, tom: { dy: .05 * sink - .22, dx: .12, expr: { from: "afraid", to: "cryLaugh", u: on(s, .4, .9) }, tear: on(s, .8, 1.3) }, pierre: { dy: .05 * sink, blink: on(s, .7, 1), pitch: 8 * on(s, .7, 1), expr: "relief" },
      louis: { dy: .04 * sink, expr: { from: "relief", to: "smile", u: on(s, .6, 1.1) }, look: [-.1, lerp(.2, .5, on(s, 1.6, 2.2))], pitch: lerp(-4, 5, on(s, .5, 1.2)), mouthU: 0, hands: { L: { at: [lerp(365, 380 + 130 * sl, wipe), lerp(1165, 520, wipe)], pose: "flat", aim: [.9, lerp(.45, -.4, wipe), 0], palm: "away", z: 1.0, swing: 60 }, R: { at: [712, 1262], pose: "grip", aim: [-.6, .8, .2] } } } },
    after: (c) => breath(s - .3, ...c.men[0].at.mouth, 300, -.7, 4) + breath(s - .45, c.men[3].at.mouth[0], c.men[3].at.mouth[1], 120, 1, 9) });
}
// ================================================================ 24: he says it.  25: nobody breathes
function s24(s, t, x) {
  const S = FS.sky("CLOSE", { t: t + 3 }), bob = 5 * wave(s, .35), lk = on(s, 0, .35);
  const p = PP.person("louis", { x: 520, y: 800 + bob, k: 430, yaw: 24, headYaw: 30, pitch: lerp(8, 13, lk), roll: 3, pose: "sit", legs: false, t: s + 1, frost: .5, expr: { from: "smile", to: "love", u: on(s, .2, .6) }, look: [lerp(.2, .35, lk), .85], talk: .75 * x.talk("L22", t), light: { from: [760, 1900], col: E.lantern, a: .55 }, rim: E.moonRim });
  return stage(S, p.svg + breath(s - .95, ...p.at.mouth, 380, .8, 6) + FR.glow(800, 1880, 620, E.lantern, .2), FP.push(1 + .05 * ez(s / 2), [520, 860]));
}
const EYES25 = [[905, 640, 100], [770, 470, 62], [985, 860, 72], [880, 1060, 88], [150, 640, 84], [265, 480, 58], [95, 860, 66], [1000, 480, 52], [170, 1070, 74], [60, 500, 46], [930, 1260, 66], [90, 1290, 62], [1020, 1100, 44], [250, 850, 40], [800, 880, 40]];
function s25(s, t, x) {
  const w = on(s, .3, .8), S = FS.sky("CLOSE", { t: 81 }), eyes = EYES25.map(([X, Y, r], i) => ({ x: X, y: Y, r, open: i ? on(s, 1.25 + .045 * i, 1.42 + .045 * i, out) : on(s, .75, 1.0, out), look: [i ? (X > 540 ? -.8 : .2) : lerp(.1, -.85, on(s, 1.1, 1.2)), .45] })), id = FC.uid("hull"), top = [[-160, 560], [60, 440], [330, 400], [560, 392], [800, 372], [1010, 345], [1240, 300], [1240, 2060], [-160, 2060]], d = FR.C(top, true, .5);
  const p = PP.person("leon", { x: 510, y: 810, k: 400, yaw: 6, headYaw: 8, pose: "sit", legs: false, gag: 1, t: 1 + Math.min(s, .5) * 1, idle: 1 - on(s, .2, .5), shake: .8 * (1 - on(s, .15, .4)), expr: { from: "laugh", to: "terror", u: w }, look: [lerp(0, -.75, on(s, .9, 1.02)), .1] });
  return stage(S, `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${CH.barkWall({ t: 1, k: 210, dark: .3, more: eyes })}</g><path d="${FR.O(top.slice(0, 7))}" fill="none" stroke="${INK}" stroke-width="44"/><path d="${FR.O(top.slice(0, 7))}" fill="none" stroke="${M.wood}" stroke-width="26"/><path d="${FR.O(top.slice(0, 7).map(([a, b]) => [a, b - 6]))}" fill="none" stroke="${M.woodL}" stroke-width="6"/>` + p.svg, FP.push(1.01, [510, 850]));
}
// ================================================================ 26: "What did you say?"
function s26(s, t, x) {
  const a = x.at("L23") - x.t0, tk = x.talk("L23", t), op = s < a ? .3 * on(s, 0, a) : Math.max(.3 + .3 * on(s, a, a + .1), .45 + .55 * tk) * (1 - .25 * on(s, a + .85, a + 1.1)), S = FS.sky("AHEAD", { t: 82, moon: false }), up = on(s, .1, .8);
  const m = CH.maw({ t: s + 1, look: [370, 1330], rise: lerp(.5, 1, out(s / .55)), open: op, quiver: tk, eyes: 1, lift: .4 + .6 * on(s, 0, 1) });
  const lo = PP.person("louis", { x: 345, y: 1385, k: 140, yaw: 140, headYaw: 78, pitch: -10 * up, pose: "sit", legs: false, t: s + 1, expr: "terror", look: [.7, -.8], bow: -8 * up, hands: { R: { at: [lerp(520, 575, up), lerp(1610, 1385, up)], pose: "flat", aim: [.3, -1, 0] } } }), le = PP.person("leon", { x: 760, y: 1530, k: 190, yaw: -150, headYaw: -92, pitch: -8 * up, pose: "sit", legs: false, t: s + 1, gag: 1, expr: "terror", look: [-.3, -.8] });
  return stage(S, m.back + lo.svg + le.svg + m.front, FP.push(1 + .06 * ez(s / 2.2), [540, 1000]));
}
// ================================================================ 27: it rolls over, it closes, a mitten
const FALLERS = { louis: { a: [650, 640], b: [600, 1270], k: 98, r: [10, 22], yaw: 10, hands: [[-1.55, -.55], [1.5, -.9]] }, leon: { a: [560, 620], b: [215, 930], k: 92, r: [-20, -38], yaw: 18, hands: [[-1.7, -.2], [1.7, -.5]] }, tom: { a: [460, 610], b: [905, 960], k: 84, r: [20, 40], yaw: -16, hands: [[-1.5, -.8], [1.6, .1]] }, pierre: { a: [380, 600], b: [560, 690], k: 78, r: [0, 118], yaw: 0, hands: [[-1.5, -.4], [1.5, -.8]] } };
const turn = (o, a, [vx, vy], k) => { const r = a * Math.PI / 180; return [o[0] + k * (vx * Math.cos(r) - vy * Math.sin(r)), o[1] + k * (vx * Math.sin(r) + vy * Math.cos(r))]; };
// one man who falls: drawn upright round his own head, the whole man turned
function faller(who, X, Y, k, ang, q, s, o = {}) { const kick = wave(s, 1.9, k / 50), at = (i, sg) => [X + k * (q.hands[i][0] + .16 * kick * sg), Y + k * (q.hands[i][1] - .18 * kick)]; return rot(PP.person(who, { x: X, y: Y, k, yaw: q.yaw, headYaw: q.yaw * .4, pose: "walk", step: .2 + s * 1.3, t: s, gag: who === "leon" ? 1 : undefined, expr: "terror", look: [0, .6], sway: 1, hands: { L: { at: at(0, 1), pose: "flat", palm: "us", aim: [-.5, -1, 0], z: .3 }, R: { at: at(1, -1), pose: "flat", palm: "us", aim: [.5, -1, 0], z: .3 } }, ...o }).svg, ang, X, Y + k * 1.6); }
function s27a(s, t, x) {
  const S = FS.sky("UP", { t: 84, open: true }), r = on(s, 0, .9), c = CH.canoe({ t: s + 1, fit: { seat: "mid", x: 540, y: 640 - 60 * r, k: 40 }, yaw: 70, pitch: -10, D: 34, nose: 4 - 8 * r, roll: 180 * r, eyes: 1, look: [580, 1300], lift: .5 * r });
  let men = ""; for (const w of ["pierre", "tom", "leon", "louis"]) { const q = FALLERS[w], f = clamp((s - .38) / 1.12), g = f * (.45 + .55 * f); if (f <= 0) continue; men += faller(w, lerp(q.a[0], q.b[0], out(f)), lerp(q.a[1], q.b[1], g), q.k * lerp(.45, 1, out(f * 1.3)), lerp(q.r[0], q.r[1], f), q, s); }
  const seated = s < .38 ? c.at.seats.map((q, i) => PP.person(["louis", "leon", "tom", "pierre"][i], { x: q.x, y: q.y, k: q.k, yaw: q.yaw, roll: 180 * r, pose: "sit", legs: false, t: s, gag: i === 1 ? 1 : undefined, expr: "terror" }).front).reverse().join("") : "";
  return stage(S, c.back + seated + c.front + men, FP.push(1 + .03 * s, [540, 900]));
}
const DROP = { louis: [380, 760, 84, 14], leon: [690, 900, 82, -30], tom: [400, 1130, 70, 36], pierre: [665, 1290, 66, -20] };
const upTo = (y, dy, svg) => { const id = FC.uid("up"); return `<clipPath id="${id}"><rect x="-200" y="-200" width="1480" height="${y + 200}"/></clipPath><g transform="translate(0 ${dy.toFixed(1)})"><g clip-path="url(#${id})">${svg}</g></g>`; };
function jaw(side, u, t, art) {      // one half of the shut mouth: bark with its rail and its needles, u 0 = out of the picture, 1 = the two halves have met
  const X = (y) => 540 - side * lerp(760, 0, u) - side * 330 * (1 - u) * Math.sin(Math.PI * clamp((y + 100) / 2100)) * -1 + 13 * Math.sin(y / 170), id = FC.uid("jaw"), Y = [-160, 60, 300, 560, 820, 1080, 1340, 1600, 1840, 2080], ed = Y.map((y) => [X(y), y]), out_ = side > 0 ? -500 : 1580, d = FR.C([...ed, [out_, 2080], [out_, -160]], true, .3), ln = FR.O(ed), sh = (q) => FR.O(ed.map(([a, b]) => [a - side * q, b]));
  let th = ""; for (let i = 0; i < 17; i++) { const y = -70 + i * 122 + (side > 0 ? 0 : 61), x0 = X(y) - side * 14, l = 92 + 46 * hash(i * 3 + side + 5); th += FR.P([[x0, y - 17], [x0 + side * l, y + 12 * (hash(i + 2) - .5)], [x0, y + 17]]); }
  return `<path d="${th}" fill="${M.needle}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${G(`translate(${(-side * 760 * (1 - u)).toFixed(1)} 0)` + (side < 0 ? " translate(1110 -100) scale(-1.12 1.12)" : ""), `<use href="#${art}"/>`)}</g>` + FR.line(ln, INK, 62) + FR.line(ln, M.wood, 44) + FR.line(sh(8), M.woodL, 9) + FR.line(sh(-13), M.woodS, 9);
}
function jaws(u, t) { const id = FC.uid("jaws"), more = [[300, 420, 105], [180, 830, 88], [330, 1130, 76], [170, 1440, 98], [330, 1640, 60]].map(([x, y, r]) => ({ x, y, r, open: 1, look: [.9, 0] })); return `<defs><g id="${id}">${CH.barkWall({ t, k: 230, dark: .3, seed: 2, more })}</g></defs>` + jaw(1, u, t, id) + jaw(-1, u, t, id); }
function s27b(s, t, x) {
  const S = FS.sky("JAWS", { t: 86 }), come = on(s, 0, .6, out), grab = on(s, .8, 1.35), shut = on(s, 1.22, 1.55, inn), jx = s > 1.55 ? 20 * Math.exp(-(s - 1.55) * 13) * Math.cos((s - 1.55) * 62) : 0;
  const c = shut >= 1 ? { back: "", front: "" } : CH.canoe({ t: s + 1, fit: { seat: "mid", x: 540, y: lerp(1500, 1130, come), k: lerp(42, 62, come) }, yaw: 180, pitch: 58, D: 30, open: 1, gape: 1, lift: 1, grab: (i) => clamp(grab * 1.35 - .03 * i), fingers: "front", eyes: 1, look: [540, 960] });
  const wings = shut >= 1 ? "" : upTo(1130, lerp(420, 0, come), CH.maw({ t: s + 1, open: 1, rise: 1, eyes: 1, look: [540, 1100], lift: 0, x: 0, y: -330, k: 1 }).back);      // its torn bow left and right of the moon
  let men = ""; if (shut < 1) for (const [w, [X, Y, k, a]] of Object.entries(DROP).reverse()) { const f = s / 1.55, q = FALLERS[w]; men += faller(w, lerp(X, 540, .3 * inn(f)), lerp(Y - 300, Y + 70, out(f * 1.1) * .7 + f * .3), k * lerp(1.25, .85, f), a * (.4 + f), q, s + 1); }
  return stage(S, FR.glow(540, 620, 1250, M.halo, .42) + G(FP.push(1, [540, 960], jx, 0), wings + c.back + men + c.front + (shut > 0 ? jaws(shut, s) : "")), FP.push(1 + .03 * ez(s / 1.8), [540, 1000]));
}
function s27c(s, t, x) {
  const hit = .25, S = FL.field("SNOWFEET", { t: 87, feet: false, warm: .2, hole: .55 * on(s, hit, hit + .06), snow: 0 }), y = lerp(-240, 1066, inn(s / hit)), fl = [[330, 300, 0], [780, 60, 1]].map(([X, Y, i]) => FR.oval(X + 26 * wave(s, .5, i / 2), Y + 520 * s, 9, 8)).join("");
  return stage(S, FR.mittenDrop({ x: 540, y, k: 2.1, ang: lerp(-130, -62, clamp(s / hit)) }).svg + burstSnow(s - hit, 540, 1130, 150, 8, 18) + `<path d="${fl}" fill="${M.snowL}"/>`);
}
// ================================================================ 29: a year later, frame 0 again
const T29 = 4.6;      // a stretch of its clock in which neither of the big eyes blinks
function s29(s, t, x) {
  const S = FS.sky("ATUS", { t: t, speed: 1, clouds: false }), dr = 9 * s, z = lerp(1, 1.07, s / x.d), us = on(s, 1.2, 1.34), gp = keys(s, [[.5, 0], [1.1, .18], [1.9, .08]]);
  const c = CR.crew({ ...V.grown, t: s + T29, canoe: { ...V.grown.canoe, look: [540, 1100], gape: gp, wind: [.05, .1] }, paddle: { phase: s * .62 }, men: { all: { grown: 1, expr: "stern", idle: 0, look: [0, 0] }, louis: { mouthHand: "L", mouthU: 1, expr: "terror", idle: .4, look: [lerp(-.9, 0, us), lerp(-.3, .05, us)], tear: .6 * on(s, 1.5, 2) } } });
  const bk = (X, Y, w, h, sd) => FS.bank(X, Y, w, h, { seed: sd });      // three banks instead of the nine of the set: a frame stays under 700 KB
  return S.back + bk(60 - dr, 520 - dr, 460, 120, 31) + bk(1010 + dr, 640 - dr * .8, 420, 120, 44) + bk(1000 + dr, 1210, 380, 100, 52) + G(FP.push(z, [540, 1000], 0, 8 * wave(s, .62)), c.svg) + S.front + S.light;
}
// ================================================================ 31: it tears
function s31a(s, t, x) {
  const S = FS.sky("UP", { t: 98, open: true }), sp = on(s, 0, .7, out), f = inn((s - .3) / .9), X = 520 + 170 * f, Y = 800 + 1050 * f, ap = on(s, .32, .95, inn);
  const c = CR.crew({ t: s + 2, canoe: { fit: { seat: "mid", x: X, y: Y, k: 46 }, yaw: 60, pitch: -24, D: 30, nose: 4 - 16 * f, split: sp, gape: .5, wounds: 1, eyes: (e) => 1 - on(s, .15 + .6 * e.u, .22 + .6 * e.u), look: [540, 1600], wind: [.7, -1] }, men: { all: { grown: 1, expr: "stern", idle: 0 } } }), k = c.c.at.px([0, 0, 0]);
  const cut = [[-30, -900], [26, -300], [-34, -190], [30, -110], [-26, -30], [34, 50], [-22, 130], [24, 260], [-20, 900]].map(([a, b]) => [k[0] + a, k[1] + b]), id = FC.uid("tear"), half = (sd) => { const e = sd > 0 ? 3000 : -2000, cl = FC.uid("half"); return `<clipPath id="${cl}"><path d="${FR.P([...cut, [e, k[1] + 900], [e, k[1] - 900]])}"/></clipPath><g transform="translate(${(sd * 120 * ap).toFixed(1)} ${(30 * ap).toFixed(1)}) rotate(${(sd * 34 * ap).toFixed(2)} ${k[0].toFixed(1)} ${k[1].toFixed(1)})"><g clip-path="url(#${cl})"><use href="#${id}"/></g></g>`; };
  const boat = ap <= 0 ? c.svg : `<defs><g id="${id}">${c.svg}</g></defs>` + half(-1) + half(1);
  let spl = ""; for (let i = 0; i < 26; i++) { const a = hash(i + 40) * 6.283, go = clamp(s - .3 * hash(i + 70), 0, 2), v = 260 + 620 * hash(i + 9), px = k[0] + Math.cos(a) * v * out(go), py = 800 + 300 * f + Math.sin(a) * v * out(go) * .8 + 420 * go * go, r = a + s * 7 * (hash(i) - .5), l = (16 + 46 * hash(i * 3)) * clamp(go * 9); if (l < 2) continue; spl += FR.P([[px - Math.cos(r) * l, py - Math.sin(r) * l], [px + Math.sin(r) * 7, py - Math.cos(r) * 7], [px + Math.cos(r) * l, py + Math.sin(r) * l], [px - Math.sin(r) * 6, py + Math.cos(r) * 6]]); }
  const li = on(s, 0, .1) * (1 - on(s, .5, 1)), ray = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283 + .3, r1 = (200 + 330 * hash(i + 3)) * (.6 + .4 * on(s, 0, .3)), w = 9 + 8 * hash(i + 8); return FR.P([[k[0] - Math.sin(a) * w, k[1] + Math.cos(a) * w], [k[0] + Math.cos(a) * r1, k[1] + Math.sin(a) * r1], [k[0] + Math.sin(a) * w, k[1] - Math.cos(a) * w]]); }).join("");
  return stage(S, FR.glow(k[0], k[1], 620, M.silverL, .75 * li) + boat + FR.fill(ray, M.silverL, .85 * li) + FR.glow(k[0], k[1], 230, M.silverL, .9 * li) + `<path d="${spl}" fill="${M.bark}" stroke="${INK}" stroke-width="4"/>` + treeLine(), FP.push(1, [540, 960], 14 * wave(s, 10) * Math.exp(-s * 4), 0));
}
// the wood it falls behind (in front of the canoe)
const treeLine = () => { let o = ""; for (const [X, Y, h, sd] of [[60, 1990, 520, 3], [215, 2010, 420, 5], [360, 2030, 340, 8], [500, 2040, 300, 4], [640, 2035, 350, 9], [775, 2020, 430, 2], [905, 2000, 520, 7], [1040, 1990, 600, 6]]) o += FR.fir({ x: X, y: Y, h, seed: sd, snow: .5 }); return o; };
function s31b(s, t, x) {
  const cr = on(s, 0, 1.0, (u) => u), S = FL.field("BELOW", { t: 99 + s, crash: cr, settle: on(s, .7, 1.25), snow: .3 * (1 - on(s, .8, 1.2)) }), j = s < .5 ? 12 * Math.exp(-s * 7) * Math.cos(s * 55) : 0;
  return stage(S, PP.person("adele", { x: 540, y: 1405, k: 62, yaw: 172, headYaw: 150, year: true, cross: false, pose: "stand", t: Math.min(s, 1.2), idle: 0 }).svg, FP.push(1.01, [540, 960], 0, j));
}
// ================================================================ the board's door
const F = { 1: s1, 2: s2, 3: (s, t, x) => (x.framing === "A" ? s3a : s3b)(t - x.f0, t, x),
  9: (s, t, x) => (x.framing === "A" ? s9a : s9b)(t - x.f0, t, x), 17: (s, t, x) => (x.framing === "A" ? s17a : s17b)(t - x.f0, t, x), 18: (s, t, x) => ({ A: s18a, B: s18b, C: s18c })[x.framing](t - x.f0, t, x), 19: s19, 20: s20, 21: (s, t, x) => (x.framing === "A" ? s21a : s21b)(t - x.f0, t, x), 22: (s, t, x) => (x.framing === "A" ? s22a : s22b)(t - x.f0, t, x), 23: s23, 24: s24, 25: s25, 26: s26,
  27: (s, t, x) => ({ A: s27a, B: s27b, C: s27c })[x.framing](t - x.f0, t, x), 29: s29, 31: (s, t, x) => (x.framing === "A" ? s31a : s31b)(t - x.f0, t, x) };
export const HAS = Object.keys(F).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return F[shot](x.s, t, x); }
