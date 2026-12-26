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
export const HAS = [1, 2, 3, 4, 5];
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
function bed1(x, t) {
  const F = TR.flicker(t), R = TR.room("BED", { t, flick: F, breath: .5 + .5 * Math.sin(t * 1.6) });
  const g = GR.gran({ view: "BED", pose: "sit", ...jawOf(x), crumbs: 1, stripes: .25, lid: 0 });
  // both hands lie on the quilt's edge, one half over the other, and never move
  const hr = TH.reach({ x: 432, y: 1078, w: 104, dir: 24, hand: "R", side: "back", open: .62, spread: .35, claws: 0, stripes: .3, from: g.at.cuffL, bend: .2 }), hl = TH.reach({ x: 590, y: 1074, w: 104, dir: 156, hand: "L", side: "back", open: .62, spread: .35, claws: 0, stripes: .3, from: g.at.cuffR, bend: -.2 });
  const girl = P("girl", { ...who("BED", "girl"), t, pose: "lie", yaw: -30, roll: 22, expr: "stiff", look: [-.7, -.8], talk: x.talk("L01", t), cut: PP.EDGE.BED, clip: false, hands: { L: { at: [716, 1278] }, R: { at: [812, 1376] } } });
  const [gx, gy, gh] = V.BED.glass, L = lampAt("BED", F, t), G = PR.glass({ x: gx, y: gy, h: gh, tableY: null, shake: x.chew.pulse, t });
  const c = clamp((x.s - .24) / .55), crumb = c > 0 && c < 1 ? PR.crumbs({ x: g.at.lipR[0], y: g.at.lipR[1] + 8, w: 30, n: 4, seed: 3, u: c * c, h: 330, k: 11 }) : "";
  return wrap(TP.push(lerp(1, 1.05, x.u), [700, 930]), R.back + g.svg + girl.svg + R.mid + hl.svg + hr.svg + girl.hands + crumb + R.front + G.svg + L.svg + R.light + L.glow);
}

// ---------------------------------------------------------------- 2: the cheek stops. "Peanuts, darling."
function cheek2(x, t) {
  const q = x.cue, F = TR.flicker(t), R = TR.room("CHEEK", { t, flick: F }), e = ss(q.eye2, q.eye2 + .16, t), d = ss(q.eye2 + .1, q.eye2 + .42, t);
  const g = GR.gran({ view: "CHEEK", pose: "near", ...jawOf(x), crumbs: 1, lidR: .42 * e, look: [lerp(-.35, .9, d), lerp(0, 1, d)], talk: x.talk("L02", t) * .8 });
  return wrap(TP.push(lerp(1.02, 1.1, x.u), [700, 960]), R.back + g.svg + (R.mid ?? "") + (R.front ?? "") + R.light);
}

// ---------------------------------------------------------------- 3: "Grandma has no teeth."
function glass3(x, t) {
  const F = TR.flicker(t), R = TR.room("GLASS", { t, flick: F }), [gx, gy, gh] = V.GLASS.glass, L = lampAt("GLASS", F, t);
  const g = GR.gran({ view: "GLASS", pose: "near", ...jawOf(x), crumbs: 1 }), G = PR.glass({ x: gx, y: gy, h: gh, side: -1, tableY: V.GLASS.tableY - 260, shake: x.chew.pulse, t });
  return wrap(TP.push(lerp(1, 1.07, x.u), [540, 1240]), R.back + g.svg + (R.mid ?? "") + R.front + L.svg + G.svg + R.light + L.glow);
}

// ---------------------------------------------------------------- 4: the head comes round      5: "Where's my brother?" "Asleep, darling."
function pov(x, t, { g: go, press = 0, kid = "", z }) {
  const F = TR.flicker(t), R = TR.room("POV", { t, flick: F, flat: { press } }), g = GR.gran({ view: "POV", pose: "back", stripes: .25, ...go }), L = lampAt("POV", F, t);
  const cuff = (c, s) => TH.reach({ x: c[0] + s * 26, y: 1235, w: 118, dir: 90 - s * 22, hand: s < 0 ? "L" : "R", side: "back", open: .8, spread: .8, claws: 0, stripes: .3, from: c, bend: s * .06 }).svg;
  return wrap(z, R.back + g.svg + R.mid + cuff(g.at.cuffL, -1) + cuff(g.at.cuffR, 1) + kid + R.front + L.svg + R.light + L.glow);
}
// she turns vertebra by vertebra: a slow way with five small catches in it, and then a dead stop
const round4 = (a, b, t) => { const u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u); return clamp(e - .02 * Math.sin(e * 2 * Math.PI * 5)); };
function turn4(x, t) {
  const [a, b] = x.cue.turn4, u = round4(a, b, t), s = x.cue.smile4;
  return pov(x, t, { z: TP.push(1.12 + .03 * x.u, [540, 800]), g: { turn: u, ...jawOf(x), cheek: 1 - ss(s - .02, s + .26, t), smile: ss(s, s + .34, t), lid: .2 * ss(b - .2, b + .1, t), look: [0, .8], lag: GR.lagOf((q) => { const w = GR.wayOf(round4(a, b, q)); return [w.x * 440, w.y * 440]; }, t, 440) } });
}
function flat5(x, t) {
  const p0 = x.cue.press5, bite = x.voEnd("L04"), B = x.framing === "B", c = ss(bite - .14, bite + .16, t);
  const inn = out(x.t0 - .1, p0 + .12, t), press = ss(p0 - .02, p0 + .2, t) - .35 * bump(t - p0 - .42, .16), sh = 1.6 * Math.sin(t * 47) * inn;
  const [kx, ky, kw] = V.POV.khand, hx = lerp(kx + 60, kx - 10, inn) + sh, hy = lerp(ky + 620, ky + 128, inn) + 16 * press;
  const kid = TH.kidHand({ who: "girl", x: hx, y: hy, w: kw * 1.15, dir: -100, side: "back", hand: "R", open: .95, spread: .8, from: [hx + 120, 2240], via: [hx + 50, hy + 420], sleeve: 0 }).svg;
  return pov(x, t, { press, kid, z: B ? TP.push(lerp(1.14, 1.2, fu(x, t)), [540, 1010], 0, 20) : TP.push(lerp(1, 1.04, fu(x, t)), [540, 1010]), g: { turn: 1, ...jawOf(x), smile: 1 - .8 * c, cheek: c, lid: .2, look: [0, 1], talk: x.talk("L05", t) } });
}

const SHOT = { 1: bed1, 2: cheek2, 3: glass3, 4: turn4, 5: flat5 };
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](x, t); }
