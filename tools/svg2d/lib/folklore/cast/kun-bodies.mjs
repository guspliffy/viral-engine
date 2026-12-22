// The Kuntilanak: THE BODIES of the girl, Mama and the ghost, and how they hold each other (K2, 21 Dec 2026). Every part is a curve typed off key-I1 / I5 / I8.try1 / I9 / the sheet.
// ============================== USAGE ==============================
//   import { girlBody, mamaBody, ghostBody, neckHold, neckClose, walkRoot, ease } from "./kun-bodies.mjs";
//   KU.mood() and KU.resetIds() first in every frame. k = px per hh (MAMA's head). All positions screen px.
//   const b = girlBody(pose, st) | mamaBody(pose, st) | ghostBody(pose, st)  -> { back, front, hands, handsUnder, at, parts: { nearHand, farHand, nearArm, farArm } (for layer orders of your own) }
//     at = { headAt: { x, y, k, yaw, roll, pitch } (spread it into girlHead / kunHead: k is already the right one for her), neck, nape, chest, lap, handL, handR (grip points; L / R = screen left / right arm... see near / far), hands: { near, far }, miss: { near, far } px }
//   DRAW ORDER one person: head.back, b.back, b.front, head.front, b.hands.   b.handsUnder (fingers that go behind the held thing) before the other person.
//   Every u, rub, snatch is LINEAR time 0..1: the body eases it (combing's stroke and lift are used as given).
//   st (all optional but x, y, k):
//     x, y       the pose's own point: the floor under the body (kneel, sit, stand, walk ...) or the base of the neck (bust poses)
//     flip       true = mirrored (faces screen left)
//     lean deg (+ = forward), twist -1..1 (shoulders turn), sh 0..1 (shoulders up), breath (0 = off, default 1), t, seed (breath + cloth), sway deg (cloth hems, from your own lag)
//     light 1 | -1 (lamp on screen right / left), rim colour | null (4 px lamp edge), skinGrey 0..1 (hands and neck, Mama)
//     knees      girl bust: true | { at: [x, y] floor point the knees keep, split: true (only in parts.low, not in front) } = her kneeling skirt.   lap: true (Mama bust) = her sarong and lap under the blouse
//     near, far  what each arm does ("near" = the arm closer to the camera): { pose, grip: [x, y] | wrist: [x, y], ang, follow 0..1 (hand turns with the forearm), u, to, bend 1 | -1, l: [upper, fore], nails 0..1, hold: "comb" | "nail", hide: true, top: true (this near hand goes over the head: it is in b.hands; else the near hand of kneel / bust / walk / kneelBehind is already in b.front) }
//                left out = the pose's own rest position from the key; `grip` puts the pinch point / thumb pad exactly there.
//   GIRL poses   kneel (key-I1) | bust | wall { rub 0..1 } | stand (fist + nail) | step { phase } | tiptoe { phase } | corner { turn -1..1 } | hug { u } | hugBehind { u } | sitFront (last frame)
//   MAMA poses   sit (key-I1) | bust | back | reachBack { u 0 lap .. 1 at the nail, snatch 0..1, wrist: [x, y] } | bent { phase } | standBack | kneelBehind (key-I9) | combing { stroke 0 top .. 1 end, lift 0..1 (the comb off the hair on the way back up) }
//   GHOST poses  rise { u, dist hh } | hang | drop { u } | bend { u } | embrace { u, back: [x, y] (the girl's back) }: draw handsUnder, then the girl, then hands
//                sink 0..1 (bend, embrace): she comes down, the gown pools on the floor. bendDeg = how far the spine bends (46)
//   walkRoot(phase) hh the walkers move forward (they do it themselves: st.x is where phase 0 stood; both use one phase). stepPhase(t, [t0, t1, t2]) = phase from three step start times.
//   WHOLE PAIRS, heads and nail included, contact already right -> { svg, miss, N, b1, H1, b2, H2 } (b1 = the held one). Every body / head option can be passed through { girl, mama, gh (girl's head), mh (Mama's head), hold (neckHold's o) }:
//     duoSit (1, 12, 13) | duoSwap { pose: "kneelBehind" (33) | "combing" (30: no nail unless hold.show; give mama.near { top: true }) } | duoWalk { phase } (16) | duoHug { u (she bends and closes), hug 0..1 (the girl's arms) } (28).   x, y = floor point of the held one (duoHug: of the ghost)
//   neckHold(mode, o) and neckClose(o): headers beside them, at the end of this file.
// ===================================================================
import * as KU from "../../legend-kun-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { hand, wristFor, natural, arm, comb, skinOf, path, sample, tubePts, ink, taperLine, motif, motifDefs, mixc, f1, SIZE } from "./kun-hands.mjs";
import { nail } from "./kun-nail.mjs";
import { lock } from "./kun-hair.mjs";
import { girlHead, kunHead } from "./kun-heads.mjs";
const { M, E, clamp, lerp, hash } = KU, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a));
const over = (u, amt = 0.08) => { u = clamp(u); return ease(u) + amt * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)) * (1 - 0); };
const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

// ---------- the rig: key px (941 wide key) -> warps -> screen
function rig(U, org, st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, s = k / U, w = Math.max(3.5, 0.026 * k);
  const W = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return q; };
  const T = (p) => { const q = W(p); return [st.x + (q[0] - org[0]) * s * f, st.y + (q[1] - org[1]) * s, ...(p[2] ? [1] : [])]; };
  const P = (L) => L.map(T), px = (v) => v * s;
  const rot = (p) => { const a = W(p), b = W([p[0], p[1] - 4]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; };
  const mot = (kind, x, y, ang, size, col, op) => { const q = T([x, y]); return motif(kind, q[0], q[1], (ang + rot([x, y])) * f, size * s, col, op); };
  const line = (L, ww = w * 0.7, o = {}) => taperLine(P(L), ww, o);
  const band = (L, wd, col, op = 1) => `<path d="${path(P(L), false)}" fill="none" stroke="${col}" stroke-width="${f1(wd * s)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const beads = (L, wd, gap, col) => `<path d="${path(P(L), false)}" fill="none" stroke="${col}" stroke-width="${f1(wd * s)}" stroke-linecap="round" stroke-dasharray="0.1 ${f1(gap * s)}"/>`;
  return { k, f, s, w, T, P, px, mot, line, band, beads, rot, lt: (st.light ?? 1), st };
}
const leanW = (px, py, h, deg) => { const a0 = deg * D; return ([x, y]) => { const u = ss(0, 1, (py - y) / h), a = a0 * u; if (!a) return [x, y]; const dx = x - px, dy = y - py, c = Math.cos(a), s = Math.sin(a); return [px + dx * c - dy * s, py + dx * s + dy * c]; }; };
const chestW = (cx, cy, r, st, amp = 3.2) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1) * 1.7) * amp, sh = (st.sh ?? 0) * 16, tw = (st.twist ?? 0); return ([x, y]) => { const v = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r)); return [x + (x - cx) * v * b * 0.006 + tw * 9 * v, y - (b + sh) * v]; }; };
const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * 1.6 + amp * Math.sin(TAU * (st.t ?? 0) / 4.1 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h) * 3, y]; };
// a painted form: fill, a hand-cut shadow side away from the lamp, what lies on it, the lamp's rim, the ink
function form(R, L, fill, shade, inside = "", o = {}) {
  const pts = o.raw ? L : R.P(L), id = KU.uid("b"), q = o.sh ?? 0.055, u = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, st = `fill="none" stroke="${E.ink}" stroke-width="${f1(o.w ?? R.w)}" stroke-linejoin="round"`, sw = R.w * 0.22;
  let s = `<defs><path id="${id}" d="${path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + u(0, 0, `fill="${shade ? mixc(fill, shade, o.so ?? 0.5) : fill}"`) + `<g clip-path="url(#${id}c)">` + (shade ? u(q * R.k * R.lt, -q * 0.6 * R.k, `fill="${fill}"`) : "") + inside;
  if (R.st.rim && o.rim !== 0) s += `<path d="${path(pts)}${"M-9000,-9000H9000V9000H-9000Z"}" fill-rule="evenodd" transform="translate(${f1(-0.028 * R.k * R.lt)} ${f1(0.012 * R.k)})" fill="${R.st.rim}" opacity="0.8"/>`;
  return s + `</g>` + (o.ink === 0 ? "" : o.open ? ink(path(pts.slice(o.open[0], o.open[1]), false), o.w ?? R.w) : u(0, 0, st) + u(sw, sw, st));
}
// hem lobes along corner points (key px): corners stay sharp, each lobe hangs by d
function lobes(C, d, out = 1) { const r = []; C.forEach((c, i) => { r.push([c[0], c[1], 1]); const n = C[i + 1]; if (!n) return; const dx = n[0] - c[0], dy = n[1] - c[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * out, ny = dx / l * out; for (const v of [0.25, 0.5, 0.75]) r.push([c[0] + dx * v + nx * d * (v === 0.5 ? 1 : 0.8), c[1] + dy * v + ny * d * (v === 0.5 ? 1 : 0.8)]); }); return r; }
const lace = (R, L, inw, col, op = 0.85) => { const b = L.map((p) => [p[0] + inw[0], p[1] + inw[1], p[2]]); return `<path d="${path(R.P([...L, ...b.reverse()]))}" fill="${col}" opacity="${op}"/>`; };
const along = (R, L, n, kind, size, col, ang = 0) => { const C = sample(L, 6); let s = ""; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * (C.length - 1), j = Math.min(C.length - 2, Math.floor(u)), p = mid(C[j], C[j + 1], u - j); s += R.mot(kind, p[0], p[1], ang, size * (0.85 + 0.3 * hash(i * 3.1 + n)), col); } return s; };

// ---------- arms and hands. d = the pose's own arm (key px): { S, W, l: [upper, fore] key px, bend, pose, ang }; o = the scene's wish (screen px)
function limb(R, U, who, size, sleeve, d, o = {}, opt = {}) {
  if (o.hide || d.hide) return null;
  const c = { ...d, ...o }, k = R.k, S = R.T(d.S), side = (c.side ?? 1) * R.f, pose = c.pose ?? "relax", scale = opt.scale ?? 1, l = (o.l ?? d.l.map((v) => v / U)), sk = opt.skin ?? skinOf(size === "ghost" ? 1 : 0);
  let ang = (c.ang ?? 0) * (o.ang !== undefined ? 1 : R.f), dir = null, A = null, W = null, want = null; const base = { k, size, side, u: c.u, to: c.to, scale };
  const follow = c.follow ?? (c.ang !== undefined && o.ang === undefined && d.ang !== undefined ? 0 : 1);
  for (let i = 0; i < 4; i++) {
    want = o.grip ? wristFor(pose, { ...base, by: c.by, grip: o.grip, ang }) : o.wrist ?? R.T(d.W);
    A = arm({ from: S, to: want, bend: (o.bend ?? d.bend ?? 1) * (o.bend !== undefined ? 1 : R.f), k, size, l, sleeve, skin: sk, light: R.lt, owner: i === 3 && who, far: opt.far, sway: (R.st.sway ?? 0) * 0.02, hang: c.hang, drape: c.drape, w: opt.w, lw: R.w, elbow: c.elbow, holding: !!c.hold, fore: Math.min(1, (l[0] + l[1]) / (opt.full ?? (l[0] + l[1]))) });
    W = A.wrist; dir = A.dir; if (i === 3) break;
    let e = dir - natural(pose, { side, to: c.to, u: c.u }) - ang; e = ((e + 540) % 360 + 360) % 360 - 180;
    const lim = c.bendMax ?? 50, tgt = Math.abs(e) > lim ? e - Math.sign(e) * lim : 0; ang += follow === 1 && o.ang === undefined ? (o.grip ? tgt : e) : tgt;   // a hand on a target keeps its pose; the wrist bends up to lim
  }
  const h = hand(pose, { ...base, x: W[0], y: W[1], ang, skin: sk, nails: c.nails ?? opt.nails, fdir: dir, stub: A.stub, owner: who, holds: c.hold, touch: c.touch, w: R.w * 0.92, detail: c.detail });
  let held = "", heldB = "";
  if (c.hold === "comb") { const a = c.combAng ?? (R.f > 0 ? -50 : -130) + (ang - (d.ang ?? 0) * R.f) * 1; held = comb(h.at.grip[0], h.at.grip[1], a, k * (size === "child" ? 0.98 : 1)); if (R.f < 0) { const g = h.at.grip; held = `<g transform="translate(${f1(2 * g[0])} 0) scale(-1 1)">${comb(g[0], g[1], c.combAng ?? -50, k)}</g>`; } }
  if (c.hold === "nail") heldB = nail({ x: h.at.grip[0], y: h.at.grip[1], ang: c.nailAng ?? -90, k: k * 0.78, loose: true, small: false, bent: 0, moon: c.moon, glint: c.glint }).svg;
  return { arm: A.svg, under: h.under, over: heldB + held + h.over, at: h.at, dir, miss: Math.hypot(W[0] - want[0], W[1] - want[1]), elbow: A.elbow };
}
const both = (Bk, F, near, far, at, extra = {}) => ({ back: motifDefs() + Bk, front: F + (extra.low ? (near?.under ?? "") + (near?.over ?? "") : ""), hands: (extra.handsPre ?? "") + (far?.inHands ? far.over : "") + (extra.low ? "" : near?.over ?? ""), handsUnder: (far?.under ?? "") + (extra.low ? "" : near?.under ?? ""), at: { ...at, handNear: near?.at, handFar: far?.at, miss: { near: near?.miss ?? 0, far: far?.miss ?? 0 } }, parts: { nearHand: (near?.under ?? "") + (near?.over ?? ""), farHand: (far?.under ?? "") + (far?.over ?? ""), nearArm: near?.arm ?? "", farArm: far?.arm ?? "" } });

// ---------- cloths (key px lists)
const GIRLW = (R) => ({ f: M.blo, d: M.bloD, p: M.bloPat });
const ferns = (R, L, col = M.sarPat) => L.map(([x, y, a, z]) => R.mot("fern", x, y, a, z, col)).join("");
function diamonds(R, F, col = M.gsarPat) { return F.map(([x, y, a = 0, z = 34]) => R.mot("flower", x, y, a, z, col)).join(""); }
function neckForm(R, sk, L, o = {}) { const S = `<path d="${path(R.P(o.shadow))}" fill="${sk.s}" opacity="0.55"/>`; return form(R, L, sk.f, null, S, { ink: 0, rim: 0 }) + (o.lines ?? []).map((l) => ink(path(R.P(l), false), R.w)).join(""); }

// =====================================================================================================================================
// THE GIRL
// =====================================================================================================================================
// torso, 3/4 to the right (key-I1): everything above the waist; org etc. from the caller's rig
function girlTorso34(R, sk) {
  const hem = lobes([[121, 1187], [157, 1210], [205, 1222], [253, 1214], [297, 1192]], 8, -1);
  const blouse = [[268, 926], [238, 934], [214, 948], [198, 975], [188, 1040], [180, 1095], [166, 1130], [142, 1158], ...hem.map((p) => p), [309, 1170], [303, 1150], [309, 1118], [324, 1086], [344, 1040], [354, 996], [349, 962], [327, 942, 1], [318, 966], [312, 972, 1], [292, 956], [274, 936]];
  const neck = neckForm(R, sk, [[284, 872], [281, 898], [268, 929], [282, 948], [313, 976], [321, 955], [330, 924], [334, 880]], { shadow: [[270, 860], [345, 860], [338, 916], [322, 936], [306, 918], [290, 896]], lines: [[[282, 890], [279, 906], [267, 930]], [[331, 912], [325, 938], [314, 970]]] });
  const inside = `<path d="${path(R.P([[312, 970], [313, 1010], [303, 1085], [285, 1140], [283, 1200], [330, 1180], [360, 1000], [340, 940]]))}" fill="${M.bloD}" opacity="0.28"/>` + `<path d="${path(R.P([[212, 1080], [262, 1068], [232, 1130], [205, 1150]]))}" fill="${M.bloD}" opacity="0.6"/>` +
    R.mot("neck", 292, 987, 0, 62, M.bloPat) + R.mot("neck", 335, 987, 6, 58, M.bloPat) + lace(R, hem, [2, -9], M.bloPat, 0.55) + along(R, [[142, 1188], [175, 1206], [212, 1209], [250, 1200], [285, 1184]], 7, "dot", 11, M.bloPat) +
    R.line([[312, 972], [312, 1012], [303, 1080], [286, 1140], [283, 1188]], R.w * 0.55, { col: mixc(M.bloD, E.ink, 0.45) }) + R.line([[190, 1156], [230, 1150], [286, 1140], [306, 1152]], R.w * 0.5, { col: mixc(M.bloD, E.ink, 0.35) }) + R.line([[346, 978], [340, 1008], [334, 1036]], R.w * 0.6);
  return { neck, blouse: form(R, blouse, M.blo, M.bloD, inside, { so: 0.42 }) };
}
const GS34 = { near: { S: [238, 992], W: [262, 1206], l: [180, 138], bend: 1, pose: "holdComb", ang: 8, hold: "comb" }, far: { S: [338, 990], W: [409, 981], l: [150, 140], bend: 1, pose: "pinch", ang: 0 } };
function kneelSkirt(R) {
  const up = [[132, 1184], [115, 1225], [106, 1275], [112, 1322], [130, 1352], [158, 1385], [205, 1414], [240, 1432], [300, 1444], [352, 1440], [372, 1400], [368, 1340], [348, 1285], [322, 1235], [298, 1184]];
  const low = [[130, 1358], [112, 1392], [101, 1436], [102, 1474], [116, 1486], [180, 1491], [260, 1494], [330, 1492], [364, 1480], [378, 1446], [372, 1400], [300, 1380], [200, 1370]];
  const F = [[138, 1262], [200, 1246], [235, 1280], [168, 1297], [138, 1346], [196, 1344], [255, 1340], [228, 1392], [168, 1390], [296, 1262], [332, 1290], [310, 1318], [345, 1345], [290, 1398], [322, 1386], [282, 1290], [355, 1400]], G = [[142, 1424], [196, 1436], [252, 1454], [124, 1466], [180, 1477], [288, 1466], [330, 1452], [226, 1482], [346, 1478]];
  const foot = [[134, 1372], [112, 1352], [90, 1354], [76, 1384], [54, 1412], [40, 1444], [44, 1460], [62, 1462], [84, 1460], [106, 1442], [124, 1410]], sk = skinOf(0);
  return form(R, foot, sk.f, sk.s, R.line([[44, 1448], [54, 1444], [60, 1448]], R.w * 0.4, { col: sk.s }) + R.line([[88, 1372], [80, 1396], [64, 1420]], R.w * 0.45, { col: sk.s }), {}) +
    form(R, low, M.gsar, M.gsarD, diamonds(R, G) + R.line([[150, 1420], [185, 1452], [240, 1478]], R.w * 0.6), {}) +
    form(R, up, M.gsar, M.gsarD, diamonds(R, F) + R.line([[262, 1228], [282, 1290], [288, 1360], [284, 1420]], R.w * 0.75) + R.line([[285, 1240], [312, 1290], [330, 1350]], R.w * 0.5) + [[[200, 1225], [165, 1290], [135, 1335]], [[250, 1230], [215, 1320], [185, 1390]]].map((l) => R.line(l, R.w * 0.32, { col: M.gsarD })).join("") + `<path d="${path(R.P([[150, 1190], [300, 1180], [312, 1212], [262, 1238], [200, 1240], [140, 1222]]))}" fill="${M.gsarD}" opacity="0.55"/>`, { open: [3, 15] }) + ink(path(R.P(up.slice(0, 5)), false), R.w);
}
// torso from the front (key-I8); back = true: from behind
function girlFront(R, sk, back) {
  const hem = lobes([[332, 1383], [372, 1386], [418, 1384], [468, 1372], [516, 1382], [552, 1382], [584, 1374]], 9, -1).filter((p, i) => !(back && i === 99));
  const blouse = [[424, 1012], [396, 1026], [356, 1042], [336, 1066], [346, 1120], [360, 1170], [364, 1230], [352, 1310], ...hem, [566, 1300], [552, 1230], [552, 1168], [574, 1110], [590, 1066], [570, 1042], [536, 1024], [512, 1012], [502, 1022], [468, back ? 1020 : 1046, back ? 0 : 1], [434, 1022]];
  const neck = neckForm(R, sk, [[438, 960], [437, 1000], [428, 1018], [446, 1034], [468, 1052], [490, 1034], [508, 1018], [499, 1000], [498, 960]], { shadow: [[430, 950], [506, 950], [500, 992], [470, 1012], [438, 994]], lines: [[[438, 975], [437, 1000], [427, 1018]], [[498, 975], [499, 1000], [509, 1018]]] });
  const inside = (back ? R.line([[468, 1090], [470, 1180], [466, 1290]], R.w * 0.32, { col: M.bloD }) + [[430, 1130], [506, 1130], [420, 1230], [512, 1230], [468, 1180], [468, 1300], [390, 1330], [546, 1330]].map(([x, y]) => R.mot("flower", x, y, 0, 36, M.bloPat, 0.8)).join("")
    : R.line([[468, 1048], [470, 1160], [472, 1270], [471, 1366]], R.w * 0.62, { col: mixc(M.bloD, E.ink, 0.45) }) + R.mot("neck", 432, 1092, 0, 70, M.bloPat) + R.mot("neck", 506, 1092, 0, 70, M.bloPat) + [[438, 1225], [498, 1200], [508, 1280], [438, 1282], [376, 1340], [440, 1338], [538, 1336]].map(([x, y]) => R.mot("flower", x, y, 0, 36, M.bloPat, 0.85)).join("") + R.line([[424, 1012], [430, 1032], [456, 1044]], R.w * 0.5, { col: mixc(M.bloD, E.ink, 0.45) }) + R.line([[512, 1012], [506, 1032], [482, 1044]], R.w * 0.5, { col: mixc(M.bloD, E.ink, 0.45) })) + lace(R, hem, [0, -10], M.bloPat, 0.6) +
    `<path d="${path(R.P([[352, 1120], [384, 1160], [392, 1260], [372, 1360], [330, 1390], [340, 1200]]))}" fill="${M.bloD}" opacity="0.4"/>`;
  return { neck, blouse: form(R, blouse, M.blo, M.bloD, inside, { so: 0.38 }) };
}
const GSF = { near: { S: [352, 1088], W: [350, 1448], l: [195, 168], bend: 1, pose: "relax", ang: 90 }, far: { S: [576, 1088], W: [588, 1448], l: [195, 168], bend: -1, pose: "relax", side: -1, ang: -90 } };
function footSide(R, a, dir, pitch, sk, sz, o = {}) {   // a = ankle [x, y] screen; pitch + = heel up
  const L = [[-0.075, -0.3], [0.08, -0.3], [0.075, -0.08], [0.15, -0.01], [0.32, 0.06], [0.44, 0.1], [0.47, 0.14], [0.44, 0.175], [0.2, 0.18], [-0.04, 0.18], [-0.12, 0.14], [-0.12, 0.04], [-0.075, -0.06]], c = Math.cos(pitch * D), s = Math.sin(pitch * D), ball = [0.3, 0.17];
  const T = ([x, y]) => { const leg = y < -0.2, dx = x - ball[0], dy = y - ball[1], q = pitch && !leg ? [ball[0] + dx * c - dy * s, ball[1] + dx * s + dy * c] : pitch ? [ball[0] + (0 - ball[0]) * c - (0 - ball[1]) * s + x, ball[1] + (0 - ball[0]) * s + (0 - ball[1]) * c + y] : [x, y]; return [a[0] + q[0] * sz * dir, a[1] + q[1] * sz]; };
  const toes = [0.36, 0.4].map((x, i) => taperLine([T([x, 0.085 + i * 0.02]), T([x + 0.03, 0.12]), T([x + 0.025, 0.15])], R.w * 0.45)).join("");
  return form(R, L.map(T), sk.f, sk.s, "", { raw: true }) + toes;
}
export const STRIDE = 0.95;
export const walkRoot = (phase, s = STRIDE) => { const p = Math.max(0, phase), i = Math.floor(p); return (i + ease(p - i)) * s; };
export const stepPhase = (t, starts, dur = 0.75) => starts.reduce((a, s) => a + clamp((t - s) / dur), 0);
// two feet that stay where they stand: phase n..n+1 = one foot swings from one stride behind to one ahead
function gait(phase, s = STRIDE) {
  const p = Math.max(0, phase), i = Math.floor(p), u = p - i, R0 = walkRoot(p, s), at = (j, n) => (n % 2 === j ? 0 : 0);   // eslint-disable-line
  const stand = (foot, n) => { let x = foot === 0 ? -s / 2 : s / 2; for (let m = 0; m < n; m++) if (m % 2 === foot) x += 2 * s; return x; };
  return [0, 1].map((foot) => { const swing = i % 2 === foot && u > 0, a = stand(foot, i), b = swing ? a + 2 * s * ease(clamp(u * 1.08)) : a; return { x: b - R0, lift: swing ? 0.13 * Math.sin(Math.PI * clamp(u * 1.08)) : 0, swing, u: swing ? u : 0, back: b - R0 < 0 }; });
}
// one foot's roll: flat under the weight, the heel comes up as the body moves past it, it swings through and lands flat (deg, for footSide)
const heel = (f, s, up) => (f.swing ? lerp(up, 0, ease(clamp(f.u * 1.15))) - 9 * Math.sin(Math.PI * clamp((f.u - 0.55) / 0.45)) : up * ease(clamp((0.08 * s - f.x) / (0.58 * s))));
function walkSkirt(R, waistL, waistR, hip, knee, feet, hemY, floorY, col, o) {   // screen-side skirt over two feet; all in key px of the rig, feet[i].x in hh
  const U = o.U, xs = feet.map((f) => o.cx + f.x * U * 1), lo = Math.min(...xs), hi = Math.max(...xs), mg = 0.2 * U, sw = feet.find((f) => f.swing), drag = sw ? Math.sin(Math.PI * sw.u) : 0;   // drag: the cloth hangs behind the moving hips
  const hemL = [lo - mg * (o.mL ?? 1.15) - (o.trail ?? 0) * U * drag, hemY - 0.02 * U - (feet.find((f) => f.back)?.lift ?? 0) * U * 0.3 - (o.trail ?? 0) * U * drag * 0.12, 1], hemR = [hi + mg * (o.mR ?? 0.95), hemY + 0.05 * U, 1], kn = knee + (feet[0].swing || feet[1].swing ? 0.05 * U : 0);
  return [waistL, [lerp(waistL[0], hemL[0], 0.28) + hip[0], lerp(waistL[1], hemY, 0.3)], [lerp(waistL[0], hemL[0], 0.66) + hip[0] * 0.4, lerp(waistL[1], hemY, 0.7)], hemL, [lerp(hemL[0], hemR[0], 0.3), hemY + 0.09 * U], [lerp(hemL[0], hemR[0], 0.68), hemY + 0.11 * U], hemR, [Math.max(hemR[0] + 0.02 * U, kn), lerp(waistR[1], hemY, 0.62)], [kn, lerp(waistR[1], hemY, 0.36)], waistR];
}
const fig = (R, U, cfg, st, sk, lw = {}) => ({ near: limb(R, U, cfg.who + ".near", cfg.size, cfg.sleeve, cfg.near, st.near, { skin: sk, nails: st.nails, full: cfg.full, scale: cfg.hand }), far: limb(R, U, cfg.who + ".far", cfg.size, cfg.sleeve, cfg.far, st.far, { skin: sk, nails: st.nails, far: true, full: cfg.full, scale: cfg.hand }) });

export function girlBody(pose, st) {
  const sk = skinOf(0), C = { who: "girl", size: "child", sleeve: "blo", full: 1.36 };
  const K = 0.88 * st.k, LH = 0.75 * K;   // LH: a life-size head for the leg log (this look's heads are a third larger)
  if (pose === "kneel" || pose === "bust" || pose === "step" || pose === "tiptoe" || pose === "hug") {
    const U = 262, walk = pose === "step" || pose === "tiptoe" || pose === "hug", tip = pose !== "step", phase = st.phase ?? 0, g = walk ? gait(phase, st.stride ?? STRIDE) : null, bob = walk ? (pose === "tiptoe" ? 0.058 : 0.03) * U * Math.sin(Math.PI * (phase % 1)) + (tip ? 0.1 * U : 0) - (st.sink ?? 0) * U : 0;   // sink (hh): the knees give, hips and all above go down over the standing feet
    const wy = 1192, floor = walk ? wy + 2.12 * U : 1492, lean = (st.lean ?? 0) + (pose === "tiptoe" ? 27 : pose === "step" ? 3 : pose === "hug" ? 8 : 0) + (st.breath ?? 1) * 0.5 * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1));
    const warps = [chestW(270, 985, 95, st), leanW(215, wy + 10, 170, lean), ([x, y]) => [x, y - bob * ss(floor, wy, y) * 0 - (walk ? bob : 0) * (y < wy + 60 ? 1 : 0)]];
    const org = pose === "bust" ? [292, 950] : [walk ? 228 : 222, floor], s2 = walk ? { ...st, x: st.x + walkRoot(phase, st.stride ?? STRIDE) * st.k * (st.flip ? -1 : 1) } : st, R = rig(U, org, s2, warps), R0 = rig(U, org, s2, [swayW(wy, 2 * U, st, 1.2)]);
    const cfg = { ...C, near: { ...GS34.near }, far: { ...GS34.far } };
    if (walk) { cfg.near = { ...cfg.near, S: [238, 992], W: [186, 1290], l: [186, 162], bend: -1 * -1, pose: "relax", ang: 80, hold: undefined }; cfg.far = { ...cfg.far, W: [400, 1312 + (st.sink ?? 0) * U * 0.8], l: [186, 162], bend: 1, pose: "relax", ang: 76 }; }
    if (pose === "hug") { const u = ease(st.u ?? 1); cfg.near = { ...cfg.near, W: [lerp(300, 470, u), lerp(1180, 850, u)], pose: "close", bend: 1, ang: -30 }; cfg.far = { ...cfg.far, W: [lerp(380, 500, u), lerp(1150, 820, u)], pose: "close", bend: 1, ang: -30 }; }
    const L = fig(R, U, cfg, st, sk), B = girlTorso34(R, sk); let low = "", kn = "";
    if (pose === "kneel") low = kneelSkirt(R0);
    if (pose === "bust" && st.knees) {   // the kneeling half of key-I1 under the bust: the waist moves with her, the knees stay at knees.at (screen px on the floor; left out = straight under her)
      const s1 = st.k / U, f1x = st.flip ? -1 : 1, q = st.knees.at, ax = q ? ((q[0] - st.x) / s1) * f1x + org[0] - 222 : 0, ay = q ? (q[1] - st.y) / s1 + org[1] - floor : 0;
      kn = kneelSkirt(rig(U, org, st, [([x, y]) => { const v = clamp((y - wy) / (floor - wy)); return [x + ax * ease(v), y + ay * v]; }])); if (!st.knees.split) low = kn;
    }
    if (walk) {
      const Sk = walkSkirt(R0, [138, 1186 - bob], [306, 1180 - bob], [-16 - 50 * (st.sink ?? 0), 0], 338 + 90 * (st.sink ?? 0), g, floor - 0.42 * U, floor, null, { U, cx: 228, ...(pose === "tiptoe" ? { mL: 1.35, mR: 0.05, trail: 0.3 } : {}) });
      const ft = g.map((f, i) => { const p = R0.T([228 + f.x * U - 0.12 * U, floor - 0.145 * U - f.lift * U]), pitch = pose === "tiptoe" ? 5 + heel(f, st.stride ?? STRIDE, 36) : tip ? 32 : f.swing ? 26 * Math.sin(Math.PI * Math.min(1, f.u * 1.2)) : f.back && phase > 0 ? 10 : 0; const a = [p[0], p[1]]; logLeg({ owner: `girl.${i ? "R" : "L"}`, fig: "girl", hip: R0.T([222, 1250]), knee: R0.T([222 + f.x * U * 0.5 + 30, 1470]), ankle: a, heel: [a[0] - 0.1 * st.k * R.f, a[1] + 0.1 * st.k], toe: [a[0] + 0.36 * st.k * R.f, R0.T([0, floor - f.lift * U])[1]], k: 1, headH: LH, fwd: [R.f, 0], planted: !f.swing, pelvis: R0.T([222, 1250]) }); return { i, s: footSide(R0, a, R.f, pitch, sk, 0.78 * st.k) }; });
      const Fl = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const v = (r + 0.6) / 6, a = lerp(lerp(138, Sk[3][0], v), lerp(306, Sk[6][0], v), (c + (r % 2 ? 0.2 : 0.7)) / 4.7); Fl.push([a, lerp(1215, floor - 0.42 * U, v), lerp(6, -8, c / 4), 34]); }
      low = ft[0].s + ft[1].s + form(R0, Sk, M.gsar, M.gsarD, diamonds(R0, Fl) + R0.line([[258, 1200], [mid(Sk[3], Sk[6], 0.62)[0], 1420], [mid(Sk[3], Sk[6], 0.6)[0], floor - 0.34 * U]], R.w * 0.7) + R0.line([[285, 1200], [mid(Sk[3], Sk[6], 0.8)[0], 1400], [mid(Sk[3], Sk[6], 0.74)[0], floor - 0.5 * U]], R.w * 0.45) + `<path d="${path(R0.P([[130, 1180], [310, 1176], [316, 1212], [262, 1236], [190, 1238], [130, 1216]]))}" fill="${M.gsarD}" opacity="0.5"/>`);
    }
    const hd = R.T(pose === "tiptoe" ? [288, 798] : [316, 800]), nk = R.T([300, 935]), at = { neck: nk, headAt: { x: hd[0], y: hd[1], k: K, yaw: 35 * R.f, roll: R.rot([316, 800]) * R.f * 0.55, pitch: 0 }, nape: R.T([272, 905]), chest: R.T([300, 1050]), lap: R.T([330, 1230]), back: R.T([190, 1060]) };
    if (L.far) L.far.inHands = true;
    const Z = both((L.far?.arm ?? ""), low + B.neck + B.blouse + (L.near?.arm ?? ""), L.near, L.far, at, { low: !st.near?.top && pose !== "hug" }); Z.parts.low = kn; Z.at.nearElbow = L.near?.elbow; return Z;
  }
  if (pose === "stand" || pose === "wall" || pose === "hugBehind" || pose === "front") {
    const U = 298, back = pose === "hugBehind", floor = 2072, u = ease(st.u ?? 1), rub = st.rub ?? 0, rs = Math.sin(TAU * (st.t ?? 0) * 1.3);
    const R = rig(U, [468, floor], st, [chestW(468, 1080, 140, st), leanW(468, 1390, 300, (st.lean ?? 0) + 0.6 * Math.sin(TAU * (st.t ?? 0) / 5.3 + (st.seed ?? 1)))]), R0 = rig(U, [468, floor], st, [swayW(1400, 600, st, 0.8)]);
    let rubArm = null; const cfg = { ...C, near: { ...GSF.near }, far: { ...GSF.far } };
    if (pose === "stand") cfg.near = { ...cfg.near, S: [352, 1086], W: [430, 1158], l: [195, 172], bend: 1, pose: "fist", ang: 0, hold: "nail" };
    if (pose === "wall") { cfg.near = { ...cfg.near, W: [322, 1396], l: [195, 160], bend: 1, pose: "fist", side: 1, ang: 128 }; if (rub > 0) {   // she rubs the back of her own neck: the hand climbs beside the body, the elbow swings out and stays BELOW the hand, the fingers slide in behind the neck
        const v = ease(rub), sw = rs * ss(0.9, 1, v), S = R.T([576, 1088]), k = st.k, f = R.f, a1 = lerp(80, -4, v) * D, a2 = (lerp(88, 206, ease(v)) + 2 * sw) * D, l2 = (0.56 - 0.05 * sw) * k, E0 = [S[0] + Math.cos(a1) * 0.6 * k * f, S[1] + Math.sin(a1) * 0.6 * k]; rubArm = { pose: "relax", to: "close", u: v, elbow: E0, wrist: [E0[0] + Math.cos(a2) * l2 * f, E0[1] + Math.sin(a2) * l2], l: [0.62, 0.6], bend: -1, follow: 1, bendMax: 60 }; }
      cfg.far = rub > 0 ? { ...cfg.far, side: -1 } : { ...cfg.far, W: [512, 1188], l: [178, 150], bend: -1, pose: "holdComb", side: -1, ang: 0, hold: "comb" }; }
    if (back) { cfg.near = { ...cfg.near, W: [lerp(330, 372, u), lerp(1400, 880, u)], bend: -1, pose: "close", side: 1, ang: -62 }; cfg.far = { ...cfg.far, W: [lerp(606, 564, u), lerp(1400, 880, u)], bend: 1, pose: "close", side: -1, ang: 62 }; }
    const L = fig(R, U, cfg, rubArm ? { ...st, far: { ...rubArm, ...(st.far ?? {}) } } : st, sk), B = girlFront(R, sk, back);
    const feet = [[424, -1], [514, 1]].map(([x, s]) => { const F = [[x - 24, 1945], [x + 24, 1945], [x + 22, 2010], [x + 34 + s * 8, 2050], [x + 30 + s * 10, 2076], [x + s * 8, 2082], [x - 30 + s * 10, 2076], [x - 34 + s * 8, 2050], [x - 22, 2010]], a = R0.T([x, 2010]); logLeg({ owner: `girl.${s < 0 ? "L" : "R"}`, fig: "girl", hip: R0.T([x, 1420]), knee: R0.T([x, 1720]), ankle: a, heel: R0.T([x, 2050]), toe: R0.T([x + s * 8, 2080]), k: 1, headH: LH, fwd: [0, 0], planted: true, pelvis: R0.T([468, 1420]) }); return form(R0, F, sk.f, sk.s, back ? "" : [-16, -4, 8, 18].map((d) => R0.line([[x + d + s * 9, 2064], [x + d + s * 9.5, 2079]], R.w * 0.42)).join("")); }).join("");
    const Sk = [[338, 1370], [326, 1480], [318, 1620], [312, 1800], [308, 1960, 1], [390, 1976], [470, 1980], [548, 1976], [632, 1960, 1], [624, 1800], [614, 1620], [600, 1480], [582, 1370]], Fl = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 5; c++) Fl.push([330 + (c + (r % 2 ? 0 : 0.5)) * 64, 1428 + r * 64, 0]);
    const low = feet + form(R0, Sk, M.gsar, M.gsarD, Fl.map(([x, y]) => R0.mot("diamond", x, y, 0, 52, M.gsarPat)).join("") + (back ? "" : `<path d="${path(R0.P([[522, 1380], [526, 1700], [528, 1980], [560, 1980], [556, 1600], [548, 1380]]))}" fill="${M.gsarD}" opacity="0.45"/>` + R0.line([[521, 1385], [525, 1600], [527, 1972]], R.w * 0.8, { a: 0.02, b: 0.02 }) + R0.line([[550, 1385], [556, 1500], [562, 1660]], R.w * 0.55)) + `<path d="${path(R0.P([[330, 1370], [590, 1370], [590, 1402], [470, 1408], [330, 1404]]))}" fill="${M.gsarD}" opacity="0.7"/>`);
    const hd = R.T([468, 844]), at = { neck: R.T([468, 1015]), headAt: { x: hd[0], y: hd[1], k: K, yaw: back ? 180 : 0, roll: R.rot([468, 844]) * 0.6, pitch: 0 }, nape: R.T([468, 985]), chest: R.T([468, 1120]), lap: R.T([468, 1420]), back: R.T([468, 1200]) };
    const behindHead = pose === "wall" && rub > 0;
    if (back) return both(L.near.arm + L.far.arm + L.near.under + L.near.over + L.far.under + L.far.over, low + B.neck + B.blouse, { at: L.near.at, miss: L.near.miss }, { at: L.far.at, miss: L.far.miss }, at);   // her hands are beyond her own head
    if (behindHead) {   // under her plait and jaw, and cut off at the edge of the neck: the fingers go behind it
      const id = KU.uid("n"), cut = `<clipPath id="${id}"><path d="${path(R.P([[200, 1016, 1], [506, 1012, 1], [499, 985], [498, 760, 1], [1200, 760, 1], [1200, 1700, 1], [200, 1700, 1]]))}"/></clipPath>`;
      return both("", low + B.neck + B.blouse + L.far.arm + `${cut}<g clip-path="url(#${id})">${L.far.under}${L.far.over}</g>` + (L.near?.arm ?? ""), L.near, { ...L.far, over: "", under: "" }, at);
    }
    return both(pose === "wall" ? L.near?.arm ?? "" : "", low + B.neck + B.blouse + (pose === "wall" ? "" : L.near?.arm ?? "") + (L.far?.arm ?? ""), L.near, { ...(L.far ?? {}), inHands: !!L.far, over: L.far?.over ?? "" }, at);
  }
  if (pose === "corner") {   // crouched on the floor, knees drawn up, the fist with the nail at her chest
    const U = 262, tr2 = st.turn ?? 0, R = rig(U, [470, 1500], st, [chestW(470, 1130, 110, st), leanW(470, 1420, 260, (st.lean ?? 0) + tr2 * 4), ([x, y]) => [x, y + 0]]), Rt = rig(U * 1.0, [470, 1500], st, [([x, y]) => [x * 0.88 + 58.2, (y - 1012) * 0.88 + 1050], chestW(470, 1130, 110, st), leanW(470, 1420, 260, (st.lean ?? 0) + tr2 * 4)]), R0 = rig(U, [470, 1500], st, []);
    const cfg = { ...C, near: { S: [352, 1092], W: [452, 1196], l: [170, 150], bend: 1, pose: "fist", ang: 0, hold: "nail" }, far: { S: [576, 1092], W: [560, 1330], l: [180, 160], bend: -1, pose: "rest", side: -1, ang: 0 } };
    const L = fig(Rt, U / 0.95, cfg, st, sk), B = girlFront(Rt, sk, false);
    const kn = [[330, 1330], [336, 1268], [366, 1236], [408, 1236], [440, 1262], [470, 1282], [500, 1260], [534, 1232], [578, 1232], [608, 1266], [616, 1330], [612, 1400], [600, 1462], [540, 1474], [470, 1476], [400, 1474], [342, 1464]], hip = [[300, 1500], [288, 1440], [306, 1370], [350, 1330], [590, 1330], [636, 1370], [654, 1440], [640, 1500], [560, 1506], [380, 1506]];
    const feet = [[424, -1], [518, 1]].map(([x, s]) => form(R0, [[x - 32, 1462], [x + 32, 1462], [x + 40 + s * 8, 1490], [x + 30 + s * 12, 1512], [x + s * 10, 1518], [x - 30 + s * 12, 1512], [x - 40 + s * 8, 1490]], sk.f, sk.s, [-18, -6, 6, 17].map((d) => R0.line([[x + d + s * 11, 1498], [x + d + s * 12, 1514]], R.w * 0.42)).join(""))).join("");
    const Fk = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) Fk.push([336 + (c + (r % 2 ? 0 : 0.5)) * 54, 1262 + r * 50, (c - 2.5) * -5, 32]);
    const low = form(R0, hip, M.gsar, M.gsarD, diamonds(R0, [[318, 1430], [330, 1476], [626, 1430], [612, 1476]]) + "") , front = feet + form(R0, kn, M.gsar, M.gsarD, diamonds(R0, Fk) + R0.line([[470, 1284], [468, 1360], [472, 1440]], R.w * 0.85) + `<path d="${path(R0.P([[452, 1270], [490, 1270], [500, 1400], [476, 1476], [450, 1400]]))}" fill="${M.gsarD}" opacity="0.6"/>`);
    for (const [x, s] of [[424, -1], [518, 1]]) logLeg({ owner: `girl.${s < 0 ? "L" : "R"}`, fig: "girl", hip: R0.T([x + s * 40, 1430]), knee: R0.T([x + s * 20, 1262]), ankle: R0.T([x, 1470]), heel: R0.T([x, 1480]), toe: R0.T([x + s * 10, 1516]), k: 1, headH: LH, fwd: [0, 0], fore: 0.6, planted: true, pelvis: R0.T([470, 1430]) });
    const hd = Rt.T([468, 846]), at = { neck: Rt.T([468, 1015]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 45 * tr2, roll: tr2 * 4, pitch: 0 }, nape: Rt.T([468, 985]), chest: Rt.T([468, 1120]), lap: R0.T([470, 1300]) };
    return both("", low + B.neck + B.blouse + (L.far?.arm ?? "") + front + (L.near?.arm ?? ""), L.near, { ...L.far, inHands: true }, at);
  }
  if (pose === "sitFront") {   // key-I9's pose with a nine-year-old's body
    const U = 330, R = rig(U, [590, 1500], st, [chestW(520, 980, 150, st), leanW(500, 1230, 280, (st.lean ?? 0) + 0.4 * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1)))]), R0 = rig(U, [590, 1500], st, []);
    const hem = lobes([[388, 1222], [424, 1234], [468, 1238], [520, 1230], [580, 1228], [625, 1214]], 9, -1);
    const bl = [[505, 906], [478, 922], [458, 960], [446, 1020], [440, 1080], [430, 1130], [405, 1180], ...hem, [612, 1190], [606, 1130], [618, 1060], [622, 1010], [612, 960], [600, 936, 1], [592, 962], [580, 984, 1], [572, 950], [545, 920]];
    const neck = neckForm(R, sk, [[566, 820], [552, 862], [534, 888], [508, 908], [540, 930], [578, 990], [598, 944], [632, 902], [664, 850]], { shadow: [[572, 830], [690, 830], [650, 890], [618, 922], [596, 884]], lines: [[[564, 828], [552, 862], [533, 889], [507, 908]], [[640, 892], [600, 940], [582, 984]]] });
    const inside = R.line([[580, 984], [584, 1060], [580, 1140], [584, 1212]], R.w * 0.55, { col: mixc(M.bloD, E.ink, 0.45) }) + along(R, [[592, 1000], [597, 1080], [592, 1150], [598, 1200]], 6, "dot", 11, M.bloPat) + along(R, [[566, 1000], [570, 1080], [566, 1150], [570, 1205]], 6, "dot", 11, M.bloPat) + lace(R, hem, [2, -10], M.bloPat, 0.55) + along(R, [[408, 1214], [450, 1220], [500, 1214]], 5, "dot", 13, M.bloPat) + R.mot("neck", 548, 960, -10, 66, M.bloPat) + `<path d="${path(R.P([[548, 1060], [580, 1060], [560, 1190], [520, 1180]]))}" fill="${M.bloD}" opacity="0.5"/>`;
    const sk1 = [[402, 1232], [394, 1290], [402, 1345], [432, 1392], [500, 1420], [700, 1440], [842, 1440], [884, 1390], [872, 1330], [835, 1290], [780, 1268], [700, 1250], [625, 1222]], sk2 = [[418, 1492, 1], [436, 1440], [456, 1392], [520, 1366], [600, 1346], [680, 1340], [760, 1346], [806, 1372], [822, 1410], [808, 1456], [770, 1488], [690, 1500], [560, 1500]], sk3 = [[790, 1300], [846, 1330], [886, 1392], [878, 1450], [836, 1484], [770, 1496], [740, 1470], [760, 1380]];
    const foot = [[452, 1402], [424, 1392], [392, 1384], [362, 1392], [330, 1414], [290, 1438], [266, 1452], [260, 1472], [262, 1488], [290, 1492], [360, 1478], [430, 1470]];
    const D1 = [[424, 1300], [486, 1286], [548, 1278], [610, 1272], [460, 1348], [520, 1330], [580, 1320], [660, 1300], [720, 1296], [640, 1340], [430, 1256], [420, 1372], [780, 1312]], D2 = [[470, 1430], [534, 1398], [600, 1380], [668, 1372], [734, 1378], [500, 1470], [566, 1444], [634, 1428], [702, 1424], [770, 1420], [600, 1484], [668, 1476], [738, 1468], [448, 1474], [800, 1400]], D3 = [[820, 1340], [860, 1400], [836, 1450], [790, 1470]];
    const low = form(R0, foot, sk.f, sk.s, [[1452, 288], [1464, 290], [1476, 288]].map(([y, x]) => R0.line([[260, y + 2], [x, y]], R.w * 0.5)).join("") + R0.line([[392, 1412], [404, 1398], [430, 1396]], R.w * 0.5), {}) + form(R0, sk1, M.gsar, M.gsarD, diamonds(R0, D1.map((p) => [...p, 0, 40]))) + form(R0, sk3, M.gsar, M.gsarD, diamonds(R0, D3.map((p) => [...p, 0, 40]))) + form(R0, sk2, M.gsar, M.gsarD, diamonds(R0, D2.map((p) => [...p, 0, 40])) + R0.line([[800, 1400], [770, 1450], [690, 1486], [600, 1492]], R.w * 0.6));
    const cfg = { ...C, hand: 1.0, near: { S: [508, 985], W: [700, 1268], l: [225, 214], bend: 1, pose: "rest", ang: 0 }, far: { S: [612, 1000], W: [730, 1236], l: [190, 170], bend: 1, pose: "rest", ang: 6 } }, L = fig(R, U, cfg, st, sk);
    const hd = R.T([640, 772]), at = { neck: R.T([560, 905]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 24 * R.f, roll: 14 * R.f + R.rot([590, 768]) * R.f * 0.6, pitch: 0 }, nape: R.T([540, 880]), chest: R.T([570, 1020]), lap: R0.T([740, 1310]), back: R.T([450, 1050]) };
    return both(L.far?.arm ?? "", low + neck + form(R, bl, M.blo, M.bloD, inside, { so: 0.42 }) + (L.far?.over ?? "") + (L.near?.arm ?? ""), L.near, null, at);
  }
  throw new Error(`girlBody: no pose "${pose}"`);
}

// =====================================================================================================================================
// MAMA
// =====================================================================================================================================
const beadBand = (R, L) => R.band(L, 15, M.sarPat, 0.8) + R.beads(L, 9, 17, mixc(M.sarPat, "#fff0c0", 0.45));
// kebaya upper body in the I1 view: 3/4 to the right, seen a little from behind
function mamaSitTorso(R, sk) {
  const hem = lobes([[318, 1412], [355, 1404], [404, 1386], [452, 1372], [502, 1356], [552, 1346], [600, 1344]], 13, -1);
  const edge = lobes([[528, 928], [562, 962], [584, 998], [600, 1040], [612, 1086], [606, 1128], [600, 1172], [594, 1216], [590, 1262], [598, 1304], [604, 1344]], 9, -1).slice(0, -1);
  const bl = [[522, 924], [498, 934], [470, 956], [446, 990], [430, 1040], [416, 1110], [404, 1176], [392, 1200], [386, 1238], [364, 1282], [340, 1330], [324, 1380], ...hem.slice(0, -1), [604, 1344, 1], ...edge.reverse()];
  const far = [[604, 984], [622, 1018], [633, 1064], [631, 1110], [616, 1160], [616, 1240], [630, 1330], [596, 1350], [580, 1200], [596, 1060]];
  const nk = [[576, 842], [566, 880], [548, 906], [520, 926], [552, 952], [580, 990], [602, 1050], [610, 990], [626, 942], [648, 892], [656, 850]];
  const neck = neckForm(R, sk, nk, { shadow: [[590, 850], [660, 850], [650, 896], [634, 924], [612, 902], [598, 876]], lines: [[[578, 852], [566, 880], [546, 907], [522, 925]], [[646, 896], [626, 942], [611, 988], [604, 1046]]] });
  const leaf = M.kebPat, inside = `<path d="${path(R.P([[560, 1060], [600, 1100], [585, 1230], [560, 1290], [530, 1220]]))}" fill="${M.kebD}" opacity="0.45"/>` + lace(R, hem, [3, -12], leaf, 0.8) + lace(R, edge.slice().reverse(), [-13, 3], leaf, 0.7) +
    R.mot("sprig", 400, 1318, 24, 92, leaf) + R.mot("sprig", 474, 1312, -8, 62, leaf) + along(R, [[346, 1384], [400, 1366], [452, 1350], [505, 1334]], 7, "dot", 12, leaf) + along(R, [[372, 1290], [360, 1330], [348, 1360]], 3, "dot", 15, leaf) + along(R, [[545, 966], [570, 1010], [584, 1060], [588, 1110], [580, 1160], [576, 1210]], 8, "spray", 26, leaf) + along(R, [[498, 948], [470, 975], [450, 1010]], 3, "dot", 12, leaf) + along(R, [[440, 1190], [420, 1186], [408, 1182]], 2, "dot", 15, leaf) +
    R.line([[390, 1214], [430, 1211], [470, 1214]], R.w * 0.6) + R.line([[384, 1243], [425, 1240], [470, 1243]], R.w * 0.6) + R.line([[352, 1350], [372, 1300], [402, 1262]], R.w * 0.35, { col: M.kebD });
  return { neck, far: form(R, far, M.keb, M.kebD, along(R, [[616, 1020], [622, 1070], [616, 1130]], 4, "neck", 30, leaf)), torso: form(R, bl, M.keb, M.kebD, inside, { so: 0.5 }) };
}
function mamaLap(R) {   // the sarong of key-I1: seat, thighs and the tucked tail
  const tail = [[348, 1518], [322, 1545], [292, 1582], [280, 1598], [300, 1606], [380, 1614], [470, 1622], [500, 1590], [470, 1560], [400, 1530]];
  const lap = [[330, 1400], [328, 1440], [338, 1490], [362, 1524], [400, 1552], [450, 1586], [500, 1622], [600, 1626], [720, 1624], [800, 1616], [856, 1604], [880, 1566], [890, 1510], [880, 1452], [852, 1414], [800, 1388], [720, 1366], [640, 1346], [560, 1330], [420, 1360]];
  const F = [[382, 1424, 58, 128], [468, 1470, 46, 215], [590, 1530, 47, 262], [736, 1530, 42, 232], [860, 1548, 26, 130], [690, 1410, 66, 120], [540, 1390, 62, 100], [800, 1440, 60, 90]];
  const pat = beadBand(R, [[336, 1484], [396, 1452], [450, 1400], [540, 1368]]) + beadBand(R, [[452, 1570], [512, 1516], [560, 1458], [630, 1428], [720, 1432]]) + beadBand(R, [[598, 1620], [656, 1548], [692, 1482], [748, 1440]]) + beadBand(R, [[760, 1610], [820, 1548], [850, 1476], [866, 1420]]) + ferns(R, F) + [[500, 1484], [520, 1420], [640, 1500], [700, 1580], [660, 1445], [800, 1580], [815, 1500], [420, 1500], [560, 1600], [770, 1470]].map(([x, y]) => R.mot("dot", x, y, 0, 10, M.sarPat)).join("");
  return form(R, tail, M.sar, M.sarD, R.mot("fern", 400, 1586, 80, 140, M.sarPat) + beadBand(R, [[296, 1586], [340, 1560], [384, 1540]])) +
    form(R, lap, M.sar, M.sarD, pat + R.line([[668, 1470], [662, 1520], [670, 1570]], R.w * 0.45, { col: M.sarD }) + `<path d="${path(R.P([[330, 1380], [560, 1330], [610, 1360], [500, 1376], [420, 1402], [340, 1432]]))}" fill="${M.sarD}" opacity="0.6"/>`, { so: 0.45 }) + R.line([[346, 1420], [352, 1490], [390, 1536], [440, 1558], [490, 1570]], R.w * 0.9);
}
// front 3/4 (key-I9), for kneelBehind, combing, bust, reachBack
function mamaFrontTorso(R, sk) {
  const hem = lobes([[62, 1160], [104, 1172], [146, 1178], [188, 1190], [246, 1210]], 11, -1), hemR = lobes([[262, 1172], [310, 1168], [360, 1178]], 9, -1), leaf = M.kebPat;
  const nk = [[290, 672], [288, 705], [272, 738], [292, 780], [323, 832], [334, 786], [346, 742], [356, 716], [360, 672]];
  const neck = neckForm(R, sk, nk, { shadow: [[286, 660], [372, 660], [360, 712], [336, 742], [314, 720], [298, 694]], lines: [[[290, 690], [288, 706], [272, 738]], [[352, 724], [340, 760], [325, 828]]] });
  const Lf = [[274, 734], [248, 750], [212, 764], [190, 786], [172, 830], [158, 890], [146, 950], [130, 1010], [104, 1070], [82, 1115], ...hem, [252, 1150], [262, 1090], [276, 1040], [300, 970], [318, 900], [326, 840], [322, 830, 1], [300, 790]];
  const Rf = [[346, 744], [368, 768], [382, 800], [383, 850], [372, 900], [350, 940], [326, 975], [318, 1020], [336, 1080], [352, 1130], [360, 1178, 1], ...hemR.slice().reverse().slice(1), [262, 1172, 1], [264, 1090], [280, 1030], [304, 960], [318, 895], [324, 832, 1], [334, 790]];
  const E1 = lobes([[284, 738], [286, 772], [296, 806], [306, 842], [310, 880], [300, 916], [288, 950], [274, 986], [260, 1024], [250, 1064], [256, 1104], [250, 1150]], 10, -1), E1b = [[250, 1160], [262, 1104], [268, 1070], [280, 1034], [300, 975], [318, 905], [326, 846], [320, 820], [300, 780]];
  const E2 = lobes([[350, 752], [350, 784], [342, 818], [342, 856], [332, 892], [320, 930]], 9, 1), E2b = [[312, 950], [320, 905], [325, 850], [328, 816], [340, 764]];
  const insL = `<path d="${path(R.P([[238, 880], [300, 905], [300, 960], [262, 1050], [250, 1130], [190, 1110], [176, 1000], [214, 960]]))}" fill="${M.kebD}" opacity="0.6"/>` + lace(R, hem, [2, -12], leaf, 0.7) + along(R, [[90, 1146], [130, 1156], [180, 1168], [226, 1184]], 6, "spray", 24, leaf);
  const strip = (A, B) => `<path d="${path(R.P([...A, ...B]))}" fill="${mixc(M.keb, M.kebPat, 0.22)}"/>` + ink(path(R.P(A), false), R.w * 0.6);
  const clipT = (P, x) => { const id = KU.uid("t"); return `<clipPath id="${id}"><path d="${path(R.P(P))}"/></clipPath><g clip-path="url(#${id})">${x}</g>`; };
  const lineL = [[300, 752], [306, 800], [316, 850], [316, 885], [304, 930], [288, 975], [272, 1025], [264, 1080], [262, 1130]], lineR = [[338, 780], [334, 825], [332, 865], [324, 905]];
  const right = form(R, Rf, M.keb, M.kebD, `<path d="${path(R.P([[330, 890], [390, 880], [360, 960], [330, 1040], [350, 1190], [260, 1180], [280, 1040]]))}" fill="${M.kebD}" opacity="0.6"/>` + lace(R, hemR, [0, -11], leaf, 0.6), { so: 0.3 }) + clipT(Rf, strip(E2, E2b) + along(R, lineR, 5, "neck", 24, leaf));
  const left = form(R, Lf, M.keb, M.kebD, insL, { so: 0.4 }) + clipT(Lf, strip(E1, E1b) + along(R, lineL, 12, "neck", 24, leaf)) ;
  return { neck, right, left };
}
const MF = { near: { S: [204, 838], W: [246, 1134], l: [188, 162], bend: 1, pose: "holdComb", ang: 6, hold: "comb" }, far: { S: [352, 842], W: [412, 904], l: [150, 138], bend: 1, pose: "pinch", ang: 0 } };
function kneelSarong(R) {
  const foot = [[116, 1322], [88, 1296], [64, 1316], [38, 1352], [14, 1380], [16, 1392], [50, 1397], [88, 1397], [110, 1360]], sk = skinOf(0);
  const low = [[112, 1318], [92, 1354], [85, 1398], [118, 1414], [200, 1431], [300, 1437], [352, 1420], [398, 1398], [402, 1340], [300, 1300], [200, 1290]], up = [[72, 1160], [64, 1200], [66, 1248], [84, 1290], [116, 1318], [168, 1342], [250, 1362], [320, 1390], [352, 1408], [400, 1390], [406, 1330], [396, 1276], [372, 1220], [350, 1150], [240, 1130]];
  return form(R, foot, sk.f, sk.s, R.line([[20, 1376], [34, 1374]], R.w * 0.4, { col: sk.s }) + R.line([[90, 1318], [74, 1344], [52, 1372]], R.w * 0.45, { col: sk.s })) + form(R, low, M.sar, M.sarD, ferns(R, [[212, 1386, -52, 132], [130, 1372, -8, 86], [300, 1410, -20, 80]])) +
    form(R, up, M.sar, M.sarD, ferns(R, [[186, 1268, -40, 212], [92, 1228, 6, 92], [268, 1290, -28, 110], [320, 1300, -10, 190], [382, 1286, -22, 110]]) + [[210, 1216], [130, 1290], [250, 1230]].map(([x, y]) => R.mot("flower", x, y, 45, 26, M.sarPat)).join("") + R.line([[266, 1176], [312, 1228], [342, 1300], [348, 1396]], R.w * 0.85) + `<path d="${path(R.P([[60, 1150], [360, 1140], [366, 1190], [260, 1226], [150, 1200], [70, 1186]]))}" fill="${M.sarD}" opacity="0.55"/>`, { open: [0, 15] });
}
// from behind: seated (sit = 1) or standing
function backTorso(R, sk) {
  const hem = lobes([[318, 1386], [364, 1392], [414, 1396], [468, 1398], [522, 1396], [572, 1392], [618, 1386]], 13, -1), leaf = M.kebPat;
  const bl = [[426, 972], [396, 986], [350, 1004], [320, 1036], [326, 1100], [346, 1170], [352, 1220], [336, 1300], ...hem, [600, 1300], [584, 1220], [590, 1170], [610, 1100], [616, 1036], [586, 1004], [540, 986], [510, 972], [468, 984]];
  const neck = neckForm(R, sk, [[440, 890], [438, 940], [420, 976], [468, 996], [516, 976], [498, 940], [496, 890]], { shadow: [[430, 885], [506, 885], [500, 930], [468, 946], [436, 930]], lines: [[[440, 900], [438, 942], [422, 974]], [[496, 900], [498, 942], [514, 974]]] });
  // a BACK: spine groove, two shoulder blades that catch the light, the two curved back seams of a kebaya; no waist line, nothing buttoned
  const dk = mixc(M.kebD, E.ink, 0.4), mir = (L, s) => L.map(([x, y]) => [468 + s * (x - 468), y]);
  const inside = `<path d="${path(R.P([[456, 1002], [480, 1002], [488, 1100], [482, 1200], [472, 1262], [464, 1262], [454, 1200], [448, 1100]]))}" fill="${M.kebD}" opacity="0.75"/>` + R.line([[468, 1000], [465, 1080], [469, 1170], [468, 1246]], R.w * 0.75, { col: dk }) +
    [-1, 1].map((s) => `<path d="${path(R.P(mir([[500, 1010], [516, 1050], [540, 1094], [556, 1112], [546, 1062], [528, 1024]], s)))}" fill="${M.kebD}" opacity="0.6"/>` + R.line(mir([[504, 1022], [520, 1062], [548, 1104]], s), R.w * 0.6, { col: dk }) + R.line(mir([[598, 1120], [562, 1180], [534, 1262], [526, 1384]], s), R.w * 0.45, { col: dk })).join("") +   // blades = the two inner edges only, leaning out: any curve under them reads as a chest
    lace(R, hem, [0, -13], leaf, 0.8) + `<path d="${path(R.P([[424, 970], [446, 978], [468, 981], [490, 978], [512, 970], [520, 984], [494, 996], [468, 1000], [442, 996], [416, 984]]))}" fill="${leaf}" opacity="0.55"/>` + R.line([[414, 986], [442, 998], [468, 1002], [494, 998], [522, 986]], R.w * 0.5, { col: dk }) + [[400, 1190, 12, 96], [536, 1190, -12, 96]].map((q) => R.mot("sprig", ...q, leaf)).join("") + along(R, [[340, 1366], [468, 1378], [596, 1366]], 9, "dot", 12, leaf) + `<path d="${path(R.P([[420, 1000], [516, 1000], [510, 1120], [486, 1220], [450, 1220], [426, 1120]]))}" fill="${M.kebD}" opacity="0.4"/>`;
  return { neck, torso: form(R, bl, M.keb, M.kebD, inside) };
}
export function mamaBody(pose, st) {
  const g = st.skinGrey ?? 0, sk = skinOf(g), C = { who: "mama", size: "woman", sleeve: "keb", full: 1.72 }, K = st.k, lb = 0.35 * (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.7 + (st.seed ?? 2));
  if (pose === "sit") {
    const U = 273, R = rig(U, [585, 1622], st, [chestW(530, 1010, 150, st), leanW(480, 1340, 330, (st.lean ?? 0) + lb)]), R0 = rig(U, [585, 1622], st, []), B = mamaSitTorso(R, sk);
    const cfg = { ...C, near: { S: [505, 1044], W: [648, 1382], l: [212, 212], bend: 1, pose: "rest", ang: 0 }, far: { S: [618, 1060], W: [748, 1348], l: [180, 170], bend: 1, pose: "rest", ang: 22 } }, L = fig(R, U, cfg, st, sk);
    const hd = R.T([624, 757]), at = { neck: R.T([570, 925]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 32 * R.f, roll: R.rot([624, 757]) * R.f * 0.6 - 4 * R.f, pitch: 0 }, nape: R.T([551, 901]), chest: R.T([600, 1100]), lap: R0.T([760, 1420]), back: R.T([420, 1100]), shoulder: R.T([500, 985]) };
    const near = L.near, far = L.far, inLap = !st.far;
    return both("", mamaLap(R0) + B.neck + B.far + (far?.arm ?? "") + (inLap ? far?.over ?? "" : "") + B.torso + (near?.arm ?? ""), near, inLap ? null : { ...far, inHands: true }, at);
  }
  if (["kneelBehind", "combing", "bust", "reachBack"].includes(pose)) {
    const U = 250, bust = pose === "bust" || pose === "reachBack", stv = clamp(st.stroke ?? 0), org = bust ? [318, 735] : [250, 1432];
    const R = rig(U, org, st, [chestW(300, 850, 130, st), leanW(230, 1170, 300, (st.lean ?? 0) + lb + (pose === "combing" ? 3 * Math.sin(Math.PI * stv) : 0))]), R0 = rig(U, org, st, []), B = mamaFrontTorso(R, sk);
    const cfg = { ...C, near: { ...MF.near }, far: { ...MF.far } };
    if (bust) { cfg.near = { ...cfg.near, W: [250, 1160], pose: "rest", ang: 10, hold: undefined }; cfg.far = { ...cfg.far, W: [340, 1170], l: [188, 176], pose: "rest", ang: 30, bend: 1 }; }
    let near = st.near, far = st.far, behind = false;
    if (pose === "combing") { cfg.far = { ...cfg.far, touch: { id: "girl", at: [0, 0] } }; const u = stv; const lf = clamp(st.lift ?? 0); cfg.near = { ...cfg.near, S: [204, 838], W: [lerp(356, 384, u) - 52 * lf, lerp(860, 1080, u) - 14 * lf], l: [188, 176], ang: lerp(-24, 10, u), hold: "comb", combAng: st.combAng ?? lerp(-12, 26, u) }; }
    if (pose === "reachBack") {   // the elbow swings out and up beside her head, the forearm folds back to the nape, then the hand drops onto the wrist that is there
      const u = ease(st.u ?? 1), v = ease(st.snatch ?? 0), nv = st.nape ?? R.T([276, 700]), S = R.T([204, 838]), f = R.f, k = st.k, tgt = [lerp(nv[0], st.wrist?.[0] ?? nv[0], v), lerp(nv[1], st.wrist?.[1] ?? nv[1], v)];
      const a1 = lerp(104, 234, u) * D, a2 = (u < 0.35 ? lerp(62, 135, u / 0.35) : lerp(135, 385, (u - 0.35) / 0.65)) * D, l1 = lerp(0.76, 0.84, u) * k, l2 = lerp(0.66, 0.6, Math.sin(Math.PI * u) * 0.6 + u * 0.4) * k, E0 = [S[0] + Math.cos(a1) * l1 * f, S[1] + Math.sin(a1) * l1], h0 = [E0[0] + Math.cos(a2) * l2 * f, E0[1] + Math.sin(a2) * l2];
      const P0 = v > 0.02 ? "touch" : u < 0.6 ? "rest" : "relax", to = v > 0.02 ? "gripWrist" : u < 0.6 ? "relax" : "touch", pu = v > 0.02 ? v : u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4, w8 = ss(0.62, 1, u), base = { k, size: "woman", side: f, to, u: pu };
      const ga = (natural(P0, base) * -1 + (a2 / D) * f + (f < 0 ? 180 : 0)), angN = lerp(((ga % 360) + 540) % 360 - 180, lerp(24, -8, v) * f, w8), W1 = wristFor(P0, { ...base, grip: tgt, ang: angN });
      const dk = clamp(Math.hypot(W1[0] - S[0], W1[1] - S[1]), 0.1 * k, 1.6 * k), ak = Math.atan2(W1[1] - S[1], (W1[0] - S[0]) * f) - Math.acos(clamp((0.7056 * k * k + dk * dk - 0.64 * k * k) / (1.68 * k * dk), -1, 1)), Ek = [S[0] + Math.cos(ak) * 0.84 * k * f, S[1] + Math.sin(ak) * 0.84 * k];   // the elbow beside her head
      near = { pose: P0, to, u: pu, ang: angN, wrist: [lerp(h0[0], W1[0], w8), lerp(h0[1], W1[1], w8)], elbow: mid(E0, Ek, w8), bendMax: 68, ...(st.near ?? {}) }; behind = u > 0.35;
    }
    const L = fig(R, U, cfg, { ...st, near, far }, sk);
    const hd = R.T([354, 622]), at = { neck: R.T([318, 735]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 30 * R.f, roll: R.rot([354, 622]) * R.f * 0.55, pitch: bust ? 0 : 8 }, nape: R.T([276, 705]), chest: R.T([310, 880]), lap: R0.T([330, 1230]), back: R.T([150, 950]), shoulder: R.T([200, 790]), shoulderFar: R.T([376, 790]) };
    const farFront = bust && (st.far || true), body = (bust && !st.lap ? "" : kneelSarong(R0)) + B.neck + B.right + (farFront ? "" : "") + B.left;
    return both((farFront ? "" : L.far?.arm ?? "") + (behind ? "" : ""), body + (farFront ? L.far?.arm ?? "" : "") + (L.near?.arm ?? ""), L.near, L.far && { ...L.far, inHands: true }, at, { low: !st.near?.top && (pose === "kneelBehind" || pose === "bust") });
  }
  if (pose === "bent") {   // key-I5: she walks bent forward, one long hand ahead
    const U = 158, phase = st.phase ?? 0, s0 = st.stride ?? STRIDE, gt = gait(phase, s0), bob = 0.055 * U * Math.sin(Math.PI * (phase % 1)), floor = 1385, s2 = { ...st, x: st.x + walkRoot(phase, s0) * st.k * (st.flip ? -1 : 1) }, sn = Math.sin(Math.PI * (phase % 1));
    const R = rig(U, [425, floor], s2, [chestW(520, 850, 80, st, 2), leanW(400, 1040, 220, (st.lean ?? 0) + 8 + 2.5 * sn), ([x, y]) => [x, y - bob]]), R0 = rig(U, [425, floor], s2, [swayW(1050, 300, st, 0.8)]), leaf = M.kebPat;
    const hem = lobes([[322, 1006], [362, 1022], [406, 1036], [450, 1042], [492, 1036]], 9, -1), tor = [[546, 794], [518, 782], [494, 786], [470, 802], [446, 842], [420, 886], [384, 922], [350, 962], ...hem, [494, 1000], [492, 950], [512, 912], [536, 882], [552, 852], [554, 816]];
    const edge = lobes([[552, 800], [556, 830], [548, 858], [530, 888], [510, 916], [494, 950], [492, 990]], 6, -1);
    const neck = neckForm(R, sk, [[580, 750], [566, 780], [540, 790], [552, 822], [558, 832], [576, 806], [600, 790], [606, 760]], { shadow: [[575, 750], [612, 750], [600, 786], [584, 800], [572, 784]], lines: [[[572, 776], [556, 788], [544, 793]], [[598, 792], [576, 806], [559, 830]]] });
    const cfg = { ...C, near: { S: [496, 846], W: [518, 1004], l: [122, 118], bend: 1, pose: "rest", ang: 18 }, far: { S: [560, 854], W: [742, 770], l: [112, 128], bend: 1, pose: "rest", ang: -46 } }, L = fig(R, U, cfg, st, sk);
    const Sk = walkSkirt(R0, [336, 1006], [500, 1022], [2, 0], 536, gt, floor - 0.3 * U, floor, null, { U, cx: 425, mL: 2.2, mR: 0.12, trail: 0.42 });
    const ft = gt.map((f, i) => { const p = R0.T([425 + f.x * U - 0.12 * U, floor - 0.165 * U - f.lift * U]), pitch = st.phase === undefined || st.stride === undefined ? 0 : heel(f, s0, 30); logLeg({ owner: `mama.${i ? "R" : "L"}`, fig: "mama", hip: R0.T([410, 1050]), knee: R0.T([410 + f.x * U * 0.5 + 40, 1210]), ankle: p, heel: [p[0] - 0.1 * K * R.f, p[1] + 0.14 * K], toe: [p[0] + 0.42 * K * R.f, R0.T([0, floor - f.lift * U])[1]], k: 1, headH: 0.8 * K, fwd: [R.f, 0], planted: !f.swing, pelvis: R0.T([410, 1050]) }); return footSide(R0, p, R.f, pitch, sk, 0.92 * st.k); }).join("");
    const m = (u, v) => mid(mid(Sk[0], Sk[3], v), mid(Sk[9], Sk[6], v), u), Fn = [[0.3, 0.2, 28, 92], [0.72, 0.3, 20, 100], [0.28, 0.55, 40, 110], [0.64, 0.66, 38, 110], [0.9, 0.62, 14, 86], [0.3, 0.88, 60, 100], [0.74, 0.93, 48, 86]].map(([u, v, a, z]) => [...m(u, v), a, z]);
    const low = ft + form(R0, Sk, M.sar, M.sarD, beadBand(rig(U, [425, floor], s2, []), [m(0.05, 0.42), m(0.35, 0.34), m(0.6, 0.12)]).replace(/stroke-width="[\d.]+"/g, (q) => q) + beadBand(R0, [m(0.08, 0.8), m(0.5, 0.62), m(0.95, 0.3)]) + ferns(R0, Fn) + R0.line([m(0.66, 0.04), m(0.72, 0.5), m(0.62, 1.02)], R.w * 0.65));
    const ins = lace(R, hem, [2, -9], leaf, 0.8) + lace(R, edge, [-8, 0], leaf, 0.7) + [[400, 962, 20, 56], [452, 996, 5, 50], [372, 986, 30, 34], [520, 856, 30, 46], [478, 832, 25, 40]].map((q) => R.mot("sprig", ...q, leaf)).join("") + along(R, [[346, 996], [400, 1014], [460, 1024]], 7, "dot", 8, leaf);
    const hd = R.T([596, 718]), at = { neck: R.T([558, 800]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 58 * R.f, roll: (6 + R.rot([596, 718]) * 0.5) * R.f, pitch: 4 }, nape: R.T([546, 786]), chest: R.T([530, 900]), lap: R0.T([440, 1060]), back: R.T([440, 860]) };
    return both(L.far?.arm ?? "", low + neck + form(R, tor, M.keb, M.kebD, ins) + (L.near?.arm ?? ""), L.near, L.far && { ...L.far, inHands: true }, at);
  }
  if (pose === "back" || pose === "standBack") {
    const U = 273, stand = pose === "standBack", floor = stand ? 2496 : 1640, still = { ...st, breath: st.breath ?? (pose === "back" ? 0 : 0.4), t: st.t }, R = rig(U, [468, floor], still, [chestW(468, 1040, 160, still), leanW(468, 1390, 330, st.lean ?? 0)]), R0 = rig(U, [468, floor], st, stand ? [swayW(1400, 900, st, 1)] : []), B = backTorso(R, sk);
    const cfg = stand ? { ...C, near: { S: [350, 1056], W: [330, 1478], l: [226, 212], bend: 1, pose: "relax", ang: 92 }, far: { S: [586, 1056], W: [606, 1478], l: [226, 212], bend: -1, pose: "relax", side: -1, ang: -92 } } : { ...C, near: { S: [350, 1056], W: [352, 1476], l: [226, 212], bend: 1, pose: "rest", ang: 40 }, far: { S: [586, 1056], W: [584, 1476], l: [226, 212], bend: -1, pose: "rest", side: -1, ang: -40 } }, L = fig(R, U, cfg, st, sk);
    let low;
    if (stand) { const Sk = [[330, 1370], [304, 1480], [294, 1650], [304, 1900], [322, 2130], [330, 2380, 1], [420, 2402], [510, 2404], [606, 2380, 1], [614, 2130], [632, 1900], [642, 1650], [632, 1480], [606, 1370]]; const ft = [[420, -1], [520, 1]].map(([x, s]) => { logLeg({ owner: `mama.${s < 0 ? "L" : "R"}`, fig: "mama", hip: R0.T([x, 1430]), knee: R0.T([x, 1900]), ankle: R0.T([x, 2430]), heel: R0.T([x, 2490]), toe: R0.T([x + s * 10, 2500]), k: 1, headH: 0.8 * K, fwd: [0, 0], planted: true, pelvis: R0.T([468, 1430]) }); return form(R0, [[x - 26, 2360], [x + 26, 2360], [x + 24, 2430], [x + 32 + s * 6, 2478], [x + 22 + s * 6, 2502], [x - 22 + s * 6, 2502], [x - 32 + s * 6, 2478], [x - 24, 2430]], sk.f, sk.s, R0.line([[x - 14, 2470], [x, 2478], [x + 14, 2470]], R.w * 0.4, { col: sk.s })); }).join("");
      low = ft + form(R0, Sk, M.sar, M.sarD, ferns(R0, [[380, 1530, 30, 200], [520, 1600, 32, 220], [390, 1780, 28, 220], [540, 1850, 30, 220], [400, 2040, 26, 220], [530, 2110, 26, 210], [420, 2290, 26, 190], [560, 2320, 20, 150]]) + beadBand(R0, [[320, 1660], [440, 1600], [610, 1440]]) + beadBand(R0, [[326, 1920], [460, 1850], [612, 1690]]) + beadBand(R0, [[338, 2180], [460, 2110], [606, 1950]]) + beadBand(R0, [[348, 2390], [480, 2330], [600, 2200]]) + R0.line([[560, 1420], [566, 1800], [556, 2380]], R.w * 0.7)); }
    else { const seat = [[330, 1370], [290, 1430], [262, 1500], [256, 1580], [280, 1630], [380, 1646], [468, 1650], [556, 1646], [656, 1630], [680, 1580], [674, 1500], [646, 1430], [606, 1370]], fx = (s, L) => L.map(([x, y, c]) => [468 + s * x, y, c]), sole = (s) => [[14, 1652, 9], [28, 1657, 9], [43, 1659, 10], [60, 1658, 11], [81, 1652, 15]].map(([x, y, r]) => form(R0, fx(s, [[x - r, y - 8], [x - r * 0.8, y + r * 0.7], [x, y + r], [x + r * 0.8, y + r * 0.7], [x + r, y - 8]]), sk.f, sk.s, "")).join("") +   // the soles of someone who sits on her heels, seen from behind: heels up, toes on the mat
        form(R0, fx(s, [[30, 1566], [46, 1548], [70, 1546], [88, 1562], [90, 1590], [90, 1616], [98, 1640], [88, 1656], [56, 1659], [20, 1653], [6, 1640], [16, 1616], [26, 1592]]), sk.f, sk.s, `<path d="${path(R0.P(fx(s, [[40, 1568], [60, 1558], [78, 1570], [76, 1592], [56, 1598], [40, 1588]])))}" fill="${sk.l}" opacity="0.8"/><path d="${path(R0.P(fx(s, [[18, 1638], [48, 1628], [88, 1632], [90, 1648], [52, 1652], [20, 1648]])))}" fill="${sk.l}" opacity="0.7"/>`) + R0.line(fx(s, [[34, 1604], [48, 1612], [70, 1610]]), R.w * 0.45, { col: sk.s });
      low = form(R0, seat, M.sar, M.sarD, ferns(R0, [[340, 1530, 40, 190], [470, 1520, 30, 210], [600, 1520, 24, 200], [420, 1610, 60, 120], [560, 1610, 50, 120]]) + beadBand(R0, [[270, 1590], [360, 1500], [430, 1420]]) + beadBand(R0, [[400, 1640], [500, 1560], [570, 1430]]) + beadBand(R0, [[560, 1640], [630, 1560], [660, 1470]])) + sole(-1) + sole(1); }
    const hd = R.T([468, 806]), at = { neck: R.T([468, 972]), headAt: { x: hd[0], y: hd[1], k: K, yaw: 180, roll: 0, pitch: 0, bodyYaw: 180 }, nape: R.T([468, 925]), chest: R.T([468, 1100]), lap: R0.T([468, 1420]), back: R.T([468, 1150]) };
    return both(stand ? "" : (L.near?.arm ?? "") + (L.far?.arm ?? ""), (stand ? low : "") + B.neck + B.torso + (stand ? (L.near?.arm ?? "") + (L.far?.arm ?? "") : low), stand ? L.near : null, stand ? { ...L.far, inHands: true } : null, at);
  }
  throw new Error(`mamaBody: no pose "${pose}"`);
}

// =====================================================================================================================================
// THE GHOST. The sheet's gown, its skirt made longer (7.8 heads). Built upright, facing 3/4 right; bend and drop lean the whole spine.
// =====================================================================================================================================
const TIPS = [[166, 590], [212, 604], [246, 596], [276, 610], [306, 620], [338, 602], [366, 614], [398, 620], [430, 604], [462, 600], [500, 588]], VAL = [[218, 556], [246, 550], [274, 538], [309, 532], [341, 522], [374, 538], [406, 520], [434, 530], [452, 540], [466, 546]];
const long = (y) => (y <= 240 ? y : 240 + (y - 240) * 1.34), LG = (L) => L.map((p) => [p[0], long(p[1]), ...p.slice(2)]);
export function ghostBody(pose, st) {
  const U = 92, sk = skinOf(1), t = st.t ?? 0, u = clamp(st.u ?? 1), seed = st.seed ?? 3, C = { who: "kun", size: "ghost", sleeve: "gown", full: 2.55 }, K = st.k;
  if (pose === "hang") return ghostHang(st, sk);
  let X = st.x, Y = st.y, lean = st.lean ?? 0, stretch = 0, narrow = 0, wind = 0;
  if (pose === "rise") { const d = (st.dist ?? 9) * K, e = (v) => { const c = clamp(v); return c * c * c * (c * (6 * c - 15) + 10); }, lagd = e(u) - e(u - 0.16); Y -= d * e(u); stretch = Math.min(1.5, lagd * (st.dist ?? 9) * 0.32); narrow = Math.min(0.42, lagd * 1.2); }
  if (pose === "drop") { const e = u * u, s = clamp((u - 1) * 0); Y -= (1 - e) * (st.dist ?? 6) * K + s; stretch = (1 - e) * 0.9 * (u > 0.02 ? 1 : 1); narrow = 0.3 * (1 - e); }
  if (pose === "bend" || pose === "embrace") lean += (st.bendDeg ?? 46) * (pose === "embrace" ? 1 : over(u, 0.07));
  const sink = clamp(st.sink ?? 0), hipY = 330, warps = [([x, y]) => { const v = ss(hipY, 720, y); return [380 + (x - 380) * (1 - narrow * v * 0.9) + 3.2 * v * Math.sin(TAU * t / 3.1 + y * 0.012 + x * 0.02 + seed) + (st.sway ?? 0) * v * 2, y + stretch * U * v * v]; }, ([x, y]) => { if (!sink) return [x, y]; const fl = 721, c = 1 - 0.5 * sink; return y > hipY ? [380 + (x - 380) * (1 + 0.42 * sink * ss(hipY, fl, y)), fl - (fl - y) * c] : [x, y + (1 - c) * (fl - hipY)]; }, chestW(370, 175 + 0.5 * sink * 391, 60, st, 1.2), leanW(385, hipY + 20 + 0.5 * sink * (721 - hipY), 230, lean)];
  const R = rig(U, [380, long(596)], { ...st, x: X, y: Y }, warps);
  const tips = TIPS.map(([x, y], i) => [x + 4 * Math.sin(TAU * t / 2.6 + i * 1.3), y + 3 * Math.sin(TAU * t / 3.3 + i * 2.1), 1]), hem = [], vl = (i) => VAL[i] ?? (i < 0 ? [205, 545] : [462, 540]);
  tips.forEach((p, i) => { const a = vl(i - 1), b = vl(i); if (i > 0) hem.push([lerp(a[0], p[0], 0.55) - 5, lerp(a[1], p[1], 0.62)]); hem.push([p[0], p[1], 1]); if (VAL[i]) hem.push([lerp(b[0], p[0], 0.55) + 5, lerp(b[1], p[1], 0.62)], [b[0], b[1], 1]); });
  const gown = LG([[364, 128], [348, 138], [340, 156], [348, 190], [346, 236], [330, 300], [308, 360], [286, 420], [262, 478], [218, 536], ...hem, [474, 545], [448, 488], [430, 420], [416, 340], [408, 270], [404, 210], [414, 186], [416, 156], [410, 138], [396, 128], [388, 146], [381, 154, 1], [372, 144]]);
  const tb = [[232, 588], [262, 602], [292, 596], [322, 606], [352, 600], [384, 606], [416, 600], [446, 594]], inner = LG([[290, 440], [262, 530], ...tb.flatMap((p, i) => [[p[0] - 12, 530 + 10 * hash(i + 4)], [p[0] + 3 * Math.sin(t * 2 + i), p[1] - 6, 1]]), [452, 530], [430, 440]]);
  const stain = tips.map(([x, y], i) => { const v = 26 + 16 * hash(i * 2.3 + 1); return `<path d="${path(R.P(LG([[x - 14 + (380 - x) * 0.05, y - v], [x - 4 + (380 - x) * 0.05, y - v * 1.35], [x + 8 + (380 - x) * 0.05, y - v * 0.9], [x + 13, y], [x, y + 8], [x - 13, y]])))}" fill="${M.gownStain}" opacity="0.72"/>` + [0, 1, 2].map((j) => R.mot("dot", x + (hash(i * 7 + j) - 0.5) * 18 + (380 - x) * 0.09, long(y - v - 10 - 14 * j * hash(i + j)), 0, 5 - j, M.gownStain, 0.6)).join(""); }).join("");
  const leaves = [[380, 196, 16, 56], [372, 262, 14, 52], [366, 330, 14, 64], [366, 400, 15, 66], [366, 468, 14, 60], [312, 386, 24, 48], [288, 450, 28, 54], [330, 470, 2, 44], [404, 330, 2, 40], [414, 420, -8, 50], [430, 500, -14, 40], [258, 512, 36, 44], [340, 300, 14, 34], [346, 196, 6, 34], [398, 196, 0, 34], [342, 420, 10, 46], [396, 400, 6, 50], [398, 476, 0, 46], [300, 500, 22, 40], [408, 268, -4, 30], [340, 350, 10, 36]].map(([x, y, a, z]) => R.mot("sprig", x, long(y), a, z, M.gownPat, 0.9)).join("") + [[346, 244], [392, 240], [346, 360], [392, 372], [350, 430], [392, 450], [398, 280]].map(([x, y]) => R.mot("dot", x, long(y), 0, 6, M.gownPat, 0.8)).join("");
  const folds = [[[352, 250], [334, 340], [312, 430], [292, 510]], [[384, 240], [390, 340], [394, 430], [398, 486]], [[398, 250], [410, 340], [424, 430], [436, 508]], [[346, 330], [344, 420], [342, 490]]].map((l, i) => R.line(LG(l), R.w * (i % 2 ? 0.75 : 1), { col: i % 2 ? M.gownD : M.gownS, op: 0.8 })).join("");
  const body = form(R, inner, M.gownS, null, stain.length ? "" : "") + form(R, gown, M.gown, M.gownD, leaves + folds + stain, { so: 0.8, sh: 0.1 }) + R.line([[362, 134], [372, 152], [381, 163], [390, 152], [398, 134]], R.w * 0.45, { col: M.gownS }) + R.line([[381, 162], [381, 200], [380, 236]], R.w * 0.35, { col: M.gownS });
  const neck = neckForm(R, sk, [[368, 88], [367, 118], [360, 134], [381, 160], [400, 134], [393, 118], [393, 88]], { shadow: [[362, 84], [398, 84], [394, 112], [380, 122], [368, 110]], lines: [[[368, 96], [367, 118], [361, 132]], [[393, 96], [393, 118], [399, 132]]] });
  const g = [0, 1];
  let cfg = { ...C, near: { S: [357, 166], W: [360, 246], l: [98, 60], bend: 1, pose: "relax", ang: 40, hang: g }, far: { S: [396, 152], W: [470, 158], l: [78, 78], bend: -1, pose: "relax", ang: 0, hang: g } };
  if (pose === "rise") cfg = { ...C, near: { S: [354, 154], W: [246, 326], l: [112, 108], bend: 1, pose: "relax", to: "open", u: 0.45, ang: 98, hang: g }, far: { S: [402, 154], W: [510, 326], l: [112, 108], bend: -1, pose: "relax", to: "open", u: 0.45, side: -1, ang: -98, hang: g } };
  if (pose === "drop") cfg = { ...C, near: { S: [354, 154], W: [206 - 64 * (1 - u), 318 - 96 * (1 - u)], l: [118, 116], bend: 1, pose: "spread", ang: 120, side: 1, hang: g }, far: { S: [402, 154], W: [550 + 64 * (1 - u), 318 - 96 * (1 - u)], l: [118, 116], bend: -1, pose: "spread", ang: -110, side: -1, hang: g } };
  let near = st.near, far = st.far;
  if (pose === "bend" || pose === "embrace") { const s1 = R.T([350, 152]), s2 = R.T([396, 152]); near = { wrist: [s1[0] + 0.75 * K * R.f, s1[1] + 2.05 * K], pose: "open", bend: R.f, l: [1.3, 1.25], ...(st.near ?? {}) }; far = { wrist: [s2[0] + 1.0 * K * R.f, s2[1] + 1.75 * K], pose: "open", bend: R.f, l: [1.3, 1.25], ...(st.far ?? {}) }; }
  if (pose === "embrace") {   // starts from drop's open arms, sweeps them round and closes on the back
    const b = st.back ?? [X + 1.9 * K * R.f, Y - 3 * K], fl = st.flat ? ease((u - 0.35) / 0.65) : 0, v = over(u, 0.05), w0 = [X - 1.89 * K * R.f, Y - 4.34 * K], w1 = [X + 1.85 * K * R.f, Y - 4.34 * K], way = (a, c, m) => { const q = 1 - v; return [0, 1].map((i) => q * q * a[i] + 2 * q * v * m[i] + v * v * c[i]); }, P0 = { k: K, size: "ghost", side: R.f, to: st.flat ? "rest" : "close", u: ease(u) };
    const nA = lerp(100, st.flat ? -4 : 16, ease(u)) * R.f, fA = lerp(64, 24, ease(u)) * R.f, g1 = wristFor("spread", { ...P0, grip: [b[0] - 0.14 * K * R.f, b[1] + 0.12 * K], ang: nA }), g2 = wristFor("spread", { ...P0, grip: [b[0] - (0.02 + (st.flat ? 0.5 : 0)) * K * R.f, b[1] - (st.flat ? 0.1 : 0.36) * K], ang: fA });
    near = { pose: "spread", to: P0.to, u: ease(u), nails: 1 - 0.5 * fl, wrist: way(w0, g1, [X + 0.2 * K * R.f, b[1] + 1.1 * K]), bend: R.f, l: [1.3, 1.25], ang: nA, ...(st.near ?? {}) }; far = { pose: "spread", to: st.flat ? "fist" : "close", u: ease(u), nails: 1 - fl, wrist: way(w1, g2, [w1[0] + 0.3 * K * R.f, b[1] + 0.4 * K]), bend: R.f, l: [1.3 - 0.42 * fl, 1.25 - 0.45 * fl], ang: fA, ...(st.far ?? {}) }; }
  const L = { near: limb(R, U, "kun.near", "ghost", "gown", cfg.near, near, { skin: sk, full: 2.55 }), far: limb(R, U, "kun.far", "ghost", "gown", cfg.far, far, { skin: sk, far: true, full: 2.55 }) };
  const hd = R.T([379, 60]), at = { neck: R.T([380, 134]), headAt: { x: hd[0], y: hd[1], k: K, yaw: (pose === "rise" ? 0 : 35) * R.f, roll: R.rot([379, 60]) * R.f * 0.7, pitch: pose === "rise" ? 12 : 8 }, nape: R.T([368, 112]), chest: R.T([380, 200]), hem: R.T([380, long(596)]), back: R.T([352, 190]), rootY: Y };
  if (pose === "embrace") return { back: motifDefs(), front: body + neck, handsUnder: L.far.arm + L.far.under + L.far.over, hands: L.near.arm + L.near.under + L.near.over, at: { ...at, handNear: L.near.at, handFar: L.far.at, miss: { near: L.near.miss, far: L.far.miss } } };   // she closes round someone: far arm + hand BEHIND that one (handsUnder), near arm + hand in FRONT (hands)
  const sym = pose === "rise" || pose === "drop";
  return both((sym ? L.near?.arm ?? "" : "") + (L.far?.arm ?? ""), body + neck + (sym ? "" : L.near?.arm ?? ""), L.near, L.far && { ...L.far, inHands: true }, at);
}
// upside down from above (key-I8.try1); x, y = the base of her neck (top of the picture = her body)
function ghostHang(st, sk) {
  const U = 340, t = st.t ?? 0, sw = (y) => 5 * Math.sin(TAU * t / 3.6 + y * 0.006) * ss(300, -300, y), R = rig(U, [468, 300], st, [([x, y]) => [x + sw(y) + (st.sway ?? 0) * 2 * ss(-200, 300, y), y]]), top = -1100;
  const bod = [[424, top], [430, -400], [432, 0], [428, 60], [416, 150], [402, 220], [396, 274, 1], [424, 303, 1], [440, 284], [468, 252, 1], [500, 286], [510, 303, 1], [538, 274, 1], [530, 200], [516, 120], [510, 40], [510, -400], [518, top]];
  const neck = form(R, [[438, 250], [438, 330], [434, 362], [502, 362], [498, 330], [498, 250]], sk.f, sk.s, `<path d="${path(R.P([[430, 330], [468, 318], [506, 330], [506, 370], [430, 370]]))}" fill="${sk.s}" opacity="0.6"/>`, { ink: 0 }) + ink(path(R.P([[438, 262], [438, 330], [434, 360]]), false), R.w) + ink(path(R.P([[498, 262], [498, 330], [502, 360]]), false), R.w);
  const body = form(R, bod, M.gown, M.gownD, [[470, 60, 184, 170], [474, -90, 180, 170], [470, -240, 180, 170], [474, -390, 180, 170], [440, 196, 214, 130], [508, 210, 150, 110]].map((q) => R.mot("sprig", ...q, M.gownPat, 0.95)).join("") + [[430, 260], [452, 240], [500, 130], [444, 110], [500, 60], [440, 20]].map(([x, y]) => R.mot("dot", x, y, 0, 13, M.gownPat, 0.9)).join("") + R.line([[396, 270], [440, 244], [470, 226]], R.w * 0.9) + R.line([[538, 270], [500, 246], [472, 226], [510, 190], [528, 156]], R.w * 0.9));
  const sleeve = (s) => { const m = (L) => L.map((p) => [468 + s * (p[0] - 468), p[1], p[2]]), a = [[210, 214], [186, 226], [168, 272, 1], [176, 180], [196, 100], [208, 60], [230, 130], [262, 218]], b = [[150, top], [156, -300], [168, 0], [196, 70], [228, 140], [252, 216], [262, 318, 1], [276, 250], [300, 170], [312, 110], [306, 60], [284, 0], [270, -300], [270, top]], inn = [[176, 262], [190, 214], [230, 210], [258, 226], [260, 300], [250, 366, 1], [240, 300], [220, 250]];
    const W = R.T(m([[212, 262]])[0]), h = hand("relax", { x: W[0], y: W[1], ang: 92 * s * R.f + (s * R.f < 0 ? 0 : 0) + 3 * Math.sin(TAU * t / 3.3 + s), side: s * R.f > 0 ? 1 : -1, k: st.k * 1.02, size: "ghost", skin: sk, nails: 1, fdir: 90, owner: `kun.${s > 0 ? "near" : "far"}`, w: R.w * 0.92, cover: "the arm hangs inside the sleeve from above the frame" });
    const wr = form(R, m([[196, 200], [230, 200], [234, 270], [230, 300], [196, 300], [192, 262]]), sk.f, sk.s, "", { ink: 0 }) + [m([[195, 220], [192, 285]]), m([[231, 220], [233, 285]])].map((l) => ink(path(R.P(l), false), R.w)).join("");
    return { s: form(R, m(inn), M.gownS, null) + wr + h.svg + form(R, m(a), M.gown, M.gownD, R.mot("sprig", 468 + s * (212 - 468), 160, 180 - 10 * s, 60, M.gownPat, 0.8), { open: [0, 7] }) + form(R, m(b), M.gown, M.gownD, [[262, 80, 170, 180], [240, -80, 184, 180], [226, -240, 184, 180], [286, 210, 178, 70]].map(([x, y, an, z]) => R.mot("sprig", 468 + s * (x - 468), y, 180 + (an - 180) * s, z, M.gownPat, 0.95)).join("") + [[216, 36], [226, 20], [218, 74], [268, 170], [288, 188]].map(([x, y]) => R.mot("dot", 468 + s * (x - 468), y, 0, 14, M.gownPat, 0.9)).join("")), at: h.at }; };
  const l = sleeve(1), r = sleeve(-1), hd = R.T([468, 300 + 0.68 * U]);
  return { back: motifDefs() + l.s + r.s, front: body + neck, hands: "", handsUnder: "", at: { neck: R.T([468, 300]), headAt: { x: hd[0], y: hd[1], k: st.k, yaw: 0, roll: 180, pitch: 0 }, handNear: l.at, handFar: r.at, miss: { near: 0, far: 0 }, nape: R.T([468, 330]) } };
}

// =====================================================================================================================================
// CONTACT
// =====================================================================================================================================
// neckHold(mode, o): the nail in a neck and the hand on it. The hand is placed FROM the nail, so it can never drift off, whatever both bodies do.
//   1. the held one first: b1 = mamaBody(...), H1 = kunHead(spread b1.at.headAt)      2. N = neckHold("press", { nape: H1.at.nape, k, out, bent, ... })
//   3. the holder: b2 = girlBody(pose, { ..., far: N.arm })  (N.arm goes to the arm on the neck: girl kneel / tiptoe / bust = far, Mama kneelBehind = far)
//   4. draw: holder (head.back, back, front, head.front), N.under? = b2.handsUnder, held one (all of it), N.svg (the nail, over the hair), b2.hands
//   mode  pinch (index on the head, thumb under it: 1, 12) | pull (u 0..1 draws it out by one finger) | land (12: u: the fingers let go, the thumb comes over, lands and pushes it in) | press (thumb pad flat on it: 13-16) | slip (u: the thumb slides off, 19) | set (the new nail goes in, u) ; swapped = small: true
//   o = { nape: [x, y], k, flip (the holder comes from screen right), out 0..1, bent 0..1, small, u, t, tremble 0..1 (effort), roll (the held head's roll), glint, moon, dx, dy: hh offsets of the nail from the nape, press: "thumbSide" = the pushing thumb with curled fingers in view, rimV: where the fingers hold the plate (-1.75; -1 = right on it, for a small far hand) }
//   -> { svg, arm (hand it on), nail (kun-nail's result), at: { entry, head } }      check: b2.at.miss.far must stay under 3 px (else bring the holder closer)
export function neckHold(mode, o) {
  const TP = o.press ?? "thumbPress", f = o.flip ? -1 : 1, k = o.k, u = clamp(o.u ?? 0), t = o.t ?? 0, tr = (o.tremble ?? 0) * 0.006 * k, jit = [tr * Math.sin(t * 57), tr * Math.sin(t * 43 + 1)], jerk = mode === "pull" ? 0.45 * ease(u / 0.42) + 0.55 * ease((u - 0.55) / 0.45) : u;
  const out = o.out ?? { pinch: 0.3, pull: lerp(0.3, 0.95, jerk), press: 0.12 + 0.02 * Math.sin(t * 9), slip: 0.3 + 0.4 * u, land: lerp(0.3, 0.1, ease((u - 0.6) / 0.4)), set: lerp(0.9, 0.08, ease(u)) }[mode] ?? 0.4, bent = o.bent ?? (mode === "pull" ? jerk : 0), roll = (o.roll ?? 0);
  const entry = [o.nape[0] + (o.dx ?? 0) * k * f, o.nape[1] + (o.dy ?? 0.05) * k], ang0 = -124 + roll * f, N = nail({ x: entry[0], y: entry[1], ang: f > 0 ? ang0 : -180 - ang0, bend: -f, k, out, bent, small: o.small, s: o.s ?? (o.small ? 1.35 : 1), glint: o.glint, moon: o.moon });
  const press = mode === "press" || mode === "slip" || (mode === "set" && u > 0.6), off = mode === "slip" ? ease(u) : 0, gp = press ? N.top : N.rim(o.rimV ?? -1.75);
  const arm = { grip: [gp[0] + jit[0] + off * 0.2 * k * f * -0.4, gp[1] + jit[1] + off * 0.3 * k], pose: mode === "pull" || mode === "set" ? "pull" : press ? TP : "pinch", ang: (press ? 2 : 6) * f + (mode === "pull" ? -8 * jerk * f : 0), side: 1 };
  if (mode === "pull") { arm.pose = "pinch"; arm.to = "pull"; arm.u = ease(u * 4); } if (mode === "set") { arm.pose = "pull"; arm.to = TP; arm.u = ease((u - 0.45) / 0.25); arm.grip = mid(N.rim(o.rimV ?? -1.75), N.top, ease((u - 0.45) / 0.25)); }
  if (mode === "land") { const v = ease(u / 0.6), g = mid(N.rim(o.rimV ?? -1.75), N.top, v); arm.pose = "pinch"; arm.to = TP; arm.u = v; arm.grip = [g[0] - 0.05 * k * f * Math.sin(Math.PI * v), g[1] - 0.07 * k * Math.sin(Math.PI * v)]; arm.ang = lerp(6, 2, v) * f; }
  const nk = (o.small ? 0.8 : 1) * k, fs = skinOf(o.grey ?? 0), lp = (u1, v1) => [entry[0] + (u1 * f) * nk, entry[1] + v1 * nk], lip = o.lip === false ? "" : `<path d="${path([[...lp(-0.036, -0.012), 1], lp(-0.012, 0.004), lp(0.014, 0.012), [...lp(0.04, 0.012), 1], lp(0.034, 0.05), lp(0.006, 0.052), lp(-0.02, 0.03)])}" fill="${fs.f}"/>` + taperLine([lp(-0.034, -0.008), lp(-0.008, 0.008), lp(0.036, 0.014)], 0.016 * nk, { a: 0.4, b: 0.5 });
  return { svg: N.svg + lip, arm: { ...arm, ...(o.arm ?? {}) }, nail: N, at: { entry, head: N.head } };
}

// neckClose(o) = the full-frame close-up (shots 2, 14, 29, 31): the nape, the hairline, the nail, the fingers. Put a room (or nothing) behind it; it fills 1080 x 1920 by itself.
//   o = { mode, u 0..1, who: "mama" | "girl" | "kun", t, out, bent, grey 0..1 (frost round the nail), tremble 0..1, lift 0..1 (small hairs stand up), hairOver 0..1 (black hair lies over the nape), moon, heal 0..1 (kun: the living colour runs back), bg: false (no wall), x, y (where the nail enters, default 640, 1010), glint, push 0..1 (skin gives), tip 0..1 (the bent nail's head tips further over) }
//   modes  pinch (2: fingers close, u 0 = just open .. 1 = tight) | pull (2: u draws it out in two jerks and bends it) | press (14: the thumb pad on it; out moves it) | slip (14: u slides the thumb off) |
//          set (29: feel for the place u 0 .. .45, set it, the thumb pushes it home u .8 .. 1) | comb (31: the comb comes down, catches at u .6, tugs) | none
//   -> { svg, at: { nail: [x, y] (its head), entry, tip } }
export function neckClose(o) {
  const mode = o.mode ?? "pinch", u = clamp(o.u ?? 1), t = o.t ?? 0, who = o.who ?? "mama", kid = who === "girl", grey = o.grey ?? 0, X = o.x ?? 640, Y = o.y ?? 1010, w = 12, sk = skinOf(who === "kun" ? 1 : 0), gk = skinOf(1), br = 5 * Math.sin(TAU * t / 3.5), lt = o.light ?? 1;
  const jerk = 0.45 * ease(u / 0.4) + 0.55 * ease((u - 0.55) / 0.42), tr = (o.tremble ?? (mode === "press" ? 0.6 : 0)) * 3, jx = tr * Math.sin(t * 57), jy = tr * Math.sin(t * 43 + 1);
  const out = o.out ?? { pinch: 0.42, pull: lerp(0.42, 1, jerk), press: 0.3, slip: 0.3 + 0.45 * u, set: u < 0.45 ? 1 : lerp(1, 0.06, ease((u - 0.72) / 0.25)), comb: 0.32 + 0.16 * ease((u - 0.6) / 0.3) }[mode] ?? 0.42, bent = o.bent ?? (mode === "pull" ? jerk : 0);
  const Q = (L) => L.map((p) => [p[0] + (kid ? (p[0] < X ? 1 : -1) * 46 * ss(1500, 900, p[1]) : 0), p[1] + br * ss(700, 1500, p[1]), ...p.slice(2)]);
  const F = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
  let s = motifDefs();
  if (o.bg !== false) { s += `<rect width="1080" height="1920" fill="${mixc(M.wallD, M.wall, 0.45)}"/>` + F(path([[1080, 200], [760, 420], [700, 900], [820, 1300], [1080, 1500], [1300, 900]]), M.wall, 0.75) + F(path([[1100, 420], [900, 560], [860, 900], [930, 1180], [1100, 1300], [1200, 860]]), M.wallLit, 0.75); s += F(path([[-80, 300], [160, 340], [330, 640], [360, 1000], [250, 1260], [-80, 1420]]), M.wall, 0.8) + F(path([[-80, 520], [90, 560], [200, 760], [210, 1000], [110, 1180], [-80, 1240]]), M.wallLit, 0.5); for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { const x = 10 + j * 110, y = 120 + i * 130 + (j % 2) * 60; s += taperLine([[x - 50, y + 46], [x, y], [x + 50, y + 46]], 8, { col: M.weave, op: 0.5 }) + taperLine([[x - 50, y + 84], [x, y + 38], [x + 50, y + 84]], 5, { col: M.weave, op: 0.35 }); } for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = 860 + j * 110, y = 320 + i * 130 + (j % 2) * 60; s += taperLine([[x - 50, y + 46], [x, y], [x + 50, y + 46]], 7, { col: M.weave, op: 0.45 }); } }
  // hair that hangs behind the neck
  const L0 = (pts, wd, seed, k2 = 560) => lock(pts.map((p, i) => [p[0] + 9 * Math.sin(TAU * t / 3 + seed + i * 0.5) * i / pts.length, p[1]]), wd, { k: k2, prof: [0.7, 0.9, 1, 1, 0.96, 0.9, 0.85, 0.8], step: 0.12 });
  const plainH = kid, swept = who === "mama", LK = (pts, wd, seed, step = 0.12) => { const C = pts.map((p, i) => [p[0] + 9 * Math.sin(TAU * t / 3 + seed + i * 0.5) * i / pts.length, p[1]]), e = C[C.length - 1]; if (e[1] > 2200) C.push([e[0], 3400]); let r = lock(C, wd, { k: 560, far: plainH, prof: [0.7, 0.9, 1, 1, 0.96, 0.9, 0.88, 0.86, 0.84], step }); if (plainH) for (const [a0, a1, w2, b0] of [[-0.34, 0.24, 0.2, 0], [0.36, -0.12, 0.26, 2], [0.02, 0.4, 0.08, 1]]) r += taperLine(C.slice(b0).map((p, i, L3) => [p[0] + wd * (lerp(a0, a1, i / (L3.length - 1)) + 0.1 * Math.sin(i * 1.3 + seed)), p[1]]), wd * w2, { col: M.hair, a: 0.25, b: 0.35 }); return r; };
  s += F(path(swept ? [[560, 300], [560, 900], [700, 1200], [860, 1300], [1010, 1240], [1100, 700], [1100, -60], [600, -60]] : [[250, -60], [190, 300], [215, 700], [300, 1000], [420, 1200], [820, 1200], [930, 1000], [1010, 700], [1010, 300], [960, -60]]), M.hairS);
  // the nape
  const neck = Q([[420, 560], [404, 760], [388, 960], [352, 1130], [262, 1270], [90, 1392], [-60, 1450], [-60, 1990], [1140, 1990], [1140, 1430], [1010, 1370], [896, 1262], [842, 1120], [826, 960], [826, 760], [820, 560]]), nd = path(neck), id = KU.uid("n");
  // the colour drains out of the skin: one uneven wash in seven quiet steps, running down the spine in soft fingers
  const R0 = (kid ? 250 : 330) * ease(grey), wash = (q) => { const P2 = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, dn = Math.max(0, Math.sin(a)), n1 = 1 + 0.09 * Math.sin(2 * a + 1.1) + 0.07 * Math.sin(3 * a + 4.2 + q * 0.6) + dn * (0.12 + 0.17 * Math.sin(7 * a + 0.8 + q * 0.5)) + 0.05 * Math.sin(5 * a + 2.6), r = R0 * q * lerp(1, n1, 0.35 + 0.65 * q); P2.push([X + Math.cos(a) * r, Y + 14 + Math.sin(a) * r * 1.06]); } return path(P2); };
  let inn = F(path(Q([[300, 480], [420, 640], [452, 900], [436, 1130], [360, 1290], [180, 1420], [-80, 1480], [-80, 480]])), sk.s, 0.55) + F(path(Q([[700, 760], [790, 860], [796, 1050], [850, 1220], [960, 1350], [1140, 1440], [1140, 700]])), sk.l, 0.5) + F(path(Q([[380, 560], [860, 560], [850, 800], [742, 800], [640, 852], [560, 816], [450, 836], [370, 800]])), sk.s, 0.6);
  inn += [[[520, 930], [512, 1080], [470, 1240]], [[716, 930], [728, 1080], [776, 1240]]].map((l) => taperLine(Q(l), 13, { col: sk.s, a: 0.5, b: 0.6, op: 0.7 })).join("") + F(path(Q([[628, 1090], [646, 1180], [650, 1320], [636, 1440], [612, 1440], [606, 1320], [612, 1180]])), sk.s, 0.22);   // two sinews, the spine's soft furrow
  if (R0 > 4) {
    [1.12, 1, 0.88, 0.76, 0.63, 0.5, 0.36].forEach((q, i) => { inn += F(wash(q), mixc(sk.f, mixc(gk.f, M.hollow, 0.34 - 0.03 * i), (i + 1) / 7 * 0.94)); });
    for (const [a, b, ln, sd] of [[0.5, 0.3, 1.12, 1], [1.25, -0.35, 1.3, 2], [2.05, 0.3, 1.22, 3], [2.8, -0.25, 1.05, 4], [3.7, 0.3, 0.9, 5], [5.9, -0.3, 0.95, 6]]) { const at2 = (u2) => { const an = a + b * u2 + 0.05 * Math.sin(u2 * 9 + sd * 2), r2 = R0 * lerp(0.2, ln, u2); return [X + Math.cos(an) * r2, Y + 14 + Math.sin(an) * r2 * 1.1]; }, vc = mixc(M.hollow, sk.s, 0.25); inn += taperLine([0, 0.25, 0.5, 0.75, 1].map(at2), 5, { col: vc, a: 0.05, b: 0.9, op: 0.6 }); const p1 = at2(0.55), an = a + b * 0.55 + (sd % 2 ? 0.5 : -0.5); inn += taperLine([p1, [p1[0] + Math.cos(an) * R0 * 0.16, p1[1] + Math.sin(an) * R0 * 0.16], [p1[0] + Math.cos(an + 0.2) * R0 * 0.32, p1[1] + Math.sin(an + 0.2) * R0 * 0.32]], 3.6, { col: vc, a: 0.05, b: 0.9, op: 0.55 }); }
  }
  if (o.heal > 0) { const h0 = skinOf(0), rr = 1500 * o.heal, ring = (q) => path(Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU, r = rr * q * (1 + 0.07 * Math.sin(3 * a + 1) + 0.06 * Math.sin(7 * a + 2) + 0.05 * Math.sin(5 * a)); return [X + Math.cos(a) * r, Y + 14 + Math.sin(a) * r]; })); [1, 0.88, 0.76, 0.64].forEach((q, i) => { inn += F(ring(q), mixc(sk.f, h0.f, (i + 1) / 4)); }); }   // shot 29: brown runs back from the nail outward
  s += `<clipPath id="${id}"><path d="${nd}"/></clipPath><path d="${nd}" fill="${sk.f}"/><g clip-path="url(#${id})">${inn}</g>` + ink(path(neck.slice(0, 8), false), w) + ink(path(neck.slice(9), false), w);
  // the collar
  const cl = Q([[-60, 1500], [80, 1486], [230, 1500], [400, 1552], [560, 1590], [700, 1592], [860, 1552], [1000, 1500], [1140, 1478], [1140, 1990], [-60, 1990]]), cf = kid ? M.blo : who === "kun" ? M.gown : M.keb, cd = kid ? M.bloD : who === "kun" ? M.gownD : M.kebD, cp = kid ? M.bloPat : who === "kun" ? M.gownPat : M.kebPat;
  const edge = lobes(Q([[-60, 1500], [70, 1488], [210, 1498], [350, 1536], [490, 1576], [630, 1592], [770, 1576], [910, 1532], [1040, 1490], [1140, 1478]]), 34, 1).map((p) => [p[0], p[1], p[2]]), top = kid ? cl.slice(0, 9) : edge, cd2 = path([...top, [1140, 1990, 1], [-60, 1990, 1]]), ci = KU.uid("n");
  s += F(path([...top.map((p) => [p[0] + 6, p[1] - 26]), [1140, 1700], [-60, 1700]]), sk.s, 0.55) + `<clipPath id="${ci}"><path d="${cd2}"/></clipPath><path d="${cd2}" fill="${cf}"/><g clip-path="url(#${ci})">` + F(path([[-60, 1500], [200, 1560], [330, 1700], [300, 1990], [-60, 1990]]), cd, 0.6) + `<path d="${path(top.map((p) => [p[0], p[1] + (kid ? 34 : 26)]), false)}" fill="none" stroke="${cp}" stroke-width="${kid ? 10 : 34}" opacity="0.7"/>` + (kid ? [180, 330, 480, 630, 780, 930].map((x, i) => motif("flower", x, 1690 + 24 * Math.sin(i * 2), 0, 96, cp)).join("") : [[150, 1760, 34], [390, 1810, 16], [630, 1830, 0], [870, 1806, -16], [1040, 1750, -34]].map(([x, y, a]) => motif("sprig", x, y, a, 230, cp)).join("") + [270, 510, 750, 960].map((x, i) => motif("dot", x, 1700 + 30 * (i % 2), 0, 26, cp)).join("")) + `</g>` + ink(path(top, false), w);
  // the hairline: a dark mass combed up and away, its lower edge in small points, with a few fine hairs on the skin
  const edgeH = [[330, 560], [352, 690], [384, 772], [406, 836, 1], [424, 824], [470, 842], [500, 872, 1], [516, 852], [566, 864], [604, 896, 1], [620, 864], [664, 858], [700, 878, 1], [712, 850], [756, 836], [792, 850, 1], [816, 790], [850, 690], [880, 560]].map((p) => (kid ? Q([p])[0] : p));
  if (swept) {   // Mama: the hair is swept up from the nape and over her right shoulder in three heavy braids
    const head = [[120, -80], [128, 200], [180, 440], [270, 610], [372, 742], [430, 806], [500, 850], [580, 872], [660, 880], [740, 886], [830, 930], [1000, 900], [1120, 500], [1120, -80]];
    s += F(path(head), M.hair) + ink(path(head.slice(0, 7), false), w);
    s += [[[300, 150], [350, 420], [470, 640], [600, 770]], [[210, 60], [250, 330], [360, 590], [470, 730]], [[430, -20], [500, 260], [640, 480]], [[640, -40], [720, 200], [850, 400]], [[380, 690], [480, 790], [600, 838], [720, 850]]].map((l, i) => taperLine(l, 13 + 6 * hash(i), { col: M.sheen, a: 0.3, b: 0.3, op: 0.85 })).join("");
    s += LK([[640, -90], [740, 130], [880, 340], [1000, 580], [1060, 860], [1080, 1160], [1100, 1560], [1070, 2300]], 230, 1, 0.135) + LK([[380, -90], [450, 150], [600, 390], [790, 580], [930, 790], [985, 1060], [1000, 1380], [965, 1760], [990, 2300]], 246, 2, 0.13) + LK([[196, -60], [240, 230], [350, 480], [520, 660], [700, 760], [840, 890], [900, 1090], [890, 1400], [860, 1760], [900, 2300]], 176, 3, 0.115);
    s += lock([[176, 330], [262, 540], [386, 706], [530, 806], [680, 846], [800, 902], [848, 1010], [866, 1160], [850, 1330]].map((p, i) => [p[0] + 5 * Math.sin(TAU * t / 3 + i * 0.6) * i / 8, p[1]]), 62, { k: 560, prof: [0.4, 0.8, 1, 1, 1, 0.95, 0.8, 0.5, 0.1], step: 0.085 });
  } else {
    s += F(path([[210, -80], [230, 300], ...edgeH, [990, 300], [1000, -80]]), M.hair);
    for (let i = 0; i < 9; i++) { const v = i / 8, x0 = lerp(400, 822, v), y0 = 800 - 30 * Math.sin(v * 9) - 60 * Math.abs(v - 0.5), x1 = lerp(300, 900, v); if (!kid) s += taperLine([[x0, y0], [lerp(x0, x1, 0.5) + 34 * Math.sin(i * 1.7), 560], [x1 + 46 * Math.sin(i * 2.1), 280], [lerp(260, 950, v), -40]], 10 + 20 * hash(i), { col: M.sheen, a: 0.5, b: 0.05, op: 0.75 }); }
  }
  for (let i = 0; i < 11; i++) { const x0 = 420 + i * 36 + 12 * hash(i), y0 = 862 + 22 * Math.sin(i / 10 * Math.PI) + 10 * hash(i * 2), up = (o.lift ?? 0) * (0.6 + 0.6 * hash(i * 7)), ln = 60 + 70 * hash(i * 3.1), a = lerp(90 + (hash(i * 9) - 0.5) * 60, 90 + (hash(i * 9) - 0.5) * 150 + (x0 < X ? 70 : -70), up) + 3 * Math.sin(t * 2.1 + i), dx = Math.cos(a * D), dy = Math.sin(a * D); s += taperLine([[x0, y0 - 16], [x0 + dx * ln * 0.5 + 8 * Math.sin(i * 3), y0 + dy * ln * 0.5], [x0 + dx * ln, y0 + dy * ln]], 6, { col: M.hair, a: 0, b: 0.9 }); }
  // the locks at both sides
  const sideR = [[[930, -60], [980, 240], [950, 560], [900, 820], [930, 1090], [990, 1340], [980, 1700], [1010, 2300]], [[1040, -60], [1080, 260], [1040, 600], [1010, 880], [1050, 1160], [1090, 1420], [1060, 1800], [1090, 2300]], [[850, -80], [900, 160], [880, 420], [850, 640], [842, 860], [880, 1080], [900, 1400], [890, 2300]]];
  const sideL = [[[150, -60], [120, 260], [180, 560], [230, 760], [190, 960], [120, 1180], [110, 1600], [60, 2300]], [[260, -80], [250, 200], [290, 460], [330, 640], [316, 800], [250, 960], [200, 1250], [150, 2300]]];
  const ov = o.hairOver ?? 0; let front = "";
  if (!swept) {
    front += LK(sideR[1], 236, 1, 0.135) + LK(sideR[0], 170, 2, 0.115) + LK(sideL[0], 230, 3, 0.13);
    if (kid) { const g = mode === "comb" ? ease(u / 0.62) : 1; front += LK(sideL[1], 130, 4) + [[720, 150, 330, 6], [560, 170, -330, 7], [640, 140, 270, 8]].map(([x, wd, off, sd]) => LK([[x, -70], [x + 26, 220], [x - 18, 480], [x + off * 0.5 * g, 700], [x + off * g, 900], [x + off * 1.1 * g + 20, 1100], [x + off * 0.9 * g - 14, 1400], [x + off * 0.7 * g + 16, 1800], [x + off * 0.6 * g, 2300]], wd, sd)).join("") + LK(sideR[2], 96, 5); }
  }
  s += (mode === "comb" ? "@NAIL@" : "") + front;   // the child's nail lies under her hair until the comb drags it aside
  if (ov > 0) {   // fingers part the hair: heavy locks bow away from the nail and close again under it, an almond of bare skin
    const op = ease((u - 0.05) / 0.35), alm = (y) => Math.exp(-(((y - Y - 20) / 300) ** 2)), Ys = [-70, 200, 480, 700, 860, 1010, 1160, 1330, 1600, 1900, 2300];
    for (const [i, sd, base, wd, m, sway] of [[0, -1, 372, 250, 0.35, 30], [1, 1, 384, 236, 0.35, 34], [2, -1, 206, 214, 0.75, 34], [3, 1, 214, 240, 0.75, 26], [4, 1, 64, 176, 1, 20], [5, -1, 58, 190, 1, 22]])
      s += LK(Ys.map((y, j) => [X + sd * (base + (1 - ov) * 320 + lerp(14, 178, op) * m * alm(y) - (i > 3 ? 40 * ease((420 - y) / 400) : 0)) + sway * Math.sin(y * 0.0052 + i * 2.1), y]), wd, 7 + i, [0.14, 0.13, 0.12, 0.135, 0.105, 0.115][i]);
    s += [[-1, 0.2], [1, 1.1], [-1, 2.3]].map(([sd, q]) => taperLine([0, 1, 2, 3].map((j) => { const y = Y - 260 + j * 150; return [X + sd * (lerp(6, 96, op) * alm(y) + 8 * Math.sin(j * 2 + q)), y]; }), 6, { col: M.hair, a: 0.2, b: 0.6 })).join("");
  }
  // the nail and its shadow on the skin
  const nk = kid ? 860 : 760, pushIn = o.push ?? 0, moving = mode === "set" && u < 0.72, feel = mode === "set" ? ease(u / 0.42) : 1, cc = o.c ?? 1, kick = mode === "comb" && cc > 0 ? 13 * Math.exp(-cc * 7) * Math.cos(cc * 34) - 5 * ease(cc / 0.15) : 0, ang = (kid ? -100 : -111) + kick;
  const ex = X + (moving ? (1 - feel) * 90 * Math.cos(u * 13) - (1 - ease((u - 0.45) / 0.2)) * 70 : 0), ey = Y + (moving ? (1 - feel) * 60 * Math.sin(u * 10) + (1 - ease((u - 0.45) / 0.2)) * 60 : 0);
  const N = nail({ x: ex, y: ey, ang, k: nk, out, bent, bend: 1 + 0.6 * (o.tip ?? 0), small: kid, point: moving, glint: o.glint ?? 1, moon: o.moon });
  let shd = ""; if (!moving) shd = F(path([[X - 30, Y - 8], [X + 6, Y - 26], [X + 40, Y - 4], [X + 34, Y + 30], [X - 4, Y + 38], [X - 34, Y + 20]]), mixc(sk.s, grey > 0.3 ? gk.s : sk.s, 1), 0.75) + taperLine([[X + 6, Y + 12], [X + 60, Y + 38], [X + 120, Y + 58]], 30, { col: sk.s, op: 0.38, a: 0.2, b: 0.5 }) + taperLine([[X - 26, Y + 24], [X + 6, Y + 40], [X + 36, Y + 20]], 9, { a: 0.5, b: 0.5, op: 0.8 });
  // the skin closes over the foot of the shaft like cloth round a pin: a soft lip, no wound
  const fs = o.heal > 0.1 ? skinOf(0) : grey > 0.25 ? gk : sk, lip = moving ? "" : F(path([[X - 34, Y - 2], [X - 14, Y + 3], [X + 14, Y + 4], [X + 38, Y - 4], [X + 34, Y + 26], [X, Y + 34], [X - 32, Y + 24]]), fs.f) + taperLine([[X - 30, Y - 3], [X - 4, Y + 7], [X + 34, Y - 4]], 8, { a: 0.4, b: 0.4 });
  if (mode !== "comb") s += shd; const nailS = (mode === "comb" ? shd : "") + N.svg + lip; let hold = "", tip = null;
  const handOn = (pose, extra, size = "child", hk = 1060) => {
    const g = extra.grip, an = extra.ang ?? 0, base = { ...extra, k: hk, size, w, ang: an, skin: skinOf(extra.grey ?? 0), detail: 1 }, W = wristFor(pose, base), nd2 = (natural(pose, { to: extra.to, u: extra.u }) + an) * D * 0.72, S = [W[0] - Math.cos(nd2) * 1200, W[1] - Math.sin(nd2) * 1200 + 60];
    const A = arm({ from: S, to: W, k: hk, size, sleeve: null, l: [0.6, 0.6], elbow: [lerp(S[0], W[0], 0.5), lerp(S[1], W[1], 0.5) + 20], lw: w, skin: base.skin, light: lt, w: 1, owner: "neck.hand", fore: 0.9, holding: true }), h = hand(pose, { ...base, x: W[0], y: W[1], fdir: A.dir, stub: A.stub, big: true, owner: "neck.hand" }); tip = h.at; return { arm: A.svg, under: h.under, over: h.over };
  };
  if (mode === "pinch" || mode === "pull") { const c = mode === "pinch" ? 1 - ease(u) : 0, h = handOn(mode === "pinch" ? "touch" : "pinch", { to: mode === "pinch" ? "pinch" : "pull", u: mode === "pinch" ? ease(u) : ease(u * 3), grip: [N.rim(-1.05)[0] + jx - 80 * c, N.rim(-1.05)[1] + jy + 34 * c], ang: 4 - 7 * (mode === "pull" ? jerk : 0) }); s += h.arm + h.under + nailS + h.over; }
  else if (mode === "press" || mode === "slip" || mode === "set") { const e = mode === "slip" ? ease(u) : 0, q = mode === "set" ? ease((u - 0.5) / 0.18) : 1, h = handOn(mode === "set" ? "pull" : "thumbPress", { to: "thumbPress", u: q, grip: [lerp(N.rim(-1.05)[0], N.top[0], q) + jx + 74 * e, lerp(N.rim(-1.05)[1], N.top[1], q) + jy + 60 * e], ang: 20 + 14 * e, under: [] }); s += (q > 0.5 ? nailS + h.arm + h.over : h.arm + nailS + h.over); }
  else if (mode === "comb") {   // the comb comes down through the hair; a tooth takes the small nail and tugs
    // c = s since the tooth hits the nail's head: it comes in moving, dips 9 px, bounces back 18 px, settles; the head sits between two teeth, so the nail lies over them from just before the hit
    const ck = 1180, U = ck / 262, a = -28 * D, px = 79.7, py = 58, tx = (px * Math.cos(a) - py * Math.sin(a)) * U, ty = (px * Math.sin(a) + py * Math.cos(a)) * U, q = clamp(-cc / 0.64), KY = [[0, 0], [0.035, 9], [0.13, -18], [0.3, -2], [0.46, -7], [1, -4]];
    let dy = -420 * (0.35 * q + 0.65 * q * q); if (cc > 0) for (let i = 1; i < KY.length; i++) if (cc >= KY[i - 1][0]) dy = lerp(KY[i - 1][1], KY[i][1], ease((cc - KY[i - 1][0]) / (KY[i][0] - KY[i - 1][0])));
    const gx = X - 34 - tx + 10 * q, gy = Y - 118 + 46 - ty + dy, over = cc > -0.2;
    s = s.replace("@NAIL@", over ? "" : nailS) + (over ? shd : "") + comb(gx, gy, -28, ck); const h = handOn("holdComb", { grip: [gx, gy], ang: 14 }, "woman", 900); s += h.arm + h.under + h.over;
    // the hairs that hang from the teeth: slack until the hit, then pulled straight, with one short tremor
    if (cc > -0.12) { const op = clamp((cc + 0.12) / 0.1), ta = ease(cc / 0.1), tw = 7 * Math.exp(-Math.max(0, cc) * 6) * Math.sin(cc * 60) * (cc > 0 ? 1 : 0); let L = ""; [[52, -150, 250], [61, -84, 320], [70.5, -26, 270], [89.3, 74, 330], [98.7, 130, 250], [108, 186, 190]].forEach(([tp, ex2, ey2], i) => { const A = [gx + (tp * Math.cos(a) - 50 * Math.sin(a)) * U, gy + (tp * Math.sin(a) + 50 * Math.cos(a)) * U], B = [X + ex2, Y + ey2], sl = (i % 2 ? 1 : -1) * 20 * (1 - ta) + tw; L += taperLine([A, [lerp(A[0], B[0], 0.35) + sl, lerp(A[1], B[1], 0.35)], [lerp(A[0], B[0], 0.7) - sl * 0.7, lerp(A[1], B[1], 0.7)], B], 9, { col: M.hair, a: 0.7, b: 0.6 }); }); s += op < 1 ? `<g opacity="${f1(op * 10) / 10}">${L}</g>` : L; }
    if (over) s += N.svg + lip;
  } else s += nailS;
  return { svg: s, at: { nail: N.head, entry: [ex, ey], hand: tip } };
}

// =====================================================================================================================================
// WHOLE PAIRS
// =====================================================================================================================================
const stack = (b1, H1, b2, H2, N) => H2.back + b2.back + b2.front + H2.front + b2.handsUnder + H1.back + b1.back + b1.front + H1.front + N.svg + b2.hands + b1.hands;
// shots 1, 12, 13: Mama sits, the girl kneels behind her, her fingers on the nail (key-I1)
export function duoSit({ x = 671, y = 1862, k = 295, t = 0, mode = "pinch", girlFar = (a) => a, hold = {}, girl = {}, mama = {}, gh = {}, mh = {} }) {
  const b1 = mamaBody("sit", { x, y, k, t, seed: 2, ...mama }), H1 = kunHead({ ...b1.at.headAt, expr: "warm", look: [-0.9, 0.1], turn: 0, t, seed: 2, hair: { mode: "side" }, ...mh });
  const N = neckHold(mode, { nape: b1.at.nape, dy: 0, k, t, ...hold });
  const b2 = girlBody("kneel", { x: x - 1.5 * k, y: y - 0.42 * k, k, t, seed: 1, lean: 1, far: girlFar(N.arm), ...girl }), H2 = girlHead({ ...b2.at.headAt, expr: "wonder", look: [0.9, 0.3], t, seed: 1, ...gh });
  return { svg: stack(b1, H1, b2, H2, N), miss: b2.at.miss.far, N, H1, H2, b1, b2 };
}
// shots 30, 33: the same two places, the roles swapped (key-I9)
export function duoSwap({ x = 671, y = 1862, k = 295, t = 0, mode = "pinch", hold = {}, girl = {}, mama = {}, gh = {}, mh = {}, pose = "kneelBehind" }) {
  const b1 = girlBody("sitFront", { x, y, k, t, seed: 1, ...girl }), H1 = girlHead({ ...b1.at.headAt, expr: "sweetSmile", look: [-0.9, 0], t, seed: 1, hair: { mode: "loose" }, ...gh });
  const N = neckHold(mode, { nape: b1.at.nape, dy: 0, k, t, small: true, out: 0.62, ...hold });
  const b2 = mamaBody(pose, { x: x - 1.42 * k, y: y - 0.3 * k, k, t, seed: 2, lean: 9, ...(pose === "kneelBehind" ? { far: { ...N.arm, l: [0.8, 0.78] } } : {}), ...mama }), H2 = kunHead({ ...b2.at.headAt, expr: "shocked", look: [0.8, 0.8], turn: 0, t, seed: 2, hair: { mode: "back" }, ...mh });
  return { svg: stack(b1, H1, b2, H2, pose === "combing" && !hold.show ? { svg: "" } : N), miss: b2.at.miss.far, N, H1, H2, b1, b2 };
}
// shot 16: one clock for both; x, y = the floor under Mama at phase 0 (key-I5). gap = hh between the two pairs of feet; hair: { ... } for kunHead, trail: false = without the long locks down her back
export function duoWalk({ x = 520, y = 1590, k = 190, t = 0, phase = 0, turn = 0.6, grow = 0, stride = 1.15, gap = 1.54, trail = true, hold = {}, girl = {}, mama = {}, gh = {}, mh = {} }) {
  const b1 = mamaBody("bent", { x, y, k, t, seed: 2, phase, stride, skinGrey: 1, nails: 0.7, ...mama }), H1 = kunHead({ ...b1.at.headAt, expr: "frightened", look: [0.8, 0], turn, grey: 1, t, seed: 2, ...mh, hair: { mode: "back", grow, lean: -16, ...(trail ? { len: 1.5 } : {}), ...(mh.hair ?? {}) } });
  const N = neckHold("press", { nape: H1.at.nape, k, t, bent: 1, out: 0.16, roll: 30, tremble: 0.5, dx: -0.1, dy: 0.04, ...hold });
  const b2 = girlBody("tiptoe", { x: x - gap * k, y: y - 0.02 * k, k, t, seed: 1, phase, stride, far: { ...N.arm, l: [0.85, 0.78] }, ...girl }), H2 = girlHead({ ...b2.at.headAt, expr: "strain", look: [0.9, -0.3], t, seed: 1, ...gh });
  const L = trail ? walkLocks(b1, H1, { y, k, t, phase, grow, stride }) : { under: "", over: "" };
  return { svg: H1.back + L.under + H2.back + b2.back + b2.front + H2.front + b2.handsUnder + b1.back + b1.front + L.over + H1.front + N.svg + b2.hands + b1.hands, miss: b2.at.miss.far, N, H1, H2, b1, b2 };
}
// her long hair streams back over her shoulder and hangs behind the skirt, longer with every step (grow 0 hip, .5 knee, 1 on the floor and dragging); the tips come after the hips
function walkLocks(b1, H1, { y, k, t, phase, grow, stride }) {
  const fr = (a) => { const p = Math.max(0, phase - a), i = Math.floor(p); return (i + ease(p - i)) * stride; }, lag = (a) => clamp((fr(0) - fr(a)) * 1.0, 0, 0.8), [cx, cy] = [b1.at.headAt.x, b1.at.headAt.y], bk = b1.at.back, out = { under: "", over: "" };
  //  [seed, root from the head centre x, y; where it leaves her back (0 shoulder .. 1 hip); length; width; 1 = over the blouse]
  [[4, -0.34, 0.06, 1.0, 1.06, 0.2, 0], [0, -0.2, 0.02, 0.45, 1, 0.21, 0], [2, 0.02, 0.2, 0.2, 0.86, 0.19, 0], [1, -0.32, 0.18, 0.72, 0.92, 0.2, 0], [5, -0.24, 0.24, 0.88, 0.76, 0.17, 0], [3, -0.24, 0.3, 0.6, 0.98, 0.2, 1]].forEach(([i, ox, oy, off, ln, w, top]) => {
    const h = hash(i * 3.7 + 2), fall = y - 0.1 * k, len = lerp(1.75, 3.6, clamp(grow)) * ln * k, r0 = [cx + ox * k, cy + oy * k], sd = i % 2 ? 1 : -1, hip = [bk[0] - lerp(0.05, 1.02, off) * k, bk[1] + lerp(-0.1, 0.42, off) * k], P = [r0, [lerp(r0[0], hip[0], 0.34), lerp(r0[1], hip[1], 0.26) - 0.06 * k], [lerp(r0[0], hip[0], 0.72), lerp(r0[1], hip[1], 0.6) - 0.1 * k], hip];
    const n = 9; for (let j = 1; j <= n; j++) { const u = j / n, sw = Math.sin(TAU * t / 3 - u * 2.2 + i * 0.9) * 0.05 + sd * Math.sin(u * 7.4 + h * 3) * (0.1 + 0.05 * u), X = hip[0] - (0.16 * u * off + lag(0.1 + 0.32 * u) * 0.62 * u) * k + sw * k * Math.min(1, u * 2.2), Y = hip[1] + len * u, o = Math.max(0, Y - fall); P.push([X - o * 0.8 - (j === n ? 0.1 * k * -sd : 0), Math.min(Y, fall + 0.12 * k * h + 0.03 * k * Math.sin(j * 2 + i)) - (j === n ? 0.12 * k : 0)]); }
    out[top ? "over" : "under"] += lock(P, w * k, { k, side: sd, prof: [0.5, 0.8, 1, 1, 1, 1, 0.98, 0.92, 0.82, 0.66, 0.42, 0.05] });
  });
  return out;
}
// an even speed with a short soft start and stop (peak 1.25 x the mean, ease() has 1.5): for long bends, linear u in
const even = (u, a = 0.2) => { u = clamp(u); const v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
// shot 28: she sinks and bends over the girl (who faces her) and closes both hands round her back; the girl throws her arms round the bent neck: heads side by side, the near hand ON the nail spot. x, y = the ghost's floor. nail: true = the near fist holds the new nail
export function duoHug({ x = 380, y = 1700, k = 190, t = 0, u = 1, hug = 1, nail: withNail = false, girl = {}, ghost = {}, gh = {}, kh = {} }) {
  const SK = 1, BD = 36, e = even(u), f = ease(hug), G = { x, y, k, t, seed: 3, u, sink: SK * e, flat: true, bendDeg: BD * (e + 0.05 * Math.sin(Math.PI * clamp((u - 0.55) / 0.45))), ...ghost }, n0 = ghostBody("embrace", { ...G, u: 1, flat: true, sink: SK, bendDeg: BD, breath: 0, t: 0 }).at.neck;   // where the neck ends up: the girl stands under it
  const gx = n0[0] + 0.78 * k, back = [gx + 0.06 * k, y - 2.72 * k], b1 = ghostBody("embrace", { back, ...G }), H1 = kunHead({ ...b1.at.headAt, roll: (b1.at.headAt.roll ?? 0) + 16 * e, pitch: 12 * e, expr: "pity", turn: 1, smile: 0.35, t, seed: 3, hair: { mode: "back", grow: 0.2 }, ...kh });
  const nb = b1.at.neck, spot = [lerp(nb[0], H1.at.nape[0], 0.55), lerp(nb[1], H1.at.nape[1], 0.55)], rest = (sx, sy) => [gx + sx * k, y - sy * k], to = (p, q, m) => [lerp(p[0], q[0], f) - m * k * Math.sin(Math.PI * f), lerp(p[1], q[1], f)];
  const b2 = girlBody("hug", { x: gx, y, k, t, seed: 1, flip: true, u: hug, lean: lerp(-8, 6, f), near: { pose: withNail ? "fist" : "relax", ...(withNail ? { hold: "nail", nailAng: -150 } : { to: "close", u: f }), wrist: to(rest(-0.05, 2.75), [nb[0] - 0.4 * k, nb[1] - 0.1 * k], 0.3), ang: lerp(-60, 14, f), bend: -1, l: [0.78, 0.72], top: true }, far: { pose: "relax", to: "close", u: f, wrist: to(rest(-0.42, 2.8), [nb[0] - 0.1 * k, nb[1] + 0.12 * k], 0.42), side: -1, ang: lerp(-100, -28, f), bendMax: 74, l: [0.78, 0.74] }, ...girl }), H2 = girlHead({ ...b2.at.headAt, yaw: lerp(-35, -48, f), expr: "tearful", look: [-0.8, -0.5], blink: ss(0.75, 1, f), t, seed: 1, ...gh });
  return { svg: b2.back + (f > 0.4 ? b2.parts.farHand : "") + b1.handsUnder + H1.back + b1.back + b1.front + H1.front + (f > 0.4 ? "" : b2.parts.farHand) + H2.back + b2.front + H2.front + b1.hands + b2.parts.nearArm + b2.parts.nearHand, miss: { girl: b2.at.miss, ghost: b1.at.miss }, H1, H2, b1, b2, spot };
}
