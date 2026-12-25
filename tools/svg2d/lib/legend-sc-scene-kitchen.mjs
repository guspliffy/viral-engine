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
import { handAt, cuff, form, rel, stroke } from "./folklore/cast/sc-hands.mjs";
import { HEADS, blinkAt, soupSink } from "./folklore/cast/sc-heads.mjs";
import { SC_PEOPLE } from "./folklore/base/people/santa-compana.mjs";
import { stage } from "./folklore/base/people/santa-compana-moves.mjs";
import { sitTable } from "./folklore/base/moves.mjs";
import { swinging } from "./folklore/base/swing.mjs";
import { eat, seated, mouthOf } from "./folklore/base/moves-things.mjs";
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
// a base move with acting on top, played from second 2 of its own clock at board time T0 (hair is counted from 0: a board time of 70 s would cost 5 s of work). f(board t) returns { grey, wax, mud ..., face: {...}, head: { nod, tilt, yaw } (added to the move's own) }
const RAW = { table: sitTable, eat }, acted = (base, f, T0) => (o) => { const m = (typeof base === "function" ? base : RAW[base])(o); return swinging({ ...m, at(t) { const r = m.at(t), st = r.people[0], { face, head, ...q } = f(t - 2 + T0); Object.assign(st, q); st.face = { ...st.face, ...face }; if ((q.grey ?? 0) > 0.6 && face?.blink === undefined) st.face.blink = 0; if (head) { const h = st.pose.head ?? {}; st.pose = { ...st.pose, head: { ...h, nod: (h.nod ?? 0) + (head.nod ?? 0), tilt: (h.tilt ?? 0) + (head.tilt ?? 0), yaw: (h.yaw ?? 0) + (head.yaw ?? 0) } }; st._s = null; } return r; } }, o); };
const sit = (T0, base, f, o, anchor, q = {}) => { const s = stage(acted(base, f, T0), o, anchor, { bare: true, ...q, t0: (q.t0 ?? T0) - T0 + 2 }); return { cam: s.cam, draw: (t) => s.draw(t - T0 + 2) }; };
// the mud of the lane under somebody's feet
const lane = (x, y, k) => [[-10, 6, 176, 34], [96, 26, 60, 12], [-150, 30, 44, 9]].map(([a, b, rx, ry], i) => { let d = ""; for (let j = 0; j < 12; j++) { const z = j / 12 * 6.283, v = 0.84 + 0.3 * hash(i * 13 + j * 3.7); d += `${j ? "L" : "M"}${R1(x + k * (a + Math.cos(z) * rx * v))} ${R1(y + k * (b + Math.sin(z) * ry * v))}`; } return `<path d="${d}Z" fill="${mix(M.mudD, M.graniteD, 0.2)}" stroke="${E.ink}" stroke-width="${5 - i}" stroke-linejoin="round"/>`; }).join("") + `<path d="M${x - 90 * k} ${y - 6}q70 -14 150 -4" fill="none" stroke="${mix(M.mud, M.graniteLit, 0.35)}" stroke-width="6" stroke-linecap="round"/>`;
// his BARE feet under the table: big enough to read, five short toes, wet lane mud to the ankle, lighter than the floor (the clue of 7 and 17)
const clueFeet = (at, grey) => { const a = { ...at, footR: [at.footR[0] - 10, at.footR[1]], footL: [at.footL[0] + 12, at.footL[1]] }, mudCol = { f: mix(M.mudLit, M.clayL, 0.5), d: mix(M.mudLit, M.clayD, 0.55), l: mix(M.clayL, M.linenL, 0.45) }; return CU.frontFeet({ at: a, k: 212, hem: false, mud: 0.5, mudCol, grey }).svg; }, NOFEET = { feet: { w: 0.03, h: 0.04, ankle: 0.03, shaft: 0.04 } };
const spoonOnly = (t, f) => f.solids.slice(3);      // of the base move "eat" only the spoon: the table and the bowls are the house's

// ================================================================ 7  every morning: wax on his sleeve, one more line
function shot7(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const u = lin(x.f0, x.f1, t), R = SH.kitchen("TABLE", t, { lines: 10 }), S = V.TABLE, T0 = x.t0;
    // the spoon starts, forgets half way where it wanted to go, sinks a little
    const v = (q) => 2.6 * (3 + lerp(0.27, 0.395, ease(T0 - 0.4, T0 + 0.55, q)) - 0.05 * ease(T0 + 0.75, T0 + 1.6, q));
    const boy = on("7b", () => { return sit(T0, (o) => { const m = eat(o); return { ...m, at: (q) => m.at(v(q - 2 + T0)) }; }, (q) => ({ t: q, grey: 0.75, wax: 1, mud: 0.55, face: { expr: "sleepSmile", look: [0.25, -0.15], blink: ease(T0 + 0.95, T0 + 1.15, q) * (1 - ease(T0 + 1.2, T0 + 1.45, q)) }, head: { nod: 3 + 4 * ease(T0 + 0.5, T0 + 1.5, q), tilt: -5 * ease(T0 + 0.2, T0 + 1.3, q), yaw: 6 * ease(T0, T0 + 1.2, q) } }), { a: person("boy", false, NOFEET) }, S.boy, { feetY: 1790, solids: spoonOnly }); }).draw(t);
    const girl = on("7g", () => sit(T0, "table", (q) => ({ face: { expr: "worried", look: [-0.8, lerp(-0.05, 0.75, ease(T0 + 0.72, T0 + 0.86, q))] }, head: { nod: 9 * ease(T0 + 0.8, T0 + 1.15, q), yaw: -4 * ease(T0 + 0.8, T0 + 1.2, q) } }), { a: person("girl"), sit: "talk" }, S.girl)).draw(t);
    return g({ z: lerp(1, 1.055, u), at: [430, 1000] }, R.back + lane(400, 1836, 1.1) + boy.svg + clueFeet(boy.at.boy, 0.75) + girl.svg + R.table + R.front + R.light);
  }
  if (x.framing === "B") {
    const R = SH.kitchen("CUFF", t), a = c.waxOff[0], b = c.waxOff[1], u = t < a ? lerp(0.05, 0.18, ease(x.f0, a, t)) : t < b ? lerp(0.18, 0.9, lin(a, b, t)) : lerp(0.9, 1, lin(b, x.f1, t));
    return g({ z: lerp(1.02, 1.12, ease(x.f0, x.f1, t)), at: [540, 1060], d: [0, -40] }, R.back + CU.cuffScratch({ t, u, grey: 0.75 }).svg + R.front + R.light);
  }
  const a = c.line11[0], b = c.line11[1], u = ease(a, b, t), R = SH.kitchen("POST", t, { lines: 10, drawing: u }), L = R.at("line10"), come = 1 - over(x.f0 - 0.05, a - 0.12, t, 0.7), P = CU.postHand({ t, u, away: lin(b + 0.12, x.f1 + 0.25, t), line: L });
  return g({ z: lerp(1.1, 1.04, ease(x.f0, x.f1, t)), at: [560, 1150], d: [0, lerp(150, -60, ease(x.f0, a + 0.1, t))] }, R.back + shift(170 * come, 230 * come, P.svg) + R.front + R.light);
}

// ================================================================ 8 and 25  THE SOUP: one move for both
// order: body (behind the table; it bends forward, so shoulders and back rise behind the head) -> table -> bowl.back -> the head, down to the soup's surface -> braid -> bowl.front. (With the head behind the table it sinks behind the edge, not into the bowl.)
// the body has no head: whatever of its neck would stand up behind the hair is cut away
const noNeck = (x, y, s) => { const id = SC.uid("kn"); return `<clipPath id="${id}"><path d="M-200 -300H${x - 310}V${R1(y - 80)}L${x - 200} ${R1(y)}H${x + 200}L${x + 310} ${R1(y - 80)}V-300H1280V2100H-200Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
function intoSoup(S, q, B, head, body, R, braid = "") {
  const [bx, by, br] = S.bowl, id = SC.uid("ks"), sy = by + 0.03 * br, f = clamp((q.u - 0.45) / 0.4), lean = ease(0.45, 0.95, q.u), w = br * 0.86, wet = q.swell > 0.02 || q.rings > 0 ? 1 : 0;
  const clip = `<clipPath id="${id}"><path d="M-200 -300H1280V${sy}H${bx + w}A${w} ${br * 0.2} 0 0 1 ${bx - w} ${sy}H-200Z"/></clipPath>`, sh = f > 0.02 ? `<ellipse cx="${bx}" cy="${sy}" rx="${R1(w * 0.8)}" ry="${R1(br * 0.19)}" fill="${mix(M.soup, E.ink, 0.45)}" opacity="${(0.5 * f).toFixed(2)}"/>` : "";
  return R.back + noNeck(bx, S.face[1] + q.dy - 0.24 * S.face[2], `<g transform="translate(${bx} 1330) scale(${R1(100 + 16 * lean) / 100} ${R1(100 + 26 * lean) / 100}) translate(${-bx} ${R1(-1330 - 46 * lean)})">${body}</g>`) + R.table + B.back + sh + clip + `<g clip-path="url(#${id})">${head}</g>` + (wet ? `<path d="M${bx - w * 0.74} ${sy + br * 0.12}Q${bx} ${sy + br * 0.29} ${bx + w * 0.74} ${sy + br * 0.12}" fill="none" stroke="${M.soupL}" stroke-width="9" stroke-linecap="round"/>` : "") + braid + B.front + R.front;
}
export function soupAct(t, lids, sink, o) {
  const l0 = lids - 0.2, u = t < sink[0] ? 0.45 * lin(l0, sink[0], t) : 0.45 + 0.55 * lin(sink[0], sink[1], t), q = soupSink(u, o), aft = Math.max(0, t - sink[1]), bob = aft > 0 ? 7 * Math.exp(-4 * aft) * Math.sin(aft * 13) : 0;
  const deep = ease(0.6, 1, u);
  return { u, head: { ...q.head, pitch: q.head.pitch * lerp(1, 0.72, deep) }, dy: q.dy + 92 * deep + bob, swell: clamp(q.swell * 0.95 - 0.5 * ease(0.1, 0.6, aft)), rings: lerp(q.touch * 0.5, 1, ease(0, 0.6, aft)) * (q.touch > 0 ? 1 : 0), drips: ease(0.82, 1, u) * lerp(0.55, 1, ease(0, 0.6, aft)) };
}
function shot8(t, x) {
  const c = x.cues, S = V.SOUPB, R = SH.kitchen("SOUPB", t), q = soupAct(t, c.lids, c.sink, { sink: S.sink, grey0: 0.75 }), B = CU.soupBowl({ who: "boy", t, swell: q.swell, rings: q.rings, drips: q.drips }), [px, py, k, yaw] = S.face;
  const body = on("8b", () => sit(x.t0, "table", () => ({ grey: 0.75 }), { a: person("boy", false, { head: false }), sit: "talk" }, S.face)).draw(t).svg;
  const br = Math.sin(t * 1.9) * 3, turn = 10 * (1 - ease(x.t0, x.t0 + 0.55, t)), h = HEADS.boy({ x: px, y: py + q.dy + br * (1 - q.u), k, seed: 1, t, talk: x.talk("L08", t), ...q.head, yaw: yaw + turn + 5 * ease(x.t0 + 0.5, c.lids, t), pitch: q.head.pitch + 3 * hump(x.t0 + 0.15, x.t0 + 0.6, t), blink: q.u > 0 ? q.head.blink : hump(x.t0 + 0.42, x.t0 + 0.66, t), look: [lerp(0.35, 0.12, q.u) + (q.head.look?.[0] ?? 0), q.head.look?.[1] ?? 0] });
  return g({ z: lerp(1, 1.06, ease(x.t0, x.t1, t)), at: [540, 1180] }, intoSoup(S, q, B, h.back + h.front, shift(0, br, body), R) + R.light);
}

// ================================================================ 17  he can't lift his spoon; under the table she grips the chalk
function shot17(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const u = lin(x.f0, x.f1, t), T0 = x.t0, S = V.TABLE, R = SH.kitchen("TABLE", t, { lines: 11, light: "drained", soup: [0.8, 0.5] }), [sa, sb] = c.spoon, tryU = (q) => hump(T0 + 0.02, T0 + 0.5, q) * 0.8, at = (q) => ease(sa + 0.1, sb - 0.1, q);
    const boy = on("17b", () => sit(T0, "table", (q) => ({ grey: 0.95, thin: 1, mud: 0.55, hide: { R: true }, face: { expr: { from: "nod", to: "empty", u: 0.35 * at(q) }, look: [0, 0.6] }, head: { nod: 15 + 3 * Math.sin(q * 1.9) - 5 * tryU(q) - 5 * at(q), tilt: -9 + 3 * at(q), yaw: 6 } }), { a: person("boy", false, NOFEET), sit: "talk" }, S.boy, { feetY: 1790, hide: { R: true } })).draw(t);
    const girl = on("17g", () => sit(T0, "table", (q) => ({ hide: { R: true }, face: { expr: { from: "worried", to: "decide", u: ease(sb - 0.1, sb + 0.2, q) }, look: [-0.8, 0.15] }, head: { nod: 2, tilt: 4 * at(q) } }), { a: person("girl"), sit: "talk" }, S.girl, { hide: { R: true } })).draw(t);
    // his own hand on the wood: the fingers pull at the spoon, it tips up a little and falls back
    const li = 26 * tryU(t) + 2.5 * tryU(t) * Math.sin(t * 60), wr = [238, 1426 - li * 0.35], sh = boy.at.boy.shoulderR, ha = handAt("boy", "rest", { grip: [wr[0] + 66, wr[1] + 8 - li * 0.3], k: 310, ang: 6, fdir: 22, side: -1, grey: 0.95, owner: "boy.R" });
    const arm = cuff({ who: "boy", from: [sh[0] + 4, sh[1] + 14], via: [sh[0] - 118, 1362], to: ha.at.wrist, k: 310, cap: true, wax: 1, waxAt: [0.45, 0], owner: "boy.R" }), sp = PR.spoon({ x: wr[0] + 84, y: 1452 - li * 0.6, w: 190, ang: 4 - li * 0.6 });
    const mo = boy.at.boy.mouth, F = CU.spoonFeed({ t, u: lin(sa, sb - 0.1, t), bowl: [470, 1350], mouth: [mo[0] + 20, mo[1] + 8], from: [girl.at.girl.shoulderR[0], girl.at.girl.shoulderR[1] + 85], k: 285 });
    return g({ z: lerp(1.03, 1.1, u), at: [470, 1050] }, R.back + lane(400, 1836, 1.1) + boy.svg + clueFeet(boy.at.boy, 0.95) + girl.svg + R.table + sp.svg + ha.svg + arm.svg + F.svg + R.front + R.light);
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
    const s = t - 2, up = 1 - ease(0.42, 0.78, s), put = ease(0.86, 1.2, s), back = ease(1.26, 1.62, s), gulp = up * Math.sin(s * 19), lau = ease(0.6, 0.85, s), ha = lau * Math.abs(Math.sin((s - 0.6) * 11));
    const Q = seated(o, t, { lean: 7 - 3 * up + 1.5 * ha, nod: -13 * up + 1.4 * gulp + 2 * lau - 2 * ha, tilt: lerp(0, -4, lau) - 5 * put * (1 - back), turn: -10 * put * (1 - back) + 12 * back, seed: 5, face: { expr: { from: "kind", to: "laugh", u: lau }, look: [0, 0], blink: s < 0.62 ? 1 - ease(0.45, 0.6, s) : 0 } }), { st } = Q, X = (v) => sub(Q.at(v[0], v[2]), Q.at(0, 0)).map((q, i) => (i === 1 ? v[1] : q)), P = o.a.prop;
    const m = mouthOf(st, 0.02), low = add(m, X([0.04, -0.6, 0.34])), tw = o.ref.cam ? o.ref.cam.world(o.tower, m[2] + 0.1) : low, tau = lerp(0.16, 1.15, up), ax = X([0, Math.cos(tau), -Math.sin(tau)]), dn = X([0, -Math.sin(tau), -Math.cos(tau)]);
    const mouthAt = sub(sub(add(m, [0, -0.02, 0]), mul(ax, 0.62 * r)), mul(dn, r * 0.96)), c = add(L3(L3(mouthAt, low, 1 - up), tw, put), [0, 0.3 * Math.sin(Math.PI * put), 0]), hold = put < 1 || back <= 0;
    const B = clayBowl(c, L3(ax, [0, 1, 0], put), r), solids = put < 1 ? [B] : [];
    for (const S of ["R", "L"]) { const sd = S === "L" ? 1 : -1, rest = { p: add(Q.at(sd * P.sw * 0.95, 0.12), [0, -0.12, 0]), aim: X([-sd * 0.6, -0.1, 0.7]), palm: [0, -1, 0] };
      const rim = add(add(c, mul(ax, 0.3 * r)), X([sd * r * (S === "R" ? lerp(1.02, -0.7, 0) : 1.02), 0, 0])), go = S === "R" ? back : ease(0.74, 1.0, s), p = L3(rim, rest.p, go);
      reach(st, S, p, { pose: "hold", to: "rest", u: go, aim: unit(L3(X([-sd * 0.35, 0.35 * up + 0.05, 0.9]), rest.aim, go)), palm: unit(L3(X([-sd, 0.25, 0]), rest.palm, go)), pole: [0.32, -1, lerp(0.2, -0.45, go)] }); }
    void hold; return { people: [st], solids };
  } };
}
function shot24(t, x) {
  const c = x.cues;
  if (x.framing === "A") {
    const S = V.TABLE, T0 = x.t0, s = t - T0, R = SH.kitchen("TABLE", t, { light: "gold", flour: true, bowls: false, lines: 11, cross: false, tower: s >= 1.2 ? 7 : 6 });
    const boy = on("24b", () => { const ref = {}, q = sit(T0, feast, () => ({ mud: 0 }), { a: person("boy"), ref, tower: [174, 1136] }, S.boy, { t0: T0 + 1.75, solids: (_, f) => f.solids }); ref.cam = q.cam; return q; }).draw(t);
    const lo = (q) => ease(T0 + 1.28, T0 + 1.42, q), girl = on("24g", () => sit(T0, "table", (q) => { const h = Math.abs(Math.sin((q - T0) * 9.5)); return { grey: 0.1, mud: 0.9, hide: { L: true }, face: { expr: "laugh", look: [-0.7, 0.8 * lo(q)] }, head: { nod: -3 * h * (1 - lo(q)) + 9 * lo(q), tilt: -3 + 2 * h } }; }, { a: person("girl"), sit: "talk" }, S.girl, { hide: { L: true } })).draw(t);
    // her LEFT hand goes to the ring in the flour: the next picture starts there. The right one stays under the table
    // The arm comes out from UNDER the shawl: shoulder and elbow lie under a flap of it, the forearm lies on the table toward us, the hand turns in to the flour
    const u = over(T0 + 1.0, T0 + 1.5, t, 0.6), tip = L2([846, 1458], [790, 1418], u), H = handAt("girl", "walkFingers", { grip: tip, by: "tip", k: 285, ang: lerp(176, 168, u), side: -1, step: 0.2, fdir: 116, grey: 0.1, owner: "girl.L" }), A = cuff({ who: "girl", from: [926, 1236], via: [948, 1312], to: H.at.wrist, k: 285, wide: 2.1, cap: true, owner: "girl.L" });
    const dy = girl.at.girl.shoulderL[1] - 1202, P = (L) => L.map(([a, b, c]) => (c ? [a, b + dy, c] : [a, b + dy])), side = P([[906, 1172], [942, 1190], [974, 1222], [996, 1264], [1008, 1300, 1], [972, 1318], [926, 1320], [884, 1306, 1], [880, 1274], [886, 1240]]), w = 8.5, hem = [[996, 1303], [968, 1314], [938, 1318], [906, 1312]];
    const flap = hem.map(([a, b], i) => stroke([[a, b - 6], [a - 3, b + 12], [a - 1, b + 27]].map(([p, q]) => [p, q + dy]), 19, { a: 0, b: 0 }) + stroke([[a, b - 6], [a - 3, b + 12], [a - 1, b + 25]].map(([p, q]) => [p, q + dy]), 9, { col: i % 2 ? M.shawlD : M.shawl, a: 0, b: 0 })).join("") + form(rel([...side, [882, 1200 + dy]]), M.shawl, M.shawlD, w, { mv: [-9, -5], open: rel(side, false), inside: stroke(P([[884, 1284], [924, 1298], [968, 1295], [1004, 1278]]), 5, { col: M.shawlD, a: 0, b: 0 }) + [[930, 1222], [960, 1262], [914, 1262]].map(([a, b]) => `<path d="M${a} ${R1(b + dy + 12)}v-24m0 14q-10 -2 -11 -14m11 14q10 -2 11 -14" fill="none" stroke="${M.shawlL}" stroke-width="5" stroke-linecap="round"/>`).join("") });
    return g({ z: lerp(1.1, 1.16, ease(T0, x.f1, t)), at: [500, 700] }, R.back + girl.svg + boy.svg + R.table + H.svg + A.svg + flap + R.front + R.light);
  }
  if (x.framing === "B") {
    const R = SH.kitchen("FLOUR", t), [a, b] = c.flourStep, u = t < a ? lerp(0.02, 0.18, ease(x.f0 - 0.08, a, t)) : lerp(0.18, 0.95, lin(a, b, t)), F = CU.fingersWalk({ t, u });
    return g({ z: lerp(1.02, 1.12, ease(x.f0, x.f1, t)), at: [500, 1130], d: [0, 30] }, R.back + `<g transform="translate(1080 0) scale(-1 1)">${F.svg}</g>` + R.front + R.light);
  }
  // C: the camera sinks under the table: two happy people above, HER feet in the mud of the lane below
  const [a, b] = c.tableSink, sk = ease(a, b, t), R = SH.kitchen("UNDER", t, { sink: sk }), e = R.at("edge")[1], dy = R.at("hers")[1] - V.UNDER.hers[1], up = dy - 1010, q = ease(b - 0.1, x.f1 + 0.1, t);
  let folk = ""; if (e > 330) { const boy = on("24cb", () => sit(a, "table", (z) => ({ face: { expr: "laugh", look: [0.5, 0] }, head: { nod: 2 * Math.sin(z * 9) } }), { a: person("boy"), sit: "talk" }, [285, 640, 370, 24])).draw(t), girl = on("24cg", () => sit(a, "table", (z) => ({ grey: 0.1, hide: { R: true }, face: { expr: "laugh", look: [-0.6, 0] }, head: { nod: 2 * Math.sin(z * 8 + 1) } }), { a: person("girl"), sit: "talk" }, [775, 690, 345, -36], { hide: { R: true } })).draw(t); folk = clipY(-120, e - 40, shift(0, up, boy.svg + girl.svg)); }
  const F = CU.feetUnder({ t, dy, mud: 1, stir: ease(b, b + 0.25, t) }), hm = V.UNDER.hers, dr = lin(b + 0.12, b + 0.42, t), drop = dr > 0 && dr < 1 ? PR.waxFall({ x: hm[0] + 170, y: lerp(1080, 1500, dr * dr) + dy, r: 13, v: 1 }).svg.split(M.waxL).join(M.mudLit).split(M.wax).join(M.mud) : "";
  return g({ z: lerp(1, 1.2, q), at: [800, 1500], d: [lerp(0, -45, q), lerp(0, -90, q)] }, `<rect x="-90" y="-90" width="1260" height="400" fill="${mix(M.woodD, E.vig, 0.3)}"/>` + R.back + folk + clipY(e - 30, 2100, F.svg + drop) + R.front + R.light);
}

// ================================================================ 25  the same picture, the same move, with HER
function shot25(t, x) {
  const c = x.cues, S = V.SOUPI, T0 = x.t0, R = SH.kitchen("SOUPI", t), q = soupAct(t, c.lids25, c.sink25, { sink: S.sink, grey0: 0.1, laugh: true }), B = CU.soupBowl({ who: "girl", t, swell: q.swell, rings: q.rings, drips: q.drips }), [px, py, k, yaw] = S.face, stop = c.hisLaughStops;
  const la = 1 - ease(c.lids25 - 0.25, c.lids25 + 0.1, t), ha = la * Math.abs(Math.sin((t - T0) * 10)), G = on("25g", () => { const cut = {}, a = SC_PEOPLE.girl({ head: false }), H = a.hair, s = sit(T0, "table", () => ({ grey: 0.3 }), { a, sit: "talk" }, S.face); a.hair = (st, cam, i) => { const b = H(st, cam, i); cut.s = b.back + b.front; cut.at = cam.px(st.swing.braid[i][0]); return { back: "", front: "" }; }; return { cut, draw: s.draw }; }), body = G.draw(t).svg;
  const h = HEADS.girl({ x: px, y: py + q.dy - 10 * ha, k, seed: 2, t, ...q.head, yaw: yaw - 14 * la, pitch: q.head.pitch - 4 * ha, roll: (q.head.roll ?? 0) - 3 * la, look: [-0.5 * la + (q.head.look?.[0] ?? 0), q.head.look?.[1] ?? 0], past: undefined });
  // her brother sits where he sat in 24: at our left. He laughs, a shoulder that shakes; then it stops, he turns, he bends to her
  const quiet = (z) => ease(stop - 0.12, stop + 0.14, z), boy = on("25b", () => sit(T0, "table", (z) => { const w = quiet(z), j = (1 - w) * Math.abs(Math.sin((z - T0) * 11.5)); return { face: { expr: { from: "laugh", to: "fear", u: w }, look: [0.7, 0.75 * w] }, head: { nod: -4 * j + 7 * w, tilt: lerp(-4, 2, w) + 2 * j, yaw: 10 * w } }; }, { a: person("boy"), sit: "talk" }, [112, 770, 420, 52])).draw(t);
  // the braid (cut out of the body) falls after the head, over the table's edge, and swings out beside the bowl
  const late = soupAct(t - 0.13, c.lids25, c.sink25, { sink: S.sink, grey0: 0.1, laugh: true }), fl = clamp(late.dy / S.sink), [ax, ay] = G.cut.at, sw = 13 * fl + 7 * Math.sin(Math.max(0, t - c.sink25[1]) * 9) * Math.exp(-3 * Math.max(0, t - c.sink25[1])) * (t > c.sink25[1] ? 1 : 0);
  const braid = clipY(-300, lerp(1316, 2100, clamp((fl - 0.1) / 0.35)), `<g transform="translate(${R1(ax - 24 * fl)} ${R1(ay + q.dy - 10 * ha)}) rotate(${R1(sw)}) scale(1 ${R1(100 - 30 * fl) / 100}) translate(${R1(-ax)} ${R1(-ay)})">${G.cut.s}</g>`);
  const w = quiet(t), shk = (1 - w) * Math.abs(Math.sin((t - T0) * 11.5)) * -9;
  return g({ z: lerp(1, 1.06, ease(T0, x.t1, t)), at: [540, 1180] }, intoSoup(S, q, B, h.back + h.front, body, { ...R, back: R.back + R.light + shift(26 * w, shk, boy.svg) }, braid));
}

// ================================================================ 26  her foot stayed in; her hand didn't: the wax on HER cuff
function shot26(t, x) {
  const c = x.cues, d = x.moodU ?? 0, R = SH.kitchen("ARM", t, { drain: d }), u = lin(c.armUp[0] - 0.2, c.armUp[1] + 0.12, t), turn = lin(c.cuffTurns - 0.12, c.cuffTurns + 0.3, t), th = lin(c.cuffTurns + 0.75, c.cuffTurns + 1.45, t), A = CU.armLift({ t, u, turn, thumb: th }), z = ease(c.cuffTurns - 0.1, x.t1 + 0.2, t);
  return g({ z: lerp(1.0, 1.03, lin(x.t0, c.cuffTurns, t)) + 0.36 * z, at: [640, 1040], d: [-70 * z, 10 * z] }, R.back + R.table + A.svg + R.front + R.light);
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
  const z = ease(la, x.t1 + 0.3, t); return g({ z: lerp(1, 1.03, w) + 0.06 * z, at: [540, 1250] }, R.back + boy + R.table + `<ellipse cx="${S.chalk[0] + 6}" cy="${S.chalk[1] + 36}" rx="122" ry="20" fill="${E.ink}" opacity=".4"/>` + PR.chalk({ x: S.chalk[0], y: S.chalk[1], k: S.chalk[2] * 3, ang: -8, dust: 1 }).svg + dust + R.front + R.light);
}
const DO = { 7: shot7, 8: shot8, 17: shot17, 24: shot24, 25: shot25, 26: shot26, 27: shot27 };
export function draw(shot, t, x) { return DO[shot](t, x); }
