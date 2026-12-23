// The doll in the hut: THE FILM, shots 19-33 (out of the hearth, she feeds them, the last morning, the boy goes, frame 0 again). SB (Opus 5.6), 23 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header): x.s, x.framing, x.f0, x.word, x.talk, x.knocks are read. The board does mood, grade, vignette, grain, captions.
//   SHOT[n](t, x) = one shot; every number is typed from SHOT-SPEC in seconds inside the shot (x.s) or hangs on a word / knock.
//   she({ x, y, k, ...doll options })   stage 4 with her light: lit from the right below by her embers, one moon rim at the left.
//   feedArm({ grip, from, via, k, ang, load, len, spoonAng })  -> svg: her black arm from outside the frame, mitten, spoon in it.
//   mouthFrame({ t, drop 0..1, lip px })   27B: her mouth round the picture: cloth lip above, tines left and right of his cheeks.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import * as TP from "./legend-tu-plan.mjs";
import * as TH from "./legend-tu-hut.mjs";
import * as TY from "./legend-tu-yard.mjs";
import * as TR from "./legend-tu-props.mjs";
import * as PP from "./legend-tu-people.mjs";
import { doll, sackHead, mitt, strawTube, strawPal, sackFace, looseStraw, curve } from "./folklore/cast/tuntschi.mjs";
import { tableFrame, tk, seg, go, ex, ease, looseBits } from "./legend-tu-scene-a.mjs";
const { M, E, INK, clamp, lerp, mix, uid } = TU, V = TP.VIEWS, D2R = Math.PI / 180, f1 = (v) => Math.round(v * 10) / 10;
const rnd = (a, b = 0) => { const s = Math.sin(a * 91.7 + b * 217.3 + 2.9) * 43758.5453; return s - Math.floor(s); };
const pulse = (t, a, d) => (t < a || t > a + d ? 0 : 1 - (t - a) / d), hz = (t, f, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
const G = (tr, s) => `<g transform="${tr}">${s}</g>`, push = (z, at, body, dx = 0, dy = 0) => G(TP.push(z, at, dx, dy), body), al = (a, s) => (a >= .995 ? s : a <= .005 ? "" : `<g opacity="${f1(a * 100) / 100}">${s}</g>`);
const P = (view, w) => { const [x, y, k] = V[view].people[w]; return { x, y, k }; }, parts = (p) => p.back + p.front + p.hands;
const RIM = { side: 1, rim: E.moonRim, rimSide: -1 }, she = (o) => doll({ stage: 4, light: RIM, ...o, ember: (o.ember ?? .8) + .35 * (o.talk ?? 0) });
const EMB = (from, a = .34) => ({ from, col: E.ember, a });
// embers that rise from her: few, seeded, for a phone
const sparks = (t, [x0, y0, x1, y1], n = 9, seed = 1, h = 420) => { let s = ""; for (let i = 0; i < n; i++) { const per = 1.6 + 1.5 * rnd(i, seed), u = (t / per + rnd(i, seed + 1)) % 1, x = lerp(x0, x1, rnd(i, seed + 2)) + 26 * hz(t, .5, i * 2), y = lerp(y0, y1, rnd(i, seed + 3)) - h * u, a = Math.min(1, u * 6) * (1 - u), r = 3.5 + 5 * rnd(i, seed + 4); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * (1.2 - .5 * u))}" fill="${i % 3 ? E.ember : E.emberL}" opacity="${f1(a * 10) / 10}"/>`; } return s; };
const glow = (x, y, rx, ry, a, c = E.ember) => { const id = uid("gl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".5" stop-color="${c}" stop-opacity=".38"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" opacity="${f1(a * 100) / 100}"/>`; };
// two ember eyes alone in the dark: open 0 a line .. 1 round
const eyes = (L, r, open, a = 1, look = [0, 0]) => L.map(([x, y]) => glow(x, y, r * 3.2, r * 3.2, .5 * a * open, E.ember) + `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(Math.max(2.5, r * open))}" fill="${E.emberD}" opacity="${a}"/><ellipse cx="${f1(x + look[0] * r * .3)}" cy="${f1(y + look[1] * r * .3)}" rx="${f1(r * .72)}" ry="${f1(Math.max(2, r * .72 * open))}" fill="${E.ember}" opacity="${a}"/><circle cx="${f1(x + look[0] * r * .35)}" cy="${f1(y + look[1] * r * .35)}" r="${f1(r * .34 * open)}" fill="${E.emberCore}" opacity="${a}"/>`).join("");
const hutFrame = (R, mid = "", front = "", z = 1, at = [540, 960], dx = 0, dy = 0) => push(z, at, R.back + mid + R.table + R.things + R.front + front + R.light, dx, dy);

const SHOT = {};
// ---------------------------------------------------------------- 19 HEARTH: hand, head, body
SHOT[19] = (t, x) => {
  const s = x.s, R = TH.hut("HEARTH", { t, fire: 0, embers: 1, stage: 4 }), listen = seg(s, 2.5, 2.95) - .5 * seg(s, 3.3, 3.8);
  const [hx, hy, k] = tk(s, [[.3, [470, 1200, 215]], [1.0, [450, 1080, 250]], [1.25, [452, 1070, 254]], [1.9, [450, 760, 320]], [2.0, [452, 752, 322]], [2.6, [500, 590, 372]], [3.9, [500, 604, 378]]]), [bx, by, bw, bh] = tk(s, [[.5, [600, 1130, 130, 330]], [1.25, [640, 1010, 170, 440]], [2.0, [690, 640, 260, 840]], [2.7, [745, 430, 330, 1130]], [3.9, [745, 440, 334, 1130]]]);
  const L = tk(s, [[0, [420, 1290]], [.34, [318, 1452]], [.42, [312, 1470]], [1.3, [312, 1470]], [2.6, [225, 1500]]]), Rr = tk(s, [[.55, [700, 1330]], [1.0, [858, 1090]], [1.7, [866, 1060]], [2.7, [905, 1090]]]), out = seg(s, .05, .3);
  const D = she({ x: hx, y: hy, k, t, roll: tk(s, [[.3, -6], [1.1, 10], [2.6, 12], [3.0, 23], [3.9, 20]]), yaw: tk(s, [[.3, 0], [1.2, -12], [2.4, 6], [2.9, 22]]), pitch: lerp(4, 10, seg(s, 2, 2.7)), open: tk(s, [[.8, .3], [2.3, .42], [3, .3]]), look: tk(s, [[1.6, [0, .2]], [2.5, [.7, .7]]]), ember: lerp(.7, 1, listen), body: { x: bx, y: by, w: bw, h: bh, lean: -30 }, neck: { joint: [lerp(hx, bx, .5), Math.min(hy - k * .5, by) - k * tk(s, [[.8, .05], [2.6, .32]])] },
    L: { at: L, ang: tk(s, [[0, 60], [.4, 96], [2.6, 100]]), pose: s < .3 ? "open" : "flat", via: [[lerp(bx - bw * 1.25, L[0] - 40, .4), lerp(by, L[1], .42)]] }, R: { at: Rr, ang: 60, pose: "grip", via: [[bx + bw * 1.18, lerp(by, Rr[1], .5)]] } });
  const e = al(1 - seg(s, .45, .75), eyes([D.at.eyeL, D.at.eyeR], 15, seg(s, .12, .4)));
  const hx2 = 3 * hz(s, 7.5) * seg(s, 1.2, 1.6), pot = { x: 610 + hx2, y: 1330 + tk(s, [[0, 70], [1.4, 0], [3.9, -10]]) + 3 * hz(s, 9), r: 128 }, pt = TR.pot({ ...pot, fill: 0, tilt: 12, t });
  const m = PP.person("second", { x: 890, y: 1220 + 12 * seg(s, 1.4, 2.4), k: 330, t, yaw: -140, headYaw: -132, pitch: -14 * seg(s, .8, 2.2), lean: tk(s, [[1.2, 0], [2.4, 5]]), thin: .7, expr: ex(s, [[0, "terror"], [1.35, "shout"]]), talk: x.talk("L14", t), shake: .3, legs: false, light: EMB([400, 800], .4), rim: E.moonRim, hands: { L: { at: pt.at.earL, z: .95, pose: "grip", aim: [-.5, -.4, .3] }, R: { at: pt.at.earR, z: .7, pose: "grip", aim: [-.6, -.3, .2] } } });
  const body = al(seg(s, .3, .8), D.back + D.neck + D.body + D.arms + D.head) + al(out, D.handL) + al(seg(s, .5, .8), D.handR) + (s < .7 ? al(out * (1 - seg(s, .3, .7)), D.armL) + al(out, D.handL) : "") + e;
  const dust = s > .36 && s < 1.1 ? looseStraw({ list: Array.from({ length: 7 }, (_, i) => [L[0] - 90 + 34 * i, L[1] + 60 - 150 * (s - .36) * rnd(i, 3) + 240 * (s - .36) ** 2, 46, 40 * i + 200 * s]), stage: 4, a: 1 - seg(s, .8, 1.1) }) : "";
  return hutFrame(R, glow(540, 1300, 520, 420, .3 * seg(s, .3, 1.5)) + body + dust + sparks(t, [bx - 260, by + 300, bx + 200, by + 900], 11, 3), pt.svg + parts(m), lerp(1.05, 1, seg(s, 0, 2.6)), [540, 1300], 0, 7 * pulse(s, .38, .16));
};
// ---------------------------------------------------------------- 25 DARK: she rises behind them
SHOT[25] = (t, x) => {
  const s = x.s, k0 = x.knocks[0] - x.t0, R = TH.hut("DARK", { t, stage: 4, sun: .45 }), up = tk(s, [[k0 + .75, 0], [1.75, .62], [1.9, .64], [2.55, 1], [3, 1.02]]);
  const hx = lerp(560, 500, up), hy = lerp(1120, 640, up), k = lerp(230, 430, up), open = seg(s, .5, .85) * (1 - .9 * (pulse(s, 1.02, .1) > 0 ? 1 : 0)), bx = lerp(600, 690, up), by = lerp(1080, 500, up), show = seg(s, .75, 1.5), jump = pulse(t, x.knocks[0], .14) + pulse(t, x.knocks[1], .14) + pulse(t, x.knocks[2], .14);
  const D = she({ x: hx, y: hy, k, t, roll: lerp(2, 15, seg(s, 1.7, 2.6)), yaw: 4, pitch: 8, open: .35 + .3 * x.talk("L19", t), talk: x.talk("L19", t), look: [.05, .5], ember: lerp(.3, .95, show), body: { x: bx, y: by, w: lerp(170, 350, up), h: 1250 }, neck: { joint: [lerp(hx, bx, .5) , by - .5 * k * up] }, L: { at: [lerp(330, 190, up), lerp(1500, 1270, up)], ang: 98, via: [[lerp(380, 215, up), lerp(1260, 850, up)]] }, R: { at: [lerp(840, 930, up), lerp(1500, 1250, up)], ang: 84, via: [[lerp(830, 1010, up), lerp(1260, 860, up)]] } });
  const e = al(1 - seg(show, .5, 1), eyes([D.at.eyeL, D.at.eyeR], .062 * k, open)), L = EMB([540, 700], .16 + .22 * show), hush = seg(s, 1.35, 1.7);
  const one = (w, o) => PP.person(w, { ...P("DARK", w), t, yaw: 180, legs: false, light: L, rim: mix(M.wall, E.ember, .25 + .6 * show), thin: .6, ...o });
  const m = one("master", { headYaw: 172, y: 1400 + 10 * jump }), n = one("second", { headYaw: -172, y: 1400 + 10 * jump }), b = one("boy", { headYaw: 180, y: 1500 + 26 * hush, pitch: 8 * hush });
  return hutFrame(R, glow(bx - 60, by + 420, 620, 620, .28 * show * up) + al(show, D.svg) + e + sparks(t, [300, 1100, 850, 1300], 9, 7, 520), m.svg + n.svg + b.svg, 1 + .05 * seg(s, 0, 3), [540, 760], 0, 5 * jump);
};
// ---------------------------------------------------------------- 27: over him, round him, past him
export function mouthFrame({ t = 0, drop = 1, quiver = 0 } = {}) {
  const lipY = lerp(330, 470, drop), n = 13, up = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [-90 + 1260 * u, lipY + 150 * (2 * u - 1) ** 2 + (i % 2 ? 26 : -18) * (.6 + .7 * rnd(i, 3))]; }), w = uid("w"), d = curve([[-140, -160], [1220, -160], ...up.slice().reverse()], true, .06), c = M.sack, cs = M.sackS, cd = M.sackD;
  let g = "", fr = "", fold = "";
  // the tines: two on every side of his face, the inner ones lie along his cheeks
  for (const [x0, x1, len, wd] of [[60, 78, 1330, 64], [262, 236, 1230, 58], [818, 844, 1230, 58], [1020, 1002, 1330, 64]]) { const q = Math.sign(x0 - 540), y0 = lipY - 60, y1 = lerp(lipY + 120, len, drop) + quiver * 4 * hz(t, 9, x0), xm = lerp(x0, x1, .5) + q * 22, sh = `M${x0 - wd} ${f1(y0)}Q${f1(xm - wd * .8)} ${f1(lerp(y0, y1, .55))} ${x1} ${f1(y1)}Q${f1(xm + wd * .8)} ${f1(lerp(y0, y1, .55))} ${x0 + wd} ${f1(y0)}Z`, hl = `M${f1(x0 - q * wd * .35)} ${f1(y0)}Q${f1(xm - q * wd * .32)} ${f1(lerp(y0, y1, .5))} ${f1(x1 - q * 4)} ${f1(lerp(y0, y1, .86))}`, dk = `M${f1(x0 + q * wd)} ${f1(y0)}Q${f1(xm + q * wd * .8)} ${f1(lerp(y0, y1, .55))} ${x1} ${f1(y1)}Q${f1(xm + q * wd * .1)} ${f1(lerp(y0, y1, .5))} ${f1(x0 + q * wd * .1)} ${f1(y0)}Z`;
    g += `<path d="${sh}" fill="${mix(E.tine, E.tineD, .3)}" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/><path d="${dk}" fill="${mix(E.tineD, INK, .35)}"/><path d="${hl}" fill="none" stroke="${E.tineL}" stroke-width="9" stroke-linecap="round"/><path d="M${f1(lerp(xm, x1, .72))} ${f1(lerp(y0, y1, .84))}L${x1} ${f1(y1 - 8)}" stroke="${E.ember}" stroke-width="7" stroke-linecap="round" opacity=".75"/>`; }
  up.forEach((p, i) => { for (let j = 0; j < 2; j++) { const a = [p[0] + 40 * j - 10, p[1] - 6], l = 34 + 46 * rnd(i, 5 + j); fr += `M${f1(a[0])} ${f1(a[1])}l${f1(14 * (rnd(i, 8 + j) - .5))} ${f1(l)}`; } });
  for (let i = 0; i < 9; i++) { const X = 60 + 120 * i; fold += `M${X} ${f1(lipY - 30 + 120 * ((X - 540) / 600) ** 2)}Q${f1(X + (540 - X) * .06)} ${f1(lipY - 160)} ${f1(X + (540 - X) * .12)} ${f1(lipY - 270 - 60 * rnd(i, 4))}`; }
  return g + `<pattern id="${w}" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M0 8.5H17M8.5 0V17" stroke="${cd}" stroke-width="3" opacity=".5"/></pattern><path d="${d}" fill="${c}" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/>` + glow(540, lipY + 60, 620, 210, .5) + `<path d="${d}" fill="url(#${w})"/><path d="${curve([[-140, -160], [1220, -160], ...up.map((p) => [p[0], p[1] - 130 - 60 * Math.sin(p[0] * .006)]).reverse()], true, .1)}" fill="${cs}" opacity=".75"/><path d="${fold}" fill="none" stroke="${cd}" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="${fr}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="${fr}" fill="none" stroke="${M.sackL}" stroke-width="6" stroke-linecap="round"/><path d="${curve(up, false, .06)}" fill="none" stroke="${E.ember}" stroke-width="6" opacity=".7"/>`;
}
const farHands = (t, u, dx = 0) => G(`translate(${f1(486 + dx)} 860) scale(.55)`, PP.fourHands({ t, u, light: .55 }).svg);
SHOT[27] = (t, x) => {
  const s = x.s, q = t - (x.f0 ?? x.t0);
  if (x.framing === "B") {   // his face between the tines
    const drop = tk(q, [[0, .12], [.36, 1.04], [.44, 1], [2, 1]]), br = hz(q, .9), R = E.mouth;
    const b = PP.person("boy", { x: 540, y: 1010 + 6 * br, k: 560, t, yaw: 0, headYaw: 2 * hz(q, .5), roll: 1.5 * hz(q, .9, 1), pitch: -5, thin: .5, legs: false, idle: .3, blink: 0, expr: ex(q, [[0, "eyesShut"], [.5, "terror"]], .16), look: [0, -.55], tear: .3 * seg(q, .6, 1.2), light: EMB([540, 200], .36), rim: E.ember });
    return push(1 + .05 * seg(q, 0, 1.3), [540, 1000], `<rect x="-120" y="-120" width="1320" height="2160" fill="${mix(R, M.wall, .4)}"/>` + glow(540, 560, 900, 900, .55, E.emberD) + parts(b) + mouthFrame({ t, drop, quiver: seg(q, .4, .6) }) + sparks(t, [120, 1500, 960, 1900], 8, 5, 700), 0, 9 * pulse(q, .38, .12));
  }
  if (x.framing === "C") {
    if (q < .58) {   // her eyes go past him
      const R = TH.hut("WALL", { t, stage: 4 }), D = she({ x: 470, y: 900, k: 800, t, roll: 9 + 2 * seg(q, .15, .5), yaw: lerp(-2, 16, seg(q, .16, .5)), pitch: 6, open: lerp(1, .8, seg(q, 0, .5)), tines: 1.35, look: tk(q, [[.1, [-.1, .8]], [.36, [.95, .15]]]), ember: 1, body: { x: 1010, y: 560, w: 480, h: 1700 }, neck: { joint: [760, 210] } });
      return hutFrame(R, D.svg, "", 1.02 + .04 * q, [540, 860]);
    }
    const R = TH.hut("DOORSIDE", { t, stage: 4, sun: .5 }), v = q - .58, h = PP.fourHands({ t: t + .02 * hz(v, 11), u: .5 * seg(v, .45, .85), light: .8, x: -30 + 4 * hz(v, 12) * seg(v, .1, .3), y: 40 + 5 * hz(v, 10.3) * seg(v, .1, .3) });
    return hutFrame(R, glow(140, 960, 760, 900, .4), h.svg, 1.04 + .05 * v, [500, 1100]);
  }
  const R = TH.hut("DOORSIDE", { t, stage: 4, sun: .8 }), dn = tk(s, [[0, 0], [.95, 1], [1.1, 1.03], [1.5, 1.08]]), breath = 2 * hz(s, 1.1);
  const D = she({ x: lerp(400, 420, dn), y: lerp(640, 772, dn) + breath, k: 560, t, roll: lerp(7, 15, dn), yaw: lerp(2, 9, dn), pitch: 9, open: lerp(.35, 1, seg(s, .15, .95)), tines: lerp(1, 1.62, seg(s, .3, 1.05)), look: [.12, .75], body: { x: 740, y: 500, w: 400, h: 1330, lean: 40 }, neck: { joint: [500, 250 + 40 * dn] }, L: { at: [228, 1500 + 10 * dn], ang: 84, via: [[215, 960], [190, 1240]] }, R: { at: [1130, 1330], ang: 100, via: [[1150, 900]] } });
  const b = PP.person("boy", { x: 545 + 3 * hz(s, 6), y: 1272, k: 165, t, yaw: 6, headYaw: -4, pitch: 3, roll: 3, thin: .5, expr: "eyesShut", light: EMB([420, 900], .3), rim: E.ember, shake: .15 });
  return hutFrame(R, glow(760, 1000, 560, 700, .16) + D.svg + `<ellipse cx="560" cy="1838" rx="150" ry="20" fill="${INK}" opacity=".45"/>` + parts(b), farHands(t, 0, 40 - 40 * seg(s, 0, .3)) + sparks(t, [500, 900, 950, 1500], 9, 11), 1 + .05 * seg(s, 0, 1.5), [470, 900]);
};

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
