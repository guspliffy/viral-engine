// What are you eating, Grandma?: shots 1-12: full pictures and their movement (SA, 26 Dec 2026).
// Contract: HAS, draw(shot, t, x) -> svg body (S0-scenes.md). One function per shot; every time hangs on the kit's cues, words, framings and x.t1.
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
import * as TR from "./legend-tg-room.mjs";
import * as PR from "./legend-tg-props.mjs";
import * as PP from "./legend-tg-people.mjs";
import * as GR from "./folklore/cast/tg-gran.mjs";
import * as TH from "./folklore/cast/tg-hands.mjs";
import * as TC from "./folklore/cast/tg-closeups.mjs";
import { lift, pillow, fold } from "./legend-tg-room2.mjs";      // R1's lamp light and pillow
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const { clamp, lerp, M, E } = TL, V = TP.VIEWS, P = PP.person;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (a, b, v) => 1 - (1 - clamp((v - a) / (b - a))) ** 3;            // fast, then settles
const bump = (v, w) => { const u = clamp(1 - Math.abs(v / w)); return u * u * (3 - 2 * u); };
const l2 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
const who = (view, w) => { const [x, y, k] = V[view][w]; return { x, y, k }; };
const wrap = (z, s) => `<g transform="${z}">${s}</g>`;
const jawOf = (x) => ({ jaw: x.chew.open, pulse: x.chew.pulse });
const fu = (x, t) => clamp((t - x.f0) / (x.f1 - x.f0));                       // the way through a framing
const lampAt = (view, F, t, o = {}) => { const [x, y, h] = V[view].lamp; return PR.lamp({ x, y, h, flick: F, t, ...o }); };

// ---------------------------------------------------------------- 1: "Grandma? What are you eating?"      FRAME 0
const DARK1 = { armStripes: 1, stripeW: 2.5, thin: 1.22 };      // forearms as in key n1
const into = (c) => `<ellipse transform="translate(${c[0]} ${c[1]}) rotate(${(c[3] ?? 90) - 90})" cy="-9" rx="${TL.n(c[2] * .8)}" ry="17" fill="${TL.mix(M.jacD, E.ink, .5)}"/>`;      // the arm goes up into the dark sleeve
function bed1(x, t) {
  const F = TR.flicker(t), R = TR.room("BED", { t, flick: F, breath: .5 + .5 * Math.sin(t * 1.6) });
  const g = GR.gran({ view: "BED", pose: "sit", ...jawOf(x), crumbs: 1, stripes: .25, lid: 0 });
  // both hands lie on the quilt's edge, one half over the other, and never move
  const hr = TH.reach({ x: 432, y: 1078, w: 104, dir: 24, hand: "R", side: "back", open: .62, spread: .35, claws: 0, stripes: .9, ...DARK1, from: g.at.cuffL, bend: .2 }), hl = TH.reach({ x: 590, y: 1074, w: 104, dir: 156, hand: "L", side: "back", open: .62, spread: .35, claws: 0, stripes: .9, ...DARK1, from: g.at.cuffR, bend: -.2 });
  const girl = P("girl", { ...who("BED", "girl"), t, pose: "lie", yaw: -30, roll: 22, expr: "stiff", look: [-.7, -.8], talk: x.talk("L01", t), cut: PP.EDGE.BED, clip: false, hands: { L: { at: [716, 1278] }, R: { at: [786, 1368] } } });
  const [gx, gy, gh] = V.BED.glass, L = lampAt("BED", F, t, { x: 912 }), G = PR.glass({ x: gx, y: gy, h: gh, tableY: null, shake: x.chew.pulse, t });
  const c = clamp((x.s - .24) / .55), crumb = c > 0 && c < 1 ? PR.crumbs({ x: g.at.lipR[0], y: g.at.lipR[1] + 8, w: 30, n: 4, seed: 3, u: c * c, h: 330, k: 11 }) : "";
  const lit = lift({ x: 600, y: 780, r: 460, a: .46 * F }) + lift({ x: 860, y: 1260, r: 300, a: .16 * F });      // the lamp reaches her face and the girl's
  return wrap(TP.push(lerp(1.09, 1.15, x.u), [790, 1010]), R.back + lift({ x: 860, y: 640, r: 620, a: .3 * F }) + g.svg + girl.svg + R.mid + hl.svg + hr.svg + into(g.at.cuffL) + into(g.at.cuffR) + girl.hands + crumb + R.front + G.svg + L.svg + R.light + lit + L.glow);
}

// ---------------------------------------------------------------- 2: the cheek stops. "Peanuts, darling."
function cheek2(x, t) {
  const q = x.cue, F = TR.flicker(t), R = TR.room("CHEEK", { t, flick: F }), e = ss(q.eye2, q.eye2 + .16, t), d = ss(q.eye2 + .1, q.eye2 + .42, t);
  const g = GR.gran({ view: "CHEEK", pose: "near", ...jawOf(x), crumbs: 1, lidR: .58 * e, look: [lerp(-.35, .9, d), lerp(0, 1, d)], talk: x.talk("L02", t) * .8 });
  return wrap(TP.push(lerp(1.02, 1.1, x.u), [700, 960]), R.back + g.svg + (R.mid ?? "") + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 3: "Grandma has no teeth."
function glass3(x, t) {
  const F = TR.flicker(t), R = TR.room("GLASS", { t, flick: F }), [gx, gy, gh] = V.GLASS.glass, L = lampAt("GLASS", F, t);
  const g = GR.gran({ view: "GLASS", pose: "near", ...jawOf(x), crumbs: 1 }), G = PR.glass({ x: gx, y: gy, h: gh, side: -1, tableY: V.GLASS.tableY - 260, shake: x.chew.pulse, t });
  return wrap(TP.push(lerp(1, 1.07, x.u), [540, 1240]), R.back + g.svg + (R.mid ?? "") + R.front + L.svg + G.svg + R.light + L.glow);
}

// ---------------------------------------------------------------- 4: the head comes round      5: "Where's my brother?" "Asleep, darling."
// low: 5B, the eye lies right behind the empty pillow; her hands and the bedside table are out of the frame
function pov(x, t, { g: go, press = 0, kid = "", z, low = false }) {
  const F = TR.flicker(t), R = TR.room("POV", { t, flick: F, flat: { press }, hide: ["pillow"] }), g = GR.gran({ view: "POV", pose: "back", stripes: .25, ...go }), L = low ? null : lampAt("POV", F, t);
  if (low) { const [px, py, pw, ph] = PIL5; return wrap(z, R.back + lift({ x: 860, y: 620, r: 620, a: .26 * F }) + g.svg + `<path d="${TL.smoothPath([[px - pw * .56, py - ph * .3], [px, py - ph * .66], [px + pw * .58, py - ph * .34], [px + pw * .62, py + ph * .5], [px, py + ph * .78], [px - pw * .6, py + ph * .56]], true)}" fill="${E.ink}" opacity=".42"/>` + pillow({ x: px, y: py, w: pw, h: ph, ang: -4, seed: 16, dent: [-.2, -.06, 1.1], press, lw: 6 }) + dent5 + lift({ x: px + 40, y: py, r: 380, a: .22 * F }) + kid + R.mid + R.light + lift({ x: 620, y: 900, r: 470, a: .3 * F })); }
  // one long hand rests on the sheet (the other is behind the table)
  const cuff = (c, s) => TH.reach({ x: c[0] + s * 8, y: 1352, w: 118, dir: 90 - s * 14, hand: s < 0 ? "L" : "R", side: "back", open: .8, spread: .8, claws: 0, stripes: .3, from: c, bend: s * .06 }).svg + `<ellipse cx="${c[0] - 2}" cy="${c[1] - 14}" rx="${c[2] * .8}" ry="24" fill="${TL.mix(M.jacD, E.ink, .5)}"/>`;      // its arm goes up into the dark sleeve
  return wrap(z, R.back + lift({ x: 900, y: 560, r: 620, a: .22 * F }) + g.svg + pillow({ x: 262, y: 1610, w: 420, h: 250, ang: -7, seed: 16, dent: [.05, 0, 1.05], lw: 6 }) + lift({ x: 330, y: 1560, r: 420, a: .2 * F }) + R.mid + cuff(g.at.cuffL, -1) + kid + R.front + L.svg + R.light + lift({ x: 640, y: 860, r: 460, a: .24 * F }) + L.glow);
}
const dent5 = `<path d="${TL.smoothPath([[272, 1362], [282, 1292], [340, 1240], [436, 1224], [530, 1238], [586, 1282], [520, 1272], [434, 1262], [356, 1292], [318, 1350], [322, 1424], [284, 1406]], true)}" fill="${TL.mix(M.pilD, E.ink, .45)}" opacity=".5"/>`;      // where his head lay: one hard shadow
const PIL5 = [490, 1345, 590, 330];      // the brother's pillow in 5B: x, y, w, h
// the head is already coming round at the first frame; vertebra by vertebra: five cracks with a catch between them, then a dead stop
const round4 = (t0, b, t) => { const v = (t - t0) / (b - t0), n = 5; if (v <= 0) return .47 + .3 * v; if (v >= 1) return 1; const q = v * n, i = Math.floor(q), f = q - i, e = ss(0, .62, f); return .47 + .53 * (.22 * v + .78 * (i + e) / n); };
function turn4(x, t) {
  const b = x.cue.turn4[1], s = x.cue.smile4, R = (q) => round4(x.t0, b, q), u = R(t), n5 = clamp((t - x.t0) / (b - x.t0)) * 5, jolt = n5 > 0 && n5 < 5 ? 3.2 * Math.sin(Math.PI * clamp((n5 % 1) / .62)) * (Math.floor(n5) % 2 ? -1 : 1) : 0;
  return pov(x, t, { z: TP.push(1.12 + .03 * x.u + .05 * ss(s, s + .2, t), [540, 800], -240 * GR.wayOf(u).x), g: { turn: u, roll: jolt, ...jawOf(x), cheek: 1 - ss(s - .06, s + .12, t), smile: ss(s, s + .2, t), lid: .2 * ss(b - .2, b + .1, t), look: [0, .8], lag: GR.lagOf((q) => { const w = GR.wayOf(R(q)); return [w.x * 440, w.y * 440]; }, t, 440) } });
}
function flat5(x, t) { return x.framing === "B" ? asleep5(x, t) : where5(x, t); }
function where5(x, t) {
  const p0 = x.cue.press5, inn = out(x.t0 - .1, p0 + .12, t), press = ss(p0 - .02, p0 + .2, t) - .35 * bump(t - p0 - .42, .16), sh = 1.6 * Math.sin(t * 47) * inn;
  const [kx, ky, kw] = V.POV.khand, hx = lerp(kx + 60, kx - 10, inn) + sh, hy = lerp(ky + 620, ky + 128, inn) + 16 * press;
  const kid = TH.kidHand({ who: "girl", x: hx, y: hy, w: kw * 1.15, dir: -100, side: "back", hand: "R", open: .95, spread: .8, from: [hx + 120, 2240], via: [hx + 50, hy + 420], sleeve: 0 }).svg;
  return pov(x, t, { press, kid, z: TP.push(lerp(1, 1.04, fu(x, t)), [540, 1010]), g: { turn: 1, ...jawOf(x), smile: 1, cheek: 0, lid: .2, look: [0, 1] } });
}
// 5B: behind the empty pillow. Her face hangs huge over it and sinks nearer; all the teeth stay until she has spoken, then the lips close over them and the cheek jumps out
function asleep5(x, t) {
  const u = fu(x, t), e = x.voEnd("L05"), shut = ss(e - .02, e + .1, t), ball = ss(e + .05, e + .15, t), sink = ss(0, 1, clamp(u * 1.08)), grab = ss(x.f0 + .15, x.f0 + 1.15, t), sh = 1.1 * Math.sin(t * 47);
  const [px, py] = PIL5, hx = px + 178 + sh - 16 * grab, hy = py + 52 + 10 * grab, kw = 118, c = [.12, .1, .12, .18].map((v, i) => lerp(v, .74 - .04 * i, ss(.12 * i, .55 + .12 * i, grab)));
  const kid = TH.kidHand({ who: "girl", x: hx, y: hy, w: kw, dir: -112, side: "back", hand: "R", curl: [...c, lerp(.1, .55, grab)], spread: lerp(.85, .3, grab), from: [hx + 210, 2140], via: [hx + 120, hy + 330], sleeve: 0 }).svg;
  // the cloth runs together under her fingers
  const T = [hx - 34, hy - 70], pull = [[-250, -52, 26], [-205, 28, 30], [-190, -108, 24], [-60, -128, 20], [96, -112, 20]].map(([dx, dy, w], i) => { const A = [T[0] + dx * .16, T[1] + dy * .16], B = [T[0] + dx * lerp(.3, 1, grab), T[1] + dy * lerp(.3, 1, grab)]; return fold([A, [lerp(A[0], B[0], .5) + 7 * (i % 2 ? 1 : -1), lerp(A[1], B[1], .5) + 9], B], w * grab, { side: i % 2 ? 1 : -1, c: M.pilD, l: M.pilL, a: .7, la: .9, ik: 5.5 * grab }); }).join("");
  return pov(x, t, { low: true, press: grab, kid: (grab > .03 ? pull : "") + kid, z: TP.push(lerp(1.5, 1.58, u), [540, 1010], 14, -70),
    g: { turn: 1, headBy: [lerp(.03, .0, sink), lerp(.02, .24, sink), lerp(1, 1.1, sink)], fine: .55, ...jawOf(x), smile: 1 - .95 * shut, cheek: 1.12 * ball, lid: .2 + .1 * ball, look: [0, 1], talk: x.talk("L05", t), lag: [0, -.35 * (1 - sink)] } });
}

// ---------------------------------------------------------------- 6: "Grandma went out to lock up the hens." On "Tiger" two ears stand up in the shadow
function shadow6(x, t) {
  const F = TR.flicker(t), e = x.cue.ears6, B = x.framing === "B", R = TR.room("SHADOW", { t, flick: F, breath: .5 + .5 * Math.sin(t * 1.6) }), [sx, sy, sk] = V.SHADOW.shadow;
  const sh = GR.shadow({ x: sx + 50, y: sy, k: sk, jaw: x.chew.open, pulse: x.chew.pulse, ears: [ss(e, e + .36, t), ss(e + .26, e + .62, t)] });
  const g = GR.gran({ view: "SHADOW", pose: "lean", ...jawOf(x), lid: 0, x: V.SHADOW.gran[0] + 80 }), up = ss(e + .5, e + .75, t), side = ss(x.t0 + .7, x.t0 + .95, t) * (1 - up);
  const girl = P("girl", { ...who("SHADOW", "girl"), t, pose: "lie", yaw: lerp(-4, -16, side + up), roll: 14, expr: { from: "wet", to: "up", u: up }, lookAbs: true, look: [lerp(0, -.5, side) - .7 * up, lerp(.05, -.8, side) - .6 * up], cut: PP.EDGE.SHADOW, clip: false, hands: { L: { at: [668, 1370] }, R: { at: [840, 1428] } } });
  const z = B ? TP.push(lerp(1.22, 1.3, fu(x, t)), [430, 880], 55, 60) : TP.push(lerp(1.02, 1.07, fu(x, t)), [700, 1000]);
  return wrap(z, R.back + lift({ x: 250, y: 520, r: 760, a: .62 * F }) + sh + g.svg + girl.svg + (R.mid ?? "") + girl.hands + (R.front ?? "") + R.light + lift({ x: 780, y: 1240, r: 330, a: .14 * F }));
}

// ---------------------------------------------------------------- 7: "Can I have one?"
function ask7(x, t) {
  const F = TR.flicker(t), q = x.cue, R = TR.room("ASK", { t, flick: F }), g = GR.gran({ view: "ASK", pose: "lean", ...jawOf(x), lid: 0 });
  const lk = ss(q.look7 - .1, q.look7 + .06, t), rc = out(q.reach7 - .06, q.reach7 + .45, t), sw = bump(t - q.look7 - .3, .1), [hx, hy] = V.ASK.khand, e = PP.EDGE.ASK, sh = 1.5 * Math.sin(t * 41) * rc;
  const girl = P("girl", { ...who("ASK", "girl"), y: V.ASK.girl[1] + 6 * sw, t, pose: "upHalf", yaw: lerp(4, -16, lk), pitch: lerp(9, -2, lk), roll: 5 - 4 * lk, expr: { from: "wet", to: "reach", u: lk }, lookAbs: true, look: l2([-.15, .9], [-.8, -.25], lk), blink: .9 * bump(t - q.look7 + .04, .09), talk: x.talk("L07", t) * .7, tremble: .3, cut: e, clip: false, noArms: true });
  // her open palm comes out from under the sheet: the arm is cut by the sheet's own edge
  const id = TL.uid("ed"), arm = rc > 0 ? TH.kidHand({ who: "girl", x: lerp(hx + 330, hx - 20, rc) + sh, y: lerp(hy - 190, hy - 50, rc), w: 138, dir: lerp(150, 176, rc), side: -14, hand: "L", curl: [0, 1, 2, 3, 4].map((i) => lerp(.7, .12 + .05 * i, ss(q.reach7 + .1, q.reach7 + .45, t))), cup: .9, from: [1010, 1190], via: [880, 1330], sleeve: 0 }).svg : "";
  const clip = `<clipPath id="${id}"><path d="${TL.smoothPath(e, false)}L1300 2100L-100 2100Z"/></clipPath><g clip-path="url(#${id})">${arm}<path d="${TL.smoothPath(e, false)}" fill="none" stroke="${E.ink}" stroke-width="13"/></g>`;
  return wrap(TP.push(lerp(1, 1.07, x.u), [470, 1080]), R.back + g.svg + girl.svg + (R.mid ?? "") + (arm ? clip : "") + (R.front ?? "") + R.light + lift({ x: 560, y: 1440, r: 340, a: .14 * F * rc }));
}

// ---------------------------------------------------------------- 8: "It was small. And still warm."
function nut8(x, t) {
  const F = TR.flicker(t), q = x.cue, R = TR.room("NUT", { t, flick: F }), L = lampAt("NUT", F, t), o = ss(q.open8[0], q.open8[1], t);
  const n = TC.nut8({ lay: clamp((t - x.t0 + .3) / (q.close8[0] - x.t0 + .25)), close: 1 - (1 - clamp((t - q.close8[0]) / (q.close8[1] - q.close8[0]))) ** 1.5, shade: ss(q.close8[0] + .1, q.close8[0] + .34, t) * (1 - ss(q.open8[0], q.open8[0] + .1, t)), away: ss(q.close8[1] + .02, q.open8[1] + .04, t), open: clamp((t - q.open8[0]) / (q.open8[1] - q.open8[0])) * (1 - .5 * ss(x.t1 - .42, x.t1 - .04, t)), t });
  return wrap(TP.push(lerp(1, 1.05, x.u) + .1 * ss(q.open8[0], q.open8[1] + .5, t), [500, 1190]), R.back + (R.mid ?? "") + (R.front ?? "") + L.svg + n.svg + R.light + lift({ x: 540, y: 1180, r: 460, a: (.12 + .2 * o) * F }) + L.glow);
}

// ---------------------------------------------------------------- 9: the other hand waits over the edge; he sits in the black under it
const BOY9 = [650, 1212, 300], SH9 = [556, 1470];      // head centre and size; the shoulder the arm grows out of
// the boy in the black under the bed, his whole arm (27B uses both)
export const arm9 = (w) => { const dx = w[0] - SH9[0], dy = w[1] - SH9[1], d = Math.hypot(dx, dy) || 1, off = Math.sqrt(Math.max(0, 330 ** 2 - (d / 2) ** 2)) * .5 + 14; return { from: SH9, via: [SH9[0] + dx * .5 + dy / d * off, SH9[1] + dy * .5 - dx / d * off] }; };
export function boy9(armSvg, near, t) {
  const [bx, by, bk] = BOY9;
  const boy = P("boy", { x: bx + 10 * (1 - near), y: by + 26 * (1 - near), k: bk, t, pose: "crouchFront", yaw: -10, pitch: -6, roll: -4, expr: "hush", lookAbs: true, look: [-.35, -.9], idle: 0, noArms: true, noLegs: true, log: false });
  // the black under the bed: at the rail's shadow line the sleeve goes into it, lower down it swallows everything; of his face only the edge of the hair and one eye come out of it
  const id = TL.uid("bl"), st = (o, v) => `<stop offset="${o}" stop-color="#fff" stop-opacity="${TL.n(v)}"/>`, side = `<radialGradient id="${id}r" gradientUnits="userSpaceOnUse" cx="${bx - 62}" cy="${by + 66}" r="215"><stop stop-color="${BLK9}" stop-opacity=".97"/><stop offset=".45" stop-color="${BLK9}" stop-opacity=".9"/><stop offset="1" stop-color="${BLK9}" stop-opacity="0"/></radialGradient><circle cx="${bx - 62}" cy="${by + 66}" r="215" fill="url(#${id}r)"/>`;
  const his = near > .01 || armSvg ? `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="936" x2="0" y2="1476">${st(0, .62)}${st(.5, .46)}${st(.8, .3)}${st(1, 0)}</linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-120" y="-100" width="1320" height="1580"><path d="M-120 -100H1200V936H-120Z" fill="#fff"/><path d="M-120 936H1200V1476H-120Z" fill="url(#${id})"/></mask><g mask="url(#${id}m)">${near > .01 ? `<g opacity="${TL.n(near)}">${boy.svg}${side}</g>` : ""}${armSvg}</g>` : "";
  return { his, boy };
}
function edge9(x, t) {
  const F = TR.flicker(t), q = x.cue, R = TR.room("EDGE", { t, flick: F }), up = clamp((t - q.up9[0]) / (q.up9[1] - q.up9[0] + .15));
  const sm = ss(q.hand9 - .1, q.nut9 - .06, t) * (1 - ss(q.nut9 + .08, q.nut9 + .74, t));
  const e = TC.edge9({ beckon: 1 - ss(q.hand9 + .1, q.hand9 + .3, t), small: sm, laid: t > q.nut9 ? 1 : 0, drop: ss(q.nut9, q.nut9 + .2, t), up, t, kidFrom: [492, 1400], arm: arm9 });
  const near = ss(q.hand9 - .02, q.hand9 + .3, t) * (1 - ss(q.nut9 + .3, q.nut9 + .8, t)), { his, boy } = boy9(e.boy, near, t);
  // the crunch above: shells rain down past the edge
  const [cx] = V.EDGE.ghand; let sh = ""; for (const [a, dx, s] of [[20.95, -130, 3], [21.12, -40, 8]]) { const u = (t - (q.up9[1] + a - 20.8)) / .62; if (u > 0 && u < 1.4) sh += PR.peanut({ x: cx + dx + 26 * u, y: 250 + 1700 * u * u, w: 92, ang: 40 * s + 260 * u, half: 1, seed: s }); }
  const c = (t - q.up9[1] - .15) / .5; if (c > 0 && c < 1) sh += PR.crumbs({ x: cx - 60, y: 300, w: 300, n: 8, seed: 6, u: c * c, h: 1330, k: 15 });
  const late = ss(q.nut9 + .56, q.nut9 + .72, t);      // the arm is gone: both eyes, bright, over everything
  return wrap(TP.push(lerp(1.02, 1.08, x.u), [480, 860]), R.back + (R.mid ?? "") + e.gran + his + sh + eyes9(x, t, boy, late) + (R.front ?? "") + R.light + lift({ x: 500, y: 760, r: 420, a: .16 * F }));
}
const BLK9 = "#05060b";
// who gave it to her? one eye beside the sleeve while the arm is up (late 0), both when it is gone (late 1); they look up, and blink
function eyes9(x, t, boy, late) {
  const o = ss(x.cue.hand9 + .02, x.cue.hand9 + .26, t) * (1 - .95 * bump(t - x.t1 + .2, .06)); if (o < .03) return "";
  const eye = ([cx, cy], r, w = 1) => { if (w * o < .03) return ""; const h = r * .92 * o * w, id = TL.uid("ey"), d = `M${TL.n(cx - r)} ${TL.n(cy + r * .1)}C${TL.n(cx - r * .7)} ${TL.n(cy - h)} ${TL.n(cx + r * .6)} ${TL.n(cy - h * 1.05)} ${TL.n(cx + r)} ${TL.n(cy - r * .02)}C${TL.n(cx + r * .6)} ${TL.n(cy + h * .85)} ${TL.n(cx - r * .7)} ${TL.n(cy + h * .85)} ${TL.n(cx - r)} ${TL.n(cy + r * .1)}Z`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${TL.mix(M.white, E.pool, .16)}" stroke="${E.ink}" stroke-width="7"/><g clip-path="url(#${id})"><ellipse cx="${TL.n(cx - 4)}" cy="${TL.n(cy - r * .34)}" rx="${r * .5}" ry="${r * .56}" fill="${E.iris}"/><ellipse cx="${TL.n(cx - 4)}" cy="${TL.n(cy - r * .36)}" rx="${r * .3}" ry="${r * .36}" fill="${E.pupil}"/><ellipse cx="${TL.n(cx + r * .14)}" cy="${TL.n(cy - r * .56)}" rx="${r * .13}" ry="${r * .15}" fill="${E.glint}"/></g>`; };
  return eye(boy.at.eyeL, 36, late) + eye(boy.at.eyeR, 36);
}

// ---------------------------------------------------------------- 10: there he is. The chewing stops, the claws come out
function under10(x, t) {
  const F = TR.flicker(t), q = x.cue, B = x.framing === "B", R = TR.room("UNDER", { t, flick: F, door: 1 }), [bx, by, br] = V.UNDER.bowl, up = ss(q.stop10 + .05, q.stop10 + .22, t), dn = ss(q.down10[0] + .1, q.down10[1], t), cl = [0, 1, 2, 3, 4].map((i) => { const a = q.claws10[0] + i * .1; return ss(a, a + .24, t); }), back = ss(q.claws10[0] + .1, q.claws10[0] + .5, t);
  const girl = P("girl", { ...who("UNDER", "girl"), x: V.UNDER.girl[0] - 20, t, pose: "hangHead", u: ss(q.hang10[0] - .12, q.hang10[1], t), yaw: lerp(-28, 18, dn), expr: "hangListen", lookAbs: true, look: l2(l2([-.8, .5], [-.1, -.95], up), [.9, .75], dn), sway: .06 * Math.sin((t - q.hang10[1]) * 6) * Math.exp(-Math.max(0, t - q.hang10[1]) * 2) });
  const boy = P("boy", { ...who("UNDER", "boy"), t, pose: "crouch", yaw: 72, pitch: lerp(-4, -14, up) + 8 * dn, back: .7 * back, expr: { from: "hush", to: "leanBack", u: ss(q.down10[1] - .1, q.claws10[0] + .2, t) }, lookAbs: true, look: l2(l2([.8, -.35], [.35, -1], up), [.95, -.1], dn), bowl: V.UNDER.bowl, tremble: .7 * back,
    hands: { R: { at: [362 - 26 * back, 1092], pose: "point", aim: [-.1, -1, 0], z: .5, el: [345, 1330, .55], top: true, touch: { id: "boy" } } } });
  const b = PR.bowl({ x: bx, y: by, r: br, view: "side", n: 10 }), f = t > q.down10[0] - .06 ? TC.feed({ view: "UNDER", at: [880, 960, 190], u: clamp((t - q.down10[0] + .06) / (q.down10[1] - q.down10[0] + .06)), claws: cl, t }).svg : "";
  const z = B ? TP.push(lerp(1.33, 1.42, fu(x, t)), [600, 900], 0, 40) : TP.push(lerp(1, 1.05, fu(x, t)), [450, 950]);
  return wrap(z, R.back + girl.svg + girl.hands + f + (R.mid ?? "") + boy.back + boy.front + b.svg + boy.hands + (R.front ?? "") + R.light + lift({ x: 640, y: 960, r: 460, a: .14 * F }));
}

// ---------------------------------------------------------------- 11: the rule
function rule11(x, t) {
  const F = TR.flicker(t), q = x.cue, R = TR.room("BOYF", { t, flick: F }), tk = q.take11, ci = q.clawsin11, has = t >= tk + .1, N = [676, 1296], j = 1 - ss(tk, tk + .2, t);
  const cl = 1 - ss(ci, ci + .3, t), low = ss(tk + .28, tk + .75, t), sigh = ss(ci + .5, ci + .85, t), tr = [3.5 * j * Math.sin(t * 43), 3 * j * Math.sin(t * 57 + 1)], h = [N[0] + tr[0] - 40 * low, N[1] + tr[1] + 290 * low];
  const boy = P("boy", { ...who("BOYF", "boy"), x: 372, y: V.BOYF.boy[1] - 10 * bump(t - ci - .5, .3) + 12 * sigh, t, pose: "crouchFront", yaw: lerp(8, 3, sigh), pitch: 5 * sigh, expr: { from: "rule", to: "calm", u: sigh }, talk: x.talk("L09", t), lookAbs: true, look: l2(l2([.95, -.12], [.75, .6], ss(tk - .3, tk, t) * (1 - ss(ci, ci + .2, t))), [.35, .8], sigh), blink: .95 * bump(t - ci - .55, .12), sweat: .6 * ss(x.t0 + .4, x.t0 + 1.4, t), tremble: .5 * j,
    hands: { R: { at: h, pose: "open", to: "pinch", u: 1 - low, aim: [.25, -.95, .3], z: .6, el: [730, 1650, .3] } } });
  const nut = has ? "" : PR.peanut({ x: h[0] + 4, y: h[1] - 40, w: 136, ang: 74, seed: 4 });
  const f = TC.feed({ view: "BOYF", at: [1012, 1100, 200], to: [h[0] + 4 * j, (has ? N[1] : h[1]) - 40].map((v, i) => (has ? [N[0], N[1] - 40][i] : v)), claws: [cl, cl, cl, cl, cl], take: clamp((t - tk + .5) / .6), has, up: clamp((t - ci - .1) / .55), t, nutW: 128 }).svg;
  // every bite above shakes dust out of the slats
  let d = ""; for (const [i, b] of [ci + .543, ci + .943].entries()) { const u = (t - b) / .7; if (u > 0 && u < 1) d += PR.crumbs({ x: 760 - 330 * i, y: 520, w: 260, n: 8, seed: 11 + i, u: u * u, h: 1000, k: 12 }); }
  return wrap(TP.push(lerp(1, 1.09, x.u), [560, 1080], 0, 5 * bump(t - ci - .57, .07)), R.back + d + boy.back + boy.front + (R.mid ?? "") + nut + boy.hands + f + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 12: "Nine left."
function bowl12(x, t) {
  const F = TR.flicker(t), q = x.cue, R = TR.room("BOWL", { t, flick: F }), [bx, by, br] = V.BOWL.bowl, c = x.chew.since, jump = c < .24 ? Math.sin(Math.PI * clamp(c / .24)) * .8 : 0;
  const b = PR.bowl({ x: bx, y: by, r: br, view: "top", n: 9, jump }), p = (i) => b.at(i).slice(0, 2), T = [q.count12 - .2, q.count12 - .02, q.count12 + .18], s1 = ss(T[0] + .05, T[1] - .02, t), s2 = ss(T[1] + .06, T[2] - .02, t);
  // six, seven, eight, nine: his finger leaves the last one, so that all nine lie open; then his hand pulls the bowl to him
  const to = l2(l2(p(6), p(7), s1), p(8), s2), hop = Math.sin(Math.PI * s1) + Math.sin(Math.PI * s2), off = ss(T[2] - .02, T[2] + .44, t), f = off < 1 ? TC.finger12({ to: [to[0] - 420 * off, to[1] - 34 * hop + 800 * off], press: 1 - clamp(hop) - off, t }).svg : "";
  const g = ss(x.t1 - .52, x.t1 - .3, t), pull = 80 * ss(x.t1 - .3, x.t1 + .06, t), rim = [bx + br * .84, by + br * .5];
  const hand = g > 0 ? TH.kidHand({ who: "boy", x: lerp(1010, rim[0] + 50, g), y: lerp(2060, rim[1] + 66, g) + pull, w: 190, dir: -122, side: "back", hand: "L", open: .55, spread: .5, from: [1030, 2300 + pull], sleeve: .5 }).svg : "";
  return wrap(TP.push(lerp(1, 1.08, x.u), [540, 1080]), R.back + (R.mid ?? "") + knees(t) + `<g transform="translate(0 ${TL.n(pull)})">${b.svg}</g>` + f + hand + (R.front ?? "") + R.light);
}
// his knees at the lower edge
const knees = () => { const k = (x, s) => { const d = TL.smoothPath([[x - 210 * s, 2060], [x - 225 * s, 1840], [x - 150 * s, 1690], [x - 10 * s, 1640], [x + 130 * s, 1690], [x + 175 * s, 1830], [x + 150 * s, 2060]], true), id = TL.uid("kn"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${M.pyj}" stroke="${E.ink}" stroke-width="15" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="${TL.smoothPath([[x - 260, 2060], [x - 250, 1660], [x - 120, 1700], [x - 90, 1850], [x - 130, 2060]], true)}" fill="${M.pyjS}"/><path d="${TL.smoothPath([[x - 30, 1672], [x + 70, 1700], [x + 118, 1780]], false)}" fill="none" stroke="${M.pyjL}" stroke-width="20" stroke-linecap="round"/></g><path d="${TL.smoothPath([[x - 60 * s, 1900], [x + 10 * s, 1850], [x + 90 * s, 1870]], false)}" fill="none" stroke="${E.ink}" stroke-width="7" stroke-linecap="round"/>`; }; return k(210, 1) + k(890, -1); };

const SHOT = { 1: bed1, 2: cheek2, 3: glass3, 4: turn4, 5: flat5, 6: shadow6, 7: ask7, 8: nut8, 9: edge9, 10: under10, 11: rule11, 12: bowl12 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }
