// What are you eating, Grandma?: shots 13-26 (SB, 26 Dec 2026): the boy alone under the bed. Full pictures and their movement.
// ============================== USAGE ==============================
//   Contract: HAS, draw(shot, t, x) -> svg body (S0-scenes.md). Every time hangs on the kit's cues, words, framings and x.t1; nothing is typed as a board time.
//   stage(view, x, {...}) = one picture under the bed or from the front, in the room's draw order. tailTo() = the tail as it comes over the bed's edge to his ankle (he wears it from 13 on).
// ===================================================================
import * as TL from "./legend-tg-look.mjs";
import * as TP from "./legend-tg-plan.mjs";
import * as TR from "./legend-tg-room.mjs";
import * as PR from "./legend-tg-props.mjs";
import * as PP from "./legend-tg-people.mjs";
import * as GR from "./folklore/cast/tg-gran.mjs";
import * as TH from "./folklore/cast/tg-hands.mjs";
import * as TC from "./folklore/cast/tg-closeups.mjs";
import { tail } from "./folklore/cast/tg-tail.mjs";
export const HAS = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
const { clamp, lerp } = TL, V = TP.VIEWS, P = PP.person, f1 = TL.n;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const lin = (a, b, v) => clamp((v - a) / (b - a));
const fast = (a, b, v) => 1 - (1 - lin(a, b, v)) ** 3;                              // off at once, then settles
const hit = (v, d = 9, w = 38) => (v <= 0 ? 0 : Math.exp(-d * v) * Math.sin(w * v));   // a blow that rings out
const hump = (a, b, v) => Math.sin(Math.PI * lin(a, b, v));
const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const wrap = (z, s) => `<g transform="${z}">${s}</g>`;
const spot = (view, who) => { const [x, y, k] = V[view][who]; return { x, y, k }; };
const jaw = (x) => ({ jaw: x.chew.open, pulse: x.chew.pulse });
const clipTo = (box, s) => { const id = TL.uid("bx"), [a, b, c, d] = box; return `<clipPath id="${id}"><rect x="${f1(a)}" y="${f1(b)}" width="${f1(c)}" height="${f1(d)}"/></clipPath><g clip-path="url(#${id})"><g opacity=".999">${s}</g></g>`; };   // .999 = one layer, so that no ink shines through at the cut
const bowlSide = (view, n, o = {}) => { const [x, y, r] = V[view].bowl; return PR.bowl({ x, y, r, view: "side", n, ...o }); };
// a warm or cold pool of light on the thing that matters
const pool = ([x, y, rx, ry, a], c = TL.E.pool) => { const id = TL.uid("po"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".55" stop-color="${c}" stop-opacity="${f1(a * 45) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };

// one picture under the bed: room, what hangs from the bed, rail, floor things, the boy, his bowl, hands, her hand
function stage(view, x, o) {
  const t = x.t0 + x.s, R = TR.room(view, { t, flick: TR.flicker(t), ...(o.room ?? {}) }), b = o.boy, B = o.bowl, T = o.tail;
  if (o.low) return wrap(o.z ?? "scale(1)", R.back + (o.floor ?? "") + b.back + b.front + (R.mid ?? "") + (o.tailF ?? "") + b.hands + (o.over ?? "") + (R.front ?? "") + (o.pool ? pool(o.pool) : "") + (R.light ?? ""));   // from the front: he sits behind rail and hem
  return wrap(o.z ?? "scale(1)", R.back + (o.hang ?? "") + (T ? T.back : "") + (R.mid ?? "") + (o.floor ?? "") + (b ? b.back + b.front : "") + (T ? T.front : "") + (B ? B.back + B.nuts + (o.inBowl ?? "") + B.front : "") + (b ? b.hands : "") + (o.over ?? "") + (R.front ?? "") + (o.pool ? pool(o.pool) : "") + (R.light ?? "") + (o.top ?? ""));
}
// the tail from the bed's edge: behind his back out of the picture, back in along the boards, over his ankle; the tip lies there, contented
function tailTo(boy, t, o = {}) {
  const q = o.at ?? boy.at.ankleL, a = [q[0], q[1] + 36], w = o.w ?? 66, x0 = o.x0 ?? 62, sway = 8 * Math.sin(t * 1.1), k = w / 66;
  const T = tail({ pts: [[x0 + 14, 300], [x0 - 10 + sway, 700], [x0 - 30 - sway, 1050], [-120, 1330], [-150, a[1] - 160], [-40, a[1] - 22], [a[0] + 34 * k, a[1] + 2], [a[0] + 130 * k, a[1] + 62 * k], [a[0] + 250 * k, a[1] + 72 * k], [a[0] + 350 * k, a[1] + 40 * k]], w, tip: .3 + .3 * Math.sin(t * 1.6), tipSide: -1, wave: 4, t });
  const id = TL.uid("tw"); return { back: `<g id="${id}">${T.svg}</g>`, front: a[1] > 1840 ? "" : clipTo([-200, 1360, 1500, 700], `<use href="#${id}"/>`), at: T.at };
}
// from the front (BOYF): it hangs over the bed's edge at the right and goes down to his ankle below the picture
const tailF = (t, bulge = 0) => tail({ pts: [[930, -140], [958, 240], [936, 640], [968, 1050], [1006 + 8 * Math.sin(t * 1.2), 1450], [960, 1800], [820, 2060]], w: 84, tip: 0, wave: 5, squeeze: bulge, t }).svg;
// his two knees at the lower edge when we look down with him
function knees(t) {
  const c = TL.M, b = 3 * Math.sin(t * 1.9), one = (g) => { const X = (v) => 540 + g * v, k = PR.C([[X(196), 2080], [X(212), 1830], [X(270), 1700 + b], [X(400), 1636 + b], [X(530), 1650 + b], [X(690), 1730], [X(700), 2080]]), hi = PR.C([[X(258), 1760], [X(330), 1684 + b], [X(440), 1656 + b], [X(545), 1672 + b], [X(440), 1690 + b], [X(330), 1730]]), sh = PR.C([[X(190), 2080], [X(220), 1840], [X(280), 1790], [X(300), 1900], [X(400), 2080]]);
    return PR.form(k, c.pyj, 8, PR.fill(g > 0 ? sh : PR.C([[X(700), 2080], [X(700), 1700], [X(560), 1690], [X(600), 1850], [X(520), 2080]]), c.pyjS, .8) + PR.fill(hi, c.pyjL, .75) + PR.line(PR.O([[X(420), 1700 + b], [X(470), 1770], [X(455), 1880]]), TL.E.ink, 5, .75) + PR.line(PR.O([[X(330), 1770], [X(380), 1840], [X(372), 1960]]), TL.E.ink, 4, .6), 21 + g); };
  return PR.fill(PR.oval(200, 1720, 270, 60) + PR.oval(880, 1720, 270, 60), TL.E.ink, .4) + one(-1) + one(1);
}
// the thread in depth: w0 near the lens .. w1 far away (or the other way round); pts = many points, near end first
const deep = (pts, w0, w1, { shadow = 1 } = {}) => {
  const N = pts.length - 1, w = (i) => lerp(w0, w1, i / N), dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, D = pts.map((_, i) => dir(i));
  const band = (k, dx = 0, dy = 0) => { const L = [], R = []; pts.forEach(([x, y], i) => { const q = w(i) * k / 2, X = x + dx * w(i), Y = y + dy * w(i); L.push([X - D[i][1] * q, Y + D[i][0] * q]); R.push([X + D[i][1] * q, Y - D[i][0] * q]); }); return PR.P([...L, ...R.reverse()]); };
  let tw = "", d = 0, nx = 0; for (let i = 0; i < N; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); while (nx < d + l) { const u = (nx - d) / l, q = w(i + u), [x, y] = l2(pts[i], pts[i + 1], u), [a, b] = D[i], e = (p, n) => [x + (a * p - b * n) * q, y + (b * p + a * n) * q]; tw += PR.P([e(-.62, .26), e(.3, -.1), e(.62, -.3), e(-.3, .04)]); nx += 1.9 * q; } d += l; }
  return PR.fill(band(1.1, -.55, .85), TL.E.ink, .42 * shadow) + PR.fill(band(1.55), TL.E.ink) + PR.fill(band(1.05), TL.M.threadD) + PR.fill(band(.8, .08, .1), TL.M.thread) + PR.fill(tw, TL.M.threadL, .95);
};
// a soft line through few points, as many points
const soft = (P, m = 8) => { const g = (i) => P[clamp(i, 0, P.length - 1)], c = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3), out = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < m; j++) out.push([0, 1].map((q) => c(g(i - 1)[q], g(i)[q], g(i + 1)[q], g(i + 2)[q], j / m))); return [...out, P[P.length - 1]]; };
// the thread as it lies on the boards beside the bowl (20, 26B): alive while she is outside, dead afterwards
const threadBy = (t, live) => PR.thread({ pts: [[1210, 330], [1010, 420 + 5 * live * Math.sin(t * 9)], [960, 560], [1040, 690 + 6 * live * Math.sin(t * 11)], [1030, 850], [1210, 930]], w: 13, t });

// ---------------------------------------------------------------- 13: A he crawls to her hand | B the tail
function s13(x, t) {
  if (x.framing === "B") {
    const c = x.cue.snap13, u = t - c, pre = lerp(.34, .6, lin(x.f0, c - .02, t)), snap = u < -.02 ? pre : .6 + .4 * lin(-.02, .115, u), v = u - .115, drag = fast(0, .3, v), jerk = hit(v, 7, 40);
    const [fx, fy, fl] = V.ANKLE.foot, R = TR.room("ANKLE", { t, flick: TR.flicker(t) });
    const a = TC.ankle({ snap, tighten: .55 * ss(.02, .22, v) + .1 * jerk, tip: .6 * ss(.2, .8, v), t, foot: { at: [fx - 60 + 60 * ss(x.f0, c, t) + 46 * drag, fy - 34 * drag - 10 * jerk, fl] } });
    return wrap(TP.push(1.02 + .05 * drag + .02 * x.u, [470, 1200], 14 * jerk, 9 * hit(v, 8, 52)), R.back + (R.mid ?? "") + a.svg + (R.front ?? "") + pool([520, 1260, 620, 420, .16]) + R.light);
  }
  const u = x.s / (x.f1 - x.f0), go = ss(-.15, 1, u), g = spot("UNDER", "girl"), reachG = [640 - 34 * go, 1050 + 40 * go];
  const girl = P("girl", { ...g, x: g.x + 70, y: g.y + 24 * go, t, pose: "hangHead", yaw: -30, expr: "hangListen", look: [-.6, .5], arm: "L", reach: reachG });
  const boy = P("boy", { x: 300 + 130 * go, y: 1120 - 16 * go, k: 330, t: t * 1.2, blink: 0, pose: "crawl", yaw: 58, pitch: -6 * go, expr: "crawl", look: [.6, -.6] });
  return stage("UNDER", x, { z: TP.push(1.02 + .05 * u, [470, 1040]), hang: girl.svg + girl.hands, bowl: bowlSide("UNDER", 9, { x: 250, y: 1590 }), boy, top: "" });
}

// ---------------------------------------------------------------- 14: he bites the tail; she feels nothing
const GAPE = { name: "biteHard", shut: 0, open: .8, crs: 0, clen: 0, puff: 0, cheek: .25, mo: .235, mw: 1.55, tr: 0, kn: 1.2 }, BITTEN = { name: "biteHard", clen: 0, arc: .5, bi: -.04, bo: .004, kn: 2, puff: 1.7, cheek: .9, mo: .15, mw: 1.55 }, NOTHING = { name: "listen", clen: 0, puff: .9, mo: .15, mw: 1.55, te: 1, open: 1.3, low: -.05, bi: .05, bo: .034, ba: .02, lx: .25, ly: -1, iris: .86, bl: 1.2 };
function s14(x, t) {
  const b0 = x.cue.bite14, sp = x.cue.spit14, eo = b0 + .52, rise = ss(x.t0 + .03, b0 - .03, t), gape = ss(x.t0 - .16, x.t0 + .07, t), bite = ss(b0 - .035, b0 + .035, t), up = ss(eo, eo + .16, t), off = ss(sp - .24, sp - .03, t), hold = bite * (1 - off), B = spot("BOYF", "boy"), k = B.k, wipe = ss(sp + .3, sp + .45, t);
  const yank = hold * Math.sin(2 * Math.PI * lin(b0 + .1, b0 + .46, t)), yaw = lerp(2, 8, up) + 4 * off + 15 * yank, pitch = lerp(lerp(3, 8, bite), -13, up * (1 - ss(sp - .06, sp + .05, t))) + 10 * hump(sp - .04, sp + .3, t), lo = .36 * (1 - rise) + .62 * off;
  const mx = B.x + .37 * k * Math.sin(yaw * Math.PI / 180), my = B.y + (.342 + .3 * Math.sin(pitch * Math.PI / 180)) * k, wide = lerp(.44, .56, bite) - .13 * off, hx = lerp(mx, B.x, .55), hy = lerp(my, B.y + .33 * k, off) + lo * k, L = [hx - wide * k, hy - 12 * yank], Rr = [hx + wide * k, hy + 12 * yank];
  const el = (g) => [B.x + g * .62 * k, B.y + (1.22 + .1 * off) * k, .45];
  const ex = t < eo ? { from: { from: "listen", to: GAPE, u: gape }, to: BITTEN, u: bite } : t < sp - .06 ? { from: { from: BITTEN, to: NOTHING, u: up }, to: "listen", u: ss(sp - .26, sp - .1, t) } : { from: "listen", to: "spit", u: ss(sp - .05, sp + .05, t) };
  const boy = P("boy", { ...B, x: B.x + 5 * yank, y: B.y + 8 * bite * (1 - up), t, pose: "biteTail", yaw, bodyYaw: 3 * yank, roll: -7 * yank, pitch, expr: ex, blink: hump(eo + .3, eo + .4, t), tremble: hold * (1 - up) * .7,
    hands: { L: { at: L, el: el(-1) }, R: wipe > 0 ? { at: l2(Rr, [boyMouth(B)[0] + 40, boyMouth(B)[1] + 30], wipe), pose: "hold", to: "fist", u: wipe, aim: [-.7, -.6, .2], z: .55, el: l2(el(1), [B.x + .85 * k, B.y + 1.0 * k], wipe).concat(.4) } : { at: Rr, el: el(1) } } });
  const m = boy.at.mouth, inM = 1 - Math.min(1, lo / .1), c = [m[0], m[1] + .012 * k], mid = l2([(L[0] + Rr[0]) / 2, hy + 40 * off], c, inM), F = x.chew.pulse * 6, tip = [770 + 18 * Math.sin(t * 1.3), 1600 + 24 * Math.sin(t * 1.7)];
  const T = tail({ pts: [[815, -140], [826, 300], [812, 640], [786, 930 + F], [Rr[0] + 58 + 10 * wipe, hy - 44 + 30 * wipe], [Rr[0] - 6 * wipe, hy + 2 + 150 * wipe], [mid[0], mid[1] + 100 * wipe], [L[0], hy + 2], [L[0] - 80, hy + 110], [30, 1660], [150, 1960], [480, 2060], [700, 1900], [730, 1720], tip], w: 68, tip: .35 + .3 * Math.sin(t * 1.9), tipSide: 1, wave: 0, t });
  const R = TR.room("BOYF", { t, flick: TR.flicker(t) }), j = hit(t - b0, 6, 50), sq = bite * (1 - up);
  return wrap(TP.push(1.33 + .06 * bite + .02 * x.u, [430, 1060], 90 + 3 * j, -130 + 9 * j), R.back + boy.back + boy.front + squeeze(boy.at, k, sq) + (R.mid ?? "") + T.svg + jaws(c, k, -7 * yank, inM > .5 ? Math.max(.12 * gape, bite) * (1 - ss(0, .3, off)) : 0, yaw) + boy.hands + hairs(m, t - sp) + (R.front ?? "") + R.light);
}
// eyes pressed shut with all his strength: folds that run away from both corners of each eye
const squeeze = (at, k, u) => u < .02 ? "" : [[at.eyeL, -1], [at.eyeR, 1]].map(([[a, b], g]) => [[.098, -.014, .135, -.042], [.102, .006, .142, .004], [.096, .026, .134, .05], [-.1, -.012, -.135, -.045], [-.104, .012, -.142, .02]].map(([p, q, v, w]) => PR.fill(PR.taperLine([[a + g * p * k, b + q * k], [a + g * (p + v) / 2 * k, b + (q + w) / 2 * k + 3], [a + g * lerp(p, v, u) * k, b + lerp(q, w, u) * k]], 6.5, .9, .1), TL.mix(TL.M.skinS, TL.E.ink, .72), u)).join("")).join("");
// his teeth lie OVER the tail while he bites: lip, a row of small white teeth, the fur dents under every one and stands up at the corners of the mouth. c = middle of the mouth, u 0 = just touching .. 1 = as deep as they go
function jaws([x, y], k, roll, u, yaw) {
  if (u <= .01) return ""; const E = TL.E, M = TL.M, X = (v) => x + v * k, Y = (v) => y + v * k, W = .118, n = 6, lift = lerp(.03, 0, u); let s = "";
  for (const g of [-1, 1]) { const lip = (v) => g * (lerp(.082, .07, u) + lift) * (1 - .42 * Math.abs(v) ** 2.4), len = (g < 0 ? .052 : .042); let teeth = "", dent = "", fur = "";
    for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, m = (a + b) / 2, l = len * (1 - .3 * m * m) * (i === 3 && g < 0 ? .86 : 1), q = (v) => X(v * W + .008 * yaw / 15), e = [[q(a) + 1, Y(lip(a))], [q(b) - 1, Y(lip(b))], [q(b) - 2, Y(lip(m) - g * l * .72)], [q(m), Y(lip(m) - g * l)], [q(a) + 2, Y(lip(m) - g * l * .72)]];
      teeth += PR.C(e, true, .3); dent += PR.C([[q(a) - 3, Y(lip(m) - g * l * .5)], [q(m), Y(lip(m) - g * (l + .02))], [q(b) + 3, Y(lip(m) - g * l * .5)], [q(m), Y(lip(m))]]); }
    for (const h of [-1, 1]) for (let i = 0; i < 4; i++) { const p = [X(h * (W + .012 + .017 * i)), Y(g * .066)], d = [h * (.012 - .006 * i), g * (.034 - .006 * i)]; fur += PR.P([[p[0] - 6, p[1]], [p[0] + d[0] * k * u, p[1] + d[1] * k * u], [p[0] + 6, p[1]]]); }
    const L = Array.from({ length: 9 }, (_, i) => { const v = -1.06 + 2.12 * i / 8; return [X(v * W + .008 * yaw / 15), Y(lip(v) + g * .006)]; }), skin = PR.C([...L, ...L.slice().reverse().map(([a, b], i) => [a, b + g * .03 * k * Math.sin(Math.PI * i / 8)])], true, .45);
    s += PR.fill(fur, M.tl, u) + PR.line(fur, E.ink, 2.4, u) + PR.fill(dent, E.ink, .8 * u) + PR.fill(teeth, E.ink) + PR.line(teeth, E.ink, 5) + PR.fill(teeth, M.white) + PR.fill(skin, TL.mix(M.lip, M.skin, .45)) + PR.line(PR.O(L), E.ink, 6.5) + PR.line(PR.O(L.slice(1, 8).map(([a, b]) => [a, b + g * .034 * k])), TL.mix(M.skinS, E.ink, .5), 3, .6); }
  return wrap(`rotate(${f1(roll)} ${f1(x)} ${f1(y)})`, s);
}
const boyMouth = (B) => [B.x, B.y + .3 * B.k];
// orange hairs he spits out: they fly, turn, sink
const hairs = (m, v) => v <= 0 ? "" : Array.from({ length: 11 }, (_, i) => { const h = TL.hash(i * 3.7), g = TL.hash(i * 9.1), q = Math.max(0, v - i * .012), e = 1 - Math.exp(-q * 5), X = m[0] + (30 + 190 * h) * e * (g > .3 ? 1 : -.7), Y = m[1] + 24 + 70 * (g - .4) * e + 260 * q * q, a = i * 1.3 + q * 5 * (h - .5), l = 17 + 16 * g, dx = Math.cos(a) * l, dy = Math.sin(a) * l, d = `M${f1(X - dx)} ${f1(Y - dy)}q${f1(dx - dy * .5)} ${f1(dy + dx * .5)} ${f1(2 * dx)} ${f1(2 * dy)}`; return `<path d="${d}" fill="none" stroke="${TL.E.ink}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${i % 4 ? TL.M.tlL : TL.M.tk}" stroke-width="5" stroke-linecap="round"/>`; }).join("");

// ---------------------------------------------------------------- 15: two faces, the hand between them: 9 -> 8
function s15(x, t) {
  const [a, b] = x.cue.take15, had = t >= a, lean = ss(a - .7, a - .15, t), fol = ss(b - .15, b + .3, t), n = had ? 8 : 9, bw = bowlSide("TWO", n), nut = bowlSide("TWO", 9).at(8), G = spot("TWO", "girl"), B = spot("TWO", "boy");
  const girl = P("girl", { ...G, x: G.x + 44 + 34 * lean, y: G.y - 8 + 10 * Math.sin(x.s * 1.3), t, pose: "hangHead", yaw: lerp(-32, -18, lean), expr: "hangListen", talk: x.talk("L12", t), look: [lerp(-.7, -.5, lean), lerp(.2, lerp(.7, -.9, fol), lean)] });
  const boy = P("boy", { ...B, x: B.x - 26 * lean, t, pose: "crouch", yaw: 72 - 6 * lean, pitch: lerp(-2, lerp(8, -14, fol), lean), back: .5 * lean, expr: { from: "calm", to: "hush", u: lean }, blink: 0, look: [.4, lerp(-.3, lerp(.5, -.9, fol), lean)], bowl: V.TWO.bowl });
  const H = t > a - 1.16 && t < b + .22 ? TC.feed({ view: "TWO", at: [560, 700, 200], u: lin(a - 1.15, a - .42, t), take: lin(a - .74, a - .02, t), has: had, nut: { ang: nut[3], seed: PR.NUTSEED + 8 }, nutW: nut[2], up: lin(a + .06, b + .2, t), to: nut.slice(0, 2), t }) : null;
  return stage("TWO", x, { z: TP.push(1.0 + .05 * x.u, [560, 960]), hang: girl.svg + girl.hands, tail: tailTo(boy, t, { w: 74, x0: 40 }), boy, bowl: bw, over: H ? clipTo([-200, V.TWO.rail[1] - 4, 1500, 1900], H.svg) : "" });   // her arm comes over the edge from outside: it goes behind the rail
}

// ---------------------------------------------------------------- 16: one foot on the floor, the big hand
function s16(x, t) {
  const c = x.cue.grab16, up = fast(x.t0 - .06, x.cue.foot16 + .2, t), g = t - c, held = ss(-.02, .1, g), jerk = hit(g, 7, 34), head = ss(c + .38, c + .95, t), G = spot("BEDOUT", "girl"), W = V.BEDOUT.wrist, R = TR.room("BEDOUT", { t, flick: TR.flicker(t), breath: .5 + .5 * Math.sin(t * 1.6) });
  const w = l2([W[0] + 60, W[1] - 10 + 10 * Math.sin(x.s * 3)], [W[0] - 14 * held - 6 * jerk, W[1] - 8 * held], ss(-.3, .02, g));
  const gr = GR.gran({ view: "BEDOUT", pose: "lean", ...jaw(x), yaw: 30 * head, pitch: 7 * head, roll: 5 * head, lid: .42 * ss(c + .3, c + .5, t), look: [1, .55], stripes: .4 });
  const girl = P("girl", { ...G, x: G.x + 120 * (1 - up) - 10 * held - 5 * jerk, y: G.y + 60 * (1 - up) + 4 * jerk, t, pose: "edge", yaw: lerp(-30, -46, ss(0, .25, g)), roll: lerp(3, -5, held), expr: { from: { name: "brave", open: 1.36, low: -.1, bi: .042, bo: .004, kn: .55, iris: .8, te: .4, tr: .25, bl: .5, hold: 1 }, to: "caught", u: ss(.02, .16, g) }, blink: 0, talk: x.talk("L13", t), look: g > .05 ? [-.7, lerp(.6, -.2, head)] : [-.4, -.2], wrist: w });
  const rest = [372, 1246 + 4 * Math.sin(t * 1.6)], H = TC.wristGrab({ u: lin(-.34, .05, g), at: l2(rest, [w[0] + 40, w[1] + 4], ss(-.36, .02, g)), from: gr.at.cuffL, t });   // it lies on the quilt all the time, then it is there
  return wrap(TP.push(1 + .05 * ss(0, 1.1, g) + .02 * x.u, [560, 1000], 5 * jerk), R.back + gr.svg + (R.mid ?? "") + (H?.back ?? "") + girl.svg + (H?.front ?? "") + (R.front ?? "") + pool([460, 780, 600, 560, .17]) + R.light);
}

// ---------------------------------------------------------------- 17: A the thread | B the tail tightens
function s17(x, t) {
  if (x.framing === "B") {
    const c = x.cue.tight17, u = ss(c - .02, c + .32, t), j = hit(t - c, 6, 34), [fx, fy, fl] = V.ANKLE.foot, R = TR.room("ANKLE", { t, flick: TR.flicker(t) });
    const a = TC.ankle({ tighten: clamp(u + .12 * j), tip: .35 + .55 * ss(c + .1, c + .9, t), t, foot: { at: [fx + 5 * j, fy - 8 * u, fl] } });
    return wrap(TP.push(1.06 + .05 * (t - x.f0) + .05 * u, [450, 1180], 4 * j, 6 * j), R.back + (R.mid ?? "") + a.svg + (R.front ?? "") + pool([500, 1220, 620, 420, .16]) + R.light);
  }
  const [a, b] = x.cue.wind17, R = TR.room("THREAD", { t, flick: TR.flicker(t) }), T = TC.thread17({ wind: lin(a, b, t), bow: lin(b + .03, b + .75, t), t }), u = (t - x.f0) / (x.f1 - x.f0);
  return wrap(TP.push(1.0 + .09 * u, [560, 1020], 0, -6 * u), R.back + (R.mid ?? "") + T.svg + (R.front ?? "") + pool([600, 1080, 560, 460, .14]) + R.light);
}

// ---------------------------------------------------------------- 18: the door
// she runs: the thread runs out over the boards behind her like a fuse, bend after bend, less and less slack
const fuse = (v, go) => { const N = 60, hz = 880, y0 = 2010, y1 = lerp(1174, 1188, go), d = (y) => 1 / (y - hz), z0 = d(y0), z1 = d(1262); return Array.from({ length: N + 1 }, (_, i) => { const s = i / N, y = lerp(y0, y1, s ** .8), z = (Math.min(d(y), 1.9 * z1) - z0) / (z1 - z0), near = clamp((y - 1010) / 950), A = (165 - 75 * ss(.1, 1, v)) * near ** 1.15, a = 2 * Math.PI * (2.3 * z - 2.9 * v); return [lerp(560, 664, near) + 154 * go * ss(.6, 1, s) ** 1.6 + A * (Math.sin(a) + .22 * Math.sin(2.1 * a + 1)) * ss(0, .1, 1 - s), y + .16 * A * Math.cos(a)]; }); };
function s18(x, t) {
  const B = x.framing === "B", vd = Math.max(0, t - x.cue.gone18), R = TR.room("DOOR", { t, flick: TR.flicker(t), door: B ? 1 - .055 * (1 - Math.exp(-9 * vd)) - .075 * Math.exp(-1.7 * vd) * Math.sin(9.5 * vd) : 1 }), l = x.cue.look18, back = ss(l - .02, l + .22, t), turn = ss(x.voEnd("L15") + .02, x.f1 ?? x.t1, t);
  const go = B ? lin(x.cue.gone18 - .12, x.cue.gone18 + .13, t) : 0, th = B ? { svg: deep(fuse(t - x.f0, go), 14, 5) } : PR.threadFloor("DOOR", { t, twitch: .06, u: 1, to: [548, 1172] });
  const b = P("boy", { ...spot("DOOR", "boy"), x: 20 + 14 * x.u, t, pose: "crouch", yaw: 150 - (B ? 6 * ss(x.f0 + .2, x.t1, t) : 0), noArms: true, expr: "listen" });
  const walk = B ? Math.sin(t * 30) * 5 : 0;
  const girl = go < 1 ? P("girl", { x: 560 + 150 * go, y: 790 + walk, k: 108 * (1 - .12 * go), t, pose: "doorSmall", yaw: B ? 120 : lerp(110, 48, back) + 26 * turn, expr: "promise", talk: x.talk("L15", t), thread: true }) : null, [dx, dy, dw, dh] = V.DOOR.door;
  const who = girl ? (B ? clipTo([dx + 14, dy, dw - 28, dh + 30], girl.svg) : girl.svg) : "";
  return wrap(B ? TP.push(1.24 + .06 * (t - x.f0), [560, 1180]) : TP.push(1.04 + .07 * (t - x.f0), [560, 900]), R.back + who + (R.mid ?? "") + th.svg + b.svg + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 19: alone. He pulls; the hand takes one; it is pulled from outside
const HOPE = { name: "listen", open: 1.3, low: .1, bi: .04, bo: .03, ba: .022, ms: .62, mo: .055, mw: .86, te: .8, cheek: .4, bl: 1.25, iris: 1.05, lx: .85, ly: -.05 };
function s19(x, t) {
  const p = x.cue.pull19, [a, b] = x.cue.take19, g = x.cue.tug19, B = spot("UNDER", "boy"), had = t >= a, bs = { x: 655, y: 1440 }, nut = bowlSide("UNDER", 8, bs).at(7), pull = hump(p - .1, p + .3, t), sink = ss(b + .05, b + .45, t) * (1 - ss(g, g + .1, t)), see = ss(a - .4, a - .1, t) * (1 - ss(b, b + .25, t)), fly = fast(g + .02, g + .2, t), joy = ss(g + .1, g + .3, t), over = hit(t - g - .04, 6, 20), jerk = hump(g - .01, g + .3, t);
  const boy = P("boy", { ...B, x: B.x - 14 * pull + 16 * fly + 8 * over, y: B.y + 52 * sink - 26 * fly - 10 * over, t, pose: "crouch", yaw: lerp(66, 76, fly), pitch: 3 + 20 * sink - 14 * fly - 8 * see, duck: .6 * sink, expr: t < g ? "lonely" : { from: { from: "lonely", to: "listen", u: fly }, to: HOPE, u: joy }, look: t < p + .35 ? [.5, .35] : [lerp(.5, .3, see), lerp(lerp(0, .6, sink), -.4, Math.max(see * .9, fly))],
    hands: { R: { at: [lerp(445, 350, pull) + 62 * jerk + 22 * joy, lerp(1640, 1520, pull) - 26 * jerk - 50 * joy], pose: "hold", aim: [.93, .3, .1], palm: [0, -.6, -.6], z: .34, el: [250, 1560, .2] }, L: { at: [330, 1540], pose: "flat", aim: [.9, .3, .1], z: -.2 } } });
  const hd = l2(boy.at.wristR, boy.at.tipR, .75), th = PR.threadFloor("UNDER", { t, w: 13, from: hd, wave: t < p + .5 ? 1 - lin(p + .02, p + .4, t) : lin(g - .06, g + .22, t), twitch: 1.1 * hump(g, g + .42, t) + .5 * joy + .4 * hump(p, p + .3, t), tight: .55 * pull + .6 * jerk });
  const H = t > a - .62 && t < b + .4 ? TC.feed({ view: "UNDER", at: [810, 760, 190], u: lin(a - .6, a - .12, t), take: lin(a - .42, a - .01, t), has: had, nut: { ang: nut[3], seed: PR.NUTSEED + 7 }, nutW: nut[2], up: lin(a + .06, b + .1, t), to: nut.slice(0, 2), t }) : null;
  return stage("UNDER", x, { z: TP.push(1.33 + .05 * x.u + .03 * joy, [430, 1180], 32, -44), tail: tailTo(boy, t), boy, floor: th.svg, bowl: bowlSide("UNDER", had ? 7 : 8, bs), over: H ? clipTo([-200, V.UNDER.rail[1] - 4, 1500, 1900], H.svg) : "", pool: [560, 1240, 520, 460, .1 + .08 * joy] });
}

// something comes down over him: a hard-edged shadow that slides over bowl and knees from above
const shade = (u) => { if (u <= 0) return ""; const y = lerp(-160, 1500, u), d = PR.C([[-300, -400], [-300, y - 420], [60, y - 260], [300, y - 40], [540, y + 60], [780, y - 30], [1030, y - 270], [1400, y - 420], [1400, -400]]); return PR.fill(d, TL.E.hole, .42, "multiply"); };

// ---------------------------------------------------------------- 20: takes, goes up; takes, goes up, faster. "Five."
function s20(x, t) {
  const [a, b, c, d] = x.cue.take20, n = t < a ? 7 : t < c ? 6 : 5, one = t < (b + c) / 2, i = one ? 6 : 5, hitT = one ? a : c, up = one ? b : d, R = TR.room("BOWL", { t, flick: TR.flicker(t) }), B0 = { x: 540, y: 1080, r: 400, view: "top" };
  const push5 = ss(x.at("L16") - .32, x.at("L16") + .1, t), jump = Math.max(hump(a, a + .16, t), hump(c, c + .16, t)) * .5, w = 1 - .1 * push5;
  const bw = PR.bowl({ ...B0, n, jump, rock: 3.4 * hit(t - a, 6, 26) + 3.4 * hit(t - c, 6, 26) }), p = PR.bowl({ ...B0, n: i + 1 }).at(i);
  const H = t < d + .3 ? TC.bowlHand({ to: p.slice(0, 2), nut: { w: p[2], ang: p[3], seed: PR.NUTSEED + i }, take: t >= hitT, u: t < hitT ? .47 * fast(hitT - .36, hitT - .2, t) + .53 * lin(hitT - .13, hitT - .01, t) ** 1.5 : 1 - lin(hitT + .035, up + .03, t), t }) : null;
  const q = bw.at(4), five = t > d + .02 ? TC.finger12({ to: l2([q[0] + 150, q[1] + 420], [q[0] * w + 540 * (1 - w), q[1] * w + 1080 * (1 - w)], fast(d + .02, x.at("L16") - .05, t) - .5 * ss(x.voEnd("L16") + .04, x.t1 + .05, t)), press: hump(x.at("L16"), x.at("L16") + .25, t), t }) : null;
  return wrap(TP.push(1.0 + .08 * x.u, [540, 1080], 0, 9 * hit(t - a, 8, 40) + 9 * hit(t - c, 8, 40)), R.back + (R.mid ?? "") + threadBy(t, 1) + knees(t) + bw.back + `<g transform="${TP.push(w, [540, 1080])}">${bw.nuts}</g>` + bw.front + (H?.svg ?? "") + (five?.svg ?? "") + shade(ss(x.t1 - .42, x.t1 + .06, t)) + (R.front ?? "") + pool([540, 1080, 620, 620, .13]) + R.light);
}

// ---------------------------------------------------------------- 21: THE FRIGHT OF THE MIDDLE
function s21(x, t) {
  const [a, b] = x.cue.down21, uAt = (q) => 1 - (1 - lin(a - .12, b, q)) ** 2.3, u = uAt(t), near = ss(x.word("L17", 5) - .3, x.word("L17", 5) + .25, t), c = x.chew, B = spot("FACEDOWN", "boy"), rec = ss(a + .35, b - .1, t);
  const g = GR.gran({ view: "FACEDOWN", pose: "down", u, lid: lerp(.4, 1, ss(b - .15, b + .1, t)), look: [-.8, .25], cheek: .78, ...jaw(x), talk: x.talk("L17", t), smile: .35 * near, stripes: lerp(.3, .85, ss(x.at("L17"), x.voEnd("L17"), t)), lag: GR.lagOf((q) => [14 * Math.sin(q * 2.4), uAt(q) * 700], t, 700) });
  const boy = P("boy", { ...B, x: B.x - 34 * rec, t, pose: "crouch", yaw: 78, pitch: lerp(4, -9, rec), back: rec, expr: { from: "listen", to: "leanBack", u: ss(a + .15, a + .5, t) }, look: [.5, lerp(-.9, -.3, u)], sweat: ss(b, x.t1, t), tremble: .35 * rec, bowl: V.FACEDOWN.bowl });
  const F = (gx, hand, d) => { const v = ss(d - .1, d + .16, t); return clipTo([-120, 455, 1320, 400], TH.gHand({ x: gx, y: lerp(150, 410, v), w: 185, dir: 90 + (hand === "R" ? 5 : -5), side: "back", hand, curl: [.16, .12, .18, .26, .3].map((q) => q + .05 * Math.sin(t * 2 + q * 40)), claws: .25, stripes: .6 }).svg); };
  return stage("FACEDOWN", x, { z: TP.push(1 + .03 * x.u + .15 * near, [560, 860]), hang: g.svg + F(300, "L", a), tail: tailTo(boy, t), floor: PR.threadFloor("FACEDOWN", { t }).svg, boy, bowl: bowlSide("FACEDOWN", 5), pool: [640, 820, 460, 460, .15 * u] });
}

// ---------------------------------------------------------------- 22: off his fingers, like a horse
function s22(x, t) {
  const [a, b] = x.cue.lips22, h = x.cue.hold22, R = TR.room("LIPS", { t, flick: TR.flicker(t) }), mid = (a + b) / 2, take = lin(a + .05, b + .15, t), lips = ss(a - .3, a + .08, t) - ss(mid + .05, b + .12, t), eat = ss(b, b + .2, t), gone = ss(b + .08, b + .5, t);   // his hand comes back: all fingers there
  const g = GR.gran({ view: "LIPS", pose: "down", lips, pitch: 6 * ss(a - .3, a, t) - 6 * eat, cheek: .3 + .6 * eat, lid: 1 - .95 * ss(b + .02, b + .3, t), look: [-.8, -.4], ...jaw(x), stripes: .75 });
  const H = TC.lipsHand({ hold: lin(x.t0 - .12, h + .28, t), take, t });
  return wrap(TP.push(1.0 + .08 * x.u, [520, 760]), R.back + g.svg + (R.mid ?? "") + wrap(`translate(${f1(-150 * gone)} ${f1(70 * gone)}) rotate(${f1(-7 * gone + 1.6 * gone * Math.sin(t * 15))} 200 860)`, H.svg) + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 23: the thread twitches; he beams
const tugs = (x, t) => Math.max(...x.cue.tug23.map((c) => hump(c - .02, c + .24, t)));
function s23(x, t) {
  if (x.framing === "A") {
    const u = (t - x.f0) / (x.f1 - x.f0), th = PR.threadFloor("FACEDOWN", { t, w: 17, twitch: 1.2 * tugs(x, t), wave: lin(x.cue.tug23[0], x.cue.tug23[1], t) });
    const boy = P("boy", { ...spot("FACEDOWN", "boy"), t, pose: "crouch", yaw: 70, pitch: 12, expr: "listen", look: [.6, .7], bowl: V.FACEDOWN.bowl });
    return stage("FACEDOWN", x, { z: TP.push(1.75 + .08 * u, [1180, 1960]), boy, tail: tailTo(boy, t), floor: th.svg, bowl: bowlSide("FACEDOWN", 4), pool: [860, 1500, 420, 260, .16] });
  }
  const p = x.cue.point23, k = fast(p - .04, p + .22, t), B = spot("BOYF", "boy"), hop = hit(t - p, 4, 17), th = PR.threadFloor("BOYF", { t, to: [1150, 1560], twitch: .15 + .9 * tugs(x, t), wave: lin(p, p + .5, t) });
  const boy = P("boy", { ...B, y: B.y - 10 - 50 * k - 10 * hop, t, pose: "crouchFront", yaw: lerp(20, 6, k), pitch: lerp(12, -3, k), roll: 4 * k + 2 * hop, expr: { from: "listen", to: "beam", u: ss(p - .1, p + .1, t) }, talk: x.talk("L18", t), hands: { R: { at: l2([822, 1668], [856, 1590 + 12 * Math.sin(t * 13) * k], k), pose: "point", aim: [.5, .86, .1], z: .4, el: [540, 1680, .5] } } });
  return stage("BOYF", x, { z: TP.push(1.03 + .05 * (t - x.f0), [450, 1120]), boy, low: true, tailF: tailF(t), floor: th.svg, pool: [470, 1080, 640, 760, .16] });
}

// ---------------------------------------------------------------- 24: A she winds it in | B the light goes out of his face
function s24(x, t) {
  if (x.framing === "B") {
    const s = x.cue.stare24, u = ss(s - .02, s + .3, t), B = spot("BOYF", "boy"), out = ss(s + .05, x.t1, t);
    const boy = P("boy", { ...B, y: B.y - 60 + 60 * out, t, pose: "crouchFront", yaw: lerp(6, -14, u), pitch: lerp(-3, 1, u), roll: 4 * (1 - u), under: 1 - .55 * out, expr: { from: "beam", to: "stare", u: ss(s - .06, s + .14, t) }, lookAbs: true, look: l2([.2, .3], [-.35, -.12], u), hands: { R: { at: l2([856, 1590], [812, 1716], ss(s, x.t1, t)), pose: "point", to: "open", u: ss(s, s + .4, t), aim: [.5, .86, .1], z: .4, el: [540, 1680, .5] } } });
    return stage("BOYF", x, { z: TP.push(1.1 + .06 * (t - x.f0), [430, 1080]), boy, low: true, tailF: tailF(t), floor: PR.threadFloor("BOYF", { t, to: [1150, 1560], twitch: .1 }).svg });
  }
  const [a, b] = x.cue.wind24, tg = x.cue.tight24, sn = x.cue.snap24, lo = x.cue.loose24, tight = ss(b - .05, tg + .05, t) * (t < sn ? 1 : 1 - lin(sn, sn + .05, t)), loose = ss(sn, lo + .1, t), rec = hit(t - sn, 6, 24);
  const u = 1.1 * clamp(t - a, -1, b - a) + .12 * clamp(t - b, 0, sn - b) + 1.5 * Math.max(0, t - sn - .05), sm = ss(lo, lo + .22, t), str = tight * Math.sin(t * 41) * 3;
  const R = TR.room("WIND", { t, flick: TR.flicker(t), breath: .5 + .5 * Math.sin(t * 1.6) }), g = GR.gran({ view: "WIND", pose: "sit", y: V.WIND.gran[1] - 34 * rec + 8 * tight, x: V.WIND.gran[0] + str, cut: 1330, ...jaw(x), smile: .9 * sm, cheek: 1 - .8 * sm, lid: .3 + .3 * tight, look: [0, 1], pitch: 5 - 9 * rec + 6 * tight, stripes: .75 });
  const dy = -34 * rec, W = TC.wind24({ u, tight, loose, t, fromL: [g.at.cuffL[0], g.at.cuffL[1] - dy, ...g.at.cuffL.slice(2)], fromR: [g.at.cuffR[0], g.at.cuffR[1] - dy, ...g.at.cuffR.slice(2)] });   // the hands jump with her shoulders
  return wrap(TP.push(1.0 + .06 * x.u + .03 * tight, [540, 1000], 0, -16 * rec + 6 * tight), R.back + g.svg + (R.mid ?? "") + wrap(`translate(0 ${f1(dy)})`, line24(W.at, u, tight, t - sn, t) + W.front) + (R.front ?? "") + pool([540, 820, 560, 620, .15]) + R.light);
}
// her thread. It lies on the quilt and creeps up to her; tight: it lifts off the cloth, a straight string that trembles and comes out at us, its shadow stays below; v s after the snap it whips back to her in one big loop and falls
function line24({ a, b }, u, tight, v, t) {
  const [top, low] = a[1] <= b[1] ? [a, b] : [b, a], T = v < 0 ? tight : 1 - ss(0, .09, v), N = 48, cr = u * 1.9, pull = 1 - T, fall = v > 0 ? Math.exp(-v * 3) : 0, far = [742, 2090];
  const bed = soft([low, [low[0] + 14, 1338], [low[0] - 6 + 26 * Math.sin(cr), 1440], [600 + 44 * Math.sin(cr + 1.6) + 70 * fall * Math.sin(t * 17), 1580], [556 + 52 * Math.sin(cr + 3.1) - 90 * fall * Math.sin(t * 17 + 1), 1740], [640 + 40 * Math.sin(cr + 4.4), 1900], [600, 2090]]), M_ = bed.length - 1;
  const pts = Array.from({ length: N + 1 }, (_, i) => { const s = i / N, q = bed[Math.round(s * M_)], z = s * s * .55 + s * .45, tr = tight * Math.sin(Math.PI * s) * (9 * Math.sin(t * 97 + s * 9) + 4 * Math.sin(t * 61 + s * 22)), l = [lerp(low[0], far[0], z) + tr, lerp(low[1], far[1], z) - tr * .4], p = l2(l, q, 1 - T), c = 1.1 - v / .2, w = v > 0 ? Math.exp(-(((s - c) / .17) ** 2)) * ss(0, .05, v) * Math.sin(Math.PI * Math.min(1, s * 3) / 2) : 0; return [p[0] + 330 * w, p[1] - 300 * w]; });
  const lx = V.WIND.ghandL[0], pile = Math.min(9, 3 + u), hp = [l2(top, [lx - 90, V.WIND.quilt - 40], .5).map((q, i) => q + (i ? 60 : -20)), ...Array.from({ length: Math.ceil(pile * 6) }, (_, i) => [lx - 80 + 34 * (TL.hash(Math.floor(i / 5) * 3.1) - .5) + Math.cos(i * 1.25) * (38 + 46 * TL.hash(i * 1.7)), V.WIND.quilt + 22 + Math.sin(i * 1.25) * (16 + 20 * TL.hash(i * 2.9)) - i * .4])];
  const lift = T * tight, sh = lift > .03 ? PR.line(PR.O(bed.filter((_, i) => i % 4 === 0).map(([X, Y], i) => [lerp(X, low[0] + (X - low[0]) * .3 - 70 * Math.min(1, i / 4), lift), Y])), TL.E.ink, 17, .5 * lift) : "", ghost = lift > .5 ? [-1, 1].map((g) => PR.line(PR.O(pts.filter((_, i) => i % 6 === 0).map(([X, Y], i) => [X + g * 13 * Math.sin(Math.PI * i / 8), Y])), TL.M.threadL, 4, .4 * lift)).join("") : "";
  return sh + ghost + PR.thread({ pts: [top, low], w: 8, t }) + deep(pts, lerp(8, 9, T), lerp(9, 30, T), { shadow: 1 - T }) + PR.thread({ pts: [top, ...hp], w: 8, t });
}

// ---------------------------------------------------------------- 25: the twig
function s25(x, t) {
  const [a, b] = x.cue.drag25, st = x.cue.stop25, drag = lin(a - .1, b, t), v = t - st, nod = v < 0 ? 5 * Math.sin(t * 23) * drag : 14 * Math.sin(v * 11) * Math.exp(-v * 1.35), B = spot("TWIG", "boy"), c = x.cue.claws25, sad = ss(x.word("L19", 0) + .1, x.word("L19", 2), t), up = ss(x.word("L19", 3) - .16, x.word("L19", 3) + .16, t);   // the bow first; then what stands behind it
  const W = PR.twig({ x: 700, y: 1500, len: 670, bowS: 330, drag, nod, t, from: [930, 1235] }), lie = `rotate(${f1(-13 * drag)} ${f1(W.at.bow[0])} ${f1(W.at.bow[1])})`;
  const boy = P("boy", { ...B, x: B.x - 18 * ss(b - .3, b, t) - 22 * up, t, pose: "crouch", yaw: 80, pitch: 4 + 9 * sad * (1 - up) - 10 * up, back: .3 * ss(b - .3, b, t) + .4 * up, duck: .3 * sad * (1 - up), expr: { from: { from: "stare", to: "tear", u: sad }, to: { name: "leanBack", tear: .3 }, u: up }, blink: 0, look: [.6, lerp(lerp(.15, .8, ss(.2, 1, drag)), -.8, up)], tremble: .4 * up, hands: { R: { at: [322, 1560], pose: "flat", aim: [.8, .6, .2], z: .3 }, L: { at: [310, 1510], pose: "flat", aim: [.9, .3, .1], z: -.2 } } });
  const claws = [0, 1, 2, 3, 4].map((i) => ss(c[0] + i * .07, c[0] + i * .07 + .25, t)), H = TC.feed({ view: "TWIG", at: [880 - 80 * ss(st, x.t1, t), 770 + 60 * ss(st, x.t1, t), 220], u: lin(a - .35, c[0] + .2, t), claws, stripes: .85, t });
  return stage("TWIG", x, { z: TP.push(1.0 + .07 * ss(st, x.t1, t), [540, 1200]), hang: H.svg, tail: tailTo(boy, t), boy, floor: PR.threadFloor("TWIG", { t, from: [470, 1995], to: W.at.bow, tight: drag < 1 ? .5 : .5 * (1 - lin(0, .3, v)) }).svg, over: wrap(lie, W.svg), pool: [600, 1400, 560, 380, .15] });
}

// ---------------------------------------------------------------- 26: A his face | B two, one, none
function s26(x, t) {
  if (x.framing === "B") {
    const [a, c] = x.cue.take26, r = x.cue.rock26, n = t < a ? 2 : t < c ? 1 : 0, one = t < (a + c) / 2 + .1, i = one ? 1 : 0, hitT = one ? a : c, R = TR.room("BOWL", { t, flick: TR.flicker(t) }), B0 = { x: 540, y: 1080, r: 400, view: "top" }, v = clamp((t - r) / .95);
    const bw = PR.bowl({ ...B0, n, rock: (t > r ? 14 * Math.sin((t - r) * 14) * (1 - v) ** 2 : 0) + 2 * hit(t - a, 6, 26) + 2 * hit(t - c, 6, 26) }), p = PR.bowl({ ...B0, n: 2 }).at(i);
    const H = t < c + .5 ? TC.bowlHand({ to: p.slice(0, 2), nut: { w: p[2], ang: p[3], seed: PR.NUTSEED + i }, take: t >= hitT, u: t < hitT ? lin(hitT - (one ? .16 : .3), hitT - .02, t) : 1 - lin(hitT + .05, hitT + .42, t), t }) : null;
    const e = ss(x.t1 - .62, x.t1 - .04, t), shade26 = e > 0 ? `<g opacity=".5" style="mix-blend-mode:multiply">${TH.gHand({ x: 640, y: lerp(-260, 700, e), w: 350, dir: 96, side: "back", hand: "R", open: .75, claws: .8, stripes: 0 }).svg.replace(/(fill|stroke|stop-color)="#[0-9a-fA-F]+"/g, `$1="${TL.E.hole}"`)}</g>` : "";   // her hand's shadow: it wants more
    return wrap(TP.push(1.0 + .12 * ss(c, x.t1, t), [540, 1080]), R.back + (R.mid ?? "") + threadBy(t, 0) + knees(t) + bw.back + bw.nuts + [[470, 1000, 170, 4, 52], [640, 1170, 230, 5, -34], [430, 1230, 110, 3, 75]].map(([a, b, w, m, r], q) => wrap(`rotate(${r} ${a} ${b})`, PR.crumbs({ x: a, y: b, w, n: m, seed: 4 + q * 5, u: 0, h: 0, k: 10 + q }))).join("") + bw.front + (H?.svg ?? "") + shade26 + (R.front ?? "") + pool([540, 1080, 620, 620, .13]) + R.light);
  }
  const u = (t - x.f0) / (x.f1 - x.f0), B = spot("BOYF", "boy"), boy = P("boy", { ...B, y: B.y + 10 * u, t, pose: "crouchFront", yaw: lerp(-8, 4, ss(0, .5, u)), pitch: lerp(0, 5, u), under: .6, expr: "tear", tear: lerp(.3, 1, ss(.1, 1, u)), blink: 0 });
  return stage("BOYF", x, { z: TP.push(1.2 + .06 * u, [430, 1060]), boy, low: true, tailF: tailF(t) });
}

const SHOT = { 13: s13, 14: s14, 15: s15, 16: s16, 17: s17, 18: s18, 19: s19, 20: s20, 21: s21, 22: s22, 23: s23, 24: s24, 25: s25, 26: s26 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }
