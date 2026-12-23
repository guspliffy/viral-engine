// Don't take the cross (Santa Compana): THE KITCHEN SCENES: shots 7, 8, 17, 24, 25, 26, 27. Composer KITCHEN, 23 Dec 2026. Pictures from legend-sc-house (place), santa-compana-moves (people), sc-closeups / sc-hands (hands, feet, soup), legend-sc-props.
// ============================== USAGE ==============================
//   import { SHOTS, draw } from "./legend-sc-scene-kitchen.mjs";      svg = draw(shot, t, x)      t = board seconds, x = the board's kit (cues, framing, f0, f1, t0, t1, talk, moodU). The board has called resetIds and SC.mood before and adds grade, vignette, grain, captions.
//   soupAct(t, lids, sink, o)   THE move of 8 and 25 (one function, one timing: lids 0.2 s before their cue, face in at the end of the sink cue, the soup settles for 0.6 s after it).
//   Her LEFT hand does everything in 24: the right cuff (the wax) is under the table until 26. The fingers in the flour are A5's right hand, mirrored.
// Pure functions of t. Stages are made once and take their numbers as functions of board time.
import * as SC from "./legend-sc-look.mjs";
import * as SP from "./legend-sc-plan.mjs";
import * as SH from "./legend-sc-house.mjs";
import * as PR from "./legend-sc-props.mjs";
import * as CU from "./folklore/cast/sc-closeups.mjs";
import { handAt, cuff } from "./folklore/cast/sc-hands.mjs";
import { HEADS, blinkAt, soupSink } from "./folklore/cast/sc-heads.mjs";
import { SC_PEOPLE } from "./folklore/base/people/santa-compana.mjs";
import { stage } from "./folklore/base/people/santa-compana-moves.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { seated, mouthOf } from "./folklore/base/moves-things.mjs";
import { reach } from "./folklore/base/figure.mjs";
import { rings, lathe } from "./folklore/base/things.mjs";
import { add, sub, mul, unit } from "./kit/skeleton.mjs";
export const SHOTS = [7, 8, 17, 24, 25, 26, 27];
const V = SP.VIEWS, { M, E, clamp, lerp, mix, hash } = SC;
export const ease = (a, b, t) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };
const lin = (a, b, t) => clamp((t - a) / (b - a)), hump = (a, b, t) => Math.sin(Math.PI * lin(a, b, t)), out = (a, b, t) => 1 - (1 - lin(a, b, t)) ** 3, over = (a, b, t, k = 1.2) => { const v = lin(a, b, t) - 1; return 1 + (k + 1) * v * v * v + k * v * v; };
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), R1 = (v) => Math.round(v * 10) / 10;
const g = (cam, s) => `<g transform="${SP.cam(cam)}">${s}</g>`, shift = (x, y, s) => (Math.abs(x) + Math.abs(y) < 0.05 ? s : `<g transform="translate(${R1(x)} ${R1(y)})">${s}</g>`);
const clipY = (y0, y1, s) => { const id = SC.uid("ky"); return `<clipPath id="${id}"><rect x="-200" y="${R1(y0)}" width="1480" height="${R1(Math.max(0, y1 - y0))}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const cast = {}, person = (n, shoes = false, o = {}) => (cast[n + shoes + JSON.stringify(o)] ??= SC_PEOPLE[n]({ ...(shoes ? { shoes: true } : {}), ...o }));
const stages = new Map(), on = (key, make) => { if (!stages.has(key)) stages.set(key, make()); return stages.get(key); };
// a base move with acting on top: f(st, t) returns { grey, wax, mud ..., face: {...}, head: { nod, tilt, yaw } (added to the move's own) }
const acted = (base, f) => (o) => { const m = (typeof base === "function" ? base : MOVES[base])(o); return { ...m, at(t) { const r = m.at(t), st = r.people[0], { face, head, ...q } = f(t); Object.assign(st, q); st.face = { ...st.face, ...face }; if ((q.grey ?? 0) > 0.6 && face?.blink === undefined) st.face.blink = 0; if (head) { const h = st.pose.head ?? {}; st.pose = { ...st.pose, head: { ...h, nod: (h.nod ?? 0) + (head.nod ?? 0), tilt: (h.tilt ?? 0) + (head.tilt ?? 0), yaw: (h.yaw ?? 0) + (head.yaw ?? 0) } }; st._s = null; } return r; } }; };
const spoonOnly = (t, f) => f.solids.slice(3);      // of the base move "eat" only the spoon: the table and the bowls are the house's

// ================================================================ 7  every morning: wax on his sleeve, one more line
function shot7(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const u = lin(x.f0, x.f1, t), R = SH.kitchen("TABLE", t, { lines: 10 }), S = V.TABLE, T0 = x.t0;
    // the spoon starts, forgets half way where it wanted to go, sinks a little
    const v = (q) => 2.6 * (3 + lerp(0.27, 0.395, ease(T0 - 0.4, T0 + 0.55, q)) - 0.05 * ease(T0 + 0.75, T0 + 1.6, q));
    const boy = on("7b", () => { const s = stage(acted((o) => { const m = MOVES.eat(o); return { ...m, at: (q) => m.at(v(q)) }; }, (q) => ({ t: q, grey: 0.75, wax: 1, mud: 0.8, face: { expr: "sleepSmile", look: [0.25, -0.15], blink: ease(T0 + 0.95, T0 + 1.15, q) * (1 - ease(T0 + 1.2, T0 + 1.45, q)) }, head: { nod: 3 + 4 * ease(T0 + 0.5, T0 + 1.5, q), tilt: -5 * ease(T0 + 0.2, T0 + 1.3, q), yaw: 6 * ease(T0, T0 + 1.2, q) } })), { a: person("boy") }, S.boy, { t0: T0, feetY: 1790, bare: true, solids: spoonOnly }); return s; }).draw(t);
    const girl = on("7g", () => stage(acted("table", (q) => ({ face: { expr: "worried", look: [-0.8, lerp(-0.05, 0.75, ease(T0 + 0.72, T0 + 0.86, q))] }, head: { nod: 9 * ease(T0 + 0.8, T0 + 1.15, q), yaw: -4 * ease(T0 + 0.8, T0 + 1.2, q) } })), { a: person("girl"), sit: "talk" }, S.girl, { t0: T0, bare: true })).draw(t);
    return g({ z: lerp(1, 1.055, u), at: [430, 1000] }, R.back + boy.svg + girl.svg + R.table + R.front + R.light);
  }
  if (x.framing === "B") {
    const R = SH.kitchen("CUFF", t), a = c.waxOff[0], b = c.waxOff[1], u = t < a ? lerp(0.05, 0.18, ease(x.f0, a, t)) : t < b ? lerp(0.18, 0.9, lin(a, b, t)) : lerp(0.9, 1, lin(b, x.f1, t));
    return g({ z: lerp(1.02, 1.12, ease(x.f0, x.f1, t)), at: [540, 1060], d: [0, -40] }, R.back + CU.cuffScratch({ t, u, grey: 0.75 }).svg + R.front + R.light);
  }
  const a = c.line11[0], b = c.line11[1], u = ease(a, b, t), R = SH.kitchen("POST", t, { lines: 10, drawing: u }), L = R.at("line10"), come = 1 - over(x.f0 - 0.05, a - 0.12, t, 0.7), P = CU.postHand({ t, u, away: lin(b + 0.12, x.f1 + 0.25, t), line: L });
  return g({ z: lerp(1.1, 1.04, ease(x.f0, x.f1, t)), at: [560, 1150], d: [0, lerp(150, -60, ease(x.f0, a + 0.1, t))] }, R.back + shift(170 * come, 230 * come, P.svg) + R.front + R.light);
}

// ================================================================ 8 and 25  THE SOUP: one move for both
export function soupAct(t, lids, sink, o) {
  const l0 = lids - 0.2, u = t < sink[0] ? 0.45 * lin(l0, sink[0], t) : 0.45 + 0.55 * lin(sink[0], sink[1], t), q = soupSink(u, o), aft = Math.max(0, t - sink[1]), bob = aft > 0 ? 7 * Math.exp(-4 * aft) * Math.sin(aft * 13) : 0;
  return { u, head: q.head, dy: q.dy + bob, swell: clamp(q.swell * 0.95 - 0.5 * ease(0.1, 0.6, aft)), rings: lerp(q.touch * 0.5, 1, ease(0, 0.6, aft)) * (q.touch > 0 ? 1 : 0), drips: ease(0.82, 1, u) * lerp(0.55, 1, ease(0, 0.6, aft)) };
}
function shot8(t, x) {
  const c = x.cues, S = V.SOUPB, R = SH.kitchen("SOUPB", t), q = soupAct(t, c.lids, c.sink, { sink: S.sink, grey0: 0.75 }), B = CU.soupBowl({ who: "boy", t, swell: q.swell, rings: q.rings, drips: q.drips }), [px, py, k, yaw] = S.face;
  const body = on("8b", () => stage("table", { a: person("boy", false, { head: false }), sit: "talk", state: () => ({ grey: 0.75 }) }, S.face, { t0: x.t0, bare: true })).draw(t).svg;
  const br = Math.sin(t * 1.9) * 3, turn = 10 * (1 - ease(x.t0, x.t0 + 0.55, t)), h = HEADS.boy({ x: px, y: py + q.dy + br * (1 - q.u), k, seed: 1, t, talk: x.talk("L08", t), ...q.head, yaw: yaw + turn + 5 * ease(x.t0 + 0.5, c.lids, t), pitch: q.head.pitch + 3 * hump(x.t0 + 0.15, x.t0 + 0.6, t), blink: q.u > 0 ? q.head.blink : hump(x.t0 + 0.42, x.t0 + 0.66, t), look: [lerp(0.35, 0.12, q.u) + (q.head.look?.[0] ?? 0), q.head.look?.[1] ?? 0] });
  return g({ z: lerp(1, 1.06, ease(x.t0, x.t1, t)), at: [540, 1180] }, R.back + h.back + shift(0, q.dy * 0.5 + br, body) + h.front + R.table + B.back + B.front + R.front + R.light);
}

// ================================================================ 17  he can't lift his spoon; under the table she grips the chalk
function shot17(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const u = lin(x.f0, x.f1, t), T0 = x.t0, S = V.TABLE, R = SH.kitchen("TABLE", t, { lines: 11, light: "drained", soup: [0.8, 0.5] }), [sa, sb] = c.spoon, tryU = (q) => hump(T0 + 0.02, T0 + 0.5, q) * 0.8, at = (q) => ease(sa + 0.1, sb - 0.1, q);
    const boy = on("17b", () => stage(acted("table", (q) => ({ grey: 0.95, thin: 1, mud: 0.8, hide: { R: true }, face: { expr: { from: "nod", to: "empty", u: 0.35 * at(q) }, look: [0, 0.6] }, head: { nod: 15 + 3 * Math.sin(q * 1.9) - 5 * tryU(q) - 5 * at(q), tilt: -9 + 3 * at(q), yaw: 6 } })), { a: person("boy"), sit: "talk" }, S.boy, { t0: T0, feetY: 1790, bare: true, hide: { R: true } })).draw(t);
    const girl = on("17g", () => stage(acted("table", (q) => ({ hide: { R: true }, face: { expr: { from: "worried", to: "decide", u: ease(sb - 0.1, sb + 0.2, q) }, look: [-0.8, 0.15] }, head: { nod: 2, tilt: 4 * at(q) } })), { a: person("girl"), sit: "talk" }, S.girl, { t0: T0, bare: true, hide: { R: true } })).draw(t);
    // his own hand on the wood: the fingers pull at the spoon, it tips up a little and falls back
    const li = 26 * tryU(t) + 2.5 * tryU(t) * Math.sin(t * 60), wr = [246, 1392 - li * 0.35], sh = boy.at.boy.shoulderR, ha = handAt("boy", "rest", { grip: [wr[0] + 62, wr[1] + 10 - li * 0.3], k: 310, ang: 14, fdir: 40, side: -1, grey: 0.95, owner: "boy.R" });
    const arm = cuff({ who: "boy", from: [sh[0] + 4, sh[1] + 14], via: [sh[0] - 52, 1285], to: ha.at.wrist, k: 310, cap: true, wax: 1, waxAt: [0.45, 0], owner: "boy.R" }), sp = PR.spoon({ x: wr[0] + 78, y: 1432 - li * 0.6, w: 150, ang: 6 - li * 0.55 });
    const mo = boy.at.boy.mouth, F = CU.spoonFeed({ t, u: lin(sa, sb - 0.1, t), bowl: [470, 1350], mouth: [mo[0] + 20, mo[1] + 8], from: [girl.at.girl.shoulderR[0], girl.at.girl.shoulderR[1] + 30], k: 285 });
    return g({ z: lerp(1.03, 1.1, u), at: [470, 1050] }, R.back + boy.svg + girl.svg + R.table + sp.svg + ha.svg + arm.svg + F.svg + R.front + R.light);
  }
  const R = SH.kitchen("FEED", t), k = c.grip, u = over(k - 0.12, k + 0.1, t, 1.6), F = CU.chalkFist({ t, u, crumb: lin(k + 0.05, k + 0.75, t) });
  return g({ z: lerp(1.02, 1.12, ease(x.f0, x.f1, t)), at: [540, 1080], d: [0, -20] }, R.back + shift(0, Math.sin(t * 1.9) * 3, F.svg) + R.front + R.light);
}

// ================================================================ 24  gold: he eats everything; her trick; the mud
// A: he drinks the seventh bowl empty with both hands, comes up beaming, puts it on the tower. ref.cam = the camera of the stage (a world point under a pixel)
const ring = (cam, r) => { let d = ""; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, p = cam.px(add(r.c, add(mul(r.a, Math.cos(a)), mul(r.b, Math.sin(a))))); d += `${i ? "L" : "M"}${R1(p[0])} ${R1(p[1])}`; } return d + "Z"; };
function clayBowl(at, axis, r) {
  const ax = unit(axis), h = 0.62 * r, c = { f: M.clay, d: M.clayD, l: M.clayL }, R = rings(at, ax, [[0, r * 0.4], [0.06 * r, r * 0.42], [0.09 * r, r * 0.6], [0.3 * r, r * 0.87], [h, r]]), I = rings(at, ax, [[h, r * 0.85]])[0], F = rings(at, ax, [[-0.01, r * 0.4]])[0];
  return { id: "bowl7", z: (cam) => cam.z(at) + 0.02, sign: () => 0, inside: () => 0, blocks: [], at, ax, h, svg(cam) { const open = cam.dir(ax)[1] * 0 + cam.z(ax) > -0.12; return lathe(R, c, cam) + (open ? `<path d="${ring(cam, R[4])}" fill="${M.clayL}" stroke="${E.ink}" stroke-width="5"/><path d="${ring(cam, I)}" fill="${M.clayD}"/>` : `<path d="${ring(cam, F)}" fill="${M.clayD}" stroke="${E.ink}" stroke-width="4.5"/>`); } };
}
function feast(o) {
  const r = 0.27;
  return { id: "feast", dur: 3, at(t) {
    const s = t - o.t0, up = 1 - ease(0.42, 0.78, s), put = ease(0.86, 1.2, s), back = ease(1.26, 1.62, s), gulp = up * Math.sin(s * 19), lau = ease(0.6, 0.85, s), ha = lau * Math.abs(Math.sin((s - 0.6) * 11));
    const Q = seated(o, t, { lean: 7 - 3 * up + 1.5 * ha, nod: -13 * up + 1.4 * gulp + 2 * lau - 2 * ha, tilt: lerp(0, -4, lau) - 5 * put * (1 - back), turn: -10 * put * (1 - back) + 12 * back, seed: 5, face: { expr: { from: "kind", to: "laugh", u: lau }, look: [0, 0], blink: s < 0.62 ? 1 - ease(0.45, 0.6, s) : 0 } }), { st } = Q, X = (v) => sub(Q.at(v[0], v[2]), Q.at(0, 0)).map((q, i) => (i === 1 ? v[1] : q)), P = o.a.prop;
    const m = mouthOf(st, 0.02), low = add(Q.at(0.05, 0.1), [0, 0.62, 0]), tw = o.ref.cam ? o.ref.cam.world(o.tower, m[2] + 0.1) : low, tau = lerp(0.12, 1.15, up), ax = X([0, Math.cos(tau), -Math.sin(tau)]), dn = X([0, -Math.sin(tau), -Math.cos(tau)]);
    const mouthAt = sub(sub(add(m, [0, -0.02, 0]), mul(ax, 0.62 * r)), mul(dn, r * 0.96)), c = add(L3(L3(mouthAt, low, 1 - up), tw, put), [0, 0.3 * Math.sin(Math.PI * put), 0]), hold = put < 1 || back <= 0;
    const B = clayBowl(c, L3(ax, [0, 1, 0], put), r), solids = put < 1 ? [B] : [];
    for (const S of ["R", "L"]) { const sd = S === "L" ? 1 : -1, rest = { p: add(Q.at(sd * P.sw * 0.95, 0.12), [0, -0.12, 0]), aim: X([-sd * 0.6, -0.1, 0.7]), palm: [0, -1, 0] };
      const rim = add(add(c, mul(ax, 0.3 * r)), X([sd * r * (S === "R" ? lerp(1.02, -0.7, 0) : 1.02), 0, 0])), go = S === "R" ? back : ease(0.74, 1.0, s), p = L3(rim, rest.p, go);
      reach(st, S, p, { pose: "hold", to: "rest", u: go, aim: unit(L3(X([-sd * 0.35, 0.35 * up + 0.05, 0.9]), rest.aim, go)), palm: unit(L3(X([-sd, 0.25, 0]), rest.palm, go)), swing: lerp(34, 26, go) }); }
    void hold; return { people: [st], solids };
  } };
}
function shot24(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const S = V.TABLE, T0 = x.t0, s = t - T0, R = SH.kitchen("TABLE", t, { light: "gold", flour: true, bowls: false, lines: 11, cross: false }), tw = [176, 1452], land = s >= 1.2, wob = land ? 1 + 5 * Math.exp(-5 * (s - 1.2)) : 0.6;
    const boy = on("24b", () => { const ref = {}, q = stage(acted(feast, () => ({ mud: 0, face: {} })), { a: person("boy"), t0: T0, ref, tower: [176, 1118] }, S.boy, { t0: T0 + 1.75, bare: true, solids: (_, f) => f.solids }); ref.cam = q.cam; return q; }).draw(t);
    const lo = (q) => ease(T0 + 1.28, T0 + 1.42, q), girl = on("24g", () => stage(acted("table", (q) => { const h = Math.abs(Math.sin((q - T0) * 9.5)); return { grey: 0.1, mud: 0.9, hide: { L: true }, face: { expr: "laugh", look: [-0.7, 0.8 * lo(q)] }, head: { nod: -3 * h * (1 - lo(q)) + 9 * lo(q), tilt: -3 + 2 * h } }; }), { a: person("girl"), sit: "talk" }, S.girl, { t0: T0, bare: true, hide: { L: true } })).draw(t);
    // her LEFT hand goes to the ring in the flour: the next picture starts there. The right one stays under the table
    const sh = girl.at.girl.shoulderL, u = over(T0 + 1.0, T0 + 1.5, t, 0.6), tip = L2([930, 1356], [812, 1424], u), H = handAt("girl", "walkFingers", { grip: tip, by: "tip", k: 285, ang: 142, side: -1, step: 0.2, fdir: 160, grey: 0.1, owner: "girl.L" }), A = cuff({ who: "girl", from: [sh[0] + 6, sh[1] + 34], via: [sh[0] + 62, 1262], to: H.at.wrist, k: 285, cap: true, owner: "girl.L" });
    const tower = PR.bowlTower({ x: tw[0], y: tw[1], r: 68, n: land ? 7 : 6, t: t * wob });
    return g({ z: lerp(1.1, 1.16, ease(T0, x.f1, t)), at: [500, 700] }, R.back + girl.svg + boy.svg + R.table + tower.svg + H.svg + A.svg + R.front + R.light);
  }
  if (x.framing === "B") {
    const R = SH.kitchen("FLOUR", t), [a, b] = c.flourStep, u = t < a ? lerp(0.02, 0.18, ease(x.f0 - 0.08, a, t)) : lerp(0.18, 0.95, lin(a, b, t)), F = CU.fingersWalk({ t, u });
    return g({ z: lerp(1.02, 1.12, ease(x.f0, x.f1, t)), at: [500, 1130], d: [0, 30] }, R.back + `<g transform="translate(1080 0) scale(-1 1)">${F.svg}</g>` + R.front + R.light);
  }
  // C: the camera sinks under the table: two happy people above, HER feet in the mud of the lane below
  const [a, b] = c.tableSink, sk = ease(a, b, t), R = SH.kitchen("UNDER", t, { sink: sk }), e = R.at("edge")[1], dy = R.at("hers")[1] - V.UNDER.hers[1], up = dy - 1010, q = ease(b - 0.1, x.f1 + 0.1, t);
  let folk = ""; if (e > 330) { const boy = on("24cb", () => stage(acted("table", (z) => ({ face: { expr: "laugh", look: [0.5, 0] }, head: { nod: 2 * Math.sin(z * 9) } })), { a: person("boy"), sit: "talk" }, [285, 640, 370, 24], { t0: a, bare: true })).draw(t), girl = on("24cg", () => stage(acted("table", (z) => ({ grey: 0.1, face: { expr: "laugh", look: [-0.6, 0] }, head: { nod: 2 * Math.sin(z * 8 + 1) } })), { a: person("girl"), sit: "talk" }, [775, 690, 345, -36], { t0: a, bare: true })).draw(t); folk = clipY(-120, e - 40, shift(0, up, boy.svg + girl.svg)); }
  const F = CU.feetUnder({ t, dy, mud: 1, stir: ease(b, b + 0.25, t) }), hm = V.UNDER.hers, dr = lin(b + 0.12, b + 0.42, t), drop = dr > 0 && dr < 1 ? PR.waxFall({ x: hm[0] + 170, y: lerp(1080, 1500, dr * dr) + dy, r: 13, v: 1 }).svg.split(M.waxL).join(M.mudLit).split(M.wax).join(M.mud) : "";
  return g({ z: lerp(1, 1.24, q), at: [800, 1500], d: [lerp(0, -120, q), lerp(0, -90, q)] }, R.back + folk + clipY(e - 30, 2100, F.svg + drop) + R.front + R.light);
}

// ================================================================ 25  the same picture, the same move, with HER
function shot25(t, x) {
  const c = x.cues, S = V.SOUPI, T0 = x.t0, R = SH.kitchen("SOUPI", t), q = soupAct(t, c.lids25, c.sink25, { sink: S.sink, grey0: 0.1, laugh: true }), B = CU.soupBowl({ who: "girl", t, swell: q.swell, rings: q.rings, drips: q.drips }), [px, py, k, yaw] = S.face, stop = c.hisLaughStops;
  const la = 1 - ease(c.lids25 - 0.25, c.lids25 + 0.1, t), ha = la * Math.abs(Math.sin((t - T0) * 10)), body = on("25g", () => stage("table", { a: person("girl", false, { head: false }), sit: "talk", state: () => ({ grey: 0.3 }) }, S.face, { t0: T0, bare: true })).draw(t).svg;
  const h = HEADS.girl({ x: px, y: py + q.dy - 10 * ha, k, seed: 2, t, ...q.head, yaw: yaw - 14 * la, pitch: q.head.pitch - 4 * ha, roll: (q.head.roll ?? 0) - 3 * la, look: [-0.5 * la + (q.head.look?.[0] ?? 0), q.head.look?.[1] ?? 0], past: undefined });
  // her brother sits where he sat in 24: at our left. He laughs, a shoulder that shakes; then it stops, he turns, he bends to her
  const quiet = (z) => ease(stop - 0.12, stop + 0.14, z), boy = on("25b", () => stage(acted("table", (z) => { const w = quiet(z), j = (1 - w) * Math.abs(Math.sin((z - T0) * 11.5)); return { face: { expr: { from: "laugh", to: "fear", u: w }, look: [0.7, 0.75 * w] }, head: { nod: -4 * j + 7 * w, tilt: lerp(-4, 2, w) + 2 * j, yaw: 10 * w } }; }), { a: person("boy"), sit: "talk" }, [112, 770, 420, 52], { t0: T0, bare: true })).draw(t);
  const w = quiet(t), shk = (1 - w) * Math.abs(Math.sin((t - T0) * 11.5)) * -9;
  return g({ z: lerp(1, 1.06, ease(T0, x.t1, t)), at: [540, 1180] }, R.back + shift(26 * w, shk, boy.svg) + h.back + shift(0, q.dy * 0.5, body) + h.front + R.table + B.back + B.front + R.front + R.light);
}

// ================================================================ 26  her foot stayed in; her hand didn't: the wax on HER cuff
function shot26(t, x) {
  const c = x.cues, d = x.moodU ?? 0, R = SH.kitchen("ARM", t, { drain: d }), u = lin(c.armUp[0] - 0.05, c.armUp[1], t), turn = lin(c.cuffTurns - 0.12, c.cuffTurns + 0.3, t), th = lin(c.cuffTurns + 0.75, c.cuffTurns + 1.45, t), A = CU.armLift({ t, u, turn, thumb: th }), z = ease(c.cuffTurns - 0.1, x.t1 + 0.2, t);
  return g({ z: lerp(1.0, 1.03, lin(x.t0, c.cuffTurns, t)) + 0.24 * z, at: [600, 1000], d: [-30 * z, 30 * z] }, R.back + R.table + A.svg + R.front + R.light);
}

// ================================================================ 27  he leaves the chalk
function shot27(t, x) {
  const c = x.cues, S = V.DOOR, T0 = x.t0, sill = c.sill, [la, lb] = c.looksBack, go = lb - 0.02, R = SH.kitchen("DOOR", t), look = (q) => over(la + 0.02, la + 0.36, q, 0.6) * (1 - ease(lb - 0.12, lb + 0.12, q)), st = (sill - T0) / 3;
  // three steps to the sill (he gets smaller: the camera of the base has no depth), stops, looks at the chalk, two steps out into the blue
  const A = on("27a", () => stage("walkOut", { a: person("boy", true), phase: (q) => clamp((q - T0) / st, 0, 3) + 0.0, last: 3, travel: false, look, state: (q) => ({ face: { expr: { from: "calm", to: "worried", u: 0.6 * look(q) }, look: [-0.75 * look(q), 0.7 * look(q)] }, rim: { col: "rimWarm", side: "left" } }) }, S.boy, { t0: sill, feetY: S.door.sill }));
  const B = on("27b", () => stage("walkOut", { a: person("boy", true), phase: (q) => Math.max(0, (q - go) / 0.34), travel: false, state: () => ({ face: { expr: "calm" }, rim: { col: "rim", side: "right" } }) }, S.boy, { t0: go, feetY: S.door.sill }));
  const w = lin(T0, sill, t), s = t < go ? 1 / lerp(1 / 1.62, 1, w) : lerp(1, 0.86, lin(go, x.t1, t)), hy = 640, o = lin(go + 0.05, x.t1 - 0.15, t), fx = t < go ? lerp(590, S.boy[0], w) : S.boy[0] - 330 * o * o * (1.6 - 0.6 * o), out = ease(go + 0.05, go + 0.6, t);
  SC.mood("candle", "night", 0.85 * out); const fig = (t < go ? A : B).draw(t).svg; SC.mood(x.mood ?? "candle", x.moodB ?? x.mood ?? "candle", x.moodU ?? 0);
  let boy = `<g transform="translate(${R1(fx)} ${hy}) scale(${s.toFixed(4)}) translate(${-S.boy[0]} ${-hy})">${fig}</g>`;
  if (t >= go) { const id = SC.uid("kd"); boy = `<clipPath id="${id}"><rect x="${S.door.x0 + 6}" y="${S.door.top}" width="${S.door.x1 - S.door.x0 - 6}" height="${S.door.sill - S.door.top + 30}"/></clipPath><g clip-path="url(#${id})">${boy}</g>`; }
  // the draught carries a little chalk dust toward the door
  let dust = ""; for (let i = 0; i < 16; i++) { const per = 1.5 + hash(i * 3.1), p = ((t + i * 0.37) % per) / per, a = Math.sin(Math.PI * p) * 0.8; dust += `<ellipse cx="${R1(S.chalk[0] - 60 + 150 * hash(i) + 250 * p * p)}" cy="${R1(S.chalk[1] + 20 - 40 * hash(i * 7) - 150 * p + 14 * Math.sin(p * 9 + i))}" rx="${R1(3 + 4 * hash(i * 5))}" ry="${R1(2.5 + 2.5 * hash(i * 9))}" fill="${M.chalk}" opacity="${a.toFixed(2)}"/>`; }
  const z = ease(la, x.t1 + 0.3, t); return g({ z: lerp(1, 1.03, w) + 0.06 * z, at: [540, 1250] }, R.back + boy + R.table + PR.chalk({ x: S.chalk[0], y: S.chalk[1], k: S.chalk[2] * 3, ang: -8, dust: 1 }).svg + dust + R.front + R.light);
}
const DO = { 7: shot7, 8: shot8, 17: shot17, 24: shot24, 25: shot25, 26: shot26, 27: shot27 };
export function draw(shot, t, x) { return DO[shot](t, x); }
