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
const clipTo = (box, s) => { const id = TL.uid("bx"), [a, b, c, d] = box; return `<clipPath id="${id}"><rect x="${f1(a)}" y="${f1(b)}" width="${f1(c)}" height="${f1(d)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const bowlSide = (view, n, o = {}) => { const [x, y, r] = V[view].bowl; return PR.bowl({ x, y, r, view: "side", n, ...o }); };
// a warm or cold pool of light on the thing that matters
const pool = ([x, y, rx, ry, a], c = TL.E.pool) => { const id = TL.uid("po"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${f1(a * 100) / 100}"/><stop offset=".55" stop-color="${c}" stop-opacity="${f1(a * 45) / 100}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };

// one picture under the bed: room, what hangs from the bed, rail, floor things, the boy, his bowl, hands, her hand
function stage(view, x, o) {
  const t = x.t0 + x.s, R = TR.room(view, { t, flick: TR.flicker(t), ...(o.room ?? {}) }), b = o.boy, B = o.bowl, T = o.tail;
  return wrap(o.z ?? "scale(1)", R.back + (o.hang ?? "") + (T ? T.back : "") + (R.mid ?? "") + (o.floor ?? "") + (b ? b.back + b.front : "") + (T ? T.front : "") + (B ? B.back + B.nuts + (o.inBowl ?? "") + B.front : "") + (b ? b.hands : "") + (o.over ?? "") + (R.front ?? "") + (o.pool ? pool(o.pool) : "") + (R.light ?? "") + (o.top ?? ""));
}
// the tail from the bed's edge down behind his back to his ankle. back = behind rail and boy, front = the coil and the tip on the boards
function tailTo(boy, t, o = {}) {
  const a = o.at ?? boy.at.ankleL, w = o.w ?? 62, x0 = o.x0 ?? 66, sway = 8 * Math.sin(t * 1.1);
  const T = tail({ from: [x0 + 10, 300], via: [[x0 - 14 + sway, 700], [x0 - 26 - sway, 1080]], coil: { at: a, r: w * .62, loops: 1.5, tight: o.tight ?? .3, ang: o.ang ?? 70 }, after: o.after ?? [[a[0] + 120, a[1] + 60], [a[0] + 235, a[1] + 40], [a[0] + 330, a[1] + 50]], w, tip: .3 + .3 * Math.sin(t * 1.6), tipSide: -1, wave: 4, t });
  const id = TL.uid("tw"), y = o.split ?? a[1] - 120; return { back: `<g id="${id}">${T.svg}</g>`, front: clipTo([-200, y, 1500, 2200 - y], `<use href="#${id}"/>`), at: T.at };
}

// ---------------------------------------------------------------- 13: A he crawls to her hand | B the tail
function s13(x, t) {
  if (x.framing === "B") {
    const c = x.cue.snap13, u = t - c, pre = lerp(.34, .6, lin(x.f0, c - .02, t)), snap = u < -.02 ? pre : .6 + .4 * lin(-.02, .115, u), v = u - .115, drag = fast(0, .3, v), jerk = hit(v, 7, 40);
    const [fx, fy, fl] = V.ANKLE.foot, R = TR.room("ANKLE", { t, flick: TR.flicker(t) });
    const a = TC.ankle({ snap, tighten: .55 * ss(.02, .22, v) + .1 * jerk, tip: .6 * ss(.2, .8, v), t, foot: { at: [fx - 60 + 60 * ss(x.f0, c, t) + 46 * drag, fy - 34 * drag - 10 * jerk, fl] } });
    return wrap(TP.push(1.02 + .05 * drag + .02 * x.u, [470, 1200], 14 * jerk, 9 * hit(v, 8, 52)), R.back + (R.mid ?? "") + a.svg + (R.front ?? "") + pool([520, 1260, 620, 420, .16]) + R.light);
  }
  const u = x.s / (x.f1 - x.f0), go = ss(-.15, 1, u), g = spot("UNDER", "girl"), reachG = [560 - 30 * u, 1040 + 26 * u];
  const girl = P("girl", { ...g, x: g.x + 40, y: g.y + 14 * u, t, pose: "hangHead", yaw: -26, expr: "hangListen", look: [-.6, .5], arm: "L", reach: reachG });
  const boy = P("boy", { x: 250 + 100 * go, y: 1130 - 10 * go, k: 300, t: t * 1.5, pose: "crawl", yaw: 56, expr: "crawl", look: [.6, -.5] });
  return stage("UNDER", x, { z: TP.push(1.02 + .05 * u, [470, 1040]), hang: girl.svg + girl.hands, bowl: bowlSide("UNDER", 9, { x: 800, y: 1500 }), boy, top: "" });
}

// ---------------------------------------------------------------- 14: he bites the tail; she feels nothing
function s14(x, t) {
  const b0 = x.cue.bite14, sp = x.cue.spit14, grab = ss(x.t0 - .1, b0 - .05, t), bite = ss(b0 - .08, b0 + .06, t), off = ss(sp - .32, sp - .06, t), down = off, B = spot("BOYF", "boy"), k = B.k, shake = bite * (1 - off), wob = shake * Math.sin((t - b0) * 21) * 5, wipe = ss(sp + .3, sp + .45, t);
  const lo = lerp(.18, 0, grab) + .62 * down, hy = B.y + (.37 + lo) * k, L = [B.x - (.36 + .05 * down) * k, hy], Rr = [B.x + (.36 + .05 * down) * k, hy + 6];
  const ex = t < sp - .06 ? { from: t < b0 ? "listen" : "biteHard", to: t < b0 ? "biteHard" : "listen", u: t < b0 ? ss(b0 - .2, b0, t) : ss(sp - .36, sp - .1, t) } : { from: "listen", to: "spit", u: ss(sp - .05, sp + .05, t) };
  const boy = P("boy", { ...B, x: B.x + wob, y: B.y + 14 * grab * (1 - off), t, pose: "biteTail", yaw: lerp(2, 12, off) + wob * .8, roll: wob * .5, pitch: lerp(lerp(-2, 9, bite), -12, off * (1 - ss(sp - .06, sp + .05, t))) + 10 * hump(sp - .04, sp + .3, t), expr: ex, tremble: shake * .7,
    hands: { L: { at: L }, R: wipe > 0 ? { at: l2(Rr, [boyMouth(B)[0] + 40, boyMouth(B)[1] + 30], wipe), pose: "hold", to: "fist", u: wipe, aim: [-.7, -.6, .2], z: .55 } : { at: Rr } } });
  const m = boy.at.mouth, mid = l2([m[0], m[1] + 14], [(L[0] + Rr[0]) / 2, hy + 40], down), F = x.chew.pulse * 6, tip = [880 + 20 * Math.sin(t * 1.3), 1560 + 26 * Math.sin(t * 1.7)];
  const T = tail({ pts: [[930, -140], [952, 260], [905, 620], [800, 960 + F], [Rr[0] + 74, hy - 40], [Rr[0], hy + 2], mid, [L[0], hy + 2], [L[0] - 96, hy + 110], [40, 1660], [150, 1960], [480, 2060], [760, 1900], [820, 1690], tip], w: 84, tip: .35 + .3 * Math.sin(t * 1.9), tipSide: 1, wave: 0, t });
  // his teeth and upper lip lie over the tail while he bites
  const id = TL.uid("bt"), face = `<g id="${id}">${boy.front}</g>`, lip = shake > .02 ? clipTo([m[0] - .2 * k, m[1] - .3 * k, .4 * k, .3 * k + 6], `<use href="#${id}"/>`) : "";
  const R = TR.room("BOYF", { t, flick: TR.flicker(t) });
  return wrap(TP.push(1.03 + .06 * bite - .04 * off + .015 * x.u, [430, 1150], 5 * hit(t - b0, 6, 50)), R.back + boy.back + face + (R.mid ?? "") + T.svg + lip + boy.hands + hairs(m, t - sp) + (R.front ?? "") + R.light);
}
const boyMouth = (B) => [B.x, B.y + .3 * B.k];
// orange hairs he spits out: they fly, turn, sink
const hairs = (m, v) => v <= 0 ? "" : Array.from({ length: 11 }, (_, i) => { const h = TL.hash(i * 3.7), g = TL.hash(i * 9.1), q = Math.max(0, v - i * .012), e = 1 - Math.exp(-q * 5), X = m[0] + (30 + 190 * h) * e * (g > .3 ? 1 : -.7), Y = m[1] + 24 + 70 * (g - .4) * e + 260 * q * q, a = i * 1.3 + q * 5 * (h - .5), l = 17 + 16 * g, dx = Math.cos(a) * l, dy = Math.sin(a) * l, d = `M${f1(X - dx)} ${f1(Y - dy)}q${f1(dx - dy * .5)} ${f1(dy + dx * .5)} ${f1(2 * dx)} ${f1(2 * dy)}`; return `<path d="${d}" fill="none" stroke="${TL.E.ink}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${i % 4 ? TL.M.tlL : TL.M.tk}" stroke-width="5" stroke-linecap="round"/>`; }).join("");

// ---------------------------------------------------------------- 15: two faces, the hand between them: 9 -> 8
function s15(x, t) {
  const [a, b] = x.cue.take15, had = t >= a, lean = ss(a - .7, a - .15, t), fol = ss(b - .15, b + .3, t), n = had ? 8 : 9, bw = bowlSide("TWO", n), nut = bowlSide("TWO", 9).at(8), G = spot("TWO", "girl"), B = spot("TWO", "boy");
  const girl = P("girl", { ...G, x: G.x + 44 + 34 * lean, y: G.y - 8 + 10 * Math.sin(x.s * 1.3), t, pose: "hangHead", yaw: lerp(-32, -18, lean), expr: "hangListen", talk: x.talk("L12", t), look: [lerp(-.7, -.5, lean), lerp(.2, lerp(.7, -.9, fol), lean)] });
  const boy = P("boy", { ...B, x: B.x - 26 * lean, t, pose: "crouch", yaw: 72 - 6 * lean, pitch: lerp(-2, lerp(8, -14, fol), lean), back: .5 * lean, expr: { from: "calm", to: "hush", u: lean }, look: [.4, lerp(-.3, lerp(.5, -.9, fol), lean)], bowl: V.TWO.bowl });
  const H = t > a - 1.1 ? TC.feed({ view: "TWO", at: [560, 700, 200], u: lin(a - 1.05, a - .35, t), take: lin(a - .6, a - .02, t), has: had, nut: { ang: nut[3], seed: PR.NUTSEED + 8 }, nutW: nut[2], up: lin(a + .06, b + .2, t), to: nut.slice(0, 2), t }) : null;
  return stage("TWO", x, { z: TP.push(1.0 + .05 * x.u, [560, 960]), hang: girl.svg + girl.hands, tail: tailTo(boy, t, { w: 74, x0: 40 }), boy, bowl: bw, over: H?.svg ?? "" });
}

// ---------------------------------------------------------------- 16: one foot on the floor, the big hand
function s16(x, t) {
  const c = x.cue.grab16, up = fast(x.t0 - .12, x.cue.foot16 + .12, t), g = t - c, held = ss(-.02, .1, g), jerk = hit(g, 7, 34), head = ss(c + .38, c + .95, t), G = spot("BEDOUT", "girl"), W = V.BEDOUT.wrist, R = TR.room("BEDOUT", { t, flick: TR.flicker(t), breath: .5 + .5 * Math.sin(t * 1.6) });
  const w = l2([W[0] + 60, W[1] - 10 + 10 * Math.sin(x.s * 3)], [W[0] - 14 * held - 6 * jerk, W[1] - 8 * held], ss(-.3, .02, g));
  const gr = GR.gran({ view: "BEDOUT", pose: "lean", ...jaw(x), yaw: 30 * head, pitch: 7 * head, roll: 5 * head, lid: .42 * ss(c + .3, c + .5, t), look: [1, .55], stripes: .4 });
  const girl = P("girl", { ...G, x: G.x + 60 * (1 - up) - 10 * held - 5 * jerk, y: G.y + 34 * (1 - up) + 4 * jerk, t, pose: "edge", yaw: lerp(-30, -46, ss(0, .25, g)), roll: lerp(3, -5, held), expr: { from: "brave", to: "caught", u: ss(.02, .16, g) }, talk: x.talk("L13", t), look: g > .05 ? [-.7, lerp(.6, -.2, head)] : [-.4, -.2], wrist: w });
  const H = g > -.42 ? TC.wristGrab({ u: lin(-.38, .05, g), at: w, from: gr.at.cuffL, t }) : null;
  return wrap(TP.push(1 + .05 * ss(0, 1.1, g) + .02 * x.u, [560, 1000], 5 * jerk), R.back + gr.svg + (R.mid ?? "") + (H?.back ?? "") + girl.svg + (H?.front ?? "") + (R.front ?? "") + R.light);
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
function s18(x, t) {
  const B = x.framing === "B", R = TR.room("DOOR", { t, flick: TR.flicker(t) }), l = x.cue.look18, back = ss(l - .02, l + .22, t), turn = ss(x.voEnd("L15") + .02, x.f1 ?? x.t1, t);
  const tug = B ? .3 + .25 * Math.sin(t * 5) : .12, th = PR.threadFloor("DOOR", { t, twitch: tug * .5, wave: B ? 1 - (((t - x.f0) / .62) % 1) : null, u: 1, to: B ? undefined : [548, 1172] });
  const b = P("boy", { ...spot("DOOR", "boy"), x: 20 + 14 * x.u, t, pose: "crouch", yaw: 150 - (B ? 6 * ss(x.f0 + .2, x.t1, t) : 0), noArms: true, expr: "listen" });
  const go = B ? lin(x.cue.gone18 - .12, x.cue.gone18 + .2, t) : 0, walk = B ? Math.sin(t * 16) * 2 : 0;
  const girl = go < 1 ? P("girl", { x: 560 + 150 * go, y: 790 + walk, k: 108 * (1 - .12 * go), t, pose: "doorSmall", yaw: B ? 120 : lerp(110, 48, back) + 26 * turn, expr: "promise", talk: x.talk("L15", t), thread: true }) : null, [dx, dy, dw, dh] = V.DOOR.door;
  const who = girl ? (B ? clipTo([dx + 14, dy, dw - 28, dh + 30], girl.svg) : girl.svg) : "";
  return wrap(B ? TP.push(1.24 + .06 * (t - x.f0), [560, 1180]) : TP.push(1.04 + .07 * (t - x.f0), [560, 900]), R.back + who + (R.mid ?? "") + th.svg + b.svg + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 19: alone. He pulls; the hand takes one; it is pulled from outside
function s19(x, t) {
  const p = x.cue.pull19, [a, b] = x.cue.take19, g = x.cue.tug19, B = spot("UNDER", "boy"), had = t >= a, nut = bowlSide("UNDER", 8).at(7), pull = hump(p - .06, p + .34, t), sink = ss(b + .1, b + .6, t) * (1 - ss(g, g + .12, t)), see = ss(a - .5, a - .1, t) * (1 - ss(b, b + .25, t)), fly = fast(g + .02, g + .22, t), over = hit(t - g - .04, 6, 20);
  const boy = P("boy", { ...B, x: B.x - 12 * pull + 8 * over, y: B.y + 46 * sink - 14 * fly - 8 * over, t, pose: "crouch", yaw: lerp(66, 74, fly), pitch: 3 + 18 * sink - 14 * fly - 8 * see, duck: .55 * sink, expr: t < g ? "lonely" : { from: "lonely", to: "listen", u: fly }, look: t < p + .4 ? [.5, .2] : [lerp(.5, .3, see), lerp(lerp(0, .6, sink), -.5, Math.max(see * .9, fly))], bowl: V.UNDER.bowl,
    hands: { L: { at: [612 - 70 * pull, 1640 - 60 * pull], pose: "pinch", aim: [.8, .5, .1], z: .2 } } });
  const hd = boy.at.tipL ?? [620, 1650], th = PR.threadFloor("UNDER", { t, from: hd, wave: t < p + .5 ? 1 - lin(p + .02, p + .45, t) : lin(g, g + .4, t), twitch: .9 * hump(g, g + .42, t) + .35 * hump(p, p + .3, t), tight: .5 * pull });
  const H = t > a - .62 && t < b + .4 ? TC.feed({ view: "UNDER", at: [800, 760, 190], u: lin(a - .6, a - .12, t), take: lin(a - .42, a - .01, t), has: had, nut: { ang: nut[3], seed: PR.NUTSEED + 7 }, nutW: nut[2], up: lin(a + .06, b + .1, t), to: nut.slice(0, 2), t }) : null;
  return stage("UNDER", x, { z: TP.push(1.02 + .06 * x.u, [430, 1180]), tail: tailTo(boy, t), boy, floor: th.svg, bowl: bowlSide("UNDER", had ? 7 : 8), over: H?.svg ?? "" });
}

// ---------------------------------------------------------------- 20: takes, goes up; takes, goes up, faster. "Five."
const knees = () => "";
function s20(x, t) {
  const [a, b, c, d] = x.cue.take20, n = t < a ? 7 : t < c ? 6 : 5, one = t < (b + c) / 2, i = one ? 6 : 5, hitT = one ? a : c, up = one ? b : d, R = TR.room("BOWL", { t, flick: TR.flicker(t) }), B0 = { x: 540, y: 1080, r: 400, view: "top" };
  const push5 = ss(x.at("L16") - .32, x.at("L16") + .1, t), jump = Math.max(hump(a, a + .16, t), hump(c, c + .16, t)) * .5, w = 1 - .1 * push5;
  const bw = PR.bowl({ ...B0, n, jump, rock: 2.2 * hit(t - a, 6, 26) + 2.2 * hit(t - c, 6, 26) }), p = PR.bowl({ ...B0, n: i + 1 }).at(i);
  const H = t < d + .3 ? TC.bowlHand({ to: p.slice(0, 2), nut: { w: p[2], ang: p[3], seed: PR.NUTSEED + i }, take: t >= hitT, u: t < hitT ? lin(hitT - (one ? .3 : .26), hitT - .02, t) : 1 - lin(hitT + .05, up + .16, t), t }) : null;
  const q = bw.at(4), five = t > d + .02 ? TC.finger12({ to: l2([q[0] + 150, q[1] + 420], [q[0] * w + 540 * (1 - w), q[1] * w + 1080 * (1 - w)], fast(d + .02, x.at("L16") - .05, t)), press: hump(x.at("L16"), x.at("L16") + .25, t), t }) : null;
  return wrap(TP.push(1.0 + .08 * x.u, [540, 1080], 0, 4 * hit(t - a, 8, 40) + 4 * hit(t - c, 8, 40)), R.back + (R.mid ?? "") + knees(t) + bw.back + `<g transform="${TP.push(w, [540, 1080])}">${bw.nuts}</g>` + bw.front + (H?.svg ?? "") + (five?.svg ?? "") + (R.front ?? "") + pool([540, 1080, 620, 620, .13]) + R.light);
}

// ---------------------------------------------------------------- 21: THE FRIGHT OF THE MIDDLE
function s21(x, t) {
  const [a, b] = x.cue.down21, uAt = (q) => ss(a - .12, b, q), u = uAt(t), near = ss(x.word("L17", 5) - .3, x.word("L17", 5) + .25, t), c = x.chew, B = spot("FACEDOWN", "boy"), rec = ss(a + .35, b - .1, t);
  const g = GR.gran({ view: "FACEDOWN", pose: "down", u, lid: lerp(.4, 1, ss(b - .15, b + .1, t)), look: [-.8, .25], cheek: .78, ...jaw(x), talk: x.talk("L17", t), smile: .35 * near, stripes: lerp(.3, .85, ss(x.at("L17"), x.voEnd("L17"), t)), lag: GR.lagOf((q) => [14 * Math.sin(q * 2.4), uAt(q) * 700], t, 700) });
  const boy = P("boy", { ...B, x: B.x - 34 * rec, t, pose: "crouch", yaw: 78, pitch: lerp(4, -9, rec), back: rec, expr: { from: "listen", to: "leanBack", u: ss(a + .15, a + .5, t) }, look: [.5, lerp(-.9, -.3, u)], sweat: ss(b, x.t1, t), tremble: .35 * rec, bowl: V.FACEDOWN.bowl });
  return stage("FACEDOWN", x, { z: TP.push(1 + .03 * x.u + .15 * near, [560, 860]), hang: g.svg, tail: tailTo(boy, t), floor: PR.threadFloor("FACEDOWN", { t }).svg, boy, bowl: bowlSide("FACEDOWN", 5) });
}

// ---------------------------------------------------------------- 22: off his fingers, like a horse
function s22(x, t) {
  const [a, b] = x.cue.lips22, h = x.cue.hold22, R = TR.room("LIPS", { t, flick: TR.flicker(t) }), mid = (a + b) / 2, take = lin(a + .05, b + .15, t), lips = ss(a - .3, a + .08, t) - ss(mid + .05, b + .12, t), eat = ss(b, b + .2, t);
  const g = GR.gran({ view: "LIPS", pose: "down", lips, pitch: 6 * ss(a - .3, a, t) - 6 * eat, cheek: .3 + .6 * eat, lid: 1 - .95 * ss(b + .02, b + .3, t), look: [-.8, -.4], ...jaw(x), stripes: .75 });
  const H = TC.lipsHand({ hold: lin(x.t0 - .12, h + .28, t), take, t });
  return wrap(TP.push(1.0 + .08 * x.u, [520, 760]), R.back + g.svg + (R.mid ?? "") + H.svg + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 23: the thread twitches; he beams
const tugs = (x, t) => Math.max(...x.cue.tug23.map((c) => hump(c - .02, c + .24, t)));
function s23(x, t) {
  if (x.framing === "A") {
    const u = (t - x.f0) / (x.f1 - x.f0), th = PR.threadFloor("FACEDOWN", { t, w: 17, twitch: 1.2 * tugs(x, t), wave: lin(x.cue.tug23[0], x.cue.tug23[1], t) });
    const boy = P("boy", { ...spot("FACEDOWN", "boy"), t, pose: "crouch", yaw: 70, pitch: 12, expr: "listen", look: [.6, .7], bowl: V.FACEDOWN.bowl });
    return stage("FACEDOWN", x, { z: TP.push(1.75 + .1 * u, [880, 1660]), boy, tail: tailTo(boy, t), floor: th.svg, bowl: bowlSide("FACEDOWN", 4), pool: [860, 1500, 420, 260, .16] });
  }
  const p = x.cue.point23, k = fast(p - .04, p + .22, t), B = spot("BOYF", "boy"), hop = hit(t - p, 4, 17), th = PR.threadFloor("BOYF", { t, twitch: .15 + .9 * tugs(x, t), wave: lin(p, p + .5, t) });
  const boy = P("boy", { ...B, y: B.y + 26 - 40 * k - 10 * hop, t, pose: "crouchFront", yaw: lerp(20, 6, k), pitch: lerp(12, -3, k), roll: 4 * k + 2 * hop, expr: { from: "listen", to: "beam", u: ss(p - .1, p + .1, t) }, talk: x.talk("L18", t), hands: { R: { at: l2([680, 1660], [770, 1440 + 14 * Math.sin(t * 13) * k], k), pose: "point", aim: [.35, .9, .25], z: .6 } } });
  return stage("BOYF", x, { z: TP.push(1.03 + .05 * (t - x.f0), [450, 1120]), boy, floor: th.svg, pool: [470, 1080, 640, 760, .16] });
}

// ---------------------------------------------------------------- 24: A she winds it in | B the light goes out of his face
function s24(x, t) {
  if (x.framing === "B") {
    const s = x.cue.stare24, u = ss(s - .02, s + .3, t), B = spot("BOYF", "boy"), out = ss(s + .05, x.t1, t);
    const boy = P("boy", { ...B, y: B.y - 14 + 24 * out, t, pose: "crouchFront", yaw: lerp(6, -14, u), pitch: lerp(-3, 1, u), roll: 4 * (1 - u), under: 1 - .55 * out, expr: { from: "beam", to: "stare", u: ss(s - .06, s + .14, t) }, hands: { R: { at: l2([770, 1440], [690, 1640], ss(s, x.t1, t)), pose: "point", to: "relax", u: ss(s, s + .35, t), aim: [.3, .92, .2], z: .6 } } });
    return stage("BOYF", x, { z: TP.push(1.1 + .06 * (t - x.f0), [430, 1080]), boy, floor: PR.threadFloor("BOYF", { t, twitch: .1 }).svg });
  }
  const [a, b] = x.cue.wind24, tg = x.cue.tight24, sn = x.cue.snap24, lo = x.cue.loose24, tight = ss(b - .05, tg + .05, t) * (t < sn ? 1 : 1 - lin(sn, sn + .05, t)), loose = ss(sn, lo + .1, t), rec = hit(t - sn, 6, 24);
  const u = 1.1 * clamp(t - a, -1, b - a) + .12 * clamp(t - b, 0, sn - b) + 1.5 * Math.max(0, t - sn - .05), sm = ss(lo, lo + .22, t), str = tight * Math.sin(t * 41) * 3;
  const R = TR.room("WIND", { t, flick: TR.flicker(t), breath: .5 + .5 * Math.sin(t * 1.6) }), g = GR.gran({ view: "WIND", pose: "sit", y: V.WIND.gran[1] - 16 * rec + 8 * tight, x: V.WIND.gran[0] + str, cut: 1330, ...jaw(x), smile: .9 * sm, cheek: 1 - .8 * sm, lid: .3 + .3 * tight, look: [0, 1], pitch: 5 - 5 * rec + 3 * tight, stripes: .75 });
  const W = TC.wind24({ u, tight, loose, t, fromL: g.at.cuffL, fromR: g.at.cuffR });
  return wrap(TP.push(1.0 + .06 * x.u + .02 * tight, [520, 900], 0, -8 * rec), R.back + g.svg + (R.mid ?? "") + W.svg + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 25: the twig
function s25(x, t) {
  const [a, b] = x.cue.drag25, st = x.cue.stop25, drag = lin(a - .1, b, t), v = t - st, nod = v < 0 ? 5 * Math.sin(t * 23) * drag : 14 * Math.sin(v * 11) * Math.exp(-v * 1.35), W = PR.twig({ x: 600, y: 1250, len: 780, drag, nod, t }), B = spot("TWIG", "boy"), c = x.cue.claws25, sad = ss(x.word("L19", 2), x.word("L19", 2) + .5, t);
  const boy = P("boy", { ...B, x: B.x - 18 * ss(b - .3, b, t), t, pose: "crouch", yaw: 80, pitch: 2 + 7 * sad, back: .3 * ss(b - .3, b, t), duck: .3 * sad, expr: { from: "stare", to: "tear", u: sad }, look: [.6, lerp(.1, .5, drag)], hands: { R: { at: [410, 1560], pose: "flat", aim: [.9, .45, .2], z: .3 }, L: { at: [330, 1500], pose: "flat", aim: [.9, .3, .1], z: -.2 } } });
  const claws = [0, 1, 2, 3, 4].map((i) => ss(c[0] + i * .07, c[0] + i * .07 + .25, t)), H = TC.feed({ view: "TWIG", at: [870, 760, 220], u: lin(a - .35, c[0] + .2, t), claws, stripes: .85, t });
  return stage("TWIG", x, { z: TP.push(1.0 + .07 * ss(st, x.t1, t), [520, 1150]), hang: H.svg, tail: tailTo(boy, t), boy, floor: PR.threadFloor("TWIG", { t, to: W.at.bow, tight: drag < 1 ? .5 : .5 * (1 - lin(0, .3, v)) }).svg, over: W.svg, pool: [560, 1240, 560, 380, .14] });
}

// ---------------------------------------------------------------- 26: A his face | B two, one, none
function s26(x, t) {
  if (x.framing === "B") {
    const [a, c] = x.cue.take26, r = x.cue.rock26, n = t < a ? 2 : t < c ? 1 : 0, one = t < (a + c) / 2 + .1, i = one ? 1 : 0, hitT = one ? a : c, R = TR.room("BOWL", { t, flick: TR.flicker(t) }), B0 = { x: 540, y: 1080, r: 400, view: "top" }, v = clamp((t - r) / .95);
    const bw = PR.bowl({ ...B0, n, rock: (t > r ? 14 * Math.sin((t - r) * 14) * (1 - v) ** 2 : 0) + 2 * hit(t - a, 6, 26) + 2 * hit(t - c, 6, 26) }), p = PR.bowl({ ...B0, n: 2 }).at(i);
    const H = t < c + .5 ? TC.bowlHand({ to: p.slice(0, 2), nut: { w: p[2], ang: p[3], seed: PR.NUTSEED + i }, take: t >= hitT, u: t < hitT ? lin(hitT - .32, hitT - .02, t) : 1 - lin(hitT + .05, hitT + .42, t), t }) : null;
    return wrap(TP.push(1.0 + .12 * ss(c, x.t1, t), [540, 1080]), R.back + (R.mid ?? "") + bw.svg + (H?.svg ?? "") + (R.front ?? "") + pool([540, 1080, 620, 620, .13]) + R.light);
  }
  const u = (t - x.f0) / (x.f1 - x.f0), B = spot("BOYF", "boy"), boy = P("boy", { ...B, y: B.y + 10 * u, t, pose: "crouchFront", yaw: lerp(-8, 4, ss(0, .5, u)), pitch: lerp(0, 5, u), under: .6, expr: "tear", tear: lerp(.3, 1, ss(.1, 1, u)), blink: 0 });
  return stage("BOYF", x, { z: TP.push(1.2 + .06 * u, [430, 1060]), boy });
}

const SHOT = { 13: s13, 14: s14, 15: s15, 16: s16, 17: s17, 18: s18, 19: s19, 20: s20, 21: s21, 22: s22, 23: s23, 24: s24, 25: s25, 26: s26 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }
