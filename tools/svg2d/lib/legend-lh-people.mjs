// THE GIRL of "Which one is your dog?", once and twice. The shot writer reads only this header; ready calls for every shot: SHOTS in legend-lh-people-proof.mjs (copy them).
// ============================== USAGE ==============================
// import * as PP from ".../lib/legend-lh-people.mjs";   every frame first: LH.resetIds(); PP.resetIds(); LH.mood(..);   everything is a pure function of its options
// person({ owner: "girl"|"copy"|"real", ...LP.VIEWS[..].who.girl, t, pose, expr, .. }) -> { back: "", front, hands, svg, at, miss }
//   x, y = middle of the head, k = px per head height, yaw (0 = to us, + = screen right, 130..180 from behind), roll = the plan's five numbers. Layers: front, then what she sits behind (quilt, table), then hands.
//   floor: screen y of her soles; the head then finds its own height. kFor(headY, floor) = the k that puts both right. SHE IS 6.3 HEADS: the plan's k of whole standing figures is too big for its floors (30, 35: 220 -> about 141; 19: 230 -> 162).
//   expr: a name of LH_EXPR (lh-heads.mjs) or { from, to, u }; look [x, y] on the screen -1..1, talk 0..1, blink, tear 0..1 (from .8 on they run), smile 0..1 (wideSmile, tongueOut), tongue 0..1, headYaw, pitch, idle 0..1, shake 0..1
//   lean (sideways, deg), bow (forward), sway (tip of the braid, hh), fly, braid "front"|"back", past(t) -> { x } (then the braid drags), light { from: [x, y], col, a }, rim, z (depth of overlapping people)
//   pose "stand" | "walk" (step) | "lieEdge" (1 2 21-24) | "sitUp" (4 6 10 25 27; knees: true = drawn up, lap: y of the quilt = both hands rest on it) | "behind" (3 5 13) | "sitEdge" (16; seat: y of the mattress)
//     | "pull" (28 30 35; toward -1 | 1, u 0..1) | "haunches" (35 36; u 0..1 = the drop, lands at .5 with one bounce; give floor, 5-6 frames) | "lean" (32; u) | "kneel" (36 39)
//   hands: { L, R } = SCREEN side, or { right, left } = HER OWN right (the licked one, always with the plaster) and left. Nothing given = the pose places them.
//     { at: [x, y], z (hh toward us, .5), pose "relax"|"grip"|"flat"|"push"|"point"|"fist"|"rest"|"hold", aim [x, y, z], palm "up"|"down"|"us"|"away", pole [x, y, z] = where the elbow goes, swing, to, u, stretch: true = arm nearly straight, free: true = no arm }
//     { at, wrist: true } = only the sleeve goes to that point: the hand is one of the drawings below, laid over it.
//     left: { key: [x, y], k, u } = keyHand on the key, joined to her arm (29); at.key = { key, turn (deg, turn the key by it), closed }
//   lieEdge: hands.right { at } = MIDDLE of the hanging hand, u = how hard it is licked (at.handTop, at.handTip, at.thumb for the tongue) | { palm: [x, y], k: hand length px, open, held, ang, over } = her palm toward us (23, 24) | { free: true }
//     leftHand: false = without the other hand. The quilt lies over her from about x - .75 k on.
//   at: head points (crown chin mouth eyeL eyeR nose ear neckTop tongue), chest, floor, and per screen side L / R: hand shoulder elbow wrist hip knee foot.   miss { L, R }: px between the wanted and the drawn hand; over 12 = the target is out of her reach, move it.
// shadowGirl({ same options, a, col }) -> svg: her flat shadow for a wall
// CLOSE-UPS (k = px per hh of the person it belongs to, except where it says hand length):
//   hangHand({ x, y = wrist, k, u, t, sleeve }) -> { svg, at: { top, fingers, thumb, wrist } }
//   palmUp({ x, y = middle of the palm, k = HAND LENGTH, open, held, t, from, ang }) -> { svg, at: { palm, fingers, thumb, wrist } }
//   heldHands({ x, y, k, t, a, b, squeeze, sleeves: false }) -> { svg, hands, at: { a, b, hand } }   two right hands, both with the plaster; a, b = the elbows' side, at.a / at.b = the two wrists
//     girl + thing (25, 27, 28): h = heldHands({ .., sleeves: false }); person({ hands: { right: { at: h.at.a, wrist: true } } }); the thing's forearm ends at h.at.b; h.hands on top of both
//   keyHand({ x, y = the key, k = HAND LENGTH, u: 0-.3 comes, .3-.5 closes, .6-1 turns }) -> { svg, at }
//   coverMouth({ x, y, k, yaw, roll = those of HER head, t, press, from }) -> { svg, hand, at }   the copy's left hand, no plaster. 38B: person(EYES.real, terror, tear 1, look) + coverMouth(the same place)
// TWO: pair({ shot: 30|33|35|36|39, t, u, swing, floor, light, left: { .. }, right: { .. } }) -> { back, front, hands, svg, left: { at, miss }, right: { at, miss }, at: { hold } }
//   places, poses and faces from the plan; left = the real one, right = the copy; left / right = options over them (expr, look, smile, tongue ..). hold: [x, y] moves the hands, cover: false = no hand over the mouth.
//   30: floor: LP.VIEWS.TWOGIRLS.floor, swing -1..1 (they tear left and right, about 1 Hz). 35: the same floor, u 0..1 = the copy drops; the real one stands. 36: right: { smile }. 39: right: { tongue }.
//   The plan's places of 30 and 35 differ by 10 px and 6 deg: cut between them, or give both the same left / right.   32 = two person() calls, pose "lean". 33 = two person() calls or pair 33.
// WEIGHT: one person 75-120 KB, face over the frame 135-150, two people 210-270.
// ===================================================================
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import { camera, scene, solved, reach, within, surf, torsoRings, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose, onThigh } from "./folklore/base/moves-ground.mjs";
import { gripOf, arm as sleeve } from "./folklore/base/limbs.mjs";
import { onArm } from "./folklore/base/wardrobe.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { makeGirl, GIRL_PROP, plaster, plasterOn, markThumb, clouds, sleeveClouds } from "./folklore/base/people/licked-hand.mjs";
import { blinkAt, curve, brush, LH_EXPR, girlHead, braidDraw, hairC } from "./folklore/cast/lh-heads.mjs";
import { add, sub, mul, unit, mv, len, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = LH, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const resetIds = figIds;
const TILT = 0.12, SEED = { girl: 3, real: 3, copy: 3 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", open: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold", cover: "cover" };
const LIT = ["skin", "skinL", "hair", "hairL", "pyj", "pyjL", "cloud", "white"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");
// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// points that lie on the line between their neighbours (less than .5 px off) are left out
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 5) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
// the base's two fold marks at a bent elbow make a small loop on thick knit: our sleeves have their own folds
const noLoops = (svg) => svg.replace(/(<path id="mbi\d+" [^>]*\/><use [^>]*\/>)(?:<path d="[^"]*" fill="#[0-9a-f]{6}"\/>){1,2}/g, "$1");
// the inner edge of a short upper arm curls up where it starts in the shoulder: the curl is cut off
const noHooks = (svg) => svg.replace(/<path( id="mbi\d+")? d="M([-\d.]+) ([-\d.]+)(c[^"A-Z]*)" fill="none" stroke="([^"]+)" stroke-width="([\d.]+)"/g, (m, id = "", x, y, d, col, lw) => {
  const N = (d.match(/-?\d*\.?\d+/g) ?? []).map(Number), w = +lw, P = [[+x, +y]], S = []; if (N.length % 6 || N.length < 36) return m; for (let i = 0; i < N.length; i += 6) { const q = P[P.length - 1]; S.push(N.slice(i, i + 6)); P.push([q[0] + N[i + 4], q[1] + N[i + 5]]); }
  const cut = (Q) => { let l = 0, turn = 0, at = 0; for (let i = 1; i < Q.length - 3; i++) { const a = [Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]], b = [Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]], la = Math.hypot(...a), lb = Math.hypot(...b); l += la; if (l > 26 * w) break; const t = Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])); if (t > 0.12 && (la + lb) / 2 / t < 6.5 * w) { turn += t; at = i + 1; } } return turn > 1.9 ? at : 0; };
  const i0 = cut(P), i1 = P.length - 1 - cut(P.slice().reverse()); if (i1 - i0 < 3 || (!i0 && i1 === P.length - 1)) return m; return `<path${id} d="M${R1(P[i0][0])} ${R1(P[i0][1])}${S.slice(i0, i1).map((q) => "c" + q.join(" ")).join("")}" fill="none" stroke="${col}" stroke-width="${lw}"`;
});
const slim = (svg) => noHooks(noLoops(svg)).replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const lean2 = (svg) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/(^|[^\d.])0\.(?=\d)/g, "$1.").replace(/ ?, ?/g, " ").replace(/ (?=-)/g, "").replace(/(?<=[A-Za-z]) | (?=[A-Za-z])/g, "")}"`);   // the same numbers in fewer signs
const once = (svg0) => { const svg = lean2(svg0), seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// a wrist never breaks: the way of the hand is turned back toward the forearm until it bends no more than max degrees
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], WRIST = Math.cos(58 * D2R);
function put(st, S, r, soft, touchId) {
  let q = within(st, S, r, soft); reach(st, S, q.p, q);
  for (let i = 0; i < 3 && q.aim; i++) { const J = solved(st).J, f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(q.aim), c = dot3(f, a); if (c >= WRIST - 1e-3) break; let n = sub(a, mul(f, c)); n = Math.hypot(...n) < 0.05 ? [0, -1, 0.2] : n; n = unit(sub(n, mul(f, dot3(n, f)))); q = within(st, S, { ...r, aim: unit(add(mul(f, WRIST), mul(n, Math.sqrt(1 - WRIST * WRIST)))) }, soft); reach(st, S, q.p, q); }
  if (touchId) st.hands = { ...st.hands, [S]: { ...st.hands[S], touch: { id: touchId } } }; return q;
}
const quiet = (name, on, fn) => { const L = globalThis[name], n = Array.isArray(L) ? L.length : -1, v = fn(); if (on && n >= 0) L.length = n; return v; };
const oneArm = (svg) => { const m = svg.match(/<g id="(mba\d+)">/); if (!m) return svg; const e = svg.indexOf(`</g><g id="${m[1]}h">`); return e < 0 ? svg : svg.slice(m.index + m[0].length, e); };
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
const formD = (d, f, s, w, dx, dy, ins = "", ink2 = true) => { const id = uid("k"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${s}"${ink2 ? ` stroke="${INK}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"` : ""}/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(dx)}" y="${R1(dy)}" fill="${f}"/>${ins}</g>`; };
const lobe = (P, r0, r1) => { const [a, b, c] = P, d0 = Math.atan2(b[1] - a[1], b[0] - a[0]), d1 = Math.atan2(c[1] - b[1], c[0] - b[0]), m = (d0 + d1) / 2, o = (p, t, r) => [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r], rm = (r0 + r1) / 2, H = Math.PI / 2; return curve([o(a, d0 + H, r0), o(b, m + H, rm), o(c, d1 + H, r1), o(c, d1 + 0.7, r1), o(c, d1, r1), o(c, d1 - 0.7, r1), o(c, d1 - H, r1), o(b, m - H, rm), o(a, d0 - H, r0), o(a, d0 + Math.PI, r0 * 0.6)]); };   // one short round finger
function shapeJoin(L) { let ink = "", fill = "", defs = ""; for (const s of L) { const m = s.match(/^(<defs>.*?<\/defs><clipPath.*?<\/clipPath>)<use href="#([^"]+)" fill="([^"]+)"( stroke="[^/]*)\/>(.*)$/s); if (!m) { fill += s; continue; } defs += m[1]; ink += `<use href="#${m[2]}" fill="${INK}"${m[4]}/>`; fill += `<use href="#${m[2]}" fill="${m[3]}"/>${m[5]}`; } return defs + ink + fill; }
// ---------- one girl set up in the world. K = px per hh of the scene's camera
const holdOf = (e) => (e == null ? 0 : typeof e === "string" ? LH_EXPR[e]?.hold ?? 0 : e.from !== undefined ? lerp(holdOf(e.from), holdOf(e.to), clamp(e.u ?? 0)) : LH_EXPR[e.name]?.hold ?? 0);
export const drop = (u) => { const v = clamp(u); return v < 0.5 ? (v / 0.5) ** 2 : 1 - 0.1 * Math.sin(Math.PI * clamp((v - 0.5) / 0.4)) * (1 - 0.3 * v); };   // she falls, lands at u .5, one small bounce
const LOW = 1.0;   // the hips over the floor when she squats like a dog, hh
const SIT = new Set(["sitUp", "behind", "sitEdge"]);
function setUp(o, K, id, camY) {
  const pose = o.pose ?? "stand", z = o.k / K, P = makeGirl({ id: id ?? o.owner ?? "girl", size: z, short: o.short ?? (pose === "sitEdge" ? 1 : SIT.has(pose) ? 0.6 : 0) }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[o.owner ?? "girl"] ?? 3, idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), T = Math.sign(o.toward ?? 1), v = pose === "haunches" ? drop(o.u ?? 1) : 0, w = pose === "pull" ? clamp(o.u ?? 1) : 0;
  const lean = (o.lean ?? 0) + (w ? 13 * T * w : 0), bow = (o.bow ?? 0) + (pose === "lean" ? 20 * (o.u ?? 1) : 0), mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L");
  const jig = Math.sin(t * TAU * 7.3 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle * (SIT.has(pose) ? 0.4 : 1) * (1 - v), side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * (0.022 + 0.02 * sh) * Math.sin(t * (1.85 + 2.4 * sh) + seed) + sh * 0.01 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6, breath: 1, breathAmp: br * z, breathSh: br * z }; let kit;
  if (pose === "sitEdge") { const f = (x, d) => ({ ball: [x, d * 0.08 * z, (p.hip - p.knee) * 0.93 + (0.47 + 0.12 * d) * p.foot], planted: true, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.24 * z, 0], feet: { L: f(p.hw * 1.7, 1), R: f(-p.hw * 1.6, 0) }, legPole: [0.2, 0.9, 0.6] }; }
  else if (SIT.has(pose)) { const f = (g) => (o.knees ? { ball: [g * 0.24 * z, 0, 1.5 * z - g * 0.05 * z], planted: true, yaw: g * 6 } : footAt(p, g * p.hw)); kit = { root: [0, 0.27 * z, 0], feet: { L: f(1), R: f(-1) }, legPole: o.knees ? [0.12, 1, 0.4] : undefined }; if (!kit.legPole) delete kit.legPole; }
  else if (pose === "walk") { const q = walkPose(P, o.step ?? 0, { stride: o.stride }); kit = { root: q.root, feet: q.feet, roll: q.roll, twist: q.twist, c: q.c }; S0.pitch += q.pitch; S0.bend += q.bend; }
  else if (pose === "haunches") { const f = (g) => ({ ball: [g * lerp(p.hw * 1.25, 0.6 * z, sm(0, 0.7, v)), 0, lerp(0.47 * p.foot, 0.62 * z, v)], planted: true, yaw: g * lerp(10, 36, v) }); kit = { root: [0.02 * wt * z, lerp(p.hip - 0.02 * z, LOW * z, v), -0.06 * z * v], feet: { L: f(1), R: f(-1) }, legPole: [lerp(0.1, 1.25, v), 0.1 * v, 1] }; S0.pitch += 7 * v; S0.bend += 5 * v; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, f = (g) => ({ ball: [g * 0.2 * z, 0.02 * z, -sL * 0.86 + 0.02 * z], planted: false, pitch: 72 }); kit = { root: [0, (p.hip - p.knee) * 0.42 + 0.14 * z, -(p.hip - p.knee) * 0.62], feet: { L: f(1.1), R: f(-1) }, legPole: [0.1, -0.5, 1] }; }
  else if (pose === "pull") { const ax = cy * T, az = sy * T, first = Math.abs(ax) > 0.35 ? (ax > 0 ? "L" : "R") : "L", f = (Q) => { const g = Q === "L" ? 1 : -1, d = (Q === first ? 0.55 : -0.2) * z * w; return { ball: [g * p.hw * 1.25 + ax * d, 0, 0.47 * p.foot + az * d], planted: true, yaw: g * 12 }; }; kit = { root: [ax * 0.34 * z * w, p.hip - (0.02 + 0.2 * w) * z, az * 0.34 * z * w], feet: { L: f("L"), R: f("R") } }; }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5 - v * 8, -16, 14) } } });
  st.noLegs = o.legs === false || (SIT.has(pose) && pose !== "sitEdge" && !o.knees); st.hemOver = pose === "sitEdge" && Math.abs(yaw) < 60; const from = o.light?.from, lx = from ? (Math.sign(from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1, hold = holdOf(o.expr);
  // put the head where the shot wants it (o.floor: the soles, the head follows)
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const zb = zz + zz - solved(st).J.chest[2]; st.pos = [0, 0, zb]; st._s = null;
  const h = c0.px(solved(st).J.head), oy = o.floor === undefined ? o.y : o.floor + h[1] - c0.px([0, 0, zz])[1], Y = camY ?? oy - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (oy - h[1])) / K, zb]; st._s = null;
  st.face = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) * (1 - hold) : 0), lids: o.lids, tear: o.tear, red: o.red, smile: o.smile, tongue: o.tongue, seed, light: lx, lightY: from ? (from[1] > oy + 0.4 * o.k ? 1 : -1) : o.lightY, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt, pitch: o.pitch ?? 0, k: o.k, x: o.x + wt * 0.004 * o.k + sh * 0.006 * jig * o.k, y: oy, fly: o.fly }; for (const q of ["lids", "tear", "red", "smile", "tongue", "lightY", "fly"]) if (st.face[q] === undefined) delete st.face[q]; if (o.past) st.face.past = o.past;
  if (pose === "sitEdge" && o.seat !== undefined) { const J = solved(st).J, now = c0.px(J.kneeL)[1] - c0.px([0, 0, 0])[1] + Y, d = clamp((o.seat + 0.2 * o.k - now) / K, -0.5 * z, 0.5 * z); st.pose = { ...st.pose, feet: { L: { ...st.pose.feet.L, ball: add(st.pose.feet.L.ball, [0, -d, 0]) }, R: { ...st.pose.feet.R, ball: add(st.pose.feet.R.ball, [0, -d, 0]) } } }; st._s = null; }
  const over = {}, held = {}, W3 = (q, zh) => [q[0] / K, -((q[1] - Y) / K) + zh * TILT, zh];
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S] ?? o.hands?.[Q === "R" ? "right" : "left"], J = solved(st).J, shd = J["shoulder" + Q], g = S === "L" ? -1 : 1, Rb = (q) => mv(Ry(yaw), q);
    if (H?.free) { over[Q] = "none"; continue; }
    if (!H?.at) {
      if (pose === "sitEdge") { const r = onThigh(st, Q, H?.v ?? (S === "L" ? 0.6 : 0.74), { side: 0.1, swing: 34 }); if (cy > 0.5) { const a = J["hip" + Q], b = J["knee" + Q]; void a; r.aim = unit([-g * 0.3, -0.85, 0.3]); r.palm = unit([0, -0.35, -1]); r.p = add(b, [g * 0.02 * z, 0.1 * z, 0.12 * z]); r.pole = [0.7, -0.35, 0.1]; } put(st, Q, r); over[Q] = false; }
      else if (SIT.has(pose) && o.lap !== undefined) { const zt = 0.5 * z + zz, q = W3([o.x + g * 0.3 * o.k, o.lap], zt); put(st, Q, { p: q, aim: unit([-g * 0.8, -0.1, 0.5]), palm: [0, -1, 0.1], pose: "rest", swing: 30 }); over[Q] = true; }
      else if (SIT.has(pose)) { put(st, Q, { p: add(shd, Rb([sd * 0.02 * z, -(p.ua + p.fa) * 0.86, 0.62 * z])), aim: unit(Rb([-sd * 0.45, -0.35, 0.8])), palm: [0, -1, 0.1], pose: "rest", swing: 26 }); over[Q] = false; }
      else if (v > 0) { const a = add(shd, Rb([sd * 0.18 * z, -(p.ua + p.fa + 0.22 * z) * 0.965, 0.08 * z])), b = add([st.pos[0], st.pos[1], st.pos[2]], Rb([sd * 0.27 * z, 0.16 * z, 0.98 * z])), e = sm(0.1, 1, v); put(st, Q, { p: a.map((q, i) => lerp(q, b[i], e)), aim: unit(Rb([sd * 0.1, lerp(-1, -0.72, e), lerp(0.1, 0.7, e)])), palm: unit(Rb([lerp(-sd, 0, e), -0.4 * e, lerp(-0.25, -0.8, e)])), pose: "relax", to: "palm", u: e * 0.8, swing: lerp(25, 40, e) }); over[Q] = e > 0.5; }
      else { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.42 * c + (w ? 0.2 * w : 0)) * z, out: w ? 0.12 * z * w : 0, bend: 0.5 + Math.abs(c) * 0.4 + w }); }
      continue;
    }
    let zh = zz + (H.z ?? 0.75) * z; if (H.stretch) { const f = (h2) => { const q = W3(H.at, zz + h2 * z); return Math.hypot(q[0] - shd[0], q[1] - shd[1], q[2] - shd[2]); }, want = (p.ua + p.fa + (H.wrist ? 0 : 0.24 * z)) * (H.stretch === true ? 0.985 : H.stretch); let a = 0, b = 2.4; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (f(m) < want) a = m; else b = m; } zh = zz + a * z; }   // the arm nearly straight, as far toward us as it takes
    if (H.wrist) {   // the hand itself is one drawing for two (heldHands) or a close-up: only the sleeve comes here, its wrist at H.at
      const q = W3(H.at, zh), a = unit(sub(q, shd)), r = { p: add(q, mul(a, 0.55 * P.handLen)), aim: a, pose: "relax", swing: H.swing ?? 30, ...(H.stretch ? { pole: [0, -0.6, -1] } : {}) }; if (H.pole) { const e = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r.pole = [e[0] * sd, e[1], e[2]]; } const q2 = H.stretch ? r : within(st, Q, r, 0.995); reach(st, Q, q2.p, q2); held[S] = H.at; over[Q] = "wrist"; continue;
    }
    const q = W3(H.at, zh), ps = POSE[H.pose ?? "relax"] ?? H.pose, d = sub(q, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(d), [0, -0.05, 0.1])), r0 = { p: q, aim: a, pose: ps, to: H.to ? POSE[H.to] ?? H.to : undefined, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const e = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [e[0] * sd, e[1], e[2]]; }
    if (H.stretch) { r0.pole ??= [0, -0.5, -1]; reach(st, Q, r0.p, r0); } else put(st, Q, r0, undefined, H.touch); st.wanted = { ...(st.wanted ?? {}), [Q]: q }; over[Q] = H.over !== false;
  }
  markThumb(st); hairOn(st, o, z);
  return { o, st, mine, over, z, lx, Y, K, held };
}
// her braid: from the left side of the nape over her LEFT shoulder down on the chest, or down the back (o.braid "back")
function hairOn(st, o, z) {
  const back = (o.braid ?? (o.pose === "behind" ? "back" : "front")) === "back", H = back ? { root: [0.0, 0.34, -0.36], len: 1.75 * z, r: 0.105 * z } : { root: [0.27, 0.27, -0.17], len: 1.5 * z, r: 0.1 * z }, P = st.P, s = solved(st), N = 9, y0 = P.prop.head - H.root[1] * z, sh = P.prop.shoulder + (back ? 0.05 : 0.17) * z, root = add(s.J.head, mv(s.Rh, [H.root[0] * z, -H.root[1] * z, H.root[2] * z])), t = o.t ?? 0;
  const lag = o.past ? clamp((o.past(t - 0.14).x - o.past(t).x) / o.k * 0.9, -0.4, 0.4) : 0, sw = (o.sway ?? 0) + lag + 0.012 * Math.sin(t * 1.4 + 2), lift = 0.5 * Math.min(1, Math.abs(sw) * 1.6) ** 2;
  const L = Array.from({ length: N }, (_, i) => { const y = y0 - (i / (N - 1)) * H.len * 0.97, phi = back ? 180 : lerp(47, 30, clamp((sh - y) / (0.9 * z))), a = surf(st, Math.min(y, sh), phi, H.r * 0.85).p, u = i / (N - 1), p = y > sh ? root.map((v, q) => lerp(v, a[q], sm(0, 1, (y0 - y) / (y0 - sh)))) : a; return add(p, [sw * u * u * H.len, lift * u * u * H.len, 0.05 * lift * z]); });   // sw: hh sideways on the screen at the tip
  const over = back && Math.abs(wrap(o.headYaw ?? o.yaw ?? 0)) > 95; st.swing = { braid: [L] };
  const hair = (q, cam) => { const rings = torsoRings(q), J = solved(q).J, top = rings[rings.length - 1].c, on = L.map((p) => { let r = rings[0], bd = 1e9; for (const g of rings) { const d = Math.abs(p[1] - g.c[1]) + 0.3 * len(sub(p, g.c)); if (d < bd) { bd = d; r = g; } } return cam.z(sub(p, p[1] > top[1] ? [lerp(top[0], J.head[0], 0.5), 0, lerp(top[2], J.head[2], 0.5)] : r.c)) > -0.03; }); return braidDraw(L.map((p) => cam.px(p).slice(0, 2)), { k: cam.k * z, r: H.r / z, len: H.len / z, c: hairC(), front: (u) => on[Math.round(clamp(u) * (N - 1))] }); };
  for (const q of [P, P.base]) Object.assign(q, { hang: H, hairOver: over, hair });
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest), floor: px([st.pos[0], st.pos[1], u.o.z ?? 0])[1] }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } if (u.held[S]) { const b = at["wrist" + S]; miss[S] = R1(Math.hypot(u.held[S][0] - b[0], u.held[S][1] - b[1])); } }
  return { at, miss };
}

const thinK = (k) => lerp(1, 0.66, clamp((k - 230) / 400)), scaleInk = (s, f) => (Math.abs(f - 1) < 0.01 ? s : s.replace(/stroke-width="([\d.]+)"/g, (m, v) => `stroke-width="${R1(v * f)}"`));
const finish = (o, u) => (s) => scaleInk(slim(plaster(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s, o.k)), thinK(o.k));
// the arms that lie over things
function overArms(u, cam, fin) {
  const { st } = u, no = { ...st.P, head: () => ({ back: "", front: "", at: {} }), hang: undefined }; let hands = "", wrists = ""; const arm1 = (Q, P) => quiet("__LEGLOG", true, () => fin(oneArm(scene([{ ...st, P: armsOnly(P), hide: { L: Q !== "L", R: Q !== "R" } }], [], cam).svg)));
  for (const S of ["L", "R"]) { const Q = u.mine(S), v = u.over[Q]; if (v === true) hands += arm1(Q, no); else if (v === "wrist") wrists += arm1(Q, { ...no, handLen: 0.02 }); }
  return { hands, wrists };
}
function draw1(o, u) {
  const { st } = u, cam = camera({ x: 0, y: u.Y, k: u.K, tilt: TILT, lt: u.lx }); let head = {}; const dr = st.P.head; st.P.head = (a, b) => { const h = dr(a, b); head = h.at ?? {}; return { ...h, front: scaleInk(h.front, 1 / thinK(o.k)) }; };
  const fin = finish(o, u); st.hide = { L: !!u.over.L, R: !!u.over.R }; const front = quiet("__LEGLOG", st.noLegs, () => fin(scene([st], [], cam).svg)), { at, miss } = points(u, cam, head), x = overArms(u, cam, fin); return { front, ...x, at, miss };
}
export function person(who, o) {
  if (typeof who === "object") o = who; else o = { owner: who, ...o }; if (o.pose === "lieEdge") return lit(o.light, () => lie(o));
  return lit(o.light, () => { let extra = ""; const kh = o.hands?.left?.key ? keyHand({ ...o.hands.left, x: o.hands.left.key[0], y: o.hands.left.key[1], k: o.hands.left.k ?? 0.42 * o.k, t: o.t, sleeve: false }) : null; if (kh) { extra = kh.svg; o = { ...o, hands: { ...o.hands, left: { at: kh.at.wrist, wrist: true, z: o.hands.left.z ?? 0.35, pole: o.hands.left.pole ?? [-0.15, 1, 0.1], stretch: o.hands.left.stretch } } }; }
    const r = draw1(o, setUp(o, o.k)), front = once(r.front), hands = once(r.wrists + extra + r.hands); if (kh) r.at.key = kh.at; return { back: "", front, hands, svg: front + hands, at: r.at, miss: r.miss }; });
}
export function shadowGirl(o = {}) {   // the same call as a flat shadow on a wall
  const p = person({ ...o, light: undefined, rim: null }), c = o.col ?? mix(M.boardD, INK, 0.45);
  return `<g opacity="${o.a ?? 0.5}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}
// ---------- the pen of the close-ups: every form drawn once, simple and big
const fillD = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ""}/>`, skinC = () => ({ f: mix(M.skin, M.skinL, 0.35), s: M.skinS, l: M.skinL });
const shape = (T, k, lt = 1) => (P, cor, f, s, ins = "", off = 0.03, w = Math.max(4, 0.016 * k)) => formD(curve(P.map(T), cor), f, s, w, -off * k * lt, -off * 0.7 * k, ins);
const strokes = (T, k) => (P, w, c, op) => brush(P.map(T), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.1 : 1) * w * k), c, op);
const place = (p, ang, S, side = 1) => { const a = ang * D2R, C = Math.cos(a), N = Math.sin(a); return ([x, y]) => [p[0] + (x * C - y * side * N) * S, p[1] + (x * N + y * side * C) * S]; };
// a hand of lobes: palm, fingers, thumb in units of its length; T = place(..), S = its length px
function handParts(T, S, lt = 1) {
  const sk = skinC(), w = Math.max(3.5, 0.018 * S), B = strokes(T, S), F = shape(T, S, lt), mid = mix(sk.f, sk.s, 0.75);
  const fin = (P, r0, r1, l = 1) => formD(lobe(P.map(T), r0 * S, r1 * S), sk.f, mid, w, -0.03 * S * lt, -0.024 * S, l ? brush([L2(P[0], P[2], 0.4), L2(P[1], P[2], 0.4), L2(P[1], P[2], 0.95)].map((q) => { const p = T(q); return [p[0] - r1 * 0.38 * S * lt, p[1] - r1 * 0.3 * S]; }), [0.1, 1, 0.1].map((v) => v * 0.022 * S), sk.l, 0.85) : "");
  const thumb = (P, r0, r1) => { const [a, b] = P, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], e = w / S, q = Array.from({ length: 10 }, (_, i) => { const v = i / 9 * Math.PI + Math.PI / 2, m = r0 + 1.6 * e; const x = Math.cos(v) * m * 1.05 + 0.035, y = Math.sin(v) * m; return T([a[0] + u[0] * x - u[1] * y, a[1] + u[1] * x + u[0] * y]); }); return fin(P, r0, r1) + fillD(curve(q, [0, 9]), sk.f); };   // no line where it leaves the palm
  return { sk, w, B, F, fin, thumb, palm: (P, cor = [], ins = "") => F(P, cor, sk.f, mix(sk.f, sk.s, 0.88), ins, 0.035, w), gap: (a, b, c) => B([a, b, c], 0.017, mix(sk.s, INK, 0.5)),
    band: (P, r0, r1, u0 = 0.42, u1 = 0.8) => { const pt = (u) => { const [a, b, c] = P, v = clamp(u); return [0, 1].map((i) => (1 - v) ** 2 * a[i] + 2 * v * (1 - v) * (2 * b[i] - (a[i] + c[i]) / 2) + v * v * c[i]); }, L = [], R = []; for (let i = 0; i <= 10; i++) { const u = i / 10, p = T(pt(u)), q = T(pt(Math.min(1, u + 0.02))), e = T(pt(Math.max(0, u - 0.02))), d = Math.hypot(q[0] - e[0], q[1] - e[1]) || 1, n = [-(q[1] - e[1]) / d, (q[0] - e[0]) / d], r = lerp(r0, r1, u) * S; L.push([p[0] - n[0] * r, p[1] - n[1] * r]); R.push([p[0] + n[0] * r, p[1] + n[1] * r]); } return plasterOn({ L, R, u0, u1 }, S * 1.5); } };
}
// her sleeve from a point off the picture (or an elbow) to the wrist, with the clouds; r = half width at the wrist, px
function bigSleeve(from, wrist, r, k, { elbow, owner = "girl", grip, wide = 1.25, lt = 1, log = true, rootW } = {}) {
  const el = elbow ?? L2(from, wrist, 0.5), c = { f: M.pyj, d: M.pyjS, l: M.pyjL }, dk = mix(M.pyjS, INK, 0.4), q0 = r / k, s = sleeve({ from, elbow: el, to: wrist, k, widths: rootW ? [rootW / k, lerp(rootW / k, q0 * wide, 0.5), q0 * wide, q0 * 1.02] : [q0 * wide * 1.1, q0 * wide * 1.06, q0 * wide, q0 * 1.02], cloth: c, lt, cuff: 0.62 * q0, lw: Math.max(3.5, 0.13 * r),
    inside: (q) => { const A = onArm(q), w = Math.max(1.6, 0.06 * r), ln = (L, col, w2) => { const P = L.map(([a, v]) => A(a, v)); return P.every(Boolean) ? brush(P.map((p) => p.p), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.1 : 1) * w2), col) : ""; }, D = Math.hypot(el[0] - from[0], el[1] - from[1]) + Math.hypot(wrist[0] - el[0], wrist[1] - el[1]), n = Math.max(2, Math.round(D / (1.55 * r))), L = Array.from({ length: n }, (_, i) => [2 * (i + 0.5) / n * 0.93, (i % 2 ? -1 : 1) * (0.3 + 0.16 * hash(i * 3.1))]); return clouds(L.map(([a, v], i) => { const e = A(a, v); return e && [e.p, r * (0.66 + 0.14 * hash(i)), 0.95, e.dir - Math.PI / 2 + (i % 2 ? 0.25 : -0.2), i % 3 ? 1 : -1]; }).filter(Boolean), M) + ln([[0.3, -0.5], [0.7, -0.62], [1.1, -0.5]], M.pyjL, w * 1.8) + ln([[1.5, 0.75], [1.62, 0.2], [1.58, -0.35]], dk, w * 1.1) + ln([[1.2, 0.8], [1.36, 0.3], [1.44, 0.1]], dk, w) + ln([[0.8, 0.75], [0.95, 0.25], [1.12, 0.0]], dk, w); } });
  if (log) { logArm({ owner: `${owner}.R`, shoulder: from, elbow: el, wrist, handLen: k * 0.5, sleeveW: 2 * r, cuff: wrist, glove: wrist, side: true, edge: true, holding: true }); if (grip) logHand({ owner: `${owner}.R`, wrist, tip: grip, grip, pose: "relax", big: true, cover: "close-up: the arm goes out of the picture" }); }
  return s.svg;
}
const tight = (s) => slim(s);
// ---------- lieEdge: she lies on her front at the edge, cheek on the mattress, her right arm hangs over it (ref p1)
function lie(o) {
  const { k } = o, t = o.t ?? 0, seed = 3, lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : -1, br = Math.sin(t * 1.5 + 1) * (o.idle ?? 1), X = (x, y) => [o.x + x * k, o.y + y * k], c = { f: M.pyj, d: M.pyjS, l: M.pyjL }, dk = mix(M.pyjS, INK, 0.4), lw = Math.max(3.5, 0.02 * k), hold = holdOf(o.expr), awake = o.expr === "smileAsleep" ? 0 : 1, by = 0.012 * br;
  const h = girlHead({ yaw: 12, roll: 26, ...o, t, seed, owner: o.owner ?? "girl", expr: o.expr ?? "dreamy", light: lx, blink: Math.max(o.blink ?? 0, o.blink === undefined && awake ? blinkAt(t, seed) * (1 - hold) : 0) });
  // the back under the quilt: shoulder hump behind the head, goes out of the picture (the quilt lies over it from about x - .75 k on)
  const P = [[0.34, -0.02 + by], [0.1, -0.24 + by], [-0.3, -0.34 + by], [-0.72, -0.3 + by], [-1.2, -0.42 + 1.3 * by], [-1.9, -0.4 + by], [-3.2, -0.2], [-3.2, 1.1], [-1.6, 0.74], [-0.9, 0.62], [-0.3, 0.56], [0.36, 0.5]], T = ([x, y]) => X(x, y), B = strokes(T, k), id = uid("b"), D = curve(P.map(T), [6, 7]);
  const back = `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${mix(c.f, c.d, 0.62)}" stroke="${INK}" stroke-width="${R1(2 * lw)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(-0.05 * k * lx)}" y="${R1(0.07 * k)}" fill="${c.f}"/>${clouds([[-0.72, -0.02, 0.3], [-1.05, 0.28, -0.2], [-1.3, -0.12, 0.2], [-1.62, 0.2, 0], [-0.52, 0.32, -0.2], [-1.95, -0.1, 0.1], [-2.3, 0.25, 0], [-0.2, -0.2, 0.2]].map(([x, y, a], i) => [X(x, y + by), (0.105 + 0.02 * (i % 3)) * k, i % 2 ? 1 : -1, a]), M)}${B([[-0.5, -0.26], [-0.62, 0.0], [-0.56, 0.24]], 0.02, dk) + B([[-0.78, -0.28], [-0.92, -0.05], [-0.88, 0.12]], 0.018, dk) + B([[-1.4, 0.4], [-1.1, 0.42], [-0.86, 0.34]], 0.018, dk) + B([[-0.66, -0.2], [-0.76, 0.02], [-0.72, 0.2]], 0.024, c.l)}</g>`;
  const col = (() => { const Q = curve([[-0.5, 0.02], [-0.56, 0.2], [-0.5, 0.38], [-0.28, 0.5], [-0.1, 0.46], [-0.18, 0.24], [-0.3, 0.02]].map(([x, y]) => X(x, y + by)), [0]); return formD(Q, mix(c.f, c.l, 0.45), c.d, lw, 0.03 * k * lx, 0.02 * k, ""); })();
  // left hand on the mattress in front of her, half under the braid
  const lh = o.leftHand === false ? "" : (() => { const w = X(-0.98, 0.6), S = 0.46 * k, H = handParts(place(w, 4, S, 1), S, lx), f = [[[0.42, -0.1], [0.7, -0.09], [0.9, 0.0]], [[0.42, 0.0], [0.72, 0.02], [0.95, 0.09]], [[0.4, 0.1], [0.66, 0.12], [0.86, 0.18]]], hd = shapeJoin([...f.map((q) => H.fin(q, 0.09, 0.08)), H.palm([[-0.1, -0.15], [0.2, -0.2], [0.48, -0.19], [0.62, 0], [0.46, 0.2], [0.2, 0.18], [-0.1, 0.13]])]) + H.gap([0.5, -0.05], [0.66, -0.04], [0.82, 0.02]) + H.gap([0.5, 0.06], [0.66, 0.07], [0.8, 0.12]) + H.fin([[0.18, 0.1], [0.4, 0.24], [0.58, 0.26]], 0.085, 0.07), sl = sleeve({ from: X(-1.62, 0.42), elbow: X(-1.36, 0.62), to: w, k, widths: [0.19, 0.185, 0.16, 0.13], cloth: c, lt: lx, cuff: 0.09, inside: (q) => clouds(sleeveClouds(onArm(q), q, 1), M) }).svg; return tight(hd + sl); })();
  // the braid comes out from under her neck and hangs over the edge
  const sw = 0.03 * Math.sin(t * 1.2) + (o.sway ?? 0), BR = [[-0.2, 0.3], [-0.38, 0.38], [-0.49, 0.54], [-0.5, 0.74], [-0.485 + 0.3 * sw, 0.94], [-0.47 + 0.65 * sw, 1.14], [-0.46 + sw, 1.34]].map(([x, y]) => X(x, y)), brd = braidDraw(BR, { k, r: 0.1, len: 1.2, c: hairC() }).front;
  // the arm that hangs down to the floor; H.at = where the middle of the hand hangs
  const H = o.hands?.right ?? o.hands?.R ?? o.hands?.L ?? {}, S = HL * k, tgt = H.at ?? X(0.5, 1.88), wr = [tgt[0] + 0.02 * k, tgt[1] - 0.52 * S], A = X(0.3, 0.36), el = [lerp(A[0], wr[0], 0.62) + 0.2 * k, lerp(A[1], wr[1], 0.44)]; let arm = "", hand = { svg: "", at: {} }, under = "";
  if (H.palm) { const f = H.from ?? X(0.42, 0.3), S2 = H.k ?? 420, pu = palmUp({ ...H, x: H.palm[0], y: H.palm[1], k: S2, t, owner: o.owner, light: lx, from: f, elbow: H.elbow, ang: H.ang ?? Math.atan2(H.palm[1] - f[1], H.palm[0] - f[0]) / D2R + 12, rootW: 0.2 * k }); under = pu.svg; hand = { svg: "", at: { top: pu.at.palm, fingers: pu.at.fingers, thumb: pu.at.thumb } }; }
  else if (!H.free) { arm = tight(sleeve({ from: A, elbow: el, to: wr, k, widths: [0.18, 0.178, 0.165, 0.142], root: [-0.16 * k, -0.06 * k], cloth: c, lt: lx, cuff: 0.1, inside: (q) => { const a = onArm(q); return clouds(sleeveClouds(a, q, 1.05, [[0.3, 0.2], [0.8, -0.4], [1.12, 0.4], [1.42, -0.35], [1.72, 0.35]]), M) + brush([[0.5, -0.5], [0.8, -0.62], [1.2, -0.5]].map(([u, v]) => a(u, v)?.p ?? A), [0.1, 1, 0.1].map((v) => v * 0.026 * k), c.l) + brush([[0.95, 0.7], [1.08, 0.2], [1.24, 0.55]].map(([u, v]) => a(u, v)?.p ?? A), [0.1, 1, 0.1].map((v) => v * 0.016 * k), dk); } }).svg); hand = hangHand({ x: wr[0], y: wr[1], k, u: H.u ?? 0, t, light: lx, owner: o.owner, sleeve: false }); logArm({ owner: `${o.owner ?? "girl"}.R`, shoulder: A, elbow: el, wrist: wr, headH: k, headW: 0.8 * k, handLen: S, sleeveW: 0.36 * k, cuff: wr, glove: wr, fore: 0.8, side: true }); logHand({ owner: `${o.owner ?? "girl"}.R`, wrist: wr, tip: hand.at.fingers, grip: hand.at.top, pose: "relax", headH: k }); }
  const front = (H.palm && H.over ? "" : under) + back + lh + col + hand.svg + arm + brd + h.front + (H.palm && H.over ? under : ""), hands = ""; void E;   // the arm hangs from under her chin: the face lies over it
  return { back: "", front, hands, svg: front + hands, at: { ...h.at, handR: tgt, wristR: wr, elbowR: el, shoulderR: A, handTop: hand.at.top, handTip: hand.at.fingers, thumb: hand.at.thumb }, miss: {} };
}
const HL = 0.58;   // the length of a hand near us, hh
// 1, 21: her right hand hangs from the wrist (x, y), its back to us, the thumb with the plaster on the screen's left; u 0..1 = how hard it is being licked just now
export function hangHand(o = {}) {
  const k = o.k ?? 290, S = o.len ?? HL * k, t = o.t ?? 0, u = clamp(o.u ?? 0), lt = o.light ?? -1, T = place([o.x ?? 640, o.y ?? 1200], 90 + 2 * Math.sin(t * 1.1) - 5 * u, S, 1), H = handParts(T, S, lt), w = (i) => 0.012 * Math.sin(t * 2.1 + i) + u * 0.05 * Math.sin(t * 9 + i * 0.9), c = 0.05 + 0.05 * u;   // local: x down along the fingers, y + = screen left
  const fan = [[[0.5, 0.15], [0.7, 0.17 + c * 0.5], [0.87 + w(0), 0.15 + c]], [[0.52, 0.05], [0.75, 0.065 + c * 0.4], [0.97 + w(1), 0.05 + c]], [[0.52, -0.055], [0.75, -0.04 + c * 0.3], [0.95 + w(2), -0.045 + c]], [[0.48, -0.15], [0.67, -0.145 + c * 0.2], [0.83 + w(3), -0.14 + c]]], th = [[0.14, 0.13], [0.33, 0.27 + 0.02 * u], [0.55 + w(4), 0.29 + 0.03 * u]];
  const palm = H.palm([[-0.14, 0.13], [0.06, 0.15], [0.24, 0.2], [0.44, 0.225], [0.58, 0.2], [0.62, 0], [0.56, -0.2], [0.36, -0.215], [0.14, -0.165], [-0.14, -0.13]], [0, 9], H.B([[0.2, -0.05 * lt], [0.36, -0.08 * lt], [0.5, -0.06 * lt]], 0.03, H.sk.l, 0.7)), g = [0, 1, 2].map((i) => { const a = fan[i], b = fan[i + 1], m = (q, v) => { const x = L2(a[q], b[q], 0.5), y = L2(a[q + 1] ?? a[2], b[q + 1] ?? b[2], 0.5); return L2(x, y, v); }; return H.gap(m(0, 0.55), m(1, 0), m(1, 0.55)); }).join("");
  const svg = H.fin(th, 0.088, 0.074) + H.band(th, 0.088, 0.074, 0.4, 0.78) + shapeJoin([...fan.map((P, i) => H.fin(P, 0.062, i === 3 ? 0.05 : 0.057)), palm]) + g + H.B([[0.16, 0.13], [0.24, 0.165], [0.33, 0.17]], 0.02, mix(H.sk.s, INK, 0.45)), at = { top: T([0.3, 0]), fingers: T([0.95, 0.04]), thumb: T([0.5, 0.3]), wrist: T([0, 0]) };
  const sl = o.sleeve === false ? "" : tight(bigSleeve(o.from ?? T([-3, -0.1]), T([-0.04, 0]), 0.245 * S, k, { owner: o.owner ?? "girl", grip: at.fingers, lt }));
  return { svg: svg + sl, at };
}
// 23, 24: her open palm toward us. x, y = middle of the palm, k = LENGTH OF THE HAND px (LP.VIEWS.PALM.palm[2]); open 0 half curled .. 1 flat; held 0..1 she is held: the fingers spread and tremble; from = where the sleeve comes in (upper right)
export function palmUp(o = {}) {
  const S = o.k ?? 420, t = o.t ?? 0, op = sm(0, 1, clamp(o.open ?? 1)), he = clamp(o.held ?? 0), lt = o.light ?? 1, x = o.x ?? 560, y = o.y ?? 1210, ang = o.ang ?? 128, a = ang * D2R, T = place([x - Math.cos(a) * 0.36 * S, y - Math.sin(a) * 0.36 * S], ang, S, 1), H = handParts(T, S, lt), tr = (i) => he * 0.014 * Math.sin(t * 31 + i * 1.7) + 0.008 * Math.sin(t * 1.3 + i), sp = 1 + 0.4 * he, cu = 1 - op;
  const fan = [[0.17, 0.33, 0.052], [0.06, 0.41, 0.056], [-0.055, 0.4, 0.056], [-0.165, 0.3, 0.05]].map(([v, L, r], i) => { const l = L * lerp(0.52, 1, op), d = v * 0.55 * sp; return { P: [[0.54, v * 1.02], [0.54 + l * 0.55, v * 1.1 + d * 0.5 + tr(i)], [0.54 + l, v * 1.05 + d + cu * 0.03 + tr(i + 5)]], r }; });
  const q = lerp(0.12, 0, op), th = [[0.16, 0.16], [0.32 + q, 0.34 + 0.05 * he - q], [0.52 + q, 0.44 + 0.08 * he - 2 * q + tr(9)]], palm = H.palm([[-0.14, 0.13], [0.04, 0.17], [0.2, 0.25], [0.42, 0.24], [0.585, 0.21], [0.62, 0], [0.58, -0.2], [0.38, -0.235], [0.14, -0.2], [-0.14, -0.13]], [0, 9], fillD(curve([[0.1, 0.2], [0.24, 0.05], [0.42, 0.04], [0.5, 0.14], [0.4, 0.25], [0.2, 0.28]].map(T)), mix(H.sk.f, H.sk.l, 0.8), 0.9) + fillD(curve([[0.28, -0.03], [0.42, -0.08], [0.5, -0.02], [0.42, 0.03]].map(T)), mix(H.sk.f, H.sk.s, 0.55), 0.7) + fillD(curve([[0.46, 0.2], [0.53, 0.08], [0.55, -0.08], [0.5, -0.2], [0.6, -0.19], [0.61, 0], [0.59, 0.2]].map(T)), mix(H.sk.f, M.blush, 0.4), 0.55));
  const g = [0, 1, 2].map((i) => { const A = fan[i].P, B = fan[i + 1].P; return H.gap(L2(A[0], B[0], 0.5), L2(L2(A[0], A[1], 0.35), L2(B[0], B[1], 0.35), 0.5), L2(L2(A[0], A[1], 0.7), L2(B[0], B[1], 0.7), 0.5)); }).join(""), wr = T([-0.03, 0]), from = o.from ?? [x + 2.4 * S, y - 3.4 * S];
  const svg = tight(bigSleeve(from, wr, 0.225 * S, S / 0.5, { owner: o.owner ?? "girl", grip: T([0.4, 0]), lt, elbow: o.elbow, rootW: o.rootW })), hand = shapeJoin([...fan.map((f) => H.fin(f.P, f.r * 1.2, f.r * 1.08)), palm]) + g + H.thumb(th, 0.095, 0.078) + H.band(th, 0.095, 0.078, 0.42, 0.8) + H.B([[0.2, 0.17], [0.3, 0.16], [0.4, 0.2]], 0.016, mix(H.sk.s, INK, 0.3), 0.8);
  return { svg: hand + svg, at: { palm: [x, y], fingers: T([0.95, 0]), thumb: T(th[2]), wrist: wr } };
}
// 25, 27, 30, 35, 36: two right hands that hold each other, from the side, one drawing. x, y = the middle, k = px per hh of the two (or len = hand length px); a, b = the points their sleeves come from (screen left / right); sleeves: false = only the hands and their cuffs' ends
export function heldHands(o = {}) {
  const k = o.k ?? 300, S = o.len ?? 0.56 * k, t = o.t ?? 0, lt = o.light ?? 1, sq = clamp(o.squeeze ?? 0), x = o.x ?? 540, y = o.y ?? 1090, a = o.a ?? [x - 3 * S, y - 0.5 * S], b = o.b ?? [x + 3 * S, y - 0.5 * S], da = Math.atan2(y - a[1], x - a[0]) / D2R, db = Math.atan2(y - b[1], x - b[0]) / D2R, tr = 0.012 * Math.sin(t * 27) * sq, TA = place([x - Math.cos(da * D2R) * 0.44 * S, y - Math.sin(da * D2R) * 0.44 * S + tr * S], da, S, 1), TB = place([x - Math.cos(db * D2R) * 0.44 * S, y - Math.sin(db * D2R) * 0.44 * S + tr * S], db, S, -1), A = handParts(TA, S, lt), B = handParts(TB, S, lt);   // both: x along the fingers, y + = down
  // hers underneath: palm, and her finger tips come out below his palm
  const pa = A.palm([[-0.14, -0.13], [0.08, -0.17], [0.3, -0.215], [0.52, -0.2], [0.7, -0.1], [0.72, 0.1], [0.55, 0.23], [0.3, 0.225], [0.08, 0.17], [-0.14, 0.13]], [0, 9]), fa = [[[0.5, 0.12], [0.6, 0.2], [0.63, 0.27]], [[0.62, 0.1], [0.73, 0.17], [0.76, 0.24]], [[0.74, 0.06], [0.84, 0.12], [0.87, 0.19]]].map((P) => A.fin(P, 0.066, 0.06)), ta = [[0.2, -0.13], [0.37, -0.27], [0.6, -0.27 + 0.02 * sq]];
  const pb = B.palm([[-0.14, -0.13], [0.08, -0.17], [0.3, -0.2], [0.48, -0.17], [0.6, -0.07], [0.6, 0.1], [0.5, 0.21], [0.3, 0.215], [0.08, 0.17], [-0.14, 0.13]], [0, 9]), fb = [[[0.46, -0.1], [0.64, -0.12], [0.79, -0.06]], [[0.48, 0.0], [0.68, -0.005], [0.83, 0.05]], [[0.46, 0.1], [0.64, 0.105], [0.78, 0.155]], [[0.4, 0.18], [0.55, 0.2], [0.66, 0.24]]].map((P, i) => B.fin(P, 0.066, i === 3 ? 0.053 : 0.06)), tb = [[0.16, -0.1], [0.34, -0.14], [0.55, -0.07]];
  const gb = [[[0.5, -0.05], [0.62, -0.06], [0.74, -0.015]], [[0.5, 0.05], [0.62, 0.05], [0.75, 0.1]], [[0.46, 0.14], [0.55, 0.15], [0.66, 0.19]]].map((q) => B.gap(...q)).join("");
  const hands = shapeJoin([...fa, pa]) + shapeJoin([...fb, pb]) + gb + A.thumb(ta, 0.088, 0.074) + A.band(ta, 0.088, 0.074, 0.44, 0.8) + B.thumb(tb, 0.088, 0.074) + B.band(tb, 0.088, 0.074, 0.44, 0.8), at = { a: TA([-0.04, 0]), b: TB([-0.04, 0]), hand: [x, y], thumbA: TA(ta[2]), thumbB: TB(tb[2]) };
  const sl = o.sleeves === false ? "" : tight(bigSleeve(a, at.a, 0.225 * S, S / 0.5, { owner: o.ownerA ?? "real", grip: at.hand, lt, elbow: o.elbowA })) + (o.sleeveB === false ? "" : tight(bigSleeve(b, at.b, 0.225 * S, S / 0.5, { owner: o.ownerB ?? "copy", grip: at.hand, lt, elbow: o.elbowB })));
  return { svg: hands + sl, hands, at };
}
// 29: her LEFT hand (no plaster) comes from the left, closes round the key at x, y and turns it. k = LENGTH OF THE HAND px; u 0 .3 comes, .3 .5 closes, .6 1 turns
export function keyHand(o = {}) {
  const S = (o.k ?? 210) * 1.15, u = clamp(o.u ?? 1), t = o.t ?? 0, lt = o.light ?? -1, x = o.x ?? 835, y = o.y ?? 1130, come = 1 - sm(0, 0.3, u), cl = sm(0.25, 0.5, u), turn = sm(0.62, 0.95, u), ang = -14 + 34 * turn, tr = 0.01 * Math.sin(t * 23) * (1 - turn), a = ang * D2R, T = place([x - Math.cos(a) * 0.8 * S - 0.7 * come * S, y - Math.sin(a) * 0.8 * S + (0.35 * come + tr) * S], ang, S, 1), H = handParts(T, S, lt);
  const o2 = 1 - cl, th = [[0.24, -0.16], [0.5, -0.26 - 0.1 * o2], [0.8, -0.1 - 0.2 * o2]], f = [[[0.5, -0.03], [0.72, -0.02 + 0.05 * o2], [lerp(0.86, 1.0, o2), 0.06 + 0.04 * o2]], [[0.5, 0.08], [0.68, 0.12], [lerp(0.76, 0.95, o2), 0.2 + 0.02 * o2]], [[0.46, 0.18], [0.6, 0.24], [lerp(0.64, 0.86, o2), 0.31]]], palm = H.palm([[-0.14, -0.13], [0.08, -0.18], [0.3, -0.23], [0.5, -0.18], [0.62, -0.03], [0.6, 0.16], [0.46, 0.28], [0.26, 0.25], [0.06, 0.17], [-0.14, 0.13]], [0, 9]), g = [[[0.52, 0.03], [0.64, 0.045], [0.74, 0.1]], [[0.5, 0.14], [0.6, 0.175], [0.67, 0.24]]].map((q) => H.gap(...q)).join("");
  const from = o.from ?? [x - 3.6 * S, y + 1.3 * S], wr = T([-0.03, 0]), svg = shapeJoin([...f.map((P) => H.fin(P, 0.078, 0.066)), palm]) + g + H.thumb(th, 0.095, 0.078) + (o.sleeve === false ? "" : tight(bigSleeve(from, wr, 0.225 * S, S / 0.5, { owner: `${o.owner ?? "girl"}.key`, grip: [x, y], lt, elbow: o.elbow })));
  return { svg, at: { key: [x, y], turn: 90 * turn, wrist: wr, closed: cl } };
}
// 36B, 38B: the copy's LEFT hand (no plaster) flat over the real girl's mouth. x, y = her head centre, k = her px per hh, roll, yaw = hers; from = where the sleeve comes from (default: right); sleeve: false = only the hand; press 0..1
export function coverMouth(o = {}) {
  const k = o.k ?? 320, S = 0.62 * k, t = o.t ?? 0, lt = o.light ?? 1, r = (o.roll ?? 0) * D2R, off = 0.13 * Math.sin((o.yaw ?? 0) * D2R), pr = clamp(o.press ?? 1), Q = (px, py) => [o.x + ((px + off) * Math.cos(r) - py * Math.sin(r)) * k, o.y + ((px + off) * Math.sin(r) + py * Math.cos(r)) * k], br = 0.004 * Math.sin(t * 3.1), ang = 180 + (o.roll ?? 0) + (o.tilt ?? 9), T = place(Q(0.38, 0.4 + br + 0.4 * (1 - pr)), ang, S, -1), H = handParts(T, S, lt);   // x along the fingers (to the left), y + = down
  const fan = [[[0.46, -0.13], [0.74, -0.17], [1.0, -0.15]], [[0.48, -0.03], [0.79, -0.055], [1.08, -0.025]], [[0.48, 0.075], [0.77, 0.06], [1.04, 0.09]], [[0.44, 0.17], [0.7, 0.17], [0.92, 0.2]]], th = [[0.12, -0.12], [0.3, -0.235], [0.53, -0.262]];
  const palm = H.palm([[-0.14, -0.13], [0.08, -0.17], [0.3, -0.225], [0.5, -0.2], [0.6, 0], [0.52, 0.23], [0.3, 0.235], [0.08, 0.17], [-0.14, 0.13]], [0, 8], H.B([[0.18, -0.1], [0.34, -0.13], [0.48, -0.1]], 0.03, H.sk.l, 0.7)), g = [0, 1, 2].map((i) => { const A = fan[i], B = fan[i + 1], m = (q) => L2(A[q], B[q], 0.5); return H.gap(L2(m(0), m(1), 0.4), m(1), L2(m(1), m(2), 0.6)); }).join("");
  // the cheek gives way before the finger tips and along the hand
  const sk = H.sk, dent = pr > 0.6 ? fan.slice(0, 3).map(([, , p], i) => H.B([[p[0] + 0.05, p[1] - 0.085], [p[0] + 0.105, p[1] - 0.01], [p[0] + 0.055, p[1] + 0.06]], 0.022, mix(sk.s, INK, 0.3), 0.85) + (i ? "" : fillD(curve([[0.95, -0.3], [1.1, -0.24], [1.14, -0.12], [1.08, -0.18], [0.98, -0.24]].map(T)), sk.s, 0.6))).join("") + H.B([[0.5, -0.27], [0.72, -0.3], [0.96, -0.27]], 0.02, mix(sk.s, INK, 0.3), 0.6) : "";
  const shade = fillD(curve([[0.2, -0.2], [0.5, -0.27], [0.8, -0.25], [1.12, -0.2], [1.16, 0.02], [1.1, 0.2], [0.9, 0.32], [0.4, 0.33]].map(T)), sk.s, 0.55 * pr), wr = T([-0.04, 0]), svg = shade + dent + shapeJoin([...fan.map((P, i) => H.fin(P, 0.066, i === 3 ? 0.054 : 0.061)), palm]) + g + H.thumb(th, 0.083, 0.07);
  const sl = o.sleeve === false ? "" : tight(bigSleeve(o.from ?? [o.x + 2.6 * k, o.y + 1.3 * k], wr, 0.225 * S, S / 0.5, { owner: "copy.cover", grip: T([0.6, 0]), lt, elbow: o.elbow }));
  return { svg: svg + sl, hand: svg, at: { wrist: wr, mouth: Q(0, 0.35), tips: T([1.05, 0]) } };
}
// ---------- two of her
const PAIR = {   // the plan's places, poses and faces. real = left, copy = right; toward: which way each pulls
  30: (V, o) => ({ left: { ...V.who.left, pose: "pull", toward: -1, expr: "scream", tear: 0.9 }, right: { ...V.who.right, pose: "pull", toward: 1, expr: "scream", tear: 0.9 }, hold: V.hands, near: 0.07 }),
  33: (V) => ({ left: { ...V.who.left, legs: false, expr: "crying" }, right: { ...V.who.right, legs: false, expr: "crying" }, hold: null }),
  35: (V, o) => ({ left: { ...V.who.left35, pose: "pull", toward: -1, expr: "terror" }, right: { ...V.who.right35, pose: "haunches", u: o.u ?? 1, expr: "commandCalm" }, hold: V.hands35, low: 0.55 * sm(0, 0.5, o.u ?? 1), near: lerp(0.07, 0.2, sm(0, 0.5, o.u ?? 1)) }),
  36: (V) => ({ left: { ...V.who.real, pose: "kneel", expr: "terror", tear: 1, look: [0, 0.1] }, right: { ...V.who.copy, pose: "haunches", expr: "wideSmile" }, hold: V.hands, cover: true }),
  39: (V) => ({ left: { ...V.who.real, pose: "kneel", expr: "terror", tear: 1, look: [0, 0.4] }, right: { ...V.who.copy, pose: "haunches", expr: "tongueOut" }, hold: [505, 1090], cover: true }),
}, VIEWOF = { 30: "TWOGIRLS", 33: "TWOFACES", 35: "TWOGIRLS", 36: "COVER", 39: "HALLEND" };
export const kFor = (y, floor) => (floor - y) / (GIRL_PROP.head - 0.02);   // px per hh of a standing girl whose head centre is at y and whose soles stand on floor
export function pair(o = {}) {
  const shot = o.shot ?? 30, t = o.t ?? 0, V = LP.VIEWS[VIEWOF[shot]]; if (!V) throw new Error(`pair: no shot ${shot} (have ${Object.keys(PAIR).join(", ")})`); const D = PAIR[shot](V, o), sg = clamp(o.swing ?? 0, -1, 1), hold = o.hold === undefined ? D.hold && [D.hold[0] + sg * 0.12 * D.left.k, D.hold[1]] : o.hold, light = o.light;
  const kf = o.floor !== undefined && o.fit !== false ? kFor(D.left.y, o.floor) * (o.fit ?? 1) : 0; if (kf && hold && o.hold === undefined) { hold[0] = lerp(D.left.x, D.right.x, 0.5 - (D.near ?? 0)) + sg * 0.12 * kf; hold[1] = o.floor - (3.3 - (D.low ?? 0)) * kf; }
  const make = (S, owner) => { const d = D[S], m = S === "left" ? -1 : 1, q = { t, owner, seed: 3, light, rim: o.rim, floor: o.floor, ...d, ...(o[S] ?? {}) }; if (o.floor !== undefined && o[S]?.k === undefined && o.fit !== false) q.k = kFor(d.y, o.floor) * (o.fit ?? 1); if (sg) { const e = m * sg; q.x += sg * 0.34 * q.k; q.u = q.pose === "pull" ? clamp(1 + 0.5 * Math.min(0, e)) : q.u; q.roll = (q.roll ?? 0) + 5 * sg; q.sway = (q.sway ?? 0) - 0.3 * sg; q.fly = -0.1 * sg; } return q; };
  return lit(light, () => {
    const a = make("left", "real"), b = make("right", "copy"), hd = (q) => ({ ...(q.hands ?? {}) }), ha = hd(a), hb = hd(b); let held = null, cov = null;
        if (hold) { const k = (a.k + b.k) / 2, pts = [a, b].map((q, i) => (i ? [q.x - 0.1 * q.k, hold[1] - 0.9 * k] : [q.x - 0.1 * q.k, hold[1] - 0.55 * k])); const h0 = [ha.L, hb.L]; for (let i = 0; i < 3; i++) {   // both hold with the right hand = on the screen's left side of each; the hands turn until they lie in line with the two forearms
        held = heldHands({ x: hold[0], y: hold[1], k, t, a: pts[0], b: pts[1], sleeves: false, squeeze: 1, light: 1 }); ha.L = { at: held.at.a, wrist: true, z: o.zA ?? 0.72, pole: [-0.5, 1, 0.5], ...(h0[0] ?? {}) }; hb.L = { at: held.at.b, wrist: true, z: o.zB ?? 0.5, pole: D.cover ? [0.12, 1, 0.45] : [0.8, 1, 0.3], ...(h0[1] ?? {}) }; if (i === 2) break;
        [[a, ha, 0], [b, hb, 1]].forEach(([q, h, n]) => { const g = n ? 1 : -1, U = setUp({ ...q, hands: { L: h.L } }, q.k), cam = camera({ x: 0, y: U.Y, k: U.K, tilt: TILT }), e = cam.px(solved(U.st).J["elbow" + U.mine("L")]), w = n ? held.at.b : held.at.a, an = clamp(Math.atan2(e[1] - w[1], (e[0] - w[0]) * g) / D2R, -55, 42) * D2R; pts[n] = [hold[0] + g * Math.cos(an) * 300, hold[1] + Math.sin(an) * 300]; });
      } }
    if (D.cover && o.cover !== false) { const w = { x: a.x, y: a.y, k: a.k * 1.03, roll: a.roll ?? 0, yaw: a.yaw ?? 0, t, sleeve: false, light: 1 }; if (a.floor !== undefined && o.floor !== undefined) w.y = setUp({ ...a, hands: {} }, a.k).st.face.y; cov = coverMouth(w); hb.R = { at: cov.at.wrist, wrist: true, z: 0.95, pole: [0.3, 1, 0.45] }; ha.R ??= { at: [a.x - 0.05 * a.k, a.y + 2.42 * a.k], z: 1.05, pose: "rest", aim: [-0.75, 0.4, 0.4], palm: "down", pole: [0.7, 0.7, 0.1] }; }
    a.hands = ha; b.hands = hb; const A = draw1(a, setUp(a, a.k)), B = draw1(b, setUp(b, b.k)); logPair(held, A, B, a, b);
    let wet = ""; B.front = B.front.replace(/<!--t-->.*?<!--\/t-->/s, (m) => ((wet = m), ""));   // her tongue hangs over the arms
    const back = D.cover ? B.front + A.front : (o.first ?? "right") === "right" ? B.front + A.front : A.front + B.front;
    const front = once(back), hands = once(A.hands + B.hands + A.wrists + B.wrists + (held?.hands ?? "") + (cov?.hand ?? "") + wet);
    return { back: "", front, hands, svg: front + hands, left: { at: A.at, miss: A.miss }, right: { at: B.at, miss: B.miss }, at: { hold, ...(held?.at ?? {}) }, people: [{ at: A.at, miss: A.miss }, { at: B.at, miss: B.miss }], miss: {} };
  });
}
function logPair(held, A, B, a, b) { if (!held) return; for (const [r, o, w] of [[A, a, held.at.a], [B, b, held.at.b]]) logHand({ owner: `${o.owner}.R`, wrist: w, tip: held.at.hand, grip: held.at.hand, pose: "grip", headH: o.k, touch: { id: o.owner === "real" ? "copy" : "real" } }); }
