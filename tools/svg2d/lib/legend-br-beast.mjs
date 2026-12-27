import * as BR from "./legend-br-look.mjs";
import * as H from "./folklore/cast/br-beast-head.mjs";
import * as B from "./folklore/cast/br-beast-body.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = BR, { sm, r1 } = H, sin = Math.sin, TAU = Math.PI * 2;
export function beast(o = {}) {
  const { x = 560, y = 720, k = 400, rise = 1, near = 0, talk = 0, look = [0, .25], breath = null, sway = null, chair = [560, 1420, 470], arms = 1, snatch = 0, t = 0, light = 1, roll = null, mask = true, owner = "beast" } = o;
  const S = k / 400, inv = ([a, b]) => [560 + (a - x) / S, 720 + (b - y) / S], out = ([a, b]) => [x + (a - 560) * S, y + (b - 720) * S], br = breath ?? t * .22, sy = sway ?? t * .09, C = H.colsOf(light), ch = [...inv(chair), chair[2] / S], G = (s) => (s ? `<g transform="translate(${r1(x - 560 * S)} ${r1(y - 720 * S)}) scale(${Math.round(S * 1e4) / 1e4})">${s}</g>` : "");
  const gr = H.grainDef(), sw = sin(sy * TAU), hr = roll ?? 9 + sw * 2.2, hx = 560 + sw * 9 + 6 * near, hy = 720 + 34 * near + sin(br * TAU) * 4 - (1 - sm(0, .8, rise)) * 26, hk = 400 * (1 + .1 * near);
  const hd = H.beastHead({ x: hx, y: hy, k: hk, roll: hr, look, open: .92, talk, breath: br, t, C, mask: mask ? {} : null }), bd = B.beastBody({ rise, breath: br, sway: sy, t, arms, snatch, chair: ch, C, neckTo: hd.at.neck, talk });
  const at = { head: out([hx, hy]), mouth: out(hd.at.mouth), crown: out(hd.at.crown), jaw: out(hd.at.jaw), mask: hd.at.mask && out(hd.at.mask), handL: out(bd.at.handL), handR: out(bd.at.handR), tipL: out(bd.at.tipL), tipR: out(bd.at.tipR), elbows: bd.at.elbows.map(out), chest: out(bd.at.cav) };
  const hl = hk * S; bd.at.shoulders.forEach((s, i) => { const n = `${owner}.${i ? "R" : "L"}`; logArm({ owner: n, shoulder: out(s), elbow: out(bd.at.elbows[i * 2 + 1]), wrist: out(bd.at.wrists[i]), headH: hl, creature: true, real: [1, 1] }); logHand({ owner: n, wrist: out(bd.at.wrists[i]), tip: i ? at.tipR : at.tipL, pose: "open", headH: hl, big: true }); });
  logHead({ owner, head: at.head, rot: hr, headH: hl, headW: hl * .6, jaw: out(hd.at.neck), neckTop: out(hd.at.neck), neckBase: out(bd.at.collar), hidden: true });
  return { back: gr + G(bd.far + bd.wrap), front: G(hd.back + hd.front + bd.hands), at };
}
