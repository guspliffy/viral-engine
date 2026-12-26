// What are you eating, Grandma?: THE TWO CHILDREN, ready to place (K1, 26 Dec 2026). Heads = folklore/cast/tg-heads.mjs (expressions stand in its header), bodies = folklore/base/people/tiger-grandma.mjs, joints = movement base.
// ============================== USAGE ==============================
//   import * as PP from "./legend-tg-people.mjs";      per frame: TL.resetIds(); PP.resetIds(); TL.mood(...) first
//   person("girl" | "boy", o) -> { back, front, hands, svg, at, miss }      group([p, p, ..]) -> the same fields joined
//   DRAW ORDER: p.back, p.front, the THING (bowl, blanket, tail, sack), p.hands (the named arms once more from the elbow on: they lie over the thing). Nothing between = p.svg alone. Ready calls of every shot: CALLS in legend-tg-people-proof.mjs.
//   o:  x, y, k            head centre and px crown -> chin, as in TP.VIEWS      t seconds (breath, blinks, braids)
//       yaw pitch roll     of the head (yaw + = to the viewer's right, 180 = from behind)      bodyYaw = the body alone (left out: goes with the head)      lean, fwd deg: the whole body to the side / forward
//       expr look lookAbs talk blink tear sweat under top light fringe hang past     go to the head (tg-heads.mjs); { from, to, u } blends expressions; { name: "idea", step 0..3 }
//       tremble 0..1 | idle 0 = no breath, no blink | mark: true = the red mark, thread: true = the red thread with its bow, both on HER LEFT wrist | noArms "L" | "R" | true | noLegs: true | sway = braids to the side (k) | braidLen (k)
//       hands { L, R }     SCREEN side of the shoulder; { at: [x, y] = middle of the hand, pinch and point = the fingertip; pose "open" | "hold" | "fist" | "point" | "flat" | "pinch" | "relax", to + u = blend into another pose, aim [right, down, toward us] where the fingers point, palm the same,
//                          z = head heights in front of the chest (.42), el [x, y, z] = pulls the elbow there, swing deg (elbow out), bend (most the wrist bends, 50), top: true = in front of her own face and body, over: false = not in `hands`, touch, holds }.  null = this arm just hangs. A pose's own hands stay where nothing is given.
//   GIRL poses   lie (1, 6): cut = the blanket's edge (PP.EDGE.BED | SHADOW), clip: false when the room's quilt covers her; both fists hold the edge, cloth bunched over the wrists.  Order: front, R.mid, hands
//                upHalf (7): open = [x, y] of the open hand, cut = PP.EDGE.ASK: the arm comes out from under the edge      hangHead (10, 15): u 0..1 slides down over the rail; arm "R" | "L" = the one that hangs, reach [x, y], grip [x, y] = the other on the rail.  Goes BEHIND R.mid
//                edge (16): wrist = [x, y] of her LEFT wrist      doorSmall (18): looks back; stands on the sill with x 560, y 790, k 108      run (29): runs on with t, sack = [x, y, w] or hands before her chest; scale k from outside
//                stand (30, 34, 36: yaw 176, 37)      kneelLook (31): floorHand [x, y]      face (32)
//   BOY poses    crouch (10, 15, 19, 21, 25): on his heels, turned away from us to the right; bowl = TP.VIEWS[v].bowl, back 0..1 leans away, duck 0..1      crouchFront (11, 14, 23, 24B, 26, 28): bowl too      crawl (13): crawls with t, speed, flat 0..1 = pulled flat
//                biteTail (14): tail = [x, y] between his fists      stand (34, 36: yaw 184, 37)      holdUp (38): reach = [x, y] of thumb and finger
//   HAND IN HAND (34, 36, 37): the same point for both: girl R { at: J, pose: "hold", aim: [.1, 1, .1], z: .05 }, boy L { at: J, pose: "fist", aim: [-.1, 1, .1], z: .15 }; girl first, then the boy.
//   HIS SIZE: he ends at her chin only with y 1162 in SOUTH, 1394 in SHUT, 1652 in END (the k of TP stay): the plan's y make him nearly as tall as she is.
//   at (screen px): eyeL eyeR earL earR mouth chin crown .. (head) | shoulder elbow wrist hand tip knee ankle toe + L | R (screen side) | wristOwnL (her left wrist) | lap chest hip floor braidEnd [[x, y], [x, y]]      miss.L / R > 0 = px the arm is too short
//   Weight: 70 .. 95 KB. Pure in (t, o).
// ===================================================================
import * as TL from "./legend-tg-look.mjs";
import "./folklore/base/moves.mjs";   // first: the base files import each other in a ring
import { MOVES } from "./folklore/base/moves.mjs";
import { scene, camera, reach, within, solved, resetIds as baseIds } from "./folklore/base/figure.mjs";
import { standing } from "./folklore/base/stand.mjs";
import { HANDS as SHAPE, taperLine, path } from "./folklore/base/limbs.mjs";
import { makeTgGirl, makeTgBoy, GIRL_PROP, BOY_PROP } from "./folklore/base/people/tiger-grandma.mjs";
import { braidArt, blinkAt, holdOf } from "./folklore/cast/tg-heads.mjs";
import { add, sub, mul, dot, len, unit, propOf } from "./kit/skeleton.mjs";
const { lerp, clamp, uid, M, INK } = TL, D = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sdOf = (S) => (S === "L" ? 1 : -1), R1 = (v) => Math.round(v * 10) / 10, OTHER = { L: "R", R: "L" };
const PROP = { girl: propOf(GIRL_PROP), boy: propOf(BOY_PROP) }, SEED = { girl: 3, boy: 5 };
export const resetIds = baseIds;
// the upper edge of the blanket over her in the room's views (screen px, left to right): o.cut for "lie" and "upHalf"
export const EDGE = { BED: [[600, 1100], [648, 1128], [694, 1215], [728, 1310], [800, 1388], [920, 1412], [1060, 1392], [1230, 1350]], SHADOW: [[400, 1190], [570, 1250], [650, 1370], [760, 1436], [900, 1444], [1060, 1410], [1230, 1360]], ASK: [[120, 1270], [320, 1300], [470, 1338], [640, 1342], [820, 1318], [1020, 1286], [1230, 1240]] };

// ---------- one person per mood; the frame's own ids; a slim picture (all three as in tp-people.mjs)
const KEPT = new Map(), personOf = (who, run) => { const m = TL.moodNow(), key = [who, m.a, m.b, m.u.toFixed(2), run ? "run" : ""].join("|"); if (!KEPT.has(key)) { if (KEPT.size > 40) KEPT.clear(); KEPT.set(key, who === "boy" ? makeTgBoy() : makeTgGirl(run ? { run: true, skirtLen: 1.4, wide: 1.06, footUp: 1.05 } : {})); } return KEPT.get(key); };
const ids = (svg) => { const u = uid("k") + "_"; return svg.replace(/(id="|#)mb/g, `$1${u}`); };
const thin = (P, e) => { if (P.length < 4) return P; const a = P[0], b = P[P.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); let m = 0, j = 0; for (let i = 1; i < P.length - 1; i++) { const d = l < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((P[i][0] - a[0]) * dy - (P[i][1] - a[1]) * dx) / l; if (d > m) { m = d; j = i; } } return m <= e ? [a, b] : [...thin(P.slice(0, j + 1), e).slice(0, -1), ...thin(P.slice(j), e)]; };
const polyLine = (d, e) => d.replace(/M([^MZ]*)(Z?)/g, (m, q, z) => { const P = q.split("L").map((p) => p.trim().split(/[ ,]+/).map(Number)); if (P.some((p) => p.length !== 2 || p.some(Number.isNaN))) return m; let S = P; if (z && P.length > 6) { const h = P.length >> 1; S = [...thin(P.slice(0, h + 1), e).slice(0, -1), ...thin([...P.slice(h), P[0]], e).slice(0, -1)]; } else S = thin(P, e); let o = "", px, py; S.forEach(([x, y], i) => { x = Math.round(x * 2); y = Math.round(y * 2); o += i ? `${(x - px) / 2} ${(y - py) / 2} ` : `M${x / 2} ${y / 2}l`; px = x; py = y; }); return o.trim().replace(/ -/g, "-").replace(/(^|[ l-])0\./g, "$1.") + z; });
// curves become polygons that leave the curve by less than e px: half the weight, the same line
const flatPath = (d, e) => { const T = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [], N = { M: 2, L: 2, C: 6, Q: 4 }; if (T.some((q) => /^[a-zA-Z]$/.test(q) && !(q in N) && !/[zclq]/.test(q) && q !== "Z")) return d; let i = 0, c = "", x = 0, y = 0, L = [], z = false, o = ""; const n = (v) => (v / 10).toString().replace(/^(-?)0\./, "$1.");
  const end = () => { if (L.length < 2) { L = []; return; } let S = L; if (z && L.length > 6) { const h = L.length >> 1; S = [...thin(L.slice(0, h + 1), e).slice(0, -1), ...thin([...L.slice(h), L[0]], e).slice(0, -1)]; } else S = thin(L, e); let px, py; S.forEach(([a, b], j) => { const A = Math.round(a * 10), B = Math.round(b * 10), p = j ? A - px : A, q = j ? B - py : B, s1 = n(p), s2 = n(q); o += (j === 0 ? "M" : j === 1 ? "l" : s1[0] === "-" ? "" : " ") + s1 + (s2[0] === "-" ? "" : " ") + s2; px = A; py = B; }); if (z) o += "z"; L = []; z = false; };
  while (i < T.length) { if (/[a-zA-Z]/.test(T[i])) c = T[i++]; else if (c === "M") c = "L"; const rel = c === c.toLowerCase(); if (c === "Z" || c === "z") { z = true; const s = L[0]; end(); if (s) [x, y] = s; c = ""; continue; } if (!c) break; const C = c.toUpperCase(), v = T.slice(i, i + N[C]).map((q, j) => +q + (rel ? (j % 2 ? y : x) : 0)); i += N[C]; if (C === "M") { end(); L = [v]; [x, y] = v; continue; } if (!L.length) L = [[x, y]]; if (C === "L") L.push(v); else { const [x0, y0] = [x, y], m = C === "Q" ? 5 : 6; for (let j = 1; j <= m; j++) { const u = j / m, w = 1 - u; L.push(C === "Q" ? [w * w * x0 + 2 * w * u * v[0] + u * u * v[2], w * w * y0 + 2 * w * u * v[1] + u * u * v[3]] : [w ** 3 * x0 + 3 * w * w * u * v[0] + 3 * w * u * u * v[2] + u ** 3 * v[4], w ** 3 * y0 + 3 * w * w * u * v[1] + 3 * w * u * u * v[3] + u ** 3 * v[5]]); } } x = v[v.length - 2]; y = v[v.length - 1]; } end(); return o || d; };
function slim(out, e) {
  const K = Object.keys(out), n = new Map(); for (const q of K) { out[q] = out[q].replace(/ d="(M[^"]*)"/g, (m, d) => ` d="${/[a-zA-KN-Y]/.test(d) ? flatPath(d, .3 + .1 * e) : polyLine(d, e)}"`); for (const m of out[q].matchAll(/<path d="([^"]{70,})"/g)) n.set(m[1], (n.get(m[1]) ?? 0) + 1); }
  const id = uid("q"), name = new Map(); let i = 0, defs = ""; for (const [d, c] of n) if (c > 1) { name.set(d, `${id}_${i++}`); defs += `<path id="${name.get(d)}" d="${d}"/>`; }
  if (defs) for (const q of K) out[q] = (q === "front" ? `<defs>${defs}</defs>` : "") + out[q].replace(/<path d="([^"]{70,})"/g, (m, d) => (name.has(d) ? `<use href="#${name.get(d)}"` : m)); return out;
}

// ---------- her braids: they hang down the SCREEN from behind the ears, over the shoulders; the end comes a little later than the head
function braids(at, o) {
  if (!at.braids) return { front: "", back: "" }; const { k, t = 0, yaw = 0 } = o, out = { front: "", back: "", over: Math.abs(yaw) > 100 || Math.cos((o.roll ?? 0) * D) < 0 }, n = 7, far = Math.abs(yaw) > 100, up = Math.cos((o.roll ?? 0) * D), c = Math.cos(yaw * D), ln = (o.braidLen ?? .74) * k;
  at.braids.forEach((q, i) => {
    const g = Math.sign(q.p[0] - o.x) || (i ? 1 : -1), z = q.z, P = Array.from({ length: n }, (_, j) => { const u = j / (n - 1), w = Math.sin(t * 1.7 - u * 1.3 + i * .9) * .014 * u, was = o.past ? o.past(t - .16 * u) : null, now = o.past ? o.past(t) : null, lag = was ? [was.x - now.x, was.y - now.y] : [0, 0], sw = (o.sway?.[i] ?? (typeof o.sway === "number" ? o.sway : 0)) * u * u;
      return [q.p[0] + g * k * (up > 0 ? .075 * Math.sin(Math.min(1, u * 1.8) * 1.57) * Math.abs(c) - .03 * u : .03 * u) + (w + sw) * k + lag[0] * u, q.p[1] + u * ln - .06 * k * u * u * (up > 0 ? 1 : 0) + lag[1] * u * .6]; });
    if (o.fly) { let [x, y] = q.p, a = 38; for (let j = 0; j < n; j++) { P[j] = [x, y]; a += (o.fly[i] - 30) * 2 / (n - 1) * (1 - .55 * j / n); const e = ln * .94 / (n - 1); x += g * Math.sin(a * D) * e; y += Math.cos(a * D) * e; } }   // 29: they fly out and up behind her, the ends last
    const s = braidArt({ P, k, r: .068 * k }); out[!far && z < -.24 ? "back" : "front"] += s; (at.braidEnd ??= [])[i] = P[n - 1];
  }); return out;
}
// the red mark, the thread with its bow: round HER LEFT wrist, just outside the cuff, under the thumb
const ringAt = (st, S, o) => (cam) => {
  const J = solved(st).J, h = st.hands[S], w = cam.px(J["wrist" + S]), d = cam.dir(h.aim), a = Math.atan2(d[1], d[0]), l = st.P.handLen * cam.k, f = Math.max(.55, Math.hypot(...d)), ca = Math.cos(a), sa = Math.sin(a), T = (x, y) => [w[0] + (ca * x * f - sa * y) * l, w[1] + (sa * x * f + ca * y) * l], bow = (x, b, c, wd, op) => taperLine([-.215, -.12, 0, .12, .215].map((y) => T(x + b * (1 - (y / .215) ** 2), y)), wd * l, { col: c, a: .04, b: .04, op }); let s = "";
  if (o.mark) s += bow(.1, .045, M.blush, .13, .75) + bow(.1, .045, M.lip, .06, .9);
  if (o.thread) { const c = M.thread, dk = M.threadD ?? TL.mix(c, INK, .4); for (const x of [.055, .125]) s += bow(x, .04, INK, .085, 1) + bow(x, .04, c, .055, 1); const b = T(.13, .02), L = (P, wd) => taperLine(P.map(([x, y]) => [b[0] + x * l, b[1] + y * l]), (wd + .034) * l, { a: .05, b: .3 }) + taperLine(P.map(([x, y]) => [b[0] + x * l, b[1] + y * l]), wd * l, { col: c, a: .05, b: .3 }); s += L([[0, 0], [-.05, .16], [-.02, .32], [-.07, .44]], .045) + L([[0, 0], [.06, .14], [.12, .27], [.1, .38]], .045) + L([[0, 0], [-.17, -.13], [-.3, -.06], [-.2, .05], [0, 0]], .05) + L([[0, 0], [.15, -.15], [.29, -.1], [.21, .03], [0, 0]], .05) + `<circle cx="${R1(b[0])}" cy="${R1(b[1])}" r="${R1(.05 * l)}" fill="${dk}"/>`; }
  return s;
};

// the sheet bunched up under a fist that holds it: a small fat fold across the wrist, three creases that run away from it
const tuckAt = (w, d, k, g) => { const a = Math.atan2(d[1], d[0]), c = Math.cos(a), s = Math.sin(a), T = ([x, y]) => [w[0] + (c * x - s * y) * k, w[1] + (s * x + c * y) * k], id = uid("tk"), P = [[.05, -.25], [.115, -.12], [.13, .02], [.1, .15], [.03, .26], [-.1, .3], [-.22, .22], [-.25, .04], [-.23, -.14], [-.12, -.27]].map(([x, y]) => T([x, y * g])), S = (L, t, col, op) => taperLine(L.map(([x, y]) => T([x, y * g])), t * k, { col, a: .1, b: .7, op });
  return `<path id="${id}" d="${path(P)}" fill="${M.sheet}"/><clipPath id="${id}c"><use href="#${id}"/></clipPath><g clip-path="url(#${id}c)"><path d="${path([[-.3, -.32], [-.12, -.2], [-.08, .05], [-.14, .32], [-.3, .3]].map(([x, y]) => T([x, y * g])))}" fill="${M.sheetD}" opacity=".45"/>${S([[.08, -.16], [.095, 0], [.06, .16]], .03, M.sheetL, .9)}</g>` + S([[.05, -.25], [.115, -.12], [.13, .02], [.1, .15], [.03, .26]], .03, INK) + S([[.03, -.05], [-.08, -.1], [-.24, -.22]], .018, INK, .8) + S([[.05, .06], [-.08, .05], [-.27, .04]], .02, INK, .8) + S([[.02, .16], [-.08, .2], [-.2, .3]], .018, INK, .8); };

// ---------- 29: her run. One cycle = two steps; ph 0 = that foot lands in front. [phase, ankle before the hips, its height, toes down deg] (hh): stand, push off, heel kicked up behind, knee driven up in front, reach
const TAU = Math.PI * 2, RUN = { T: 1.08, yaw: -14 }, STEP = [[0, .154, .19, 0], [.071, -.164, .21, 8], [.226, -.473, .336, 30], [.332, -.657, .534, 58], [.458, -.603, .853, 82], [.573, -.362, 1.016, 86], [.698, .148, .819, 66], [.777, .475, .757, 38], [.878, .485, .502, 12]];   // spread so that no knee, no ankle ever moves more than 60 px in 1/12 s at k 235
const footPath = (q) => { const n = STEP.length, x = ((q % 1) + 1) % 1; let i = n - 1; while (STEP[i][0] > x) i--; const g = (j) => { const c = STEP[((j % n) + n) % n], d = Math.floor(j / n); return [c[0] + d, c[1], c[2], c[3]]; }, A = g(i - 1), B = g(i), C = g(i + 1), E = g(i + 2), h = C[0] - B[0], u = (x - B[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map((c) => { const m0 = (C[c] - A[c]) / (C[0] - A[0]) * h, m1 = (E[c] - B[c]) / (E[0] - B[0]) * h, v = (2 * u3 - 3 * u2 + 1) * B[c] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * C[c] + (u3 - u2) * m1; return v; }); };

// ---------- the poses: joints in head heights, y 0 = the floor, + yaw = turned to the viewer's right
const kneelSit = (P, o = {}) => { const { y = .46, wide = 1.7, open = .1, z = 0 } = o, kn = .23, th = P.thigh, feet = {}, legPoles = {}, dz = Math.sqrt(Math.max(.02, th * th - (y - kn) ** 2)); for (const S of ["L", "R"]) { const sd = sdOf(S), x = sd * P.hw * wide; feet[S] = { ball: [sd * (P.hw * wide - .02), 0, dz - Math.sqrt(P.shin ** 2 - .02) - .06], pitch: 72, planted: true, yaw: -sd * 6 }; legPoles[S] = [x - sd * P.hw + sd * open, kn - y, dz]; } return { pose: { root: [0, y, z], legPoles }, feet }; };
const POSES = {
  // --- girl
  lie: (o) => ({ yaw: (o.yaw ?? 0) * .5 + 6, covered: true, pose: { side: 26, roll: 24, bend: 6 }, hold: o.cut ?? null }),
  upHalf: (o) => ({ yaw: (o.yaw ?? 0) * .6 + 8, covered: true, pose: { side: 7, roll: 6, bend: 8 } }),
  hangHead: (o) => { const u = sm(0, 1, o.u ?? 1); return { yaw: 180 + (o.yaw ?? 0) * .55, covered: true, flip: true, feet: { L: { ball: [.2, .1, .2], planted: false }, R: { ball: [-.2, .1, .2], planted: false } }, dy: -lerp(1.35, 0, u), pose: { pitch: 158 + 12 * u, bend: 6 } }; },
  edge: (o, P) => ({ yaw: o.bodyYaw ?? -36, pose: { root: [0, 1.28, -.3], pitch: 27, bend: 24, legPole: [.3, .5, 1] }, feet: { R: { ball: [-P.hw * 1.5, 0, .62], planted: true, yaw: -8 }, L: { ball: [P.hw * 2.2, .55, .5], planted: false, pitch: 28, yaw: 12 } } }),
  doorSmall: (o) => ({ yaw: o.bodyYaw ?? 152, stance: .2, pose: { bend: 3 } }),
  run: (o, P) => { const ph = (o.t ?? 0) / RUN.T + .1, w = Math.sin(ph * TAU), wl = Math.sin((ph - .12) * TAU), y = P.hip - .17 + .1 * Math.cos((ph - .42) * 2 * TAU), foot = (q, sd) => { const [za, ya, pt] = footPath(q), c = Math.cos(pt * D), n = Math.sin(pt * D), l = .47 * P.foot, z = za + l * c - P.ankle * n, h = Math.max(0, ya - l * n - P.ankle * c), out = clamp((ya - .2) / .5) * (1 - sm(-.8, -.2, za)); return { ball: [sd * (P.hw + .03 + .24 * out), h, z], pitch: pt, planted: h < .02, yaw: sd * 4 }; };
    return { yaw: (o.yaw ?? 0) + RUN.yaw - 7 * w, dx: .05 * w, dy: -(y - P.hip + .17), roll: -4 * wl, pose: { root: [0, y, 0], legPole: [.12, -.2, 1], pitch: 26, bend: 11, side: 4 * w, twist: 9 * w }, feet: { L: foot(ph, 1), R: foot(ph + .5, -1) }, skirt: { o: [-.05 * wl, 0, -.1], tw: 6 * wl, fl: .3 }, fly: [0, 1].map((n) => 88 + 34 * Math.cos((ph - .27 - .05 * n) * 2 * TAU) + (n ? 9 : -9) * wl), run: { ph, w } }; },
  stand: (o) => ({ yaw: o.bodyYaw ?? (o.yaw ?? 0) * .8, stance: PROP[o.who].hw * 1.15, pose: { bend: 2 } }),
  kneelLook: (o, P) => { const q = kneelSit(P, { y: .6, wide: 1.6 }); return { ...q, yaw: o.bodyYaw ?? 12, pose: { ...q.pose, pitch: 40, bend: 20, side: clamp((o.roll ?? 0) * .5, -10, 10) } }; },
  face: (o) => ({ yaw: (o.yaw ?? 0) * .6, covered: true }),
  // --- boy
  crouch: (o, P) => { const q = kneelSit(P); return { ...q, yaw: o.bodyYaw ?? 118, pose: { ...q.pose, pitch: 5 + (o.duck ?? 0) * 14, bend: 10 + (o.duck ?? 0) * 12 - 16 * (o.back ?? 0) } }; },
  crouchFront: (o, P) => { const q = kneelSit(P, { wide: 2.1 }); return { ...q, yaw: o.bodyYaw ?? (o.yaw ?? 0) * .6, pose: { ...q.pose, pitch: 8 - 14 * (o.back ?? 0), bend: 8 - 8 * (o.back ?? 0) } }; },
  crawl: (o, P) => { const f = sm(0, 1, o.flat ?? 0), m = MOVES.crawl({ a: o.P, steps: 60 }), q = m.at(1 + (o.t ?? 0) * (o.speed ?? 1)).people[0], r = q.pose.root; void P; return { yaw: o.bodyYaw ?? o.yaw ?? 40, kit: q, flat: f, dy: .95 * f, pose: { ...q.pose, head: undefined, root: [r[0], lerp(r[1], .3, f), r[2]], pitch: lerp(q.pose.pitch ?? 0, 84, f), bend: lerp(q.pose.bend ?? 0, 0, f) }, feet: q.pose.feet }; },
  biteTail: (o, P) => ({ ...POSES.crouchFront({ ...o, back: 0 }, P), mouth: true }),
  holdUp: (o) => ({ yaw: o.bodyYaw ?? 100, stance: PROP.boy.hw * 1.3, pose: { bend: -4, side: 3, pitch: 3 } }),
};
const PALM = { Open: (g) => [0, -.25, 1], Hold: (g) => [-g, 0, .1], Fist: (g) => [-g * .4, 0, -1], Point: (g) => [-g * .4, .2, -1], Flat: () => [0, 1, 0], Pinch: (g) => [-g * .4, .2, -1] };

export function person(who, o0 = {}) {
  const pose = o0.pose ?? "stand", P = personOf(who, pose === "run"), o = { ...o0, who, P }, pr = PROP[who], t = o.t ?? 0, b = POSES[pose](o, pr), k = o.k, tr = clamp(o.tremble ?? 0), idle = o.idle ?? 1, seed = o.seed ?? SEED[who], br = Math.sin(t * 1.9 + seed), light = o.light ?? (TL.moodNow().a === "lamp" && TL.moodNow().u < .5 ? 1 : -1);
  const jig = tr * (Math.sin(t * 53 + seed) + .6 * Math.sin(t * 71 + 2 * seed)) * .0028 * k, H = { x: o.x + jig + (b.dx ?? 0) * k, y: o.y + (b.dy ?? 0) * k + .004 * k * br * idle, k, yaw: o.yaw ?? 0, pitch: o.pitch ?? 0, roll: (o.roll ?? (b.flip ? 180 : 0)) + (b.roll ?? 0) }, yaw = b.yaw + (o.turn ?? 0), turn = ((H.yaw - (b.flip ? yaw - 180 : yaw) + 540) % 360) - 180;
  const q = standing(P, { t, yaw, pos: [0, 0, 0], stance: b.stance, pose: { ...(b.pose ?? {}), side: (b.pose?.side ?? 0) + (o.lean ?? 0), pitch: (b.pose?.pitch ?? 0) + (o.fwd ?? 0), breath: br * idle + tr * Math.sin(t * 37) * .5, breathAmp: .022, head: b.flip ? { yaw: 0, nod: 0, tilt: 0 } : { yaw: clamp(turn, -80, 80), nod: clamp(H.pitch * .8, -30, 30), tilt: clamp(H.roll * (Math.abs(yaw) > 90 ? -1 : 1), -30, 30) } } });
  if (b.feet) { q.pose = { ...q.pose, feet: b.feet }; q._s = null; } if (b.covered || o.noLegs) q.covered = true;
  const tilt = o.tilt ?? b.tilt ?? .1, c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt }), p0 = c0.px(solved(q).J.head), cam = { ...camera({ x: H.x - p0[0], y: H.y - p0[1], k, yaw: 0, tilt }), lt: light };
  q.hd = { x: H.x, y: H.y, k, yaw: H.yaw, pitch: H.pitch, roll: H.roll, light, under: o.under, top: o.top, fringe: o.fringe, hang: o.hang ?? (b.flip ? 1 : 0), sweat: o.sweat }; q.hdPast = o.past; q.light = light; q.rim = null; q.swing = { braid: null, skirt: b.skirt ?? { o: [0, 0, 0], tw: 0, fl: 0 } };
  const hold = holdOf(o.expr, who); q.face = { expr: o.expr ?? "calm", look: o.look, lookAbs: o.lookAbs, talk: o.talk ?? 0, tear: o.tear ?? 0, blink: o.blink ?? (idle > 0 ? blinkAt(t, seed) * (1 - (hold ?? 0)) : 0) };
  q.braidsAt = (at) => braids(at, { ...o, fly: b.fly, sway: o.sway ?? b.sway, ...H, t });
  const J = () => solved(q).J, px = (v) => cam.px(v).slice(0, 2), cy = Math.cos(yaw * D) * (b.flip ? -1 : 1), own = { L: cy >= -1e-6 !== !!b.flip ? "R" : "L" }; own.R = OTHER[own.L]; const miss = {}, named = {};
  // fingers that point at us or away are seen short: the hand rounds into the child's own fist (the base's fist has a curled thumb)
  const roll = (h) => ({ to: who === "boy" ? "tbFist" : "tgFist", u: clamp((.62 - Math.hypot(...cam.dir(h.aim))) / .5) * (h.pose[0] === "t" ? 1 : 0) });
  // a hand to a screen point. z = hh in front of the chest (toward us)
  const w3 = ([sx, sy], z) => [(sx - cam.x) / k, (cam.y - sy + z * k * cam.tilt) / k, z], v3 = ([x, y, z = 0]) => [x, -y, z];
  const to = (scr, h) => {
    const S = own[scr], g = scr === "L" ? -1 : 1, nm = (n) => { const c = n[0].toUpperCase() + n.slice(1); return SHAPE[(who === "boy" ? "tb" : "tg") + c] ? (who === "boy" ? "tb" : "tg") + c : n; }, nam = (h.pose ?? "relax")[0].toUpperCase() + (h.pose ?? "relax").slice(1), sh0 = J()["shoulder" + S], sp = px(sh0), jz = tr * (h.tremble ?? 1) * Math.sin(t * 61 + (g > 0 ? 2 : 0)) * .006 * k, T = [h.at[0] + jz, h.at[1] + jz * .6], dp = [T[0] - sp[0], T[1] - sp[1]], dl = Math.hypot(...dp) || 1;
    const aim = h.aim ?? [dp[0] / dl, dp[1] / dl, .25], G = { p: w3(T, J().chest[2] + (h.z ?? .42)), aim: v3(aim), palm: h.palm ? v3(h.palm) : PALM[nam] ? v3(PALM[nam](g)) : undefined, pose: nm(h.pose ?? "relax"), to: h.to ? nm(h.to) : undefined, u: h.u, swing: h.swing ?? 28, side: h.side, ...(h.pole ? { pole: h.pole } : {}) };
    const lay = () => { const w = within(q, S, G, .99); reach(q, S, w.p, w); if (h.el) { const s = J()["shoulder" + S], E = w3(h.el, s[2] + (h.el[2] ?? .1)), m = L2(s, w.p, .5); q.pose = { ...q.pose, hands: { ...q.pose.hands, [S]: { ...q.pose.hands[S], elbow: add(m, mul(unit(sub(E, m)), 3)) } } }; const f = q.pose.hands[S].elbow, a = -yaw * D; q.pose.hands[S].elbow = [Math.cos(a) * f[0] + Math.sin(a) * f[2], f[1], -Math.sin(a) * f[0] + Math.cos(a) * f[2]]; q._s = null; } }; lay();
    for (let i = 0; i < 5; i++) { const j = J(), f = unit(sub(j["wrist" + S], j["elbow" + S])), a = unit(G.aim), c = clamp(dot(a, f), -1, 1), w = Math.acos(c) / D, mx = h.bend ?? 50; if (w <= mx + 1) break; let e = sub(a, mul(f, c)); if (len(e) < 1e-3) e = [0, 0, 1]; G.aim = add(mul(f, Math.cos(mx * D)), mul(unit(e), Math.sin(mx * D))); lay(); }
    const got = px(q.hands[S].target); miss[scr] = R1(Math.max(0, Math.hypot(got[0] - T[0], got[1] - T[1]) - 2)); named[scr] = h; if (h.top) q.hands[S].top = true; if (h.behind) q.hands[S].back = true; if (h.holds) q.hands[S].holds = h.holds; if (h.touch) q.hands[S].touch = h.touch; if (!h.to) Object.assign(q.hands[S], roll(q.hands[S]));
  };
  const at0 = (x, y) => [H.x + x * k, H.y + y * k], def = {};
  if (pose === "lie") { const c = o.cut; def.L = { at: c ? c[Math.max(1, Math.floor(c.length * .3))] : at0(-.62, .62), pose: "fist", aim: [.35, -.9, .2], swing: 40, tuck: true }; def.R = { at: c ? c[Math.floor(c.length * .55)] : at0(-.2, .92), pose: "fist", aim: [-.2, -.95, .2], swing: 40, tuck: true }; }
  if (pose === "upHalf") def.R = { at: o.open ?? at0(0, 1.12), pose: "open", aim: [-.8, .5, .4], palm: [.1, -.7, .7], z: .72, el: [...at0(.36, .74), .1], out: o.cut };
  if (pose === "hangHead") { const a = o.arm ?? "R", g = a === "L" ? -1 : 1; def[a] = { at: o.reach ?? at0(g * .54, .5), pose: "open", aim: [g * .05, 1, .15], z: .2, el: at0(g * .8, -.4) }; def[OTHER[a]] = { at: o.grip ?? at0(-g * .86, -1.12), pose: "hold", aim: [g * .1, -1, .2], z: .25, el: at0(-g * 1.15, -.35) }; }
  if (pose === "edge") def.R = { at: o.wrist ?? at0(-.75, .96), wrist: true, pose: "relax", aim: [-.9, .15, .1], z: .3 };
  if (pose === "run") for (const g of [-1, 1]) def[g < 0 ? "L" : "R"] = { at: o.sack ? [o.sack[0] + g * o.sack[2] * .3, o.sack[1] + (g < 0 ? .1 : -.02) * o.sack[2]] : at0(g * .2, 1.34 + (g < 0 ? .06 : -.02)), pose: "hold", aim: [-g, -.15, .25], z: .55, swing: 12, el: [...at0(g * .66, 1.62), .1] };
  if (pose === "kneelLook") for (const g of [-1, 1]) def[g < 0 ? "L" : "R"] = { at: g > 0 && o.floorHand ? o.floorHand : at0(g > 0 ? .52 : -.32, g > 0 ? 1.86 : 1.82), pose: "flat", aim: [g * .12, .8, .55], palm: [0, .6, -1], z: .3, el: [...at0(g * .44 + .1, 1.36), -1.1], swing: 0 };   // the shoulders fall, the arms stay by the body, both hands stand on the floor
  if (/crouch/.test(pose) && o.bowl) { const [bx, by, bw] = o.bowl; for (const g of [-1, 1]) def[g < 0 ? "L" : "R"] = { at: [bx + g * bw * .9, by + bw * .3], pose: "hold", aim: pose === "crouch" ? [.9, -.12, .1] : [-g * .3, -.2, .8], palm: [-g, 0, -.2], z: pose === "crouch" ? g * .28 : .7, swing: 30 }; }
  if (pose === "biteTail") for (const g of [-1, 1]) def[g < 0 ? "L" : "R"] = { at: o.tail ? [o.tail[0] + g * .3 * k, o.tail[1]] : at0(g * .36, .36), pose: "hold", aim: [-g * .25, -.9, .2], palm: [-g * .5, 0, -1], z: .5, swing: 44, top: true };
  if (pose === "holdUp") def.R = { at: o.reach ?? at0(.95, -.45), pose: "pinch", aim: [.25, -1, .1], z: .1, swing: 20 };
  if (pose === "crouch" && o.bowl) { const [bx, by, bw] = o.bowl; def.R = { at: [bx + bw * .12, by + bw * .62], pose: "hold", aim: [.95, .02, .1], palm: [0, -.6, -.6], z: .34, el: [bx - bw * .95, by + bw * .95, .2] }; }
  const K = { ...def }; for (const s of ["L", "R"]) if (o.hands?.[s] === null) delete K[s]; else if (o.hands?.[s]) K[s] = { ...(def[s] ?? {}), ...o.hands[s] };
  for (const s of ["L", "R"]) if (K[s]?.at) { const h = { ...K[s] }; if (h.wrist) { const a = unit([h.aim[0], h.aim[1], 0]); h.at = [h.at[0] + a[0] * .2 * k, h.at[1] + a[1] * .2 * k]; } to(s, h); }
  if (b.kit) for (const S of ["L", "R"]) { const f = b.flat, h = b.kit.hands[S], hp = b.kit.pose.hands[S]; q.pose = { ...q.pose, hands: { ...q.pose.hands, [S]: { at: add(hp.at, [sdOf(S) * .12 * f, 0, .75 * f]), elbow: add(hp.elbow, [sdOf(S) * .5 * f, 0, .2 * f]) } } }; q.hands = { ...q.hands, [S]: { ...h, pose: who === "boy" ? "tbFlat" : "tgFlat" } }; Object.assign(q.hands[S], roll(q.hands[S])); q._s = null; }
  if (who === "girl" && (o.mark || o.thread)) q.hands.L.held = ringAt(q, "L", o);

  // ---- the picture: front = all of her or him; hands = the named arms once more from the elbow on, over whatever lies between
  let kept = null; const draw = () => (kept ??= P.draw(q, cam)), out = { back: "", front: "", hands: "" }, hide = { L: false, R: false }; for (const s of ["L", "R"]) if (o.noArms === s || o.noArms === true) hide[own[s]] = true;
  const under = { ...hide }; for (const s of ["L", "R"]) if (K[s]?.out) under[own[s]] = true;
  baseIds();
  out.front = ids(scene([{ ...q, P: { ...P, draw }, hide: under }], [], cam).svg); baseIds();
  const again = ["L", "R"].filter((s) => K[s]?.at && !hide[own[s]] && K[s].over !== false && !(Math.abs(cy) < .8 && cam.z(J()["shoulder" + own[s]]) - cam.z(J().chest) < -.14 && K[s].over !== true));
  if (again.length) {
    const G = globalThis, logs = [G.__ARMLOG, G.__HANDLOG], gone = { L: true, R: true }; for (const s of again) gone[own[s]] = false; G.__ARMLOG = G.__HANDLOG = null;
    const bare = { ...P, draw: () => { const d = draw(); return { lower: "", torso: "", headBack: "", headFront: "", lowerRings: d.lowerRings, lowerSets: d.lowerSets }; } }, s = ids(scene([{ ...q, P: bare, hide: gone }], [], cam).svg); baseIds(); [G.__ARMLOG, G.__HANDLOG] = logs;
    const id = uid("f"), jj = J(), cap = (a, c, ra, rb) => { const an = Math.atan2(c[1] - a[1], c[0] - a[0]), A = (e, z, f) => Array.from({ length: 9 }, (_, i) => { const w = f + Math.PI * i / 8; return `${Math.round(e[0] + Math.cos(w) * z)} ${Math.round(e[1] + Math.sin(w) * z)}`; }); return "M" + [...A(c, rb, an - Math.PI / 2), ...A(a, ra, an + Math.PI / 2)].join("L") + "Z"; };
    out.hands = `<clipPath id="${id}">${again.map((s) => { const S = own[s], e = px(jj["elbow" + S]), w = px(jj["wrist" + S]), h = q.hands[S], tip = px(add(jj["wrist" + S], mul(h.aim, P.handLen))), r = (P.arm.widths[2] + .035) * k, u = K[s].tuck ? 1 : K[s].cuff ? clamp(1 - K[s].cuff * k / (Math.hypot(e[0] - w[0], e[1] - w[1]) || 1)) : .1; return `<path d="${cap(L2(e, w, u), w, r, r)}"/><path d="${cap(w, tip, r, .4 * P.handLen * k)}"/><path d="${cap(L2(w, tip, .3), L2(w, tip, .8), .68 * P.handLen * k, .56 * P.handLen * k)}"/>`; }).join("")}</clipPath><g clip-path="url(#${id})">${s}</g>`;
    // the blanket: a hand that holds its edge has cloth bunched over the wrist (tuck); an arm that comes out from under it is seen only below the edge (out)
    const O = again.map((s) => K[s].out).find(Boolean); if (O) { const c2 = uid("out"); out.hands = `<clipPath id="${c2}"><path d="M-400 2400L-400 ${R1(O[0][1])}${O.map((p) => `L${R1(p[0])} ${R1(p[1])}`).join("")}L1500 ${R1(O[O.length - 1][1])}V2400Z"/></clipPath><g clip-path="url(#${c2})">${out.hands}</g>`; }
    for (const s of again) if (K[s].tuck) out.hands += tuckAt(px(jj["wrist" + own[s]]), cam.dir(q.hands[own[s]].aim), k, s === "L" ? 1 : -1);
  }
  if (o.cut && o.clip !== false) { const id = uid("cut"), C = o.cut, a = C[0], z = C[C.length - 1]; out.front = `<clipPath id="${id}"><path d="M-400 -400H1500V${R1(z[1] + 40)}${[...C].reverse().map((p) => `L${R1(p[0])} ${R1(p[1] + 40)}`).join("")}L-400 ${R1(a[1] + 40)}Z"/></clipPath><g clip-path="url(#${id})">${out.front}</g>`; }
  slim(out, clamp(.003 * k, .45, 1.2));
  const j = J(), at = { ...(kept ?? draw()).at }; for (const s of ["L", "R"]) { const S = own[s], g = q.hands[S], w = px(j["wrist" + S]); at["shoulder" + s] = px(j["shoulder" + S]); at["elbow" + s] = px(j["elbow" + S]); at["wrist" + s] = w; at["hand" + s] = px(add(j["wrist" + S], mul(g?.aim ?? [0, -1, 0], P.handLen * .5))); at["tip" + s] = px(add(j["wrist" + S], mul(g?.aim ?? [0, -1, 0], P.handLen))); at["ankle" + s] = px(j["ankle" + S]); at["toe" + s] = px(j["toe" + S]); at["knee" + s] = px(j["knee" + S]); }
  at.lap = L2(px(j.pelvis), L2(at.kneeL, at.kneeR, .5), .6); at.chest = px(j.chest); at.hip = px(j.pelvis); at.floor = R1(cam.px([j.pelvis[0], 0, j.pelvis[2]])[1]); at.wristOwnL = px(j.wristL); at.k = k; for (const n in at) if (Array.isArray(at[n]) && typeof at[n][0] === "number") at[n] = at[n].map(R1);
  return { ...out, svg: out.back + out.front, at, miss };
}
export const group = (L) => ({ back: L.map((p) => p.back).join(""), front: L.map((p) => p.front).join(""), hands: L.map((p) => p.hands).join(""), svg: L.map((p) => p.svg).join(""), at: L.map((p) => p.at), miss: L.map((p) => p.miss) });
