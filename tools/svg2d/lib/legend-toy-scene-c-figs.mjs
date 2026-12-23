// One drop, one coin (the Toyol): THREE FIGURES only the scenes of legend-toy-scene-c.mjs use (fix pass FC, 23 Dec 2026).
// ============================== USAGE ==============================
//   import * as CF from "./legend-toy-scene-c-figs.mjs";     TY.resetIds(); TY.mood(...) first. Screen px.
//   jarRise({ u 0..1 LINEAR over 2.8 s, mouth: [x, y, w], k, floor, t, rim, lamp, face 0..1 }) -> { inside, front, at: { head } }     SHOT 6b. The joints of toyolFold({ dir: "out" }) (same times, same snaps, same clicks), with a back full of coins
//        and a face that comes up out of its own black: face 0 = only the red point, 1 = the lamp from below has found eye, coin and needles. order: room, [the open jar], inside, front.
//   smallHand({ x, y (WRIST), k (px of the whole hand), aim deg, from: [x, y] (where the arm leaves the frame), spread 0..1, stretch 0..1, t, rim }) -> { svg, at: { tip, palm } }     SHOT 20: his open hand, thumb + three soft lobes, one ink line with the forearm.
//   bagChest({ x, y (his head's centre), k, t, breath, fist 0..1, catch 0..1 (the second hand), snap: seconds since the string tore (< 0 = whole), tip 0..1, rim }, head) -> { back, front, hands, at: { mouth } }     SHOT 22b, view NECK.
// Pure functions of their arguments; hash seeds only.
import * as TY from "./legend-toy-look.mjs";
import * as PR from "./legend-toy-props.mjs";
import * as TK from "./folklore/cast/toyol-kit.mjs";
import { headOf, mixP, shared } from "./folklore/cast/toyol-moves.mjs";
import { logArm, logLeg, logHand } from "./limbs.mjs";
const { M, E, lerp, clamp, hash, mix } = TY, { path, sample, tubePts, taperLine, f1, D, sm } = TK;
const win = (v, a, b) => sm((v - a) / (b - a)), snapU = (v, a, b) => 1 - (1 - clamp((v - a) / (b - a))) ** 3;
const keys = (v, K) => { let i = 0; while (i < K.length - 2 && v > K[i + 1][0]) i++; const [a, p] = K[i], [b, q, e] = K[i + 1]; return mixP(p, q, (e === "snap" ? snapU : win)(v, a, b)); };

// ================================================================ 6b: out of the jar
// the body in its own units (k from its middle line): the coins sit in these, so they ride with it and never hop
const BODY = [[-.78, .1], [-.7, .34], [-.52, .56], [-.26, .7], [.04, .74], [.36, .7], [.7, .6], [1.05, .47], [1.45, .36], [2.1, .3]];
const profile = (y) => { let i = 0; while (i < BODY.length - 2 && y > BODY[i + 1][0]) i++; const [a, p] = BODY[i], [b, q] = BODY[i + 1]; return lerp(p, q, clamp((y - a) / (b - a))); };
function back(cx, cy, st, sink) {
  const [mx, my, mw] = st.mouth, k = st.k, hw = (Y, y) => { const w = profile(y) * k, g = mw * .43 + Math.max(0, my - 14 - Y) ** 1.12 * .92, e = .2 * k, h = clamp(.5 + .5 * (g - w) / e); return lerp(g, w, h) - e * h * (1 - h) * .5; };
  const at = (y, s) => { const Y = cy + y * k; return [lerp(cx, mx, clamp(1 - (my - Y) / k)) + s * Math.max(20, hw(Y, y)), Y]; };
  const end = Math.min(2.1, (my - cy) / k + .3), N = 22, L = [], R = []; if (end < -.6) return { svg: "", at }; for (let i = 0; i <= N; i++) { const y = lerp(-.7, end, i / N); L.push(at(y, -1)); R.push(at(y, 1)); }
  const P = [at(-.785, 0), ...R, ...L.reverse()], T = TK.tones({ ...st, dark: sink }), lw = TK.lwOf(k); let s = "";
  // the skin runs together into the hole: long folds, lit from the lamp's side
  for (const [q, a] of [[-.74, .55], [-.5, .7], [-.24, .62], [.06, .72], [.32, .6], [.58, .7], [.8, .58]]) s += taperLine([at(a, q), at((a + end) / 2, q * .96), at(end, q * .8)], lw * .7);
  for (const q of [-.82, -.62, -.36, .16, .44]) s += `<path d="${path([at(.62, q), at(.95, q + .07), at(end, q + .04), at(1.0, q - .05)])}" fill="${T.l}" opacity=".5"/>`;
  const C = []; for (let j = 0; j < 17; j++) { const y = -.7 + j * .092, n = Math.max(3, Math.round(profile(y) * 2 / .125)); for (let i = 0; i <= n; i++) { const h = (z) => hash(j * 37 + i, z + 11), q = ((i + (j % 2) * .5) / n - .5) * 2 * .97 + (h(1) - .5) * .05; if (Math.abs(q) > .98 || (y > .5 && h(2) < (y - .5) * 1.5) || h(3) < .05) continue; C.push([q, y + (h(4) - .5) * .035, h(5), h(6)]); } }
  C.reverse().forEach(([q, y, a, b]) => { const p = at(y, q); if (p[1] > my + 20) return; const e = Math.sqrt(Math.max(.12, 1 - q * q)); s += TK.grown(p[0], p[1], k * .066 * (.86 + .34 * a), { ang: q * 46 + (a - .5) * 30, sx: .62 + .38 * e, sy: .56 + .18 * b, v: b < .3 ? 0 : b < .62 ? 1 : b < .74 ? 2 : b < .9 ? 3 : 4 }); });
  const spine = [.12, 0, -.12, -.24, -.36, -.47, -.57, -.66, -.735].map((y, i) => { const p = at(y, 0); return [p[0], p[1], k * (.058 - i * .0025)]; });
  return { svg: TK.coinDefs(sink) + TK.hide(P, { k, rim: st.rim, lamp: st.lamp, dark: sink, inside: s, spine, seed: 4, hatch: .7 }), at };
}
const bone = (P, st, o) => { const k = st.k, W = o.arm ? [.2, .2, .112] : [.24, .23, .115]; (o.arm ? logArm({ owner: o.owner, shoulder: P[0], elbow: P[1], wrist: P[2], headH: k, headW: k, side: true, creature: true, glove: P[2] }) : logLeg({ owner: o.owner, fig: "toy", hip: P[0], knee: P[1], ankle: P[2], heel: P[2], toe: P[2], headH: k, creature: true, edge: true, planted: false })); return TK.limb(P, W.map((q) => q * k), { k, coat: .5, rim: st.rim, lamp: st.lamp, crust: 1, coins: 3, bow: [.03, -.04], ...o }); };
const through = (J, Q, l) => { if (J[1] > Q[1] - 8) return [J[0], J[1] + l]; const d = Math.hypot(Q[0] - J[0], Q[1] - J[1]) || 1; return [J[0] + (Q[0] - J[0]) / d * l, J[1] + (Q[1] - J[1]) / d * l]; };
export const jarRise = shared(rise);
function rise(st) {
  const u = clamp(st.u), [mx, my, mw] = st.mouth, k = st.k, fl = st.floor ?? my + .84 * k, at = (x, y) => [mx + x * k, my + y * k], hole = (s) => [mx + s * mw * .24, my + 6], h = mw / 2, lip = mw * .15, ia = TY.uid("ri"), ib = TY.uid("ro");
  const cut = `H${f1(mx + h)}C${f1(mx + h * .9)} ${f1(my + lip)} ${f1(mx + h * .4)} ${f1(my + lip * 1.3)} ${f1(mx)} ${f1(my + lip * 1.3)}S${f1(mx - h * .9)} ${f1(my + lip)} ${f1(mx - h)} ${f1(my)}`, defs = `<clipPath id="${ia}"><path d="M-3000-5000H4000V${f1(my)}${cut}H-3000Z"/></clipPath><clipPath id="${ib}"><path d="M-3000-5000H4000V5000H${f1(mx + h)}V${f1(my)}${cut}V5000H-3000Z"/></clipPath>`, clip = (id, s) => (s ? `<g clip-path="url(#${id})">${s}</g>` : "");
  const grow = win(u, .76, .95), up = -.62 * grow, face = clamp(st.face ?? 0), r = .86 * win(u, .6, .82) + .14 * win(u, .82, 1), cy = lerp(1.3, -1.42, r); let ins = "", front = "";
  let hd = null;
  if (r > 0) { const B = back(mx, my + cy * k, st, lerp(.66, .46, face)); ins += B.svg;
    const hy = my + (cy + .2) * k, dk = lerp(.97, .06, face), lp = { side: -1, a: lerp(0, 1, face) };
    const seen = win((my - hy) / k, .42, .75); if (seen > .02) { const H = headOf({ x: mx, y: hy, k: k * 1.02, yaw: 0, pitch: 6, t: st.t ?? 1, dark: dk, rim: { ...st.rim, a: .7 * face }, lamp: lp, look: [0, .5], jaw: .14 * face, glint: face, coins: 0, coat: .6, ear: false }), len = Math.min(.92, (my - hy) / k * .86 + .06); hd = H.at;
      ins += `<g opacity="${f1(seen * 10) / 10}">` + [-1, 1].map((q) => TK.ear({ x: mx + q * .42 * k, y: hy - .1 * k, k, side: q, len, t: st.t ?? 1, rim: null, lamp: { side: -1, a: .7 * face }, dark: lerp(.9, .3, face) })).join("") + H.back + H.front + "</g>"; } }
  const knee = (v, K, s, seed, owner) => { if (v <= 0) return ""; const J = at(...keys(v, K)); J[1] += up * k; J[0] = mx + (J[0] - mx) * (1 + 2.5 * grow); const dl = Math.hypot(J[0] - mx, my - J[1]) + .22 * k; return bone([through(J, hole(-s * .15), Math.max(1.5 * k, dl)), J, through(J, hole(s * .9), Math.max(1.9 * k, dl))], st, { out: s, seed, owner }).svg; };
  ins += knee(clamp((u - .2) / .24), [[0, [-.08, .3]], [.3, [-.14, -.55], "snap"], [.45, [-.16, -.6]], [.75, [-.46, -1.75], "snap"], [1, [-.62, -2.15], "snap"]], -1, 7, "toy.legL") + knee(clamp((u - .38) / .22), [[0, [.08, .3]], [.35, [.2, -.8], "snap"], [.5, [.22, -.85]], [1, [.72, -1.8], "snap"]], 1, 11, "toy.legR");
  const arm = (v, s, reach, seed, owner) => {
    if (v <= 0) return [["", ""], ""]; const EL = keys(v, [[0, [.05, .3]], [.4, [.42, -1.05], "snap"], [.55, [.52, -1.2]], [1, reach.elbow]]), J = at(s * EL[0], EL[1]), root = through(J, hole(s * .35), 1.1 * k + Math.max(0, Math.hypot(J[0] - mx, my - J[1]) - .8 * k)), l = 1.12 * k, a0 = J[1] > my - 8 ? Math.PI / 2 : Math.atan2(my + 6 - J[1], hole(s * .75)[0] - J[0]), swing = win(v, .5, .92), tgt = [mx + s * reach.x * k, fl], ang = lerp(90, s > 0 ? 62 : 118, swing);
    const wT = TK.wristFor("flat", { k, ang, side: s, grip: tgt }), a1 = Math.atan2(wT[1] - J[1], wT[0] - J[0]), lT = Math.hypot(wT[0] - J[0], wT[1] - J[1]); let da = a1 - a0; while (da * -s < 0) da -= s * 2 * Math.PI; if (Math.abs(da) > Math.PI) da += s * 2 * Math.PI;
    const a = a0 + da * swing, len = lerp(l, lT, swing), wr = [J[0] + Math.cos(a) * len, J[1] + Math.sin(a) * len], b = bone([root, J, wr], st, { out: s, seed, arm: true, owner }), hn = TK.claw(swing < 1 ? "rest" : "flat", { x: wr[0], y: wr[1], k, ang: lerp(a / D, ang, win(v, .7, .95)), side: s, to: swing < 1 ? "flat" : undefined, u: win(v, .72, .95), fdir: b.at.dir, armDrawn: true, owner, rim: st.rim, lamp: st.lamp });
    return swing > .02 ? [["", b.svg], hn.svg] : [[b.svg + hn.svg, ""], ""];
  };
  const A1 = arm(clamp((u - .54) / .24), 1, { elbow: [1.02, -.86], x: 1.02 }, 3, "toy.armR"), A2 = arm(clamp((u - .72) / .22), -1, { elbow: [1.04, -.74], x: .98 }, 9, "toy.armL"); ins += A1[0][0] + A2[0][0]; front += A1[0][1] + A2[0][1];
  const ear = (s, a, b) => { const v = snapU(u, a, a + .07) * .45 + snapU(u, a + .09, b) * .55, gone = win(u, .3, .46), len = .95 * v; return v > 0 && gone < 1 && len > .06 ? TK.ear({ x: mx + s * mw * .2, y: my + lerp(.1, .9, gone) * k, k, side: s, up: 1, ceil: my - lerp(.62, -.2, gone) * k * v, len: len * .8, unfold: 1, w: lerp(.4, 1, clamp(len * 1.4)), t: st.t ?? 1, rim: st.rim, lamp: st.lamp }) : ""; };
  ins += ear(-1, .01, .2) + ear(1, .07, .26);
  return { behind: "", inside: defs + clip(ia, ins), front: clip(ib, front) + A1[1] + A2[1], at: { head: hd } };
}
