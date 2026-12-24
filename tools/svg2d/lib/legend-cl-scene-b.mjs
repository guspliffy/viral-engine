// We don't have a clown: THE FILM, shots 19-33 (the phone looks, the run, the needle, the hand that doesn't come, why, and the second). SB (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, clown, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   stateOf(shot, t, x) -> { f: name of the framing function, ...plain numbers };  FRAME[f](state) -> svg.  Motion lives in stateOf only, the picture in FRAME only.
//   FRAME: phoneUp (19)  walk (20)  screen (21, 23A, 24B)  run (22)  neck (23B)  door (24A, 24C)  wait (25)  snow (26)  lap (27 far)  collar (27 near)  lapPhone (28A)  wide (28B)  boy (29A, 30)  behind (29B)  lids (31)  chair (32, 33)
//   WAIT = the one moment seen from both sides (25 and 29B): chain, her raised shoulders, the boy's lifted head. Never a number of it anywhere else.
//   Times inside a shot come from x.s, x.f0, x.word, x.voEnd, x.squeaks; what ends a shot hangs on x.t1.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as CL from "./legend-cl-look.mjs";
import * as CP from "./legend-cl-plan.mjs";
import * as CC from "./legend-cl-clown.mjs";
import * as PP from "./legend-cl-people.mjs";
import * as CH from "./legend-cl-house.mjs";
import * as HM from "./legend-cl-home.mjs";
import * as CR from "./legend-cl-props.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = CL, V = CP.VIEWS, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 2.3) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- time
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
function tk(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mixV(K[i - 1][1], K[i][1], ease((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function ex(t, K, dur = 0.2) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; if (!i) return K[0][1]; const u = (t - K[i][0]) / (K[i][2] ?? dur); return u >= 1 ? K[i][1] : { from: K[i - 1][1], to: K[i][1], u: ease(u) }; }
const hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)) ** 2);

// ---------------------------------------------------------------- picture
const push = (s, body) => { const z = s.z ?? 1; return z === 1 && !s.dx && !s.dy ? body : `<g transform="${CP.push(z, s.at ?? [540, 960], s.dx ?? 0, s.dy ?? 0)}">${body}</g>`; };
const P = (view, who, { dx = 0, dy = 0, kk = 1, ...o } = {}) => { const [x, y, k] = V[view].people[who]; return { x: x + dx, y: y + dy, k: k * kk, ...o }; };
const miss = (n, p) => { if (typeof process !== "undefined" && process.env.SB_MISS) for (const q of [p, ...(p.people ?? [])]) for (const [k, v] of Object.entries(q.miss ?? {})) if (v > 12) console.error("MISS", n, k, Math.round(v)); return p; };
const pth = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
const ln = (d, w, c, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`;
const inkd = (d, c, w = 7) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round"/>`;
const phoneAt = (p, o) => (p ? CR.phone({ x: p[0], y: p[1], ang: p[2], h: p[3], ...o }).svg : "");
const WARM = { from: [1080, 800], col: E.bulb, a: 0.25 };
const lit = (x, y, a = 0.3) => ({ from: [x, y], col: E.screen, a });

// THE ONE MOMENT of 25 and 29B: she waits, he has stopped
const WAIT = { chain: 0, lift: 0.035, u: 1 };          // chain shut, shoulders + head raised by .035 k, the boy's head all the way up

// ================================================================ FRAMES
export const FRAME = {
  run(s) {
    const R = CH.house("STAIRSDOWN", { t: s.t, lamp: [s.ph[0], s.ph[1], 620, 1] }), c = CC.descend({ u: s.u, ph: s.step, t: s.t, ...s.him });
    const j = miss("22", PP.carry({ view: "front", jess: { ...P("STAIRSDOWN", "jess22", s.jess), hands: { R: { pose: "phoneFront", at: s.ph, h: s.phH, ang: -8 } } }, toby: { x: 280, y: 1390, k: 265, head: "down", expr: "hide", ...s.toby }, t: s.t, light: lit(660, 1500, 0.4), rim: E.tv }));
    return push(s, R.back + R.mid + R.front + `<g transform="${CP.push(s.hs, c.at.nose, 0, s.hy)}">${c.svg}</g>` + j.front + phoneAt(j.at.phone, { side: "back", ring: 1, t: s.t }) + j.hands + R.light);
  },
  screen(s) {
    const [x, y, h] = s.ph ?? V.SCREEN.phone, R = CH.house("SCREEN", { t: s.t, dim: s.dim ?? 0, lamp: [x, y, 900, s.glow ?? 1] }), p = CR.phone({ x, y, h, ang: s.ang ?? -3, screen: s.screen, battery: s.batt, pic: s.pic, ring: s.ring ?? 0, t: s.t });
    return push(s, R.back + holdBack(p.at, h) + p.svg + (s.shut ? shut(p.at, s.shut) : "") + thumbOn(p.at, h, s) + R.light);
  },
  neck(s) {
    const R = CH.house("NECK", { t: s.t }), c = CC.neck({ t: s.t }), j = miss("23", PP.carry({ view: "front", jess: { ...P("NECK", "jess"), ...s.jess }, toby: { ...P("NECK", "toby"), head: "down", expr: "hide" }, t: s.t, light: lit(380, 1700, 0.35), rim: E.tv }));
    return push(s, R.back + c.behind + j.svg + c.hands + R.light + bead(needleLine(c.at.R.grip, 186, 420 * 0.85), s.bead));
  },
  wait(s) {
    const R = CH.house("DOORSIDE", { t: s.t, chain: s.chain, pull: s.pull, lamp: null }), k = R.at.chain;
    const j = miss("25", PP.carry({ view: "door", jess: { ...P("DOORSIDE", "jess", { dy: -s.lift * 430 }), ...s.jess, hands: { R: { at: [k[0] + s.fx, k[1] + s.fy], z: 0.95, pose: "button", aim: [-0.9, 0.1, 0.2], palm: "down" } } }, toby: { ...P("DOORSIDE", "toby"), u: WAIT.u, expr: "watch" }, t: s.t, light: { from: [1080, 1300], col: E.tv, a: 0.34 }, rim: E.tv }));
    return push(s, R.back + j.svg + R.front + R.light);
  },
  behind(s) {
    const R = CH.house("BEHIND", { t: s.t, chain: s.chain }), c = CC.behind({ t: s.swing, ...(s.come > 0 ? { R: { from: [270, 1230], at: [560 - 46 * s.come, 1330 + 22 * s.come], ang: -28 + 5 * s.come, pose: "pinch", bend: -1, hk: 1.05, flip: false, needleAng: -30 + 6 * s.come, needleLen: 0.62 } } : {}) });
    const j = miss("29B", PP.carry({ view: "behind", jess: { ...P("BEHIND", "jess", { dy: -WAIT.lift * 370 }), t: 0 }, toby: { ...P("BEHIND", "toby"), u: WAIT.u, expr: "red", look: [-0.8, -0.05], ...s.toby }, t: s.t, rim: E.tv }));
    return push(s, R.back + `<g transform="translate(${f1(-34 * s.come)} ${f1(-16 * s.come)})">${c.behind}</g>` + j.svg + c.hands + R.light);
  },
};

// ---------------------------------------------------------------- small things
// her hand round the big phone: fingers behind its left edge, the ball of the hand and the sleeve below right
const holdBack = (at, h) => { const [tl, , , bl] = [at.tl, at.tr, at.br, at.bl], L = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]), d = [(bl[0] - tl[0]) / L, (bl[1] - tl[1]) / L], ang = Math.atan2(d[1], d[0]) * 180 / Math.PI - 90; let s = "";
  [[0.47, 0.115, 0.05], [0.58, 0.125, 0.052], [0.69, 0.12, 0.052], [0.795, 0.1, 0.046]].forEach(([v, len, r], i) => { const X = tl[0] + (bl[0] - tl[0]) * v, Y = tl[1] + (bl[1] - tl[1]) * v, l = len * h * 0.42, w = r * h; s += `<g transform="translate(${f1(X)} ${f1(Y)}) rotate(${f1(ang + 4 - i * 4)})">${inkd(`M${f1(l * 2)} ${f1(-w)}H${f1(-l + w)}C${f1(-l - w * 0.35)} ${f1(-w)} ${f1(-l - w * 0.35)} ${f1(w)} ${f1(-l + w)} ${f1(w)}H${f1(l * 2)}Z`, M.skin, 9)}${pth(`M${f1(l * 2)} ${f1(w * 0.25)}H${f1(-l + w * 0.2)}C${f1(-l + w * 0.1)} ${f1(w * 0.7)} ${f1(-l + w * 0.6)} ${f1(w * 0.86)} ${f1(-l + w)} ${f1(w * 0.88)}H${f1(l * 2)}Z`, M.skinS)}${ln(`M${f1(-l + w * 0.5)} ${f1(-w * 0.55)}H${f1(l * 0.2)}`, w * 0.16, M.skinL, 0.8)}</g>`; });
  return s; };
// her thumb: 0 rests on the right edge of the phone, 1 on the red button
const thumbOn = (at, h, s) => { const u = s.thumb ?? 0, a = [at.br[0] - 0.1 * h, at.br[1] - 0.22 * h], b = at.red; return PP.thumb({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) - 0.05 * h * Math.sin(Math.PI * u), k: 0.38 * h, press: s.press ?? 0, t: s.t }).svg; };
// the picture of a dying screen: it falls together to a line, then a point. u 0..1
function shut(at, u) { return ""; }
// one bead of light runs along the needle
const needleLine = (g, ang, len) => { const a = ang * Math.PI / 180, l = len * 0.72, e = [g[0] - Math.cos(a) * l * 0.28, g[1] - Math.sin(a) * l * 0.28]; return (u) => [e[0] + Math.cos(a) * l * u, e[1] + Math.sin(a) * l * u]; };
const bead = (at, u) => { if (u == null || u <= 0 || u >= 1) return ""; const [x, y] = at(lerp(0.42, 1, u)), r = 13 * Math.sin(Math.PI * u) + 4; return pth(`M${f1(x - r * 2.2)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y - r * 2.2)}Q${f1(x)} ${f1(y)} ${f1(x + r * 2.2)} ${f1(y)}Q${f1(x)} ${f1(y)} ${f1(x)} ${f1(y + r * 2.2)}Q${f1(x)} ${f1(y)} ${f1(x - r * 2.2)} ${f1(y)}Z`, E.glint); };

// 22: both arms wide, a hand on each wall in turn; the right glove (screen left) carries the needle, point toward her
function arms22(u, ph) { const e = u * u * (1.6 - 0.6 * u), a = V.STAIRSDOWN.people.clown20, b = V.STAIRSDOWN.people.clown22, k = lerp(a[2], b[2], e), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), w = Math.sin(ph * Math.PI);
  return { L: { at: [x - k * (1.5 + 0.12 * w), y + k * (0.25 + 0.4 * w)], ang: -20, pose: "pinch", bend: -1, needleAng: 62, needleLen: 0.8 }, R: { at: [x + k * (1.62 - 0.12 * w), y + k * (0.55 - 0.45 * w)], ang: -50, pose: "reach", bend: 1 } }; }

// ================================================================ STATES
export function stateOf(n, t, x) {
  const s = x.s, b = { t }; switch (n) {
    case 22: {
      // 11 landings, one leg after the other: a foot lands when ph = n + .5
      const last = x.squeaks.at(-1) ?? x.t1 - 0.2, bend = seg(t, last - 0.05, x.t1 + 0.05), u = lin(t, x.t0, last), step = Math.max(0, x.steps - 1) + (x.steps ? x.stepU : 0) + 0.5, air = x.steps && x.steps < x.squeaks.length ? Math.sin(Math.PI * x.stepU) : 0, g = 0.35 + 0.65 * u;
      const since = x.steps ? t - x.squeaks[x.steps - 1] : 9, hit = Math.exp(-since * 16) * g;
      const st = s / 0.62, jk = 1 + 0.05 * lin(s, 0, x.d);
      return { f: "run", ...b, u, step, hs: 1 + 0.22 * u ** 3 + 0.12 * bend, hy: -air * 34 * g + 50 * bend, him: { ...arms22(u, step), pitch: 10 + 6 * bend }, dx: 7 * hit * (x.steps % 2 ? 1 : -1), dy: 12 * hit, z: 1.03, at: [540, 1100],
        ph: [690 + 3 * hz(t, 1.6), 1545 + 8 * hz(st, 1)], phH: 330, jess: { pose: "stairs", dir: "down", step: st / 2, kk: jk, expr: ex(s, [[0, "stopped"], [0.35, "panic"]]), look: [0.35, 0.95], pitch: 16, headYaw: 10 }, toby: {} };
    }
    case 23: {
      if (x.framing === "B") { const q = t - x.f0; return { f: "neck", ...b, t: x.f0, z: 1 + 0.04 * lin(t, x.f0, x.f1), at: [600, 1050], jess: { expr: "terror", look: [0.95, 0.25], idle: 0, headYaw: 4, lids: 0.12 * hump(q, 0.95, 1.2) }, bead: lin(q, 0.35, 0.95) }; }
      const q = t - x.f0, cam = q >= 0.35; return { f: "screen", ...b, screen: cam ? "camera" : "call", batt: cam && hz(t, 2.2) > 0.4 ? 0.001 : 0.01, ring: cam ? 0 : 1, pic: cam ? CC.phonePic({ near: true, t: x.f0 }) : "", thumb: cam ? 1 - seg(q, 0.38, 0.62) : seg(q, 0, 0.15), press: seg(q, 0.13, 0.22) * (1 - seg(q, 0.32, 0.4)), z: 1 + 0.03 * lin(t, x.f0, x.f1) };
    }
    case 25: {
      const sq = x.squeaks[0] ?? x.t0 + 0.3, end = x.t1, a = t - sq, live = 1 - seg(t, x.t0 + 0.1, sq + 0.45), cl = seg(a, 0, 0.1), open = seg(t, end - 0.4, end - 0.06);
      return { f: "wait", ...b, chain: 0.6 * open, pull: lerp(1, 0.5, seg(a, 0.4, 0.8)) * (1 - open), fx: 9 * live * hz(t, 4.3), fy: 7 * live * hz(t, 5.1, 1), lift: WAIT.lift + 0.02 * hump(a, 0, 0.7), z: 1 + 0.04 * lin(s, 0, x.d), at: [600, 960],
        jess: { expr: "eyesShut", shake: 0.5 * seg(a, 0, 0.3), roll: 2 * cl } };
    }
    case 29: {
      const q = t - x.f0, stop = x.squeaks[0] ?? x.f0 + 0.1, w = clamp((stop - t) / Math.max(0.03, stop - x.f0));
      return { f: "behind", ...b, chain: WAIT.chain, come: w, swing: x.f0 + (t < stop ? t - x.f0 : 0.1 + 0.8 * (1 - Math.exp(-(t - stop) * 3.2))), z: 1 + 0.06 * lin(t, x.f0, x.f1), at: [450, 830], toby: { shake: 0.4, tear: 0.4 + 0.6 * seg(q, 0.7, 1.9) } };
    }
  }
  return null;
}

export const HAS = [22, 23, 25, 29];
export function draw(shot, t, x) { PP.resetIds(); const s = stateOf(shot, t, x); return s ? FRAME[s.f](s) : ""; }
