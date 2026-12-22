// La Lechuza (new version): SHE HERSELF: head, neck, bodies (A1, 22 Dec 2026). Truth: lechuza-sheet (face!), key-I1, I3, I4, I6, I8. Feathers, legs, claws, socks: owl2-feathers.mjs. Wings, coat, flight: owl2-wings.mjs (A2).
// ============================== USAGE ==============================
//   import { owl, owlHead, owlBody, neck } from "./folklore/cast/owl2.mjs";    every frame: LZ.resetIds(); LZ.mood(...) FIRST
//   THE SHORT WAY   const o = owl(pose, st, head);   svg = o.svg   (or o.back ... your thing ... o.front)      st.x, st.y = her HEAD CENTRE at rest, st.k = px per hh: spread LP.VIEWS[...].heads.owl into st
//   poses  sill (WIN)  back (NEIGH)  front (FRONT)  bust (BREATH)  hang (SHEETS)  corner (WALL)  wallTop (WALLTOP)  shadow (WALL shot 16)
//   st = { x, y, k, t (s: wind in the loose feathers only, she never sways),
//          chest 0..1   the ONE thing that moves her chest: ribs + keel open, socks lift, on her back the whole mantle rises. 0 = dead still
//          lift 0..1    body feathers on end (default .55 * chest)
//          rim, rim2    { side: -1 | 1 screen, col, a }  default: moon (cyan) left; rim2 = candle: { side: 1, col: LZ.E.rim, a: 1 }     candle { side: -1 | 1, a 0..1 } = candle light from below on mask and neck
//          swing        deg, or (t) => deg: the socks and the rattle follow it, each a little later, with overshoot;   rattleSwing the same for the rattle alone (its click = the first pass through 0)
//          open 0..1    sill: her wings half open over the cradle        drop hh   hang: the head sinks, the neck stretches (0.14 = 60 px)        reach hh   corner: the head comes nearer round the edge, the body stays (0.09 = 40 px)
//          wings        front / bust: "hang" (default: her own wings at her sides, as on the sheet) | "none" when A2's coat() goes on top        socks: false = none
//          of, col, col2, a    shadow: which pose (default "front"), its two flat tones (default M.sheetD, a darker one)  }
//   head = everything owlHead takes except x, y, k. Poses bring their own yaw, roll and tip side: yaw, roll given here REPLACE the pose's; tip ADDS and is always positive = the way the painting tips (sill, back: crown to screen left).
//      FRAME 0:  owl("sill", { ...LP.VIEWS.WIN.heads.owl, t, candle: { side: -1, a: 1 }, rim2 }, { smile: 1 });  shot 1: tip 0 -> 26, smile 1 -> 1.12        LAST PICTURE:  owl("back", { ...LP.VIEWS.NEIGH.heads.owl, t, chest }, { yaw: 180 -> 10, smile: 1, tip: 26, breath })
//   -> { svg, back, front, at: { head (all of owlHead's points), jointL, jointR (wing joints, screen px), hipL, hipR, footL, footR, neckBase, chest, coat: { L, R } (outer edges, for A2) } }
//
//   owlHead(o) -> { back: "", front, at: { center, crown, chin, mouth, cornerL, cornerR, eyeL, eyeR, neckTop, neckDir (deg) } }        o = { x, y (centre), k, t,
//      yaw 0 front, + = faces screen right, any angle, 180 = from behind (all between are drawn: a turn 180 -> 0 is one clean move)    pitch + down    roll + clockwise    tip deg: the head goes on tipping round the neck (+ clockwise; to 40)
//      smile 0..1.15 (0 closed calm line, 1 the toothy smile)    cry 0..1 (jaw down to the throat, needle teeth, black beak inside; eyes calm)    talk 0..1 (tiny, on top of anything)
//      breath 0..1 (quills on end, ring up, cheeks in, mouth round; on top of a smile: the smile stays and opens)    bristle 0..1 (only quills + ring; default = breath)    look [lx, ly] -1..1    rim, rim2, candle, seed }
//   neck({ from [x, y], to [x, y], dirFrom, dirTo (deg: the way it runs at each end), k, w0 .27, w1 .2 (half widths hh), wring 0..1, candle, rim }) -> svg         from = the body
//   owlBody(pose, st) -> { back, front, neckFrom, at }  = the body alone        sockSwing(t, i, f) = the damped swing used here
import * as LZ from "../../legend-lz-look.mjs";
import * as LP from "../../legend-lz-plan.mjs";
import { path, sample, tubePts, f1 } from "./kun-hands.mjs";
import { kit, along, D } from "./owl2-feathers.mjs";
import { follow } from "../stock/life.mjs";
import { logHead } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp, mix } = LZ;
const sm = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); }, mixP = (a, b, q) => a.map((v, i) => (typeof v === "number" ? lerp(v, b[i] ?? v, q) : v)), line = (P) => path(P, false);
const g1 = (x, c, r) => Math.exp(-(((x - c) / r) ** 2));

// ================================================================ THE HEAD
// typed from crop-heads (262 px = 1 hh, centre 150,191). Right half, top dip -> chin; [u, v]
const MASK = { calm: [[0, -.168], [.075, -.262], [.17, -.302], [.27, -.282], [.345, -.2], [.385, -.09], [.388, .03], [.365, .13], [.318, .235], [.255, .335], [.165, .435], [.075, .492], [0, .5]],
  smile: [[0, -.168], [.075, -.262], [.17, -.302], [.275, -.282], [.352, -.2], [.392, -.09], [.4, .03], [.388, .13], [.35, .24], [.275, .35], [.175, .45], [.08, .508], [0, .518]],
  cry: [[0, -.255], [.075, -.335], [.17, -.372], [.27, -.35], [.35, -.265], [.392, -.15], [.385, -.02], [.345, .13], [.285, .29], [.225, .45], [.165, .62], [.085, .74], [0, .765]],
  breath: [[0, -.225], [.075, -.315], [.17, -.352], [.27, -.33], [.35, -.25], [.385, -.14], [.37, -.01], [.315, .1], [.262, .21], [.205, .33], [.15, .45], [.08, .53], [0, .55]] };
const EYE = { calm: [.204, .012, .134, .098, 17], smile: [.206, .004, .137, .11, 13], cry: [.208, -.135, .125, .108, 8], breath: [.208, -.125, .122, .113, 4] };   // u, v, rx, ry, tilt (outer corner up)
const MOUTH = { calm: [.108, .328, .322, .333, 1], smile: [.318, .172, .306, .412, 1.75], cry: [.118, .3, .025, .655, .62], breath: [.112, .225, .06, .385, .75] };   // half width, corner v, upper mid, lower mid, curve
// quills: root u, v (right side), the way they lie (dx, dy, dz), length at rest, on end
const QUILLS = [[.09, -.3, .3, -1, -.1, .13, .34], [.2, -.31, .55, -.9, -.2, .24, .42], [.24, -.2, .85, -.5, .25, .22, .3], [.335, -.215, 1, -.5, -.1, .36, .46], [.37, -.1, 1, -.12, 0, .27, .4], [.39, .06, 1, .15, -.2, .17, .4], [.365, .19, .75, .7, -.1, .18, .4], [.315, .262, .2, 1, .1, .31, .36], [.235, .365, .12, 1, 0, .17, .25]];
const HOODQ = [[.45, -.7, -.5, .16, .38], [-.3, -.85, -.35, .2, .4], [0, -.95, -.1, .1, .36], [.8, -.35, -.45, .22, .42], [-.8, -.4, -.4, .26, .42], [.85, .15, -.4, .12, .36], [-.86, .1, -.42, .16, .38], [.7, .5, -.4, .14, .32], [-.7, .5, -.4, .12, .32], [.25, -.35, -.9, .22, .36], [-.35, .1, -.92, .2, .34], [.4, .35, -.85, .18, .3], [-.1, -.65, -.75, .24, .38], [-.62, -.2, -.76, .2, .36], [.62, .02, -.78, .24, .36]];
const secR = (v, st = 1) => .5 * Math.sqrt(Math.max(.13, 1 - ((v > 0 ? v / st : v) / .66) ** 2));   // half width of the mask's cross section (an ellipse, twice as deep as wide: she has a real profile)
const FTH = []; // hood feathers on the skull: pole = the forehead, they stream back and down
{ const q = [0, -.62, .785], e1 = [1, 0, 0], e2 = [0, .785, .62];
  for (let r = 0; r < 20; r++) { const psi = (3 + r * 8.8) * D, nr = Math.max(5, Math.round(2 * Math.PI * Math.sin(psi) * .5 / .08)); for (let i = 0; i < nr; i++) { const sd = r * 40 + i, a = (i + (r % 2) * .5 + (hash(sd, 2) - .5) * .35) / nr * 2 * Math.PI, ps = psi + (hash(sd, 3) - .5) * .05, m = [0, 1, 2].map((j) => e1[j] * Math.cos(a) + e2[j] * Math.sin(a)), nn = [0, 1, 2].map((j) => q[j] * Math.cos(ps) + m[j] * Math.sin(ps)), d = [0, 1, 2].map((j) => -q[j] * Math.sin(ps) + m[j] * Math.cos(ps)); FTH.push({ nn, d, sd, r }); } } FTH.reverse(); }

// the caps and joins every stroke shares are written once
const pack = (s) => `<g stroke-linecap="round" stroke-linejoin="round">${s.replace(/ stroke-line(cap|join)="round"/g, "")}</g>`;
export function owlHead(o = {}) {
  const k = o.k ?? 300, t = o.t ?? 0, smile = clamp(o.smile ?? 0, 0, 1.2), cry = sm(o.cry ?? 0), br = clamp(o.breath ?? 0), brM = br * (1 - clamp(smile * 1.3)), brS = br * clamp(smile * 1.3), bri = clamp(o.bristle ?? br), talk = clamp(o.talk ?? 0);
  const rim = o.rim === undefined ? { side: -1, col: E.moonRim, a: 1 } : o.rim, rim2 = o.rim2 ?? null, flat = o.flat ?? null, candle = o.candle ?? null, seed = o.seed ?? 5, F = o.kit ?? kit({ k, t, seed, rim, rim2, flat, wind: o.wind ?? 1 }), LW = Math.max(2.4, .0175 * k);
  const yaw = ((((o.yaw ?? 0) + 540) % 360) - 180) || 0, Y = (yaw === -180 ? 180 : yaw) * D, pit = (o.pitch ?? 0) * D, tip = o.tip ?? 0, roll = (o.roll ?? 0) + tip, cR = Math.cos(roll * D), sR = Math.sin(roll * D);
  // tipping pivots on the top of the neck (0, .3) of the head as it stands before the tip
  const r0 = (o.roll ?? 0) * D, pv = [-Math.sin(r0) * .3, Math.cos(r0) * .3], tc = Math.cos(tip * D), ts = Math.sin(tip * D), cx = (o.x ?? 540) + k * (pv[0] - (pv[0] * tc - pv[1] * ts)), cy = (o.y ?? 600) + k * (pv[1] - (pv[0] * ts + pv[1] * tc));
  const cp = Math.cos(pit), sp = Math.sin(pit), cyw = Math.cos(Y), syw = Math.sin(Y);
  const rot = ([x, y, z]) => { const y1 = y * cp + z * sp, z1 = -y * sp + z * cp; return [x * cyw + z1 * syw, y1, -x * syw + z1 * cyw]; }, scr = (x, y) => [cx + (x * cR - y * sR) * k, cy + (x * sR + y * cR) * k], pr = (p) => { const q = rot(p); return [...scr(q[0], q[1]), q[2]]; };
  const lp3 = (T) => { let P = T.calm.map ? T.calm : null; if (Array.isArray(P[0])) return P.map((p, i) => mixP(mixP(mixP(p, T.smile[i], clamp(smile)), T.cry[i], cry), T.breath[i], brM)); return mixP(mixP(mixP(P, T.smile, clamp(smile)), T.cry, cry), T.breath, brM); };
  const mask = lp3(MASK), eye = lp3(EYE), dv = eye[1] - .012;
  // the profile of her face: brow back, a nose ridge that ends like a beak, lips, chin
  const bump = (u, v) => { const w = v - dv * .8; return .075 * g1(u, 0, .075) * (w < .225 ? g1(w, .225, .17) : g1(w, .225, .035)) - .022 * g1(u, 0, .22) * g1(w, .0, .09) + .022 * g1(u, 0, .16) * g1(v, .34 + .1 * cry, .05) + .07 * g1(u, 0, .16) * g1(v, mask[12][1] - .03, .09); };
  const st = mask[12][1] / .5, B0 = 1.06, ZC = -.56, thM = Math.atan2(.5 * cyw, B0 * Math.abs(syw)), S = (u, v) => {
    const R = secR(v, st), g = R / .5, th = Math.asin(clamp(u / R, -.999, .999)), tc0 = syw > 0 ? Math.min(th, thM) : syw < 0 ? Math.max(th, -thM) : th, un = R * Math.sin(tc0), y0 = v, z0 = (ZC + B0 * Math.cos(tc0)) * lerp(1, g, .55) + bump(un, v), y1 = y0 * cp + z0 * sp * .8, x1 = un * cyw + z0 * syw;
    return [...scr(x1, y1), Math.min(1, (thM - (syw >= 0 ? th : -th)) / .35)]; };
  const P2 = (L) => L.map((p) => { const q = S(p[0], p[1]); return p[2] ? [q[0], q[1], 1] : [q[0], q[1]]; }), seg = (L, w, c = E.ink, op = 1) => `<path d="${line(P2(L))}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${f1(op * 10) / 10}"` : ""}/>`, blob = (L, c, op = 1) => `<path d="${path(P2(L))}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const tap = (L, w, c = E.ink, op = 1) => `<path d="${path(tubePts(sample(P2(L), L.length > 5 ? 1 : 2), (s) => w * .5 * (.18 + .82 * Math.sin(Math.PI * clamp(s * .94 + .03))), { tip: false }))}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  const full = [...mask.slice(0, -1), ...mask.slice(1).reverse().map(([u, v]) => [-u, v])], left = mask.slice(1, -1).reverse().map(([u, v]) => [-u, v]), loop = [...mask, ...left].map((p, i) => (i === 0 ? [p[0], p[1], 1] : p));
  const inMask = (x, y) => { let c = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const a = loop[i], b = loop[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const wVis = Math.max(0, thM + 50 * D);   // how much of the mask is in sight
  // ---- quills
  const qs = { b: "", f: "" }, holes = [];
  const quill3 = (root, n0, dl, l0, l1, sd) => {
    const u = sm(clamp(bri * 1.35 - hash(sd, 3) * .35)), nl = Math.hypot(...n0), en = n0.map((v) => v / nl), dd = Math.hypot(...dl), di = dl.map((v, i) => lerp(v / dd, en[i], u)), dn = Math.hypot(...di), L = lerp(l0, l1, u), a = pr(root), b = pr(root.map((v, i) => v + di[i] / dn * L)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = rot(en)[2];
    const g = F.quill(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) / D, Math.max(l, .035 * k), { bend: (b[0] < a[0] ? -1 : 1) * .08 }); if (nz > -.02) qs.f += g; else qs.b += g; return [a[0], a[1], nz];
  };
  for (const s of [1, -1]) QUILLS.forEach((q, i) => { const sd = i * 2 + (s > 0 ? 1 : 0) + seed, u = s * (q[0] + (hash(sd, 8) - .5) * .03), sv = q[1] < .1 ? dv : (mask[9][1] - .335) * .9, v = q[1] + sv + (hash(sd, 9) - .5) * .03, R = secR(v, st), z = (ZC + B0 * Math.sqrt(Math.max(.01, 1 - (u / R) ** 2))) * lerp(1, R / .5, .55); const a = quill3([u, v, z], [u, v * .9 - .02, z * .25], [s * q[2], q[3] + (hash(sd, 4) - .5) * .25, q[4]], q[5] * (.8 + .45 * hash(sd, 5)), q[6] * (.85 + .3 * hash(sd, 6)), sd); if (a[2] > .2 && S(u, v)[2] > .9 && inMask(u * .99, v)) holes.push(a); });
  HOODQ.forEach((q, i) => { const n0 = [q[0], q[1], q[2]], l = Math.hypot(...n0), root = [q[0] / l * .46, q[1] / l * .46 - .03, q[2] / l * .46 - .03]; quill3(root, n0, [q[0] * .8, q[1] * .5 + .15, q[2] - .5], q[3], q[4], 60 + i); });
  // ---- the hood
  let hood = "", rims = ""; const sil = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * Math.PI; const y = Math.sin(a), w = y > 0 ? 1 - .2 * y * y : 1; sil.push(scr(.42 * w * Math.cos(a) - .05 * syw, .425 * y - .035)); }
  const ground = `<path d="${path(sil)}" fill="${flat ?? mix(M.featD, E.ink, .3)}"/>`;
  const Lx = rim ? rim.side : -1;
  for (const f of FTH) {
    const wy = f.nn[1] > 0 ? 1 - .2 * f.nn[1] ** 2 : 1, p0 = [f.nn[0] * .452 * wy, f.nn[1] * .45 - .03, f.nn[2] * .44 * wy - .05], n1 = rot(f.nn); if (n1[2] < -.3) continue;
    if (f.nn[2] > .3 && inMask(p0[0] * 1.02, p0[1] * 1.02) && inMask(p0[0] + f.d[0] * .1, p0[1] + f.d[1] * .1)) continue;
    const li = .1 + .12 * hash(f.sd, 6) + bri * (.35 + .5 * hash(f.sd, 7)), dl = f.d.map((v, i) => v + f.nn[i] * li), dn = Math.hypot(...dl), d1 = rot(dl.map((v) => v / dn)), s3 = rot([f.nn[1] * f.d[2] - f.nn[2] * f.d[1], f.nn[2] * f.d[0] - f.nn[0] * f.d[2], f.nn[0] * f.d[1] - f.nn[1] * f.d[0]]), q = rot(p0), L = .15 * (.85 + .35 * hash(f.sd, 4)), W = .05, j = (hash(f.sd, 5) - .5) * .3;
    const dx = d1[0] + s3[0] * j, dy = d1[1] + s3[1] * j, R2 = (x, y) => [x * cR - y * sR, x * sR + y * cR], a = R2(s3[0], s3[1]), b = R2(dx, dy), e = scr(q[0], q[1]);
    if (Math.hypot(b[0], b[1]) < .12 || Math.abs(a[0] * b[1] - a[1] * b[0]) < .1) continue;
    const low = clamp(.5 + f.nn[1] * .6); hood += F.feather(hash(f.sd, 11) < .1 ? "fleck" : "scale", { mat: [a[0], a[1], b[0], b[1], e[0], e[1]], x: 0, y: 0, len: L * k, w: W * k, seed: f.sd, tone: -.25 - .55 * low + (hash(f.sd, 12) - .5) * .5 });
    if (!flat) for (const r of [rim, rim2]) if (r) { const n2 = R2(n1[0], n1[1]), lit = (r === rim ? n2[0] * r.side * .55 - n2[1] * .8 : n2[0] * r.side * .75 + n2[1] * .5) , h = sm((.27 - Math.abs(n1[2] + .02)) / .12) * sm((lit - .3) / .3) * (r.a ?? 1) * (1 - .55 * bri); if (h > .04) { const pt = (u, v) => scr(q[0] + (s3[0] * u * W + dx * v * L), q[1] + (s3[1] * u * W + dy * v * L)), sd = (R2(s3[0], s3[1])[0] * n2[0] + R2(s3[0], s3[1])[1] * n2[1]) > 0 ? 1 : -1; rims += `<path d="${line([pt(sd * .95, .3), pt(sd * .76, .7), pt(sd * .06, .96)])}" fill="none" stroke="${r.col ?? E.moonRim}" stroke-width="${f1(LW * 1.1)}" stroke-linecap="round" opacity="${f1(h * 10) / 10}"/>`; } }
  }
  const at0 = (u, v) => { const q = S(u, v); return [q[0], q[1]]; }, nt = pr([0, .3, -.1]), at = { center: [cx, cy], crown: scr(0, -.5), chin: at0(0, mask[12][1]), mouth: at0(0, MOUTH.calm[1]), eyeR: at0(eye[0], eye[1]), eyeL: at0(-eye[0], eye[1]), neckTop: [nt[0], nt[1]], neckDir: 90 + roll, roll };
  logHead({ owner: "owl", head: [cx, cy], rot: roll, headH: k, headW: k, jaw: [nt[0], nt[1]], neckTop: [nt[0], nt[1]], neckBase: o.neckBase ?? [nt[0] - sR * .3 * k, nt[1] + cR * .3 * k], view: Math.abs(yaw) > 110 ? "back" : Math.abs(yaw) > 60 ? "side" : "front", hidden: true });
  if (flat) return { back: "", front: (o.kit ? "" : "") + ground + qs.b + hood + qs.f + (o.kit ? "" : F.defs()), at };
  // ---- the mask
  let m = ""; const vis = clamp((wVis - .02) / .1);
  // the cheek line from behind: a sliver of pale jaw under the hood
  const beh = sm((Math.abs(yaw) - 96) / 20); if (beh > 0) { const s = Math.sign(Y) || 1, q = (x, y) => scr(s * x, y), w = lerp(.02, .07, 1 - sm((Math.abs(yaw) - 150) / 40)); m += `<path d="${path([q(.36, .1), q(.4 + w * .6, .2), q(.345 + w, .33), q(.24 + w * .5, .43), q(.18, .42), q(.28, .3)])}" fill="${M.mask}" stroke="${E.ink}" stroke-width="${f1(LW)}"/>`; }
  const cheek = m; m = "";
  let mo = "";
  if (vis > 0) {
    const id = LZ.uid("m"), dM = path(P2(loop)), sh = rim ? -rim.side : 1;   // the shadow side is away from the moon
    const cs = candle ? candle.side : -sh, ca = candle ? candle.a ?? 1 : 0, sU = (L, s) => L.map(([u, v, c]) => [u * s, v + (v > .2 ? (mask[9][1] - .335) * (v - .2) / .15 : dv * clamp((.2 - v) / .2)), c]);
    m += `<clipPath id="${id}"><path d="${dM}"/></clipPath><path d="${dM}" fill="${mix(M.mask, M.maskS, .24)}"/><g clip-path="url(#${id})">`;
    // forehead light, the shaded half under the cheekbone, hollow temples, the strip along the hood
    m += blob(sU([[.0, -.13], [.07, -.21], [.17, -.25], [.25, -.21], [.2, -.15], [.09, -.1], [.03, .06]], -sh), M.maskL, .4);
    m += blob(sU([[.41, -.3], [.35, -.16], [.352, -.02], [.36, .08], [.29, .16], [.2, .235], [.225, .3], [.12, .4], [.04, .45], [.02, .56], [.45, .56]], sh), M.maskS, .6);
    m += blob(sU([[.42, -.12], [.365, -.05], [.37, .08], [.31, .2], [.24, .3], [.3, .4], [.46, .3]], sh), M.hollow, .38);
    m += blob(sU([[.42, -.2], [.372, -.1], [.374, .06], [.335, .2], [.3, .26], [.36, .4], [.46, .2]], -sh), M.maskS, .6);
    if (ca > 0) m += blob(sU([[.46, -.02], [.372, .02], [.345, .12], [.25, .2], [.262, .27], [.16, .36], [.09, .42], [-.03, .46], [-.1, .52], [.0, .8], [.4, .6]], cs), mix(E.rim, M.mask, .22), .85 * ca) + blob(sU([[.46, .02], [.385, .06], [.35, .17], [.28, .28], [.17, .4], [.03, .485], [.0, .8], [.4, .6]], cs), E.flameL, .5 * ca);
    // sunken eye pits: two flat steps, deepest inside the nose and under the eye
    const eyeP = (s, sc, dx = 0, dy = 0, sy = sc) => { const [u, v, rx, ry, a0] = eye, a = -a0 * D * s, out = []; for (let i = 0; i < 16; i++) { const q = i / 16 * 2 * Math.PI, c = Math.cos(q), n = Math.sin(q), out1 = Math.max(0, c) ** 7, x = rx * sc * c * (1 + .07 * out1), y = ry * sy * n * (1 - .1 * out1) ; out.push([s * u + s * (x * Math.cos(a0 * D) + y * Math.sin(a0 * D)) + dx, v + dy + (-x * Math.sin(a0 * D) + y * Math.cos(a0 * D))]); } return out; };
    for (const s of [1, -1]) {
      m += blob(eyeP(s, 1.5, -s * .012, .02, 1.62), M.maskS, .5) + blob(eyeP(s, 1.3, -s * .012, .018, 1.38), M.hollow, .4);
    }
    // nose: a thin ridge from the pits to a small hooked point; shadow on one side
    const nv = dv * .85, N = (L) => L.map(([u, v, c]) => [u, v + nv, c]);
    m += blob(N([[sh * .012, .02], [sh * .058, .06], [sh * .05, .15], [sh * .036, .21], [0, .252, 1], [sh * .012, .16]]), M.maskS, .6) + blob(N([[-sh * .012, .1], [-sh * .018, .17], [sh * .002, .235], [sh * .006, .16]]), M.maskL, .6);
    const nostril = Math.max(cry, brM); m += tap(N([[.07, .04], [.056, .1], [.05, .16], [.032, .212], [0, .252]]), LW * .6, E.ink, .8) + tap(N([[-.07, .04], [-.056, .1], [-.05, .16], [-.032, .212], [0, .252]]), LW * .6, E.ink, .8);
    for (const s of [1, -1]) m += blob(N([[s * .012, .222 - .02 * nostril], [s * (.03 + .014 * nostril), .2 - .04 * nostril], [s * (.034 + .012 * nostril), .225], [s * .018, .24]]), E.ink, .55 + .45 * nostril);
    // skin pulled too tight: fine creases at temples, brow, cheeks, chin
    for (const s of [1, -1]) { const q = sU([[.385, -.2], [.33, -.175], [.29, -.165]], s), w = sU([[.36, -.25], [.3, -.215]], s), c1 = sU([[.36, .19], [.31, .225], [.29, .275]], s), c2 = sU([[.06, -.16], [.07, -.1], [.062, -.06]], s); m += tap(q, LW * .4, E.ink, .6) + tap(w, LW * .35, E.ink, .55) + tap(c1, LW * .42, E.ink, .55 * (1 - clamp(smile))) + tap(c2, LW * .32, E.ink, .5); }
    m += tap(sU([[-.05, .455], [0, .468], [.055, .452]], 1), LW * .4, E.ink, .5) + tap(sU([[.02, -.13], [.012, -.07], [.016, -.02]], 1), LW * .35, E.ink, .45);
    // creases under the eyes
    for (const s of [1, -1]) for (const [sc, w, op] of [[1.42, .5, .75], [1.62, .36, .5]]) m += tap(eyeP(s, sc, -s * .006, .012).slice(s > 0 ? 2 : 2, 8), LW * w, E.ink, op);
    // ---- eyes: thin lids like rings, all black, one pinpoint
    const lk = o.look ?? [0, 0];
    for (const s of [1, -1]) {
      const c0 = S(s * eye[0], eye[1]); if (c0[2] < .02) continue;
      const lid = eyeP(s, 1.17, 0, -.002, 1.21), ball = eyeP(s, 1), dB = path(P2(ball));
      m += `<path d="${path(P2(lid))}" fill="${mix(M.mask, M.maskS, .55)}" stroke="${E.ink}" stroke-width="${f1(LW * .5)}"/>` + blob([...eyeP(s, 1.17, 0, -.002, 1.21).slice(8, 16), eyeP(s, 1.02)[0], ...eyeP(s, 1.0).slice(8, 16).reverse()], M.maskL, .55) + `<path d="${dB}" fill="${E.eye}" stroke="${E.ink}" stroke-width="${f1(LW * .85)}"/>`
        + tap([...eyeP(s, 1.1, 0, 0, 1.12).slice(8, 16), eyeP(s, 1.24)[0]], LW * .95) + blob(eyeP(s, .8, lk[0] * .01, .016 + lk[1] * .01, .72), mix(E.eye, M.hollow, .1));
      const g = S(s * eye[0] - .012 + lk[0] * .035, eye[1] - .012 + lk[1] * .03); if (g[2] > .15) m += `<path d="${path([[0, -1.1], [1, -.1], [.1, 1], [-1, .15]].map(([x, y]) => [g[0] + x * .0135 * k, g[1] + y * .0135 * k]))}" fill="${E.glint}"/>`;
    }
    m += "</g>";
    // ---- the mouth
    let mm = lp3(MOUTH); if (brS) mm = [mm[0], mm[1], mm[2] - .012 * brS, mm[3] + .05 * brS, mm[4]]; const ex = Math.max(0, smile - 1), cl = smile < 1 ? sm(smile / .45) : 1, op = Math.max(clamp((smile - .28) / .72), cry, brM);
    // opening starts late: first the closed line grows wide and climbs, then it parts
    const mc = [mm[0] * (1 + ex * .55), mm[1] - ex * .16, mm[2] + ex * .03, mm[3] + ex * .12, mm[4]]; if (smile > 0 && smile < 1 && cry + brM < .01) { mc[0] = lerp(MOUTH.calm[0], MOUTH.smile[0], cl); mc[1] = lerp(MOUTH.calm[1], MOUTH.smile[1], cl); const mid = lerp(MOUTH.calm[2], (MOUTH.smile[2] + MOUTH.smile[3]) / 2, cl); mc[2] = lerp(mid, MOUTH.smile[2], sm(op)); mc[3] = lerp(mid + .004, MOUTH.smile[3], sm(op)); mc[4] = lerp(1, MOUTH.smile[4], cl); }
    const tk = talk * .034; mc[3] += tk * (1 - .6 * op); mc[2] -= tk * .25 * (1 - op); mc[0] *= 1 - .1 * talk * (1 - op);
    const lip = (up, ph) => { const c = Math.cos(ph), s = Math.sin(ph), q = up ? lerp(mc[4], 1.25, op * clamp(smile) * (1 - cry)) : mc[4]; return [mc[0] * s, mc[1] + ((up ? mc[2] : mc[3]) - mc[1]) * Math.max(0, c) ** q]; }, NN = 14, phs = [...Array(NN + 1).keys()].map((i) => (i / NN - .5) * Math.PI);
    const U = phs.map((p) => lip(1, p)), Lw = phs.map((p) => lip(0, p)), gap = mc[3] - mc[2], lipP = [...U.map((p, i) => (i === 0 || i === NN ? [...p, 1] : p)), ...Lw.slice(1, -1).reverse()], corner = (s) => [s * mc[0], mc[1]];
    if (gap > .012) {
      const id2 = LZ.uid("q"), dL = path(P2(lipP)); let q = `<clipPath id="${id2}"><path d="${dL}"/></clipPath>`;
      q += `<path d="${dL}" fill="${M.mouthIn}"/><g clip-path="url(#${id2})">`;
      const deep = clamp((gap - .16) / .2), mv = (a) => lerp(mc[2], mc[3], a);
      if (deep > 0) { const w = mc[0]; q += blob([[-w * .85, mv(.2)], [-w * .5, mv(.12)], [0, mv(.08)], [w * .5, mv(.12)], [w * .85, mv(.2)], [w * .95, mv(.6)], [w * .7, mv(.92)], [0, mv(1)], [-w * .7, mv(.92)], [-w * .95, mv(.6)]], M.gum, .55 * deep) + blob([[-w * .6, mv(.34)], [0, mv(.2)], [w * .6, mv(.34)], [w * .62, mv(.7)], [0, mv(.88)], [-w * .62, mv(.7)]], E.ink, .8 * deep);
        // the black beak where a tongue should be
        const bz = Math.min(.074, w * .7) * (.8 + .2 * deep), by = mv(.5 + .06 * cry), B = (L) => L.map(([a, b, c]) => [a * bz, by + b * bz * 1.25, c]);
        q += blob(B([[-1.15, 1.25], [-1.1, .4], [-.5, .0], [.5, .0], [1.1, .4], [1.15, 1.25], [0, 1.6]]), M.gum, deep) + `<path d="${path(P2(B([[-.72, .95], [-.7, .1], [-.32, -.72], [.1, -.95], [.5, -.62], [.74, .1], [.72, .95], [.34, .8], [.12, 1.55, 1], [-.12, 1.0], [-.4, .82]])))}" fill="${E.beak}" stroke="${mix(M.gum, E.ink, .4)}" stroke-width="${f1(LW * .5)}" opacity="${deep}"/>` + blob(B([[-.5, .2], [-.28, -.5], [.02, -.72], [-.1, -.1], [-.3, .4]]), M.clawL, .8 * deep) + tap(B([[.05, -.7], [.18, .2], [.12, 1.3]]), LW * .4, M.clawL, .5 * deep); }
      // needle teeth: uneven, each its own, never touching
      const tooth = (up, ph, i) => { const a = lip(up, ph), b = lip(!up, ph), G = Math.hypot(a[0] - b[0], a[1] - b[1]), side = cry + brM > .3; let dx = (b[0] - a[0]) / (G || 1), dy = (b[1] - a[1]) / (G || 1); if (side) { const cv = [0, (mc[2] + mc[3]) / 2], q1 = Math.hypot(cv[0] - a[0], cv[1] - a[1]) || 1, z = clamp((cry + brM - .3) * 2); dx = lerp(dx, (cv[0] - a[0]) / q1, z * .75); dy = lerp(dy, (cv[1] - a[1]) / q1, z * .75); }
        const w = mc[0] * Math.cos(ph) * Math.PI / cnt * .42 + .0045, L = Math.min(lerp(.052, .06, clamp(cry + brM)), G * .5) * (.68 + .5 * hash(i, up ? 71 : 72)), e = (hash(i, 73) - .5) * w * .8, ta = [a[0] + lerp(1, 0, Math.abs(dx)) * w, a[1] - .008 * dy], tn = (sg) => { const p = lip(up, clamp(ph + sg * Math.PI / cnt * .44, -Math.PI / 2, Math.PI / 2)); return [p[0] - dx * .012, p[1] - dy * .012]; };
        const A = tn(-1), B1 = tn(1), T = [a[0] + dx * L + e, a[1] + dy * L]; if (S(...a)[2] < 0) return ""; const PA = P2([A, [lerp(A[0], T[0], .55), lerp(A[1], T[1], .5)], T, [lerp(B1[0], T[0], .45), lerp(B1[1], T[1], .5)], B1]); return `<path d="M${PA.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z" fill="${i % 5 === 2 ? mix(E.tooth, E.toothD, .45) : E.tooth}" stroke="${E.ink}" stroke-width="${f1(LW * .32)}" stroke-linejoin="round"/>`; };
      const cnt = Math.round(lerp(27, 19, clamp(cry + brM))), rowOf = (up) => [...Array(cnt).keys()].map((i) => tooth(up, ((i + .5 + (up ? 0 : .5)) / cnt - .5) * Math.PI * .985, i)).join("");
      q += `<path d="${line(P2(Lw))}" fill="none" stroke="${M.gum}" stroke-width="${f1(LW * 1.7)}"/><path d="${line(P2(U))}" fill="none" stroke="${M.gum}" stroke-width="${f1(LW * 1.7)}"/>` + rowOf(false) + rowOf(true);
      mo += q + `</g><path d="${dL}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * .95)}" stroke-linejoin="round"/>`;
    } else mo += tap([corner(-1), ...U.slice(2, -2).filter((_, i) => i % 2 === 0), corner(1)], LW * 1.1) + tap([[-.05, mc[3] + .028], [0, mc[3] + .034], [.05, mc[3] + .028]], LW * .45, E.ink, .55);
    // corners pulled into the feather ring: folds round them, creases from the nose
    const cs2 = clamp(smile) * (1 - cry); if (cs2 > .05) for (const s of [1, -1]) { const c = corner(s); mo += tap([[c[0] - s * .035, c[1] - .045], [c[0] + s * .014, c[1] - .02], [c[0] + s * .022, c[1] + .03], [c[0] - s * .004, c[1] + .07]], LW * .7 * cs2) + tap([[c[0] - s * .06, c[1] - .06], [c[0] - s * .01, c[1] - .055]], LW * .45 * cs2, E.ink, .7) + tap([[s * .06, .235 + nv], [s * .13, .225 + nv], [s * .2, .185 + nv]], LW * .42 * cs2, E.ink, .5) + tap([[s * .1, mc[3] + .035], [s * .18, mc[3] - .005], [s * .24, mc[3] - .06]], LW * .4 * cs2, E.ink, .5); }
    if (cry + brM > .1) for (const s of [1, -1]) { const w = clamp(cry + brM); mo += tap([[s * .1, .1 + nv], [s * (mc[0] + .055), .22 + nv], [s * (mc[0] + .05), mc[3] - .1]], LW * .5 * w, E.ink, .65) + tap([[s * .28, .08 + nv], [s * .235, .22 + nv], [s * .19, .4 + nv]], LW * .4 * w, E.ink, .45) + blob([[s * .2, .12 + nv], [s * .27, .16 + nv], [s * .22, .34 + nv], [s * .17, .44 + nv], [s * .185, .28 + nv]], M.hollow, .35 * w); }
    if (rim) { const s = rim.side, e = loop.filter((p) => p[0] * s > .15 && p[1] < .34); }
    mo += `<path d="${dM}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * 1.05 * vis)}" stroke-linejoin="round"/>`;
    for (const a of holes) mo += `<path d="${path([[-1, 0], [0, -.8], [1, 0], [0, .9]].map(([x, y]) => [a[0] + x * .017 * k, a[1] + y * .017 * k]))}" fill="${M.hollow}"/>`;
    at.cornerL = at0(-mc[0], mc[1]); at.cornerR = at0(mc[0], mc[1]); at.mouth = at0(0, (mc[2] + mc[3]) / 2);
  }
  return { back: "", front: (o.kit ? (z) => z : pack)(`${qs.b}${ground}${cheek}${hood}${rims}${m}${mo}${qs.f}${o.kit ? "" : F.defs()}`), at };
}

// ================================================================ THE NECK: skin wrung like cloth
export function neck(o) {
  const { from: A, to: B, k } = o, fl = o.flat, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, h = L * .42, a = (o.dirFrom ?? Math.atan2(B[1] - A[1], B[0] - A[0]) / D) * D, b = (o.dirTo ?? Math.atan2(B[1] - A[1], B[0] - A[0]) / D) * D, wr = clamp(o.wring ?? .5), LW = Math.max(2.4, .0165 * k);
  const N = 26, C = [], c1 = [A[0] + Math.cos(a) * h, A[1] + Math.sin(a) * h], c2 = [B[0] - Math.cos(b) * h, B[1] - Math.sin(b) * h];
  for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; C.push([0, 1].map((q) => v * v * v * A[q] + 3 * v * v * u * c1[q] + 3 * v * u * u * c2[q] + u * u * u * B[q])); }
  const thin = clamp(1.12 - .22 * L / k, .62, 1.05), W = (s) => k * (lerp(o.w0 ?? .27, o.w1 ?? .2, sm(s * 1.1)) * (1 - (1 - thin * .9) * Math.sin(Math.PI * Math.min(1, s * 1.05))) + .008 * Math.sin(s * 34 + 1) + .006 * Math.sin(s * 57)), P = tubePts(C, W, { tip: false }), l = P.slice(0, N + 1), r = P.slice(N + 1).reverse(), d = path(P.map((p, i) => (i === 0 || i === N || i === N + 1 || i === 2 * N + 1 ? [...p, 1] : p)));
  if (fl) return `<path d="${d}" fill="${fl}"/>`;
  const X = (s, q) => { const i = clamp(s, 0, .9999) * N, j = Math.floor(i), v = i - j, a1 = [lerp(l[j][0], l[j + 1][0], v), lerp(l[j][1], l[j + 1][1], v)], b1 = [lerp(r[j][0], r[j + 1][0], v), lerp(r[j][1], r[j + 1][1], v)]; return [lerp(a1[0], b1[0], q), lerp(a1[1], b1[1], q)]; };
  const id = LZ.uid("n"), base = mix(M.mask, M.neckD, .3), cs = o.candle; let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})">`;
  const right = o.shade ?? 1, qR = (q) => (right > 0 ? q : 1 - q);
  s += `<path d="${path([...[0, .2, .4, .6, .8, 1].map((u) => X(u, qR(1.05))), ...[1, .8, .6, .4, .2, 0].map((u, i) => X(u, qR(.6 + .07 * Math.sin(i * 2.3))))])}" fill="${M.neckD}" opacity=".7"/>`;
  if (cs && cs.a !== 0) { const q = (v) => (cs.side < 0 ? v : 1 - v); s += `<path d="${path([...[0, .25, .5, .75, 1].map((u) => X(u, q(-.05))), ...[1, .75, .5, .25, 0].map((u, i) => X(u, q(.26 + .05 * Math.sin(i * 2.9))))])}" fill="${mix(E.rim, M.mask, .25)}" opacity="${.85 * (cs.a ?? 1)}"/>`; }
  // the folds: each starts at one edge and winds down round the throat; the more she is wrung, the steeper
  const nf = Math.round(clamp(L / k * 11 + 5, 7, 22)), slant = lerp(.05, .24, wr) * clamp(k / L * .75, .25, 1);
  for (let i = -2; i < nf + 1; i++) {
    const e = hash(i + 9, 51), s0 = (i + .5 + (e - .5) * .5) / nf, q0 = hash(i, 52) < .4 ? .12 + .3 * hash(i, 54) : -.04, q1 = hash(i, 53) < .45 ? .55 + .3 * e : 1.04, f = (q) => X(clamp(s0 + slant * (q - .3) * 1.3 - .1 * k / L * Math.sin(Math.PI * clamp(q)) ** .8), q), Q = [0, .25, .5, .75, 1].map((u) => f(lerp(q0, q1, u))), w = LW * (.5 + .65 * e);
    s += `<path d="${path([...Q, ...[.8, .5, .2].map((u) => { const p = f(lerp(q0, q1, u)), n1 = X(clamp(s0 + slant * (lerp(q0, q1, u) - .3) * 1.3 - .1 * k / L * Math.sin(Math.PI * clamp(lerp(q0, q1, u))) ** .8 - .028 * clamp(k / L, .4, 1.4)), lerp(q0, q1, u)); return n1; })])}" fill="${M.neckD}" opacity=".55"/><path d="${path(tubePts(sample(Q, 3), (u) => w * .55 * (.15 + .85 * Math.sin(Math.PI * clamp(u * .9 + .08))), { tip: false }))}" fill="${E.ink}" opacity=".9"/>`;
  }
  const R0 = o.rim; if (R0) s += `<path d="${line((R0.side < 0 ? (o.flip ? r : l) : (o.flip ? l : r)))}" fill="none" stroke="${R0.col ?? E.moonRim}" stroke-width="${f1(LW * 2.6)}" opacity="${.9 * (R0.a ?? 1)}"/>`;
  return s + `</g><path d="${line(l)}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * 1.1)}"/><path d="${line(r)}" fill="none" stroke="${E.ink}" stroke-width="${f1(LW * 1.1)}"/>`;
}

// ================================================================ THE BODIES
// typed as screen px in her view (LP), then carried to st.x, st.y, st.k: every number below can be laid on the key.
const V = LP.VIEWS, POSE = {
  sill: { v: V.WIN.heads.owl, c: [520, 850], R: 330, roll: -14, yaw: 12, tipDir: -1 }, back: { v: V.NEIGH.heads.owl, c: [690, 950], R: 420, roll: -12, yaw: 10, tipDir: -1 },
  front: { v: V.FRONT.heads.owl, c: [570, 860], R: 260, roll: 0, yaw: 0, tipDir: 1 }, bust: { v: V.FRONT.heads.owl, c: [570, 860], R: 260, roll: 0, yaw: 0, tipDir: 1 }, hang: { v: V.SHEETS.heads.owl, c: [622, 150], R: 260, roll: 180, yaw: 0, tipDir: 1 },
  corner: { v: V.WALL.heads.owl, c: [330, 1040], R: 380, roll: 8, yaw: 24, tipDir: 1 }, wallTop: { v: V.WALLTOP.heads.owl, c: [590, 880], R: 260, roll: 0, yaw: 180, tipDir: 1, headFirst: true } };
export const sockSwing = (t, i, f, amp = 1) => (typeof f === "function" ? follow((s) => f(s - .035 * i), t, { hz: 1.15 + .13 * ((i * 7) % 5), damp: .2 }) : (f ?? 0) * (1 + .12 * Math.sin(i * 2.4))) * amp + Math.sin(t * 1.3 + i * 1.9) * .9;

export function owlBody(pose = "front", st = {}) {
  if (!POSE[pose]) throw new Error(`owlBody: no pose "${pose}" (have ${Object.keys(POSE).join(", ")}, shadow)`);
  const G = POSE[pose], k = st.k ?? G.v.k, t = st.t ?? 0, u = k / G.v.k, X0 = st.x ?? G.v.x, Y0 = st.y ?? G.v.y, ch = clamp(st.chest ?? 0), lift = clamp(st.lift ?? .55 * ch), fl = st.flat ?? null;
  const rim = st.rim === undefined ? { side: -1, col: E.moonRim, a: 1 } : st.rim, rim2 = st.rim2 ?? null, F = st.kit ?? kit({ k, t, seed: st.seed ?? 3, rim, rim2, flat: fl, wind: st.wind ?? 1 });
  // breath pushes everything round the chest outward and up; the feet never move
  const pt = ([x, y, c]) => { const dx = x - G.c[0], dy = y - G.c[1], g = Math.exp(-(dx * dx + dy * dy) / (G.R * G.R)) * ch, X = x + dx * .13 * g, Y = y + dy * .06 * g - .055 * G.v.k * g * (pose === "hang" ? -1 : 1); return [X0 + (X - G.v.x) * u, Y0 + (Y - G.v.y) * u, ...(c ? [c] : [])]; };
  const T = (...L) => L.map(pt), p1 = (x, y) => pt([x, y]), kk = G.v.k * u, q = (v) => v * kk, back = [], front = [], at = {};
  const turn = (L, c, a) => L.map(([x, y], i) => { const w = a * D * Math.min(1, i / 2), dx = x - c[0], dy = y - c[1]; return [c[0] + dx * Math.cos(w) - dy * Math.sin(w), c[1] + dx * Math.sin(w) + dy * Math.cos(w)]; });
  // the two ways she wears feathers: a raised wing (wrist high, long quills down) and the mantle half that falls from the neck
  const DK = mix(M.feat, M.featD, .62), raised = (A, B, o = {}) => { const z = o.z ?? 1, L = o.len ?? .95, out = o.out ?? 0, ln2 = (q1) => q(L) * (.78 + .5 * (out ? q1 : 1 - q1)), n = o.n ?? 6, e = .55 / n, a0 = out ? .22 : e, a1 = out ? 1 - e : .78, b0 = out ? 0 : e, b1 = out ? 1 - e : 1, m = Math.max(4, n - 1); return F.patch(A, B, [{ s: .1, n: m - 2, len: q(.26) * z, kind: "covert", q0: out ? .42 : e * 1.4, q1: out ? 1 - e * 1.4 : .58, bow: .02, tone: -.2 }, { s: .18, n: m - 1, len: q(.34) * z, kind: (a, i) => (i % 4 === 3 ? "plain" : "covert"), q0: a0, q1: a1, bow: .03 }, { s: .29, n: m, q0: b0, q1: b1, len: q(.42) * z, kind: "covert", bow: .02 }, { s: .41, n: m, q0: b0, q1: b1, len: q(.52) * z, kind: (a, i) => (i % 3 === 2 ? "plain" : "covert"), bow: .03, tone: -.1 }, { s: .54, n, len: (a) => ln2(a) * .82, kind: "primary", bow: .03, tone: -.2 }, { s: .7, n, len: (a) => ln2(a) * .8, kind: (a, i) => (i % 4 === 1 ? "broken" : "primary"), tone: -.6 }], { lift, seed: 7, ground: DK, streaks: 7, g1: .82, leadTo: .27, round: true, stag: .16, ...o, len: undefined }); };
  const mantle = (A, B, o = {}) => { const n = o.n ?? 6, z = o.z ?? 1, out = o.out ?? 0, L = o.len ?? .62, ln2 = (a) => q(L) * z * (.66 + .62 * (out ? a : 1 - a)), pl = (m) => (a, i) => (i % 4 === m ? "plain" : "covert"); return F.patch(A, B, [{ s: .0, n: n - 1, len: q(.2) * z, kind: "scale", tone: .05 }, { s: .055, n, len: q(.23) * z, kind: "scale", bow: .015 }, { s: .115, n, len: q(.28) * z, kind: (a, i) => (i % 3 === 1 ? "fleck" : "plain"), bow: .03 }, { s: .2, n, len: q(.38) * z, kind: pl(3), bow: .045 }, { s: .325, n, len: q(.5) * z, kind: pl(1), bow: .05 }, { s: .47, n, len: q(.58) * z, kind: pl(2), bow: .04, tone: -.05 }, { s: .62, n, len: (a) => ln2(a), kind: (a, i) => (i % 5 === 2 ? "broken" : "primary"), bow: .02, tone: -.25 }, { s: .78, n: n + 1, len: (a) => ln2(a) * .8, kind: "primary", tone: -.6 }], { lift, seed: 3, splay: 3, stag: .17, ...o, len: undefined }); };
  const tail = (A, B, o = {}) => F.patch(A, B, [{ s: .1, n: 6, len: q(o.len ?? .7), kind: "plain", tone: -.9 }, { s: .4, n: 7, len: q((o.len ?? .7) * .9), kind: "primary", tone: -1.1 }], { seed: 21, loose: .4, splay: 5, ...o });
  const legs = (L, back2 = false) => L.map(([id, hip, joint, foot, side, o = {}]) => { const f = p1(...foot), offFrame = pose === "bust", g = F.leg({ hip: p1(...hip), joint: p1(...joint), foot: f, w: o.w ?? 1, far: o.far, owner: `owl.${id}`, rim: o.rim ?? 0 }), c = F.claw({ x: f[0], y: f[1], k: q(o.ck ?? 1), side, grip: o.grip ?? 0, rot: o.rot ?? 0, far: o.far }); at["hip" + id] = p1(...hip); at["foot" + id] = f; (at.talons ??= []).push(...c.at.tips); return g.svg + (offFrame ? "" : c.svg); }).join("");
  const socksOn = (L, r) => (st.socks === false ? "" : L.map(([i, x, y, len, o]) => { const p = p1(x, y); return F.sock(i, p[0], p[1] - q(.05 * ch), { len: q(len), k: q(1), swing: sockSwing(t, i, st.swing), ...o }); }).join("") + (r ? (() => { const p = p1(r[0], r[1]); return F.rattle(p[0], p[1] - q(.05 * ch), { len: q(r[2]), k: q(1), swing: st.rattleSwing !== undefined ? sockSwing(t, 6, st.rattleSwing) : sockSwing(t, 6, st.swing, 1.2) }); })() : ""));
  // the starved chest: hollow, ribs, keel; x, y of the notch under the throat, typed for the front; up: -1 = she hangs
  const chest = (cx, cy, w, up = 1) => {
    if (fl) return "";
    const S = (a, b, c) => { const d = 1 + .13 * ch; return [...p1(cx + a * w * d, cy + up * b * w), ...(c ? [c] : [])]; }, LW = F.LW, id = LZ.uid("t"), o1 = path([S(-.3, -.28), S(.3, -.28), S(.86, .1), S(.98, .7), S(.8, 1.3), S(.42, 1.78), S(0, 2.02), S(-.42, 1.78), S(-.8, 1.3), S(-.98, .7), S(-.86, .1)]);
    let s = `<clipPath id="${id}"><path d="${o1}"/></clipPath><path d="${o1}" fill="${mix(M.ribD, M.featD, .45)}" stroke="${E.ink}" stroke-width="${f1(LW)}"/><g clip-path="url(#${id})">`, bones = "";
    s += `<path d="${path([S(.1, -.4), S(1.2, -.2), S(1.2, 2.2), S(.1, 2.2), S(.5, 1.2)])}" fill="${M.featD}" opacity=".5"/>`;
    for (let i = 5; i >= 0; i--) for (const m of [-1, 1]) {
      // each rib: from the keel up over the side and down round the flank; they open with the breath
      const y0 = .16 + i * (.215 + .035 * ch), wd = [.72, .84, .9, .86, .74, .56][i], C1 = sample([S(m * .07, y0 + .1), S(m * wd * .42, y0 - .05 - .05 * ch), S(m * wd * .82, y0 + .04 - .07 * ch), S(m * (wd + .1), y0 + .3 - .04 * ch)], 3), th = w * u * [.062, .07, .072, .068, .06, .05][i], P = tubePts(C1, (s2) => th * (1.05 - .5 * s2 + .1 * Math.sin(s2 * 9 + i)), { tip: true }), d = path(P), n = C1.length;
      bones += `<path d="${d}" fill="${M.rib}" stroke="${E.ink}" stroke-width="${f1(LW * 1.1)}"/><path d="${path([...(up * m > 0 ? P.slice(-n) : P.slice(0, n)), ...(up * m > 0 ? C1.slice() : C1.slice().reverse())])}" fill="${M.ribD}" opacity=".5"/>`;
    }
    // skin stretched between them, then the keel like a blade
    const kd = path([S(-.1, .02), S(-.2, -.1), S(-.05, -.04), S(.06, -.04), S(.21, -.1), S(.1, .04), S(.085, .5), S(.12, 1.0), S(.05, 1.5), S(0, 1.72, 1), S(-.055, 1.48), S(-.12, 1.0), S(-.085, .5)]);
    s += bones + `<path d="${kd}" fill="${mix(M.rib, M.down, .4)}" stroke="${E.ink}" stroke-width="${f1(LW * .85)}" stroke-linejoin="round"/><path d="${path([S(.02, .0), S(.1, .04), S(.085, .5), S(.12, 1.0), S(.05, 1.5), S(0, 1.7, 1), S(.03, 1.0), S(.01, .5)])}" fill="${M.ribD}" opacity=".7"/>`;
    // collar bones
    for (const m of [-1, 1]) { const C1 = sample([S(m * .08, -.02), S(m * .36, -.13 - .05 * ch), S(m * .74, -.08 - .06 * ch)], 5), d = path(tubePts(C1, (a) => w * u * .05 * (1.1 - .5 * a), { tip: true })); s += `<path d="${d}" fill="${M.rib}" stroke="${E.ink}" stroke-width="${f1(LW * .8)}"/>`; }
    return s + `</g>`;
  };
  // ragged breast feathers that leave the chest bare: two flanks and a loincloth of pale old down
  let nk = null; const bk = (...a) => back.push(...a), fr = (...a) => front.push(...a);

  if (pose === "sill") {
    const o = clamp(st.open ?? 0), so = sm(o);
    bk(raised(T([284, 112], [234, 214], [212, 420], [216, 640], [250, 860]), T([344, 100], [388, 220], [412, 420], [420, 640], [400, 860]), { rimA: 1, leadA: 1, len: .6, z: .8 }));
    const c1 = [330, 660], c2 = [600, 660], Rr = turn([[908, 112], [932, 240], [936, 450], [912, 700], [860, 900]], [820, 300], -8 * so), Rl = turn([[850, 98], [796, 210], [742, 400], [690, 620], [640, 840]], [820, 300], -8 * so);
    bk(raised(T(...Rl), T(...Rr), { out: 1, rimB: 2, leadA: 1, leadB: 2, len: .6, z: .8, seed: 11 }));
    at.jointL = p1(314, 84); at.jointR = p1(882, 86);
    bk(tail(T([330, 800], [326, 900], [330, 1050]), T([600, 800], [606, 900], [590, 1050]), { len: .4 }));
    fr(legs([["L", [318, 780], [432, 926], [338, 1070], 1, { ck: .6, grip: .9, w: .8, rim: 1 }], ["R", [560, 790], [664, 930], [574, 1070], -1, { ck: .6, grip: .9, w: .8 }]]));
    const LA = turn([[374, 628], [272, 664], [214, 760], [204, 880], [232, 996]], c1, 12 * so), LB = turn([[424, 626], [444, 690], [436, 756], [406, 814], [362, 858]], c1, 7 * so), RB = turn([[460, 628], [598, 656], [688, 744], [720, 866], [700, 984]], c2, -17 * so), RA = turn([[410, 626], [456, 694], [506, 756], [546, 812], [584, 856]], c2, -9 * so);
    fr(mantle(T(...RA), T(...RB), { out: 1, rimB: 2, n: 6, seed: 4, z: .68, len: .5 + .3 * so, from: "left" }), mantle(T(...LA), T(...LB), { rimA: 1, n: 6, seed: 3, z: .68, len: .5 + .3 * so, from: "right" }));
    fr(F.spine(T([412, 646], [452, 720], [478, 800], [484, 880]), q(.085), 2), F.bald(...p1(252, 770), q(.24), q(.05), 100, 5), F.bald(...p1(660, 770), q(.2), q(.04), 80, 8));
    nk = { p: [410, 680], d: -88, w0: .215, wring: .8, to: [-.34, .16], toD: -14 };
  } else if (pose === "back") {
    bk(raised(T([762, 384], [722, 490], [704, 640], [720, 860], [760, 1080]), T([838, 372], [922, 480], [1000, 720], [1050, 1080], [1036, 1440]), { out: 1, rimB: 1, leadB: 1, leadTo: .3, n: 6, len: 1.05, seed: 11 }));
    at.jointR = p1(796, 360); at.jointL = p1(520, 690);
    bk(tail(T([560, 1130], [566, 1300], [540, 1560]), T([830, 1130], [832, 1300], [840, 1560]), { len: .75 }));
    fr(legs([["R", [872, 1230], [868, 1330], [806, 1620], -1, { far: true, ck: .95 }], ["L", [560, 1190], [642, 1352], [440, 1672], 1, { ck: 1.05, rim: 1 }]]));
    fr(mantle(T([660, 650], [726, 800], [752, 960], [764, 1130], [770, 1290]), T([800, 650], [930, 760], [1010, 980], [1046, 1240], [1034, 1500]), { out: 1, rimB: rim2 ? 2 : 0, n: 7, seed: 4, z: 1.12, len: .82, from: "left" }), mantle(T([640, 640], [470, 690], [372, 860], [318, 1140], [318, 1500]), T([740, 650], [740, 800], [728, 960], [700, 1120], [640, 1270]), { rimA: 1, n: 7, seed: 3, z: 1.12, len: .86, from: "right" }));
    fr(F.spine(T([752, 700], [764, 820], [752, 940], [726, 1070]), q(.1), 2), F.bald(...p1(400, 1130), q(.42), q(.075), 100, 5), F.bald(...p1(954, 1150), q(.32), q(.05), 84, 8));
    nk = { p: [772, 712], d: 228, w0: .25, wring: .8, to: [.3, .2], toD: 190 };
  } else if (pose === "corner") {
    bk(raised(T([520, 420], [420, 500], [330, 650], [260, 860], [220, 1060]), T([545, 430], [600, 540], [610, 700], [560, 880], [480, 1040]), { rimA: 1, leadA: 1, n: 6, len: .8, seed: 11 }));
    at.jointL = p1(530, 420); at.jointR = p1(690, 760);
    bk(tail(T([250, 1220], [250, 1400], [210, 1610]), T([560, 1220], [580, 1400], [600, 1610]), { len: .62 }));
    fr(legs([["R", [560, 1220], [620, 1360], [560, 1640], -1, { far: true, ck: .85 }], ["L", [270, 1200], [380, 1372], [214, 1650], 1, { ck: .95, rim: 1 }]]));
    fr(mantle(T([390, 770], [440, 880], [470, 1010], [490, 1150], [500, 1290]), T([480, 760], [640, 800], [738, 960], [778, 1180], [770, 1420]), { out: 1, rimB: rim2 ? 2 : 0, n: 6, seed: 4, z: .9, len: .6, from: "left" }), mantle(T([330, 744], [150, 830], [10, 1000], [-60, 1260], [-70, 1560]), T([480, 770], [500, 900], [486, 1040], [430, 1190], [350, 1330]), { rimA: 1, n: 7, seed: 3, z: .95, len: .64, from: "right" }));
    fr(F.spine(T([420, 830], [452, 920], [472, 1010], [478, 1110]), q(.08), 2), F.bald(...p1(96, 1130), q(.36), q(.07), 104, 5));
    nk = { p: [410, 850], d: -80, w0: .26, wring: .85, to: [-.18, .26], toD: -30 };
  } else if (pose === "wallTop") {
    bk(raised(T([444, 470], [392, 580], [366, 780], [366, 1000], [390, 1200]), T([456, 476], [510, 580], [520, 740], [510, 900], [490, 1060]), { rimA: 1, leadA: 1, len: .8 }), raised(T([724, 476], [670, 580], [660, 740], [670, 900], [690, 1060]), T([738, 470], [792, 580], [816, 780], [814, 1000], [790, 1200]), { out: 1, rimB: rim2 ? 2 : 0, leadB: rim2 ? 2 : 1, len: .8, seed: 11 }));
    at.jointL = p1(450, 466); at.jointR = p1(731, 466);
    bk(tail(T([520, 1020], [522, 1180], [500, 1400]), T([660, 1020], [660, 1180], [682, 1400]), { len: .8 }));
    fr(legs([["L", [500, 1030], [552, 1120], [500, 1232], 1, { ck: .85, grip: .9 }], ["R", [676, 1030], [632, 1120], [684, 1232], -1, { ck: .85, grip: .9 }]]));
    fr(mantle(T([560, 790], [604, 860], [620, 960], [626, 1050], [640, 1130]), T([610, 780], [730, 810], [794, 930], [810, 1090], [796, 1240]), { out: 1, rimB: rim2 ? 2 : 0, n: 6, seed: 4, len: .66, from: "left" }), mantle(T([570, 780], [450, 810], [386, 930], [370, 1090], [384, 1240]), T([620, 790], [598, 870], [580, 960], [560, 1050], [540, 1130]), { rimA: 1, n: 6, seed: 3, len: .66, from: "right" }));
    fr(F.spine(T([590, 800], [596, 870], [594, 950], [588, 1030]), q(.1), 2), F.bald(...p1(446, 960), q(.36), q(.07), 98, 5));
    nk = { p: [590, 850], d: -90, w0: .27, wring: .4 };
  } else if (pose === "front" || pose === "bust") {
    if ((st.wings ?? "hang") !== "none") {
      for (const m of [-1, 1]) { const X = (L) => T(...L.map(([x, y]) => [570 + m * (570 - x), y])), out = X([[392, 180], [286, 310], [200, 500], [146, 800], [138, 1100], [186, 1380]]), inn = X([[452, 172], [512, 310], [492, 540], [430, 840], [372, 1220]]), A = m > 0 ? out : inn, B = m > 0 ? inn : out;
        // the dark inside between wrist and flank, then the wing
        bk(F.lining(m > 0 ? X([[430, 200], [410, 600], [380, 1000], [370, 1330]]) : X([[440, 200], [560, 560], [540, 1000], [500, 1330]]), m > 0 ? X([[440, 200], [560, 560], [540, 1000], [500, 1330]]) : X([[430, 200], [410, 600], [380, 1000], [370, 1330]]), { n: 5, seed: 30 + m, len: q(.95) }));
        bk(raised(A, B, { out: m > 0 ? 0 : 1, rimA: m > 0 ? 1 : 0, rimB: m > 0 ? 0 : rim2 ? 2 : 0, leadA: 1, leadB: m > 0 ? 0 : rim2 ? 2 : 1, n: 8, z: .92, len: 1.0, seed: 7 + m, from: m > 0 ? "right" : "left" }));
      }
      bk(F.bald(...p1(212, 1080), q(.5), q(.06), 88, 5));
    } else bk(F.lining(T([420, 640], [400, 900], [420, 1330]), T([720, 640], [740, 900], [720, 1330]), { n: 7, seed: 30, len: q(.9) }));
    at.jointL = p1(420, 164); at.jointR = p1(720, 164); at.coat = { L: T([418, 160], [262, 370], [170, 660], [138, 1000], [176, 1360]), R: T([722, 160], [878, 370], [970, 660], [1002, 1000], [964, 1360]) };
    bk(F.patch(T([470, 900], [474, 1080], [500, 1370]), T([670, 900], [666, 1080], [640, 1370]), [{ s: .05, n: 6, len: q(.55), kind: "scale", tone: -.6 }, { s: .22, n: 5, len: q(.8), kind: "primary", tone: -.9 }, { s: .42, n: 5, len: q(.78), kind: (a, i) => (i === 2 ? "broken" : "primary"), tone: -1 }], { seed: 22, loose: .5 }));
    bk(F.bald(...p1(526, 1050), q(.72), q(.06), 91, 4), F.bald(...p1(610, 1060), q(.6), q(.055), 88, 9), F.bald(...p1(572, 1040), q(1.0), q(.075), 90, 3));
    bk(chest(570, 756, 142));
    // flank feathers over the rib ends and the thighs, a ragged collar, the belly
    for (const m of [1, -1]) { const X = (L) => T(...L.map(([x, y]) => [570 - m * (570 - x), y])), a = X([[418, 690], [368, 790], [356, 900], [392, 1030]]), b = X([[480, 700], [436, 800], [440, 900], [490, 1030]]); bk(F.patch(m > 0 ? a : b, m > 0 ? b : a, [{ s: .02, n: 4, len: q(.24), kind: "scale" }, { s: .22, n: 4, len: q(.26), kind: "scale", tone: -.1 }, { s: .42, n: 4, len: q(.28), kind: "fleck", tone: -.2 }, { s: .64, n: 4, len: q(.32), kind: "scale", tone: -.4 }, { s: .84, n: 4, len: q(.4), kind: "broken", tone: -.6 }], { fill: false, lift, seed: 40 + m, from: m > 0 ? "left" : "right" })); }
    bk(legs([["L", [372, 950], [470, 1168], [366, 1462], 1, { rim: 1, w: 1.08 }], ["R", [768, 950], [670, 1168], [774, 1462], -1, { w: 1.08 }]]));
    for (const m of [1, -1]) bk(F.row(T(...[[316, 930], [366, 960], [430, 962]].map(([x, y]) => [570 - m * (570 - x), y])), { kind: "scale", n: 5, len: q(.27), w: .85, seed: 50 + m, tone: -.3, lift, ang: 90 + m * 6 }));
    bk(F.row(T([486, 1000], [528, 1022], [570, 1030], [612, 1022], [654, 1000]), { kind: "tuft", n: 6, len: q(.3), w: .8, seed: 9, tone: -.3, ang: (a) => 100 - 20 * a }), F.row(T([484, 968], [528, 984], [570, 990], [612, 984], [656, 968]), { kind: "scale", n: 7, len: q(.24), w: .8, seed: 12, tone: -.2, lift }));
    fr(F.row(T([446, 742], [500, 734], [545, 748], [570, 752], [595, 748], [640, 734], [694, 742]), { kind: "scale", n: 9, len: q(.2), w: .7, seed: 14, tone: -.2, lift: Math.min(1, lift * 1.4), ang: (a) => 128 - 76 * a, from: "ends" }));
    fr(socksOn([[0, 392, 800, .3], [1, 458, 866, .3], [2, 606, 890, .32, { dir: -1 }], [3, 676, 856, .34, { dir: -1 }], [4, 746, 790, .26, { dir: -1 }]], [540, 900, .66]));
    nk = { p: [570, 800], d: -90, w0: .25, wring: .3 };
  } else if (pose === "hang") {
    // from the top edge down: she hangs by her feet somewhere above; gravity takes wings, down and socks
    bk(F.lining(T([330, -80], [330, 200], [350, 560]), T([880, -80], [880, 200], [850, 600]), { n: 8, seed: 31, len: q(.8) }));
    bk(F.patch(T([452, 60], [470, 260], [520, 540]), T([800, 60], [780, 260], [736, 560]), [{ s: 0, n: 6, len: q(.4), kind: "scale", tone: -.6 }, { s: .22, n: 6, len: q(.55), kind: "primary", tone: -.8 }, { s: .48, n: 6, len: q(.55), kind: "broken", tone: -.7 }], { seed: 22, loose: .5 }));
    bk(F.bald(...p1(566, 330), q(.5), q(.06), 94, 4), F.bald(...p1(680, 330), q(.46), q(.055), 84, 9));
    bk(raised(T([210, -330], [150, -40], [150, 260], [186, 560], [240, 800]), T([450, -330], [456, -40], [440, 220], [396, 470], [330, 700]), { rimA: 1, n: 7, len: .95, from: "right" }), raised(T([790, -330], [796, -40], [806, 220], [832, 470], [872, 720]), T([1010, -330], [1050, -40], [1044, 260], [1000, 560], [900, 860]), { out: 1, rimB: rim2 ? 2 : 0, n: 7, len: .95, seed: 11, from: "left" }));
    bk(F.bald(...p1(228, 90), q(.45), q(.06), 92, 5));
    bk(chest(622, 268, 116, -1));
    for (const m of [1, -1]) { const X = (L) => T(...L.map(([x, y]) => [622 - m * (622 - x), y])), a = X([[440, -90], [440, 60], [470, 200], [520, 330]]), b = X([[510, -90], [506, 60], [524, 200], [580, 330]]); bk(F.patch(m > 0 ? a : b, m > 0 ? b : a, [{ s: .02, n: 4, len: q(.26), kind: "scale" }, { s: .24, n: 4, len: q(.26), kind: "scale", tone: -.1 }, { s: .46, n: 4, len: q(.26), kind: "fleck", tone: -.2 }, { s: .68, n: 4, len: q(.3), kind: "scale", tone: -.4 }, { s: .88, n: 4, len: q(.34), kind: "broken", tone: -.6 }], { fill: false, lift, seed: 40 + m, from: m > 0 ? "left" : "right" })); }
    fr(F.row(T([548, 330], [585, 350], [622, 356], [660, 350], [696, 330]), { kind: "scale", n: 7, len: q(.24), w: .85, seed: 14, tone: -.3, ang: (a) => 118 - 56 * a, lift }), F.bald(...p1(622, 360), q(.36), q(.05), 88, 7));
    fr(socksOn([[0, 420, 150, .26], [1, 492, 214, .28], [2, 580, 262, .3], [3, 684, 236, .28, { dir: -1 }], [4, 776, 150, .28, { dir: -1 }]], [738, 250, .5]));
    at.jointL = p1(330, -330); at.jointR = p1(900, -330);
    nk = { p: [622, 330], d: 82, w0: .25, wring: .85, under: true };
  }
  at.chest = p1(...G.c); at.neckBase = p1(...nk.p); at.headAt = { x: X0, y: Y0, roll: G.roll, yaw: G.yaw };
  return { back: back.join(""), front: front.join(""), defs: st.kit ? "" : F.defs(), neckFrom: { from: p1(...nk.p), dirFrom: nk.d, to: nk.to, toD: nk.toD, w0: nk.w0, wring: nk.wring ?? .5 }, at };
}

export function owl(pose = "front", st = {}, head = {}) {
  if (pose === "shadow") {   // one flat shape, two tones: the soft edge is a second, lighter shape behind it
    const c1 = st.col ?? mix(M.sheetD, M.night, .45), c2 = st.col2 ?? mix(M.sheetD, M.night, .16), of = st.of ?? "front", b = st.k ?? POSE[of].v.k, a = owl(of, { ...st, flat: c1, rim: null, rim2: null, candle: null, socks: false, wind: 0 }, head), id = LZ.uid("w");
    const s = `<g opacity="${st.a ?? 1}"><g id="${id}">${a.svg}</g></g>`; return { svg: `<g opacity="${st.a ?? 1}"><g fill="none" stroke="${c2}" stroke-width="${f1(b * .075)}" stroke-linejoin="round" color="${c2}">${a.svg.replace(/ id="[^"]*"/g, (q) => q.slice(0, -1) + 'b"').replace(/href="#([^"]*)"/g, 'href="#$1b"').replace(/(fill|color)="#[0-9a-f]{6}"/g, `$1="${c2}"`)}</g>${a.svg}</g>`, back: "", front: s, at: a.at };
  }
  const G = POSE[pose]; if (!G) throw new Error(`owl: no pose "${pose}" (have ${Object.keys(POSE).join(", ")}, shadow)`);
  const k = st.k ?? G.v.k, t = st.t ?? 0, flat = st.flat ?? null, rim = st.rim === undefined ? { side: -1, col: E.moonRim, a: 1 } : st.rim, rim2 = st.rim2 ?? null, F = kit({ k, t, seed: 3, rim, rim2, flat, wind: st.wind ?? 1 }), s2 = { ...st, k, kit: F, rim, rim2 };
  const x = (st.x ?? G.v.x) + (st.reach ?? 0) * k, y = (st.y ?? G.v.y) + (st.drop ?? 0) * k, b = owlBody(pose, s2);
  const h = owlHead({ rim, rim2, candle: st.candle, breath: 0, t, ...head, flat, x, y, k, yaw: head.yaw ?? G.yaw, roll: head.roll ?? G.roll, tip: (head.tip ?? 0) * G.tipDir, kit: F, neckBase: b.neckFrom.from });
  const tp = nh(b.neckFrom, h, k);
  const far = Math.min(1, Math.abs(head.yaw ?? G.yaw) / 180), nf = b.neckFrom, n = neck({ from: nf.from, dirFrom: nf.dirFrom, w0: nf.w0, w1: .205, to: tp.p, dirTo: tp.d, k, wring: clamp(nf.wring + (head.tip ?? 0) / 60 + (pose === "back" || pose === "sill" || pose === "corner" ? .25 * (1 - far) : .5 * far)), candle: st.candle, rim: rim ? { ...rim } : null, flip: pose === "back" || pose === "hang", flat });
  const at = { ...b.at, head: h.at }, bodyF = b.front;
  // from behind the neck goes INTO the mantle: the first feathers lie over it; in front it stands before the chest
  const bk = G.headFirst ? n + h.front + b.back : b.back, fr = G.headFirst ? bodyF : pose === "front" || pose === "bust" ? n + bodyF + h.front : pose === "hang" ? n + bodyF + h.front : bodyF + n + collar(F, nf, k, lerp(0, 1, clamp(st.lift ?? .55 * (st.chest ?? 0)))) + h.front, d = F.defs();
  const B = pack(bk), R = pack(fr + d); return { svg: B + R, back: B, front: R, at };
}
// turned away, the neck comes round to the BACK of the skull: a point under the hood on the body's side, which tips with the head
function nh(nf, h, k) { if (!nf.to) return { p: h.at.neckTop, d: h.at.neckDir - 180 }; const [cx, cy] = h.at.center; return { p: [cx + nf.to[0] * k, cy + nf.to[1] * k], d: nf.toD }; }
// a ruff of torn feathers over the root of the neck (seen from behind)
function collar(F, nf, k, lift) { const [x, y] = nf.from, a = nf.dirFrom * D, nx = -Math.sin(a), ny = Math.cos(a), P = [-1.15, -.6, 0, .6, 1.15].map((q) => [x + nx * q * nf.w0 * k + Math.cos(a) * k * (.07 - .08 * q * q), y + ny * q * nf.w0 * k + Math.sin(a) * k * (.07 - .08 * q * q)]);
  return F.row(P, { kind: "scale", n: 8, len: .2 * k, w: .8, ang: (q) => nf.dirFrom + 180 + (q - .5) * -70, seed: 17, tone: -.1, lift, from: "ends" }); }
