// Which one is your dog?: BISCUIT AND HIS COPY for the shot writer: you name the head's place (LP.VIEWS) and what he does; body, legs, collar, breath, drop follow. D1, 26 Dec 2026. Reference: design/ref/p2.jpg. Proof: legend-lh-dog-proof.mjs
// ============================== USAGE ==============================
//   import * as DG from "./legend-lh-dog.mjs";      per frame first: LH.resetIds(); LH.mood(..)
//   const d = DG.dog(o) -> { back, front, svg, at, miss, floor }      svg = back + front, his own drawing order (split only to put something between: a hand in lapHead, ...)
//   o.x, o.y, o.k     HEAD CENTRE on the screen, px per head height (LP.VIEWS.X.who.dog)       o.yaw body (+ = faces screen right, 0 at us, 180 from behind)       o.t seconds, o.seed
//   o.copy: true      the copy: dry ear, "watch" by default, no blinks, breath hardly there. The real one: o.wet 1 is the default (soaked right ear, a drop every 1.4 s; o.dropFloor = screen y where it ends)
//   o.pose            "stand"      any yaw
//                     "sit"        any yaw; with o.u 0..1 = the way from standing: rump down, one small bounce (.8 s is a good time). x, y = the head at u 0, it sinks by itself, paws stay
//                     "walkIn"     head low, o.step (1 = four beats; per step the shot moves him DG.STRIDE * k px, toward us = he grows), o.amt 0..1 how much he walks
//                     "walkAway"   o.turn 0..1 from o.yaw round to o.yawOut (152), about 1.1 s; then o.step on, the shot makes him smaller. x, y, k = the head at turn 0; he goes o.recede (.2) smaller while he turns
//                     "lieSide"    LP.HALLSIDE: head flat on the paws       "lieGuard" LP.HALLEND: a sphinx, looks at us
//                     "crawlOut"   o.u 0..1 (about 3 s): glints, nose, shoulders, up. Leave x, y, k, yaw out: he goes LP.BEDWIDE out0 -> out1 himself. o.gapY, o.gapX = bed rail and [left, right] of the black (LP)
//                     "back"       from behind, big: LP.TWOGIRLS.dogBack       "lapHead" LP.LAP copy: o.ball 1 = in the mouth; o.lay 0..1 he lays it at o.lap [x, y]: the ball is drawn by itself, at.ball
//                     "jump"       o.u 0..1 crouch -> leap (default 1; x, y = the head at u 1, he comes 1.5 k from behind it; .35 s)      "hindUp"  o.u 0..1 sitting -> upright on the hind legs; x, y = the head SITTING, he rises 1.5 k by himself (o.tall 0..1: + 1 k)
//   o.headYaw         the head's own screen yaw (default = body; stays within 80 of it)      o.headPitch (+ down)      o.headRoll or o.tilt (+ clockwise)
//   o.expr o.look o.blink o.jaw o.talk o.tongue o.lick o.sniff o.earL o.earR o.swing      see folklore/cast/lh-dog-head.mjs: calm alert watch snarl earsDown sad unsure asleep pant or { from, to, u }
//   o.wag 0..1, o.breathe 0..1 (1), o.pant: true = tongue, quick breath      o.light { from: [x, y] }, o.rim colour (E.rimWarm in a doorway), o.rimFrom [dx, dy], o.dim 0..1 into the dark, o.shadow: false = no shadow on the floor
//   at (screen px)    head crown chin nose mouth eyeL eyeR (HIS sides) earRTip drop collar tag tongue ball chest withers rump tail pawFL pawFR pawHL pawHR ground     floor = screen y under his fore paws
//   DG.pair(a, b)     two dogs, the farther first -> svg
//   DG.nose({ x, y (THE NOSE), k, u 0..1 comes up, sniff, lick, t, edge: screen y of the mattress edge, yaw 66 }) -> { svg, at }      6: only the muzzle, a bit too long, wet
//   DG.fight({ x, y, r, t, dur 2 }) -> { svg, at, hit }      12: LP.FIGHT.ball; hits at t .15, .7, 1.25: hit 0..1 = shake the picture with it
//   DG.ball({ x, y, r, spin, t }) -> svg      DG.shadowDog({ x, y, k, u, yaw, col, a, pose }) -> svg      flat shadow on the wall, sitting -> upright (u), or any pose
//   Weight: dog 80 to 115 KB at k 190 to 360 (snarl 124), 85 at k 165; portrait (k 415 / 600, with collar and chest) 130 to 160; fight 235; shadow 10.
//   Ranges proven: yaw -100..100 and 130..180, all expressions at 0, 40, 80, every pose at its LP place.
// ===================================================================
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import { dogHead, dimmed, ballArt, FLAT, sm, r1, bag, unit } from "./folklore/cast/lh-dog-head.mjs";
import { bodyArt, posed, stepped, headOff, STRIDE } from "./folklore/cast/lh-dog-body.mjs";
const { M, E, INK, clamp, lerp, hash, uid } = LH, TAU = Math.PI * 2, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export { STRIDE };
const blinkAt = (t, seed) => { const q = t / 3.4 + hash(seed + 9), i = Math.floor(q), u = (q - i) * 3.4 - 0.5 - 2 * hash(i + seed * 7); return u > 0 && u < 0.17 ? Math.sin(Math.PI * u / 0.17) : 0; };
const PITCH = { walkIn: 4, lieSide: 2, lapHead: -7, crawlOut: 2, jump: -8 }, EXPR = { walkAway: "earsDown", lieSide: "unsure", lieGuard: "alert", jump: "snarl", hindUp: "watch", crawlOut: "watch" };

function plan(o) {   // pose, yaw and place of this moment
  const pose = o.pose ?? "stand", u = clamp(o.u ?? 1), amt = o.amt ?? 1; let yaw = o.yaw ?? 0, p, x = o.x ?? 540, y = o.y ?? 800, k = o.k ?? 300, hx = {}; const from = (a, ya, g) => { const f = headOff(a, ya, k, g), n = headOff(p, yaw, k, g); x += n[0] - f[0]; y += n[1] - f[1]; };
  switch (pose) {
    case "stand": p = o.step !== undefined ? stepped(posed("stand"), o.step, amt) : posed("stand"); break;
    case "sit": if (o.u === undefined) p = posed("sit"); else { const a = posed("stand"); p = posed({ from: "stand", to: "sit", u }); from(a, yaw, 0); hx.headPitch = 5 * Math.sin(Math.PI * clamp(u / 0.8)); } break;
    case "walkIn": p = stepped(posed({ from: "stand", to: "low", u: o.low ?? 1 }), o.step ?? 0, amt, 27); break;
    case "walkAway": { const v = clamp(o.turn ?? 1), y0 = o.yaw ?? -6, y1 = o.yawOut ?? 152, a = posed("stand"); yaw = lerp(y0, y1, ease(v)); p = stepped(posed({ from: "stand", to: "leave", u: ease(v * 1.3) }), (o.step ?? 0) + v * 1.25, amt * (0.62 * Math.sin(Math.PI * Math.min(v, 0.5)) + (v >= 1 || o.step ? 0.38 : 0.38 * sm(0.5, 1, v)))); from(a, y0, -6); { const g = ease(v), k0 = k, f0 = headOff(p, yaw, k, -6)[1]; x -= (o.drift ?? 0.32) * k * g + 0.42 * k * Math.sin(Math.PI * g); k *= 1 - (o.recede ?? 0.2) * g; y += headOff(p, yaw, k, -6)[1] - f0 - (o.recede ?? 0.2) * 0.9 * k0 * g; } hx.lead = 30 * Math.sin(Math.PI * ease(v)); hx.swing = -16 * Math.sin(TAU * ease(v)) * (v > 0 && v < 1 ? 1 : 0); break; }
    case "lieSide": case "lieGuard": case "lapHead": p = posed(pose); break;
    case "back": p = posed("sit"); yaw = o.yaw ?? 176; break;
    case "jump": { const v = o.u === undefined ? 1 : u, e = ease(v); p = posed({ from: "crouch", to: "leap", u: v }); x -= Math.sin(yaw * Math.PI / 180) * (1 - e) * 1.5 * k; y += (1 - e) * 0.75 * k; hx.swing = -20 * sm(0.2, 0.7, v); break; }
    case "hindUp": { const a = posed("sit"); p = posed({ from: "sit", to: "upright", u }); if (o.tall) { const g = o.tall * ease(u) * 24; p.hip[1] += g * 0.35; p.ch[1] += g * 0.75; p.hd[1] += g; for (const q of ["FL", "FR"]) p[q][2] += g * 0.7; } from(a, yaw, -4); break; }
    case "crawlOut": { const B = LP.VIEWS.BEDWIDE.who, a = B.out0, b = B.out1, rise = ease((u - 0.56) / 0.44), go = ease(u / 0.95); if (o.x === undefined) { x = lerp(a.x, b.x, go); y = lerp(a.y, b.y, rise) - 34 * (1 - rise); k = lerp(a.k * 0.8, b.k, go); yaw = lerp(a.yaw, b.yaw, go); } p = u < 0.62 ? posed({ from: "creep", to: "heave", u: (u - 0.36) / 0.26 }) : posed({ from: "heave", to: "stand", u: (u - 0.62) / 0.38 }); p = stepped(p, u * 3.1, 0.8 * (1 - sm(0.8, 1, u)), 15); p.hz = 2.2 * Math.sin(u * TAU * 3.1) * (1 - sm(0.6, 0.9, u)); break; }
    case "tumble": p = posed("tumble"); o.mod?.(p); break;
    default: throw new Error(`biscuit: no pose "${pose}" (have stand sit walkIn walkAway lieSide lieGuard crawlOut back lapHead jump hindUp)`);
  }
  return { p, yaw, x, y, k, u, pose, ...hx };
}

export function dog(o = {}) {
  if (o.flat && !FLAT.col) { FLAT.col = o.flat; try { return dog({ ...o, flat: null, _flat: o.flat }); } finally { FLAT.col = null; } }
  const q = plan(o), { p, yaw, x, y, k, u, pose } = q, t = o.t ?? 0, seed = o.seed ?? (o.copy ? 5 : 2), wet = o.copy ? 0 : o.wet ?? 1, calm = o.copy ? 0.35 : 1, owner = o.owner ?? (o.copy ? "copy" : "real");
  let hy = o.headYaw ?? yaw + (q.lead ?? 0); hy = clamp(hy, yaw - 80, yaw + 80); const pant = o.pant || o.expr === "pant", crawl = pose === "crawlOut", dimH = o.dim ?? (crawl ? 0.985 * (1 - sm(0.1, 0.5, u)) : 0), dimB = o.dim ?? (crawl ? 0.985 * (1 - sm(0.24, 0.66, u)) : 0), lay = pose === "lapHead" && o.lay !== undefined ? clamp(o.lay) : null, dip = lay === null ? 0 : Math.sin(Math.PI * clamp(lay * 1.05)) ** 1.2;
  const idle = (o.idle ?? 1) * calm, hr = (o.headRoll ?? o.tilt ?? 0) + idle * 0.7 * Math.sin(t * 0.9 + seed), br = (o.breathe ?? 1) * calm, pb = pant ? Math.sin(t * TAU * 2.6) : 0, X = x, Y = y + (pb * 0.006 + 0.004 * br * Math.sin(t * 2.1 + seed)) * k + dip * 0.13 * k;
  const common = { t, light: o.light, rim: o.rim, rimFrom: o.rimFrom };
  const b = dimmed(dimB, () => bodyArt({ ...common, p, yaw, k, x: X, y: Y, seed, wag: o.wag ?? 0, breathe: br * (pant ? 2.4 : 1), tag: o.tagSwing ?? (q.swing ?? 0) / 20, owner, cull: o.cull, shadow: o.shadow ?? !(crawl && u < 0.6), tilt: o.camTilt }));
  const hold = o.ball && (lay === null || lay < 0.55), h = dogHead({ ...common, x: X, y: Y, k, yaw: hy, pitch: (o.headPitch ?? PITCH[pose] ?? 0) + (q.headPitch ?? 0) * (o.headPitch === undefined ? 1 : 0) + dip * 24, roll: hr, expr: o.expr ?? EXPR[pose] ?? (o.copy ? "watch" : "calm"), look: o.look, blink: o.blink ?? (o.copy || idle === 0 ? 0 : blinkAt(t, seed)), jaw: (o.jaw ?? 0) + (pant ? 0.05 * pb : 0), talk: o.talk, tongue: o.tongue, lick: o.lick, sniff: o.sniff, earL: o.earL, earR: o.earR, swing: o.swing ?? q.swing ?? 0, wet, dropFloor: o.dropFloor ?? Y + b.at.floor, joined: b.neckC?.map(([a, c, r]) => { const z = -hr * Math.PI / 180; return [400 * (a * Math.cos(z) - c * Math.sin(z)), 400 * (a * Math.sin(z) + c * Math.cos(z)), 400 * r]; }), dim: dimH, ball: hold ? 1 : 0, flat: o._flat });
  const T = (s) => (s ? `<g transform="translate(${r1(X)} ${r1(Y)})">${s}</g>` : ""), at = {}; for (const [a, v] of Object.entries(b.at)) if (Array.isArray(v)) at[a] = [v[0] + X, v[1] + Y]; Object.assign(at, h.at);
  let back = T(b.behind), front = h.svg + T(b.front), extra = "";
  if (Math.cos(yaw * Math.PI / 180) < -0.25) { back = T(b.behind) + h.svg; front = T(b.front); }
  if (crawl) { // black under the bed: nothing of him above the rail while he is under it; first only the light in his eyes and on the nose
    const gy = o.gapY ?? LP.VIEWS.BEDWIDE.rail, cy = lerp(gy, -400, sm(0.5, 0.6, u)), g = sm(0.0, 0.05, u) * 0.75 + 0.25; if (cy > -390) { const id = uid("g"), G9 = LP.VIEWS.BEDWIDE.gap, v = sm(0.5, 0.6, u), xa = lerp(o.gapX?.[0] ?? G9.x0, -400, v), xb = lerp(o.gapX?.[1] ?? G9.x1, 1500, v), c = `<clipPath id="${id}"><rect x="${r1(xa)}" y="${r1(cy)}" width="${r1(xb - xa)}" height="2900"/></clipPath>`; back = `${c}<g clip-path="url(#${id})">${back}</g>`; front = `<g clip-path="url(#${id})">${front}</g>`; }
    const f = 1 - sm(0.3, 0.46, u); if (f > 0.02) { for (const e of [h.at.eyeL, h.at.eyeR]) extra += `<ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(0.05 * k)}" ry="${r1(0.042 * k * (1 - (o.blink ?? 0)))}" fill="${M.brassL}" opacity="${r1(0.8 * f * g * 10) / 10}"/><ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(0.022 * k)}" ry="${r1(0.036 * k * (1 - (o.blink ?? 0)))}" fill="${E.pupil}" opacity="${r1(f * 10) / 10}"/><circle cx="${r1(e[0] - 0.016 * k)}" cy="${r1(e[1] - 0.018 * k)}" r="${r1(0.011 * k)}" fill="${E.glint}" opacity="${r1(f * 10) / 10}"/>`; const nn = h.at.nose; extra += `<ellipse cx="${r1(nn[0] - 0.03 * k)}" cy="${r1(nn[1] - 0.05 * k)}" rx="${r1(0.045 * k)}" ry="${r1(0.014 * k)}" fill="${E.wet}" opacity="${r1(0.8 * f * sm(0.05, 0.16, u) * 10) / 10}"/>`; } }
  if (o.ball && lay !== null && lay >= 0.55) { const a = h.at.ball, to = o.lap ?? [a[0], a[1] + 0.35 * k], v = ease((lay - 0.55) / 0.2), r = 0.145 * k; at.ball = [lerp(a[0], to[0], v), lerp(a[1], to[1] - r, v)]; extra += ballArt(at.ball[0], at.ball[1], r, 20 + 30 * v); }
  front += extra; return { back, front, svg: back + front, at, miss: {}, floor: Y + b.at.floor };
}
export const pair = (a, b) => { const A = dog(a), B = dog(b); return (A.floor <= B.floor ? A.svg + B.svg : B.svg + A.svg); };

// 6: a muzzle over the edge of the mattress
export function nose(o = {}) {
  const { x = 190, y = 1330, k = 380, t = 0 } = o, u = ease(o.u ?? 1), edge = o.edge ?? LP.VIEWS.BEDSIDE.mattress, sn = o.sniff ?? 0, dx = 0.05 * k * Math.sin(t * 2.6) * sn, px = -24 + 7 * Math.sin(t * TAU * 0.9) * sn - 16 * (1 - u), a = { k, yaw: o.yaw ?? 66, pitch: px, long: 1, lod: 3, wet: 0, t, sniff: sn, lick: o.lick, jaw: o.jaw, expr: "watch", light: o.light, rim: o.rim }, h0 = dogHead({ ...a, x: 0, y: 0 }).at.nose, X = x - h0[0] + dx, Y = y - h0[1] + (1 - u) * (edge - y + 0.22 * k), h = dogHead({ ...a, x: X, y: Y }), id = uid("n"), n = h.at.nose;
  let s = h.svg; const f = r1; if (!FLAT.col) for (let i = 0; i < 4; i++) { const q = [n[0] - (0.06 + 0.075 * i) * k, n[1] + (0.05 + 0.028 * i) * k]; s += `<path d="M${f(q[0])} ${f(q[1])}q${f(0.012 * k)} ${f(-0.012 * k)} ${f(0.035 * k)} ${f(-0.01 * k)}" fill="none" stroke="${E.wetL}" stroke-width="${f(0.008 * k)}" stroke-linecap="round" opacity=".8"/>`; }
  return { svg: `<clipPath id="${id}"><path d="M${f(x - 1.4 * k)} -200H${f(x + 2 * k)}V${f(edge)}H${f(x - 1.4 * k)}Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`, at: h.at };
}
export const ball = (o = {}) => { const { x = 540, y = 1500, r = 45, spin = 0 } = o; return (o.shadow === false ? "" : `<ellipse cx="${r1(x)}" cy="${r1(y + r * 0.94)}" rx="${r1(r * 1.05)}" ry="${r1(r * 0.22)}" fill="${E.black}" opacity=".4"/>`) + ballArt(x, y, r, spin); };
export function shadowDog(o = {}) { const col = o.col ?? E.black, s = dog({ pose: "hindUp", copy: true, idle: 0, breathe: 0, yaw: 60, ...o, u: o.pose && o.pose !== "hindUp" ? o.u : o.u ?? 0, flat: col, shadow: false }).svg; return `<g opacity="${o.a ?? 0.5}">${s}</g>`; }

// 12: two dogs that are one ball. Six keys on a turning ring; between them they fly
const HITS = [0.15, 0.7, 1.25], FK = [[-0.3, -70], [0, 0], [0.15, 48], [0.42, 150], [0.7, 232], [0.98, 330], [1.25, 418], [1.6, 520], [2, 610], [2.4, 690]];
export function fight(o = {}) {
  const { x = 540, y = 1130, r = 470 } = o, t = (o.t ?? 0) * 2 / (o.dur ?? 2), k = r * 0.41, i = Math.max(0, Math.min(FK.length - 2, FK.findIndex((q, j) => t < (FK[j + 1]?.[0] ?? 9)))), v = clamp((t - FK[i][0]) / (FK[i + 1][0] - FK[i][0])), ph = lerp(FK[i][1], FK[i + 1][1], lerp(v, ease(v), 0.75)), hitA = Math.max(...HITS.map((h) => (t >= h ? Math.exp(-(t - h) * 9) : Math.max(0, 1 - (h - t) / 0.07)))), n = HITS.filter((h) => t >= h).length, D = Math.PI / 180;
  const one = (w) => { const s = w ? 1 : 0, a = ph + s * 180, f = (q, m = 1) => Math.sin(t * TAU * (1.7 + 0.45 * q) * m + q * 2.1 + s * 1.3), apart = r * (0.24 + 0.09 * (1 - hitA) + 0.03 * f(1)), dirR = 1, yaw = dirR * (90 + 24 * f(2)), rot = a + (o.tip ?? -16) + 10 * f(3), cx = x + Math.sin(a * D) * apart, cy = y - Math.cos(a * D) * apart * 0.92;
    const d = dog({ x: 0, y: 0, k, yaw, headYaw: yaw - 22 + 20 * f(4), t, copy: !!w, idle: 0, pose: "tumble", expr: "snarl", jaw: clamp(0.35 + 0.45 * f(5) + 0.5 * hitA), headPitch: 6 + 16 * f(6), headRoll: 34 + 14 * f(7), swing: -18 + 20 * f(8), wet: 0, shadow: false, wag: 0.5, cull: false, tagSwing: f(9), light: { from: [Math.sin((40 - rot) * D) * 4000, -Math.cos((40 - rot) * D) * 4000] }, mod: (p) => { p.arch += 4 * f(10); p.hd = [p.hd[0] + 3 * f(11), p.hd[1] - 6 + 8 * f(12)]; ["FL", "FR", "HL", "HR"].forEach((g, j) => { p[g][0] += 9 * f(13 + j); p[g][2] += 9 * f(17 + j); }); } });
    const m = d.at.mid, g = (q) => { const c = Math.cos(rot * D), z = Math.sin(rot * D), X = q[0] - m[0], Y = q[1] - m[1]; return [cx + X * c - Y * z, cy + X * z + Y * c]; }; return { svg: `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(rot)}) translate(${r1(-m[0])} ${r1(-m[1])})">${d.svg}</g>`, at: Object.fromEntries(Object.entries(d.at).filter((q) => q[1]).map(([a, q]) => [a, g(q)])) }; };
  const A = one(0), B = one(1), top = n % 2 ? [B, A] : [A, B];
  // hair in the air: every hit throws tufts, and wisps follow the turning
  const T9 = [M.fur, M.furL, M.furS, M.cream], fly = bag(r1), ink = bag(r1), low = bag(r1); HITS.forEach((h, j) => { const u = t - h; if (u < 0 || u > 0.75) return; for (let q = 0; q < 16; q++) { const a = (q / 16 + hash(q + j * 9) * 0.08) * TAU, sp = r * (1.5 + 1.5 * hash(q * 3 + j)), f = 1 - Math.exp(-u * 3.2), px = x + Math.cos(a) * (r * 0.55 + sp * f * 0.36), py = y + Math.sin(a) * (r * 0.5 + sp * f * 0.34) + 520 * u * u, z = (1 - u / 0.75) * r * 0.075 * (0.6 + 0.8 * hash(q + 30 + j)), b = a + 5 * u * (hash(q) - 0.5) * TAU; for (let e = -1; e < 2; e++) { const c = b + e * 0.38, L = z * (e ? 0.8 : 1.15); ink.add(INK, px - Math.cos(c) * L * 0.12, py - Math.sin(c) * L * 0.12, Math.cos(c) * L * 1.3, Math.sin(c) * L * 1.3, z * 0.27, z * 0.1); fly.add(T9[(q + j) % 4], px, py, Math.cos(c) * L, Math.sin(c) * L, z * 0.17, z * 0.1); } } });
  const sp = (FK[i + 1][1] - FK[i][1]) / (FK[i + 1][0] - FK[i][0]) * (4 * v * (1 - v)); for (let q = 0; q < 26; q++) { const a = (ph * 1.0 + q * 137.5) * D, R9 = r * (0.86 + 0.2 * hash(q + 3)), L = sp / 360 * r * 0.5 * (0.5 + hash(q)); low.add([M.furS, M.furD, M.fur][q % 3], x + Math.sin(a) * R9, y - Math.cos(a) * R9 * 0.92, -Math.cos(a) * L, -Math.sin(a) * L, 5 + 5 * hash(q + 8), -L * 0.12); }
  return { svg: `<ellipse cx="${r1(x)}" cy="${r1(y + r * 0.98)}" rx="${r1(r * 0.95)}" ry="${r1(r * 0.1)}" fill="${E.black}" opacity=".45"/>` + low.out(0.7) + top[1].svg + top[0].svg + ink.out() + fly.out(), at: { a: A.at, b: B.at, ball: [x, y] }, hit: clamp(hitA) };
}
