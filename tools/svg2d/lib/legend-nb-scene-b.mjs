// Was it like this? (Noppera-bo): SCENE B, the stall: 6a 6b 7 8a 8b 9 10 11 12a 12b 13 14. Composer SB, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as B from "./legend-nb-scene-b.mjs";      B.draw(shot, t, x) -> the frame body (t = BOARD seconds, x = the board's kit)
//   One function per framing, a plain STATE in, the body out (set + people + things, right layer order): counter marks neck handface wipe rise reach speak lips legs chime
//   SHARED with scene C (20b, 24a): marks({ t (seconds that run on: folds + threads live), wet 0..1 (6b 1, 20b .15, 24a 0), lit 0..1 (1 = all lit; 6b: how far the lamp light has come), rub: seconds since his thumb began (undefined = no thumb), stop: second of rub where it stops,
//        bg: svg behind the sleeve (default: a dark wall with one soft light; it shows only in two narrow strips), z, px, d, rot (camera: NP.cam numbers), lamp 0..1 (amber light on the cloth from the right, 6b 1) }) -> svg
import * as NB from "./legend-nb-look.mjs";
import * as NP from "./legend-nb-plan.mjs";
import * as ST from "./legend-nb-stall.mjs";
import * as TH from "./legend-nb-things.mjs";
import * as NG from "./folklore/cast/nb-ghost.mjs";
import * as SK from "./folklore/cast/nb-skin.mjs";
import { oldHead } from "./folklore/cast/nb-heads.mjs";
import { act, sleeveMarks } from "./folklore/base/people/noppera.mjs";
const { clamp, lerp, mix, E } = NB, M = NB.M;
const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (a, b, t) => ss((t - a) / (b - a)), out = (u) => 1 - (1 - clamp(u)) ** 3;
const all = (h) => h.back + h.front + h.feat, cam = (s, body) => `<g transform="${NP.cam(s.z ?? 1, s.px ?? [540, 960], s.d ?? [0, 0], s.rot ?? 0)}">${body}</g>`;
const LAMP = { side: 1, col: E.lampRim, a: 0.8 }, MOON = { side: 1, col: E.moonRim, a: 0.75 };

// ---------------------------------------------------------------- 6a
export function counter(s) {
  const { t } = s, V = NP.VIEWS.COUNTER, st = ST.stall("COUNTER", t, { lamp: 1, steam: 0.7, wind: 0.4 }), old = act("old", "COUNTER", s.tOld ?? t, { rim: { ...LAMP, side: 1 }, talk: s.talk, by: 24 }), man = act("shiro", "COUNTER", t, { rim: { ...LAMP, side: -1 }, ...s.shiro });
  const lamp = TH.lampHeld({ ...V.lamp, hold: old.at.hands?.R ?? undefined, t, lit: 1, swing: 3 * Math.sin(t * 2.2) }), ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.4), lit: 1 });
  return cam(s, st.back + old.back + st.mid + ch.svg + man.back + lamp.svg + old.front + man.front + st.front + lamp.light + ch.light + st.light);
}
// ---------------------------------------------------------------- 6b, 20b, 24a
export function marks(s = {}) {
  const t = s.t ?? 0, m = sleeveMarks({ t, wet: s.wet ?? 0, lit: s.lit ?? 1, rub: s.rub, stop: s.stop }), bg = s.bg ?? `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(M.wallID, E.ink, 0.45)}"/>`;
  return cam(s, bg + m.svg);
}
// ---------------------------------------------------------------- 7, 8a
export function neck(s) {
  const { t } = s, V = NP.VIEWS.NECK, u = s.u ?? 0, g = NG.neckGrow({ u, t }), a = g.at.top, st = ST.stall("NECK", t, { lamp: 1, brush: [a[0], a[1], clamp(u * 2.2)], wind: 0.35 });
  const h = oldHead({ x: g.head[0], y: g.head[1], k: lerp(290, 300, u), yaw: -40, roll: g.roll, expr: "warm", t, blink: 0, talk: s.talk ?? 0, rim: { ...LAMP, side: 1 } });
  const b = act("old", "NECK", t, { head: false, rim: LAMP }), man = act("shiro", "NECK", s.tMan ?? t, { rim: { ...LAMP, side: 1 }, ...s.shiro }), ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.35), lit: 1 });
  return cam(s, st.back + b.back + b.front + st.mid + ch.svg + g.svg + all(h) + man.back + man.front + st.front + ch.light + st.light);
}
// ---------------------------------------------------------------- 8b
export function handface(s) {
  const { t } = s, st = ST.stall("HANDFACE", t, { lamp: 1 }), man = act("shiro", "HANDFACE", t, { rim: { ...LAMP, side: 1 }, ...s.shiro });
  return cam(s, st.back + (st.mid ?? "") + man.back + man.front + st.front + st.light);
}
// ---------------------------------------------------------------- 9
export function wipe(s) {
  const { t, u = -1, run = 0 } = s, V = NP.VIEWS.WIPE.heads.old, st = ST.stall("WIPE", t, { lamp: 1 }), b = act("old", "WIPE", t, { head: false, rim: LAMP });
  const h = oldHead({ ...V, y: V.y + 2 * Math.sin(t * 1.4), expr: "warm", t, talk: s.talk ?? 0, blink: 0, rim: { ...LAMP, side: 1 } }), w = SK.wipeFace({ front: h.front, feat: h.feat, at: h.at, k: V.k, u: Math.max(0, u), run, t, pal: "oskin" });
  const o = s.off ?? 0, hd = s.hand ? NG.whiteHand({ x: w.hand[0] + (s.hx ?? 0), y: w.hand[1] + (s.hy ?? 0), k: V.k, size: V.k * 0.78, ang: -68, pose: "wipe", side: 1, t }) : null;
  return cam(s, st.back + (st.mid ?? "") + b.back + h.back + (u >= 0 ? w.face : h.front + h.feat) + b.front + (hd?.svg ?? "") + st.front + st.light);
}
// ---------------------------------------------------------------- 10
export function rise(s) {
  const { t } = s, g = NG.ghost("rise", { t, ...s.ghost }), st = ST.stall("RISE", t, { lamp: s.lamp ?? 0, roof: s.roof ?? 0, t0: s.t0 ?? 99, steam: 0.4, coal: 0.9 }), man = act("shiro", "RISE", t, { rim: { ...MOON, side: 1 }, ...s.shiro });
  return cam(s, st.back + g.back + st.mid + g.front + g.hand + man.back + man.front + st.front + st.light);
}
// ---------------------------------------------------------------- 11
export function reach(s) {
  const { t } = s, st = ST.stall("REACH", t, { lamp: 0, roof: 1, broken: 0.5, coal: 1, t0: -0.4 }), g = NG.ghost("reach", { t, ...s.ghost }), man = act("shiro", "REACH", t, { rim: { side: 1, col: E.coalRim, a: 0.8 }, ...s.shiro }), ch = TH.chime({ ...st.at.chime, t, ...TH.ringing(t, s.ring ?? [], 0.4), lit: 0.1 });
  return cam(s, st.back + g.back + st.mid + ch.svg + g.front + man.back + man.front + g.hand + st.front + st.light);
}
// ---------------------------------------------------------------- 12a, 12b
export function speak(s) { const { t } = s, st = ST.stall("SPEAK", t, { lamp: 0 }), g = NG.ghost("speak", { t, talk: s.talk ?? 0 }); return cam(s, st.back + (st.mid ?? "") + g.back + g.front + st.front + st.light); }
export function lips(s) {
  const { t } = s, st = ST.stall("LIPS", t, { lamp: 0 }), man = act("shiro", "LIPS", t, { under: 1, rim: { ...MOON, side: -1 }, ...s.shiro }), hd = NG.whiteHand({ x: s.hx ?? 1090, y: s.hy ?? 1060, size: 620, ang: -84, side: 1, pose: "open", open: 0.35, ink: 1, under: 0.8, t });
  return cam(s, st.back + (st.mid ?? "") + man.back + man.front + hd.svg + st.front + st.light);
}
// ---------------------------------------------------------------- 13
export function legs(s) {
  const { t } = s, st = ST.stall("LEGS", t, { lamp: 0, broken: 0.6, roof: 1 }), g = NG.ghost("legs", { t, shut: s.shut ?? 0 }), man = act("shiro", "LEGS", t, { rim: { ...MOON, side: 1 }, ...s.shiro });
  return cam(s, st.back + g.back + (st.mid ?? "") + g.hand + man.back + man.front + st.front + st.light);
}
// ---------------------------------------------------------------- 14
export function chime(s) {
  const { t, u } = s, st = ST.stall("CHIME", t, { lamp: 0, broken: 1, roof: 1 }), g = NG.ghost("chime", { t, u, smile: s.smile, yaw: s.yaw }), c = st.at.chime, hold = g.at.holds;
  const ch = TH.chime({ ...c, ...(hold ? { x: g.at.grip[0], y: g.at.grip[1] } : {}), t, ...TH.ringing(t, s.ring ?? [], 0.25), tilt: s.tilt ?? 0, lit: 0.3 });
  return cam(s, st.back + g.back + st.mid + ch.svg + g.hand + st.front + ch.light + st.light);
}

// ================================================================ the motion
const push = (x, t, a, px, d = [0, 0], rot = 0) => { const u = ss((t - x.t0) / (x.t1 - x.t0)) * 0.5 + 0.5 * clamp((t - x.t0) / (x.t1 - x.t0)); return { z: 1 + a * u, px, d, rot: rot * u }; };
const D = {
  "6a": (t, x) => counter({ t: t - x.t0, talk: x.talk("L06", t), ...push(x, t, 0.04, [560, 1000]) }),
  "6b": (t, x) => marks({ t: t - x.t0, wet: 1, lit: 0.15 + 0.85 * seg(x.t0 + 0.05, x.t0 + 0.75, t), ...push(x, t, 0.05, [540, 900]) }),
  "7": (t, x) => neck({ t: t - x.t0, u: clamp((t - x.cues.neckGo) / (x.cues.neckDone - x.cues.neckGo)), shiro: { talk: x.talk("L07", t) } }),
  "8a": (t, x) => neck({ t: t - x.T["7"], u: 1, talk: x.talk("L08", t), shiro: { expr: { from: "tenderSmile", to: "stopSmile", u: seg(x.t0 + 0.2, x.t0 + 0.7, t) } } }),
  "8b": (t, x) => handface({ t: t - x.t0, shiro: { talk: x.talk("L09", t) }, ...push(x, t, 0.04, [540, 900]) }),
  "9": (t, x) => { const w = x.cues.wipe, u = (t - w) / 1.1; return wipe({ t: t - x.t0, u: u < 0 ? -1 : clamp(u), run: clamp((t - w - 1.1) / 2), hand: t > w - 0.4, hx: 700 * (1 - out((t - w + 0.4) / 0.4)), talk: x.talk("L10", t), ...push(x, t, 0.05, [540, 880]) }); },
  "10": (t, x) => {   // three stops (x.cues.stops = the second it STANDS), a wait after each; the roof breaks over its back; the neck last
    const [a, b, c] = x.cues.stops, s1 = out((t - x.t0 - 0.05) / (a - x.t0 - 0.05)), s2 = seg(b - 0.42, b, t), s3 = clamp((t - c + 0.16) / 0.2) ** 1.6, s4 = clamp((t - c - 0.24) / 0.95), sh = t > c - 0.02 ? 5 * Math.exp(-(t - c) * 7) : 0, bump = t > b - 0.05 ? 3 * Math.exp(-(t - b) * 9) : 0;
    return rise({ t: t - x.t0, ghost: { s1, s2, s3, s4, press: seg(x.cues.faces - 0.35, x.cues.faces + 0.35, t) }, lamp: 1 - seg(x.cues.lampOut, x.cues.lampOut + 0.28, t), roof: seg(c - 0.1, c + 0.1, t), t0: c - x.t0 - 0.06, shiro: { dx: -46 }, ...push(x, t, 0.03, [560, 800], [(sh + bump) * Math.sin(t * 71), (sh + bump) * Math.cos(t * 83)]) });
  },
  "11": (t, x) => reach({ t: t - x.t0, ghost: { whisper: x.cues.whisper.map((w) => Math.sin(Math.PI * clamp((t - w) / 0.32))) }, ...push(x, t, 0.05, [540, 1000]) }),
  "12a": (t, x) => speak({ t: t - x.t0, talk: x.talk("L13", t), ...push(x, t, 0.05, [540, 1200]) }),
  "12b": (t, x) => lips({ t: t - x.t0, ...push(x, t, 0.05, [520, 1000]) }),
  "13": (t, x) => legs({ t: t - x.t0, shut: seg(x.cues.emptyHand - 0.5, x.cues.emptyHand + 0.3, t), ...push(x, t, 0.03, [540, 900]) }),
  "14": (t, x) => chime({ t: t - x.t0, u: clamp((t - x.t0) / (x.t1 - x.t0)), ring: [[x.cues.chime14 - x.t0, 0.9]], ...push(x, t, 0.04, [540, 900]) }),
};
export const draw = (shot, t, x) => D[shot](t, x);
