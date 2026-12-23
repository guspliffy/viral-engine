// The Toyol OUT OF THE JAR AND BACK (A2, 23 Dec 2026): joint by joint, like a broken umbrella. Hide, coins, limbs, claws, ears = toyol-kit.mjs, head = toyol.mjs.
// ============================== USAGE ==============================
//   import { toyolFold } from "./toyol-fold.mjs";    TY.resetIds(); TY.mood(...) FIRST. Screen px.
//   toyolFold(st) -> { behind, inside, front, svg }     order: room, z.behind, [the WHOLE open jar, black mouth and all], z.inside (comes out of the mouth, cut at its front lip), z.front (hangs over the rim, stands on the boards).
//        st = { dir: "out" | "in", u, mouth: [x, y (middle of the opening), w (its inner width)], k, floor: y (where hands / feet stand), t, coat, rim, lamp, dark, flat, head: {...} | false }
//        u: 1 = all out, 0 = all in, for BOTH directions.
//   "out"  JAR 6b, slow: u = 0 -> 1 LINEAR over 2.8 s (the snaps are inside). mouth TP.VIEWS.JAR.mouth + w 230, k 430. two wet ears (0-.26), a knee much too high (.2), a second (.38), an elbow and a hand on the boards (.54-.78), the other arm (.72), then its black shape rises between them,
//          the red point opens at .9; knees leave the frame at the top. No mama hands near the mouth after u .2.
//   "in"   JARW 15, 24, fast: u = 1 -> 0 LINEAR over 1.1 s. mouth TP.VIEWS.JARW.mouth + w 190, k 330, x, y = its HEAD (default straight over the jar; TP toy), floor ~1530, hands on the rim. HOLD at u 1 first (it crouches over the jar), sun falls on its back: burn 0 -> 1 in 4 frames, then fold.
//          a jerk, hands and elbows dive in, the hump closes over the level head like a hood, feet step in, the sack runs into the hole, the ears last. burn 0..1 (gold edge, ash, smoke); pitch; coins: n = how many jump off and are swallowed (6).
//   The sound: clicks("foldOut") / clicks("foldIn") in toyol-moves.mjs, in the time of the move (0..1 from its start).
// Weight: 30-140 KB out, 130 -> 30 KB in. Pure functions of their arguments; hash seeds only.
import * as TY from "../../legend-toy-look.mjs";
import * as TK from "./toyol-kit.mjs";
import { headOf, foot, joint, mixP, smoke, shared } from "./toyol-moves.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
const { E, lerp, clamp, hash, mix } = TY, { path, taperLine, f1, D, sm } = TK;
const win = (v, a, b) => sm((v - a) / (b - a)), snap = (v, a, b) => { const u = clamp((v - a) / (b - a)); return 1 - (1 - u) ** 3; };   // win: soft; snap: at once, dead stop
const keys = (v, K) => { let i = 0; while (i < K.length - 2 && v > K[i + 1][0]) i++; const [a, p, e] = K[i], [b, q] = K[i + 1]; return mixP(p, q, (e === "snap" ? snap : win)(v, a, b)); };
// the mouth: what may be seen of a thing that goes through it. inside = above the rim + down to the front lip; over = above the rim or beside the mouth
function clips([mx, my, mw]) {
  const h = mw / 2, lip = mw * .15, a = TY.uid("fi"), b = TY.uid("fo"), hole = `H${f1(mx + h)}C${f1(mx + h * .9)} ${f1(my + lip)} ${f1(mx + h * .4)} ${f1(my + lip * 1.3)} ${f1(mx)} ${f1(my + lip * 1.3)}S${f1(mx - h * .9)} ${f1(my + lip)} ${f1(mx - h)} ${f1(my)}`;
  return { defs: `<clipPath id="${a}"><path d="M-3000-5000H4000V${f1(my)}${hole}H-3000Z"/></clipPath><clipPath id="${b}"><path d="M-3000-5000H4000V5000H${f1(mx + h)}V${f1(my)}${hole}V5000H-3000Z"/></clipPath>`, inside: (s) => (s ? `<g clip-path="url(#${a})">${s}</g>` : ""), over: (s) => (s ? `<g clip-path="url(#${b})">${s}</g>` : "") };
}
// a bone that slides through the hole: from the joint J through the mouth point Q, its true length
const through = (J, Q, l) => { if (J[1] > Q[1] - 8) return [J[0], J[1] + l]; const d = Math.hypot(Q[0] - J[0], Q[1] - J[1]) || 1; return [J[0] + (Q[0] - J[0]) / d * l, J[1] + (Q[1] - J[1]) / d * l]; };
// the trunk as a sack: profile = [[y, half width] ...] top to bottom (k units), carried by (cx, cy); near the mouth it is drawn together like cloth in a ring. The coins sit on the sack, never on the screen: no hopping.
function sack(prof, cx, cy, st, o = {}) {
  const [mx, my, mw] = st.mouth, k = st.k, pull = o.pull ?? 0, G = (Y) => mw * .46 + Math.max(0, my - Y) * lerp(3, .95, pull), sq = (a, b) => { const e = .16 * k, h = clamp(.5 + .5 * (b - a) / e); return lerp(b, a, h) - e * h * (1 - h) * .5; };
  const N = prof.length, prf = (u) => { const q = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(q)), f = q - i; return mixP(prof[i], prof[i + 1], f); };
  const at = (u, s) => { const [y, w] = prf(u), Y = cy + y * k, hw = pull > 0 ? lerp(w * k, sq(w * k, G(Y)), clamp(pull * 2)) : w * k, c = lerp(cx, mx, pull * clamp(1 - (my - Y) / (1.4 * k))); return [c + s * hw, Y]; };
  const S = 11, L = [], R = []; for (let i = 0; i <= S; i++) { L.push(at(i / S, -1)); R.push(at(i / S, 1)); }
  const top = at(0, 0), bot = at(1, 0), P = [[top[0], top[1] - .02 * k], ...R, [bot[0], bot[1] + .06 * k], ...L.reverse()];
  const defs = TK.coinDefs(st.dark); let ins = "", lw = TK.lwOf(k); const T = TK.tones(st);
  if (!st.flat) {
    for (const [s, a, b] of [[-.62, .5, 1], [-.3, .56, 1], [.02, .48, 1], [.34, .58, 1], [.66, .52, 1]]) ins += taperLine([at(a, s), at((a + b) / 2, s * .92), at(b, s * .8)], lw * (.4 + .35 * pull));   // the folds run into the hole
    for (const s of [-.45, .2, .5]) ins += `<path d="${path([at(.5, s), at(.7, s + .09), at(.95, s + .05), at(.72, s - .04)])}" fill="${T.l}" opacity=".45"/>`;
    const C = [], rows = 9, coat = st.coat ?? .8; for (let j = 0; j < rows; j++) for (let i = 0; i < 9; i++) { const h = (n) => hash(j * 31 + i, n + 3), s = -0.95 + (i + (j % 2) * .5 + (h(6) - .5) * .5) * .225, u = .045 + j * .066 + (h(2) - .5) * .05 + .03 * Math.sin(i * 1.7 + j), cl = .5 + .5 * Math.sin(i * 1.15 + 2) * Math.cos(j * .95 + 1); if (Math.abs(s) > .95 || Math.abs(s) < .09 || .55 * h(3) + .5 * (1 - cl) > .3 + coat * .5 - j * .03) continue; C.push([s, u, h(4), h(5)]); }      // in clusters, bare hide between: never in rows
    C.sort((a, b) => b[1] - a[1]).forEach(([s, u, a, b]) => { const p = at(u, s), e = Math.sqrt(Math.max(.1, 1 - s * s)); ins += TK.grown(p[0], p[1], k * .06 * (.84 + .42 * a), { ang: s * 48 + (a - .5) * 34, sx: .55 + .45 * e, sy: .5 + .2 * b, v: b < .36 ? 0 : b < .62 ? 1 : b < .72 ? 2 : b < .84 ? 3 : 4 }); });
    for (let i = 5; i >= 0; i--) { const p = at(.015 + i * .085, 0), r = k * (.05 + .006 * i); ins += `<path d="${path([[p[0] - r * .8, p[1] + r], [p[0] - r * .6, p[1] - r * .3], [p[0], p[1] - r], [p[0] + r * .6, p[1] - r * .3], [p[0] + r * .8, p[1] + r]])}" fill="${T.s}" stroke="${E.ink}" stroke-width="${f1(lw * .6)}"/><path d="${path([[p[0] - r * .4, p[1] + r * .2], [p[0] - r * .3, p[1] - r * .4], [p[0], p[1] - r * .7], [p[0] + r * .2, p[1] - r * .2]])}" fill="${T.l}"/>`; }
  }
  return { svg: defs + TK.hide(P, { k, rim: st.rim, lamp: st.lamp, dark: st.dark, flat: st.flat, inside: ins, seed: 4, hatch: 1 - .6 * pull }), at };
}
const HUMP = [[-.92, .1], [-.85, .36], [-.68, .54], [-.44, .64], [-.18, .66], [.06, .6], [.24, .48], [.37, .3], [.42, .1]];      // the crouch: the hump behind the head
const SACK = [[-.74, .12], [-.64, .36], [-.46, .53], [-.22, .6], [.06, .56], [.38, .44], [.74, .3], [1.12, .22], [1.75, .18]];          // the hump closed over the head like a hood, its end in the hole
const RISE = [[-.74, .12], [-.65, .36], [-.47, .55], [-.2, .66], [.12, .68], [.48, .64], [.9, .54], [1.4, .42], [2.0, .3]];           // coming up, black
// ---- limbs of the fold. all = [root, joint, end] screen px
const bone = (P, w, st, o) => { const k = st.k, W = o.arm ? [.2, .2, .112] : [.24, .23, .115]; (o.arm ? logArm({ owner: o.owner, shoulder: P[0], elbow: P[1], wrist: P[2], headH: k, headW: k, side: true, creature: true, glove: P[2] }) : logLeg({ owner: o.owner, fig: "toy", hip: P[0], knee: P[1], ankle: P[2], heel: P[2], toe: P[2], headH: k, creature: true, edge: true, planted: false })); return TK.limb(P, W.map((q) => q * k * w), { k, coat: st.coat ?? .8, rim: st.rim, lamp: st.lamp, dark: st.dark, flat: st.flat, crust: 1, coins: 3, bow: [.03, -.04], ...o }); };
const leaf = (st, x, y, side, up, len, o = {}) => (len < .06 ? "" : TK.ear({ x, y, k: st.k, side, up: 1, ceil: up, len: len * .8, unfold: 1, w: lerp(.4, 1, clamp(len * 1.4)), t: st.t ?? 1, rim: st.rim, lamp: st.lamp, dark: st.dark, flat: st.flat, ...o }));

// ================================================================ OUT (shot 6b, view JAR): slow, 2.8 s
function out(st) {
  const u = clamp(st.u), [mx, my, mw] = st.mouth, k = st.k, fl = st.floor ?? my + .84 * k, C = clips(st.mouth), at = (x, y) => [mx + x * k, my + y * k], hole = (s) => [mx + s * mw * .24, my + 6];
  const grow = win(u, .8, 1), up = -.75 * grow;   // at the end everything goes up out of the frame
  let ins = "", front = "";
  // the trunk and the dark head come last
  const rise = .85 * win(u, .63, .84) + .15 * win(u, .84, 1), cy = lerp(1.3, -1.35, rise);
  if (rise > 0) {
    const s = sack(RISE, mx, my + cy * k, { ...st, dark: Math.max(st.dark ?? 0, lerp(.75, .55, rise)) }, { pull: lerp(1, .8, rise) }); ins += s.svg;
    const hv = win(u, .84, .97); if (hv > 0 && st.head !== false) { const h = headOf({ x: mx, y: my + (cy + .12) * k, k: k * .96, yaw: 0, pitch: 8, t: st.t ?? 1, dark: lerp(1, .8, hv), flat: st.flat, rim: st.rim, lamp: null, look: [0, .4], jaw: 0, ear: false, ...(st.head ?? {}) }), hy = my + (cy + .12) * k, er = [-1, 1].map((q) => TK.ear({ x: mx + q * .4 * k, y: hy - .13 * k, k, side: q, len: .84, t: st.t ?? 1, rim: null, lamp: null, dark: .82, flat: st.flat })).join(""); ins += `<g opacity="${f1(hv)}">${er}${h.back}${h.front}</g>`; }
  }
  // two knees: thigh and shin slide up through the hole side by side
  const knee = (v, K, s, seed, owner) => { if (v <= 0) return ""; const J = at(...keys(v, K)); J[1] += up * k; J[0] = mx + (J[0] - mx) * (1 + 1.7 * grow); const dl = Math.hypot(J[0] - mx, my - J[1]) + .22 * k, a2 = through(J, hole(s * .9), Math.max(1.9 * k, dl)), h = through(J, hole(-s * .15), Math.max(1.5 * k, dl)); return bone([h, J, a2], 1, st, { out: s, seed, owner }).svg; };
  const k1 = clamp((u - .2) / .24), k2 = clamp((u - .38) / .22);
  ins += knee(k1, [[0, [-.08, .3]], [.3, [-.14, -.55], "snap"], [.45, [-.16, -.6]], [.75, [-.46, -1.75], "snap"], [1, [-.62, -2.15], "snap"]], -1, 7, "toy.legL") + knee(k2, [[0, [.08, .3]], [.35, [.2, -.8], "snap"], [.5, [.22, -.85]], [1, [.72, -1.8], "snap"]], 1, 11, "toy.legR");
  // an elbow, then the forearm swings out over the rim and the hand sets itself on the boards
  const arm = (v, s, reach, seed, owner) => {
    if (v <= 0) return ["", ""]; const EL = keys(v, [[0, [.05, .3]], [.4, [.42, -1.05], "snap"], [.55, [.52, -1.2]], [1, reach.elbow]]), J = at(s * EL[0], EL[1] + up * .35), root = through(J, hole(s * .35), 1.1 * k + Math.max(0, Math.hypot(J[0] - mx, my - J[1]) - .8 * k)), l = 1.12 * k, a0 = J[1] > my - 8 ? Math.PI / 2 : Math.atan2(my + 6 - J[1], hole(s * .75)[0] - J[0]), swing = win(v, .5, .92), tgt = [mx + s * reach.x * k, fl], hp = "flat", ang = lerp(90, s > 0 ? 62 : 118, swing);
    const wT = TK.wristFor(hp, { k, ang, side: s, grip: tgt }), a1 = Math.atan2(wT[1] - J[1], wT[0] - J[0]), lT = Math.hypot(wT[0] - J[0], wT[1] - J[1]); let da = a1 - a0; while (da * -s < 0) da -= s * 2 * Math.PI; if (Math.abs(da) > Math.PI) da += s * 2 * Math.PI;
    const a = a0 + da * swing, L = lerp(l, lT, swing), wr = [J[0] + Math.cos(a) * L, J[1] + Math.sin(a) * L], b = bone([root, J, wr], 1, st, { out: s, seed, arm: true, owner }), h = TK.claw(swing < 1 ? "rest" : "flat", { x: wr[0], y: wr[1], k, ang: lerp(a / D, ang, win(v, .7, .95)), side: s, to: swing < 1 ? "flat" : undefined, u: win(v, .72, .95), fdir: b.at.dir, armDrawn: true, owner, rim: st.rim, lamp: st.lamp, dark: st.dark, flat: st.flat });
    return swing > .02 ? ["", b.svg + h.svg] : [b.svg + h.svg, ""];
  };
  const A1 = arm(clamp((u - .54) / .24), 1, { elbow: [.95, -1.02], x: 1.02 }, 3, "toy.armR"), A2 = arm(clamp((u - .72) / .22), -1, { elbow: [-.98 * -1, -.9], x: .98 }, 9, "toy.armL");
  ins += A1[0] + A2[0]; front += A1[1] + A2[1];
  // the ears come first; later they are carried up with it and lie back in the dark
  const e = (s, a, b) => { const v = snap(u, a, a + .07) * .45 + snap(u, a + .09, b) * .55, gone = win(u, .3, .46); return v > 0 && gone < 1 ? leaf(st, mx + s * mw * .2, my + lerp(.1, .9, gone) * k, s, my - lerp(.62, -.2, gone) * k * v, .95 * v) : ""; };
  ins += e(-1, .01, .2) + e(1, .07, .26);
  return { behind: "", inside: C.defs + C.inside(ins), front: C.over(front) };
}

// ================================================================ IN (shots 15, 24, view JARW): fast, 1.1 s. v = 1 - u
function into(st) {
  const v = 1 - clamp(st.u), [mx, my, mw] = st.mouth, k = st.k, X = st.x ?? mx, Y = st.y ?? my - 1.65 * k, fl = st.floor ?? my + .62 * k, C = clips(st.mouth), hole = (s) => [mx + s * mw * .24, my + 6], q = (x, y) => [X + x * k, Y + y * k];
  const jerk = snap(v, .02, .08) - win(v, .1, .22), burn = st.burn ?? 0, ST = { ...st, rim: burn > 0 ? { side: 1, col: mix(E.moonRim, E.sunRim, clamp(burn * 1.6)), a: 1 } : st.rim };
  const down = win(v, .42, .9), hood = win(v, .26, .46), H = my - Y, sy = lerp(0, H + .95 * k, down), prof = mixP(HUMP, SACK, hood), cy = Y + sy - .07 * k * jerk;
  let back = "", ins = "", front = "";
  const S = sack(prof, X, cy, ST, { pull: win(v, .24, .5) });
  // legs: the feet let go, step over the rim, the knees fall in after them
  const legOf = (s, a, seed, owner) => {
    const w = clamp((v - a) / .42), lift = win(w, 0, .45), fall = win(w, .4, 1), kj = keys(w, [[0, [1.0, -1.05]], [.18, [1.04, -1.22], "snap"], [.42, [.78, -1.3]], [1, [.05, (my - Y) / k + .35]]]), J = q(s * kj[0], kj[1] - .1 * jerk), fA = q(s * .98, (fl - Y) / k), into = through(J, hole(s * .8), 2.6 * k), lf = lift, A = keys(lf, [[0, fA], [.45, [mx + s * .74 * k, my - .5 * k]], [.72, [hole(s)[0], my - .62 * k]], [1, into]]), hip = mixP([S.at(.4, s * .5)[0], S.at(.4, s * .5)[1]], through(J, hole(s * .1), 1.5 * k), win(w, .5, .8));
    if (fall >= 1) return ""; const cut = lf < .45 ? C.over : C.inside, b = bone([hip, J, A], 1, ST, { out: s, seed, owner }), f = lf < .85 ? foot(A, { k, ang: lerp(s > 0 ? 62 : 118, 90, lf), side: -s, curl: lf, len: 1.1, rim: ST.rim, lamp: st.lamp, dark: st.dark, flat: st.flat }) : ""; return cut(f + b.svg);
  };
  back += legOf(-1, .24, 7, "toy.legL") + legOf(1, .3, 11, "toy.legR");
  // arms: from the rim into the hole, the elbows after them
  const armOf = (s, a, seed, owner) => {
    const w = clamp((v - a) / .3); if (w >= 1) return ["", ""]; const sh = mixP(S.at(.5, s * .8), through(q(s * .5, .3), hole(s * .2), 1.2 * k), win(w, .5, .8)), g0 = [mx + s * mw * .56, my + .02 * k], pose = "rest", ang = s > 0 ? 118 : 62, wr0 = TK.wristFor(pose, { k, ang, side: -s, grip: g0 }), J0 = joint(S.at(.5, s * .8), wr0, 1.0 * k, 1.25 * k, -s);
    const J = keys(w, [[0, J0], [.4, q(s * .95, -.5), "snap"], [.72, q(s * .5, .72)], [1, [hole(s * .5)[0], my + .35 * k]]]), wr = mixP(wr0, through(J, hole(s * .5), 1.25 * k), win(w, .12, .45)), b = bone([sh, J, wr], 1, ST, { arm: true, out: s, seed, owner }), h = TK.claw(pose, { x: wr[0], y: wr[1], k, ang: lerp(ang, 90, win(w, .1, .4)), side: -s, to: "fist", u: win(w, .05, .35), fdir: b.at.dir, armDrawn: true, owner, rim: ST.rim, lamp: st.lamp, dark: st.dark, flat: st.flat, holds: "jar" });
    return w < .3 ? ["", C.over(b.svg + h.svg)] : [C.inside(b.svg + h.svg), ""];
  };
  const AL = armOf(-1, .1, 9, "toy.armL"), AR = armOf(1, .16, 3, "toy.armR");
  // the head is nailed to the air until the hood closes over it: it only sinks into the dark, dead level
  const hy = Y + win(v, .3, .52) * .3 * k, hd = Math.max(st.dark ?? 0, win(v, .26, .42)), H0 = hood < 1 && st.head !== false ? headOf({ x: X, y: hy, k, yaw: 0, pitch: lerp(st.pitch ?? 14, 25, hood), t: st.t ?? 1, dark: hd, flat: st.flat, rim: ST.rim, lamp: st.lamp, look: [0, .6], coat: st.coat, ear: false, ...(st.head ?? {}) }) : null;
  // the ears hang, are thrown up when it goes down, trail after everything, the tips last
  const ev = win(v, .3, .5), ed = win(v, .8, 1), ty = Math.min(S.at(0, 0)[1] + .1 * k, my + .1 * k) + ed * k, ears = v < 1 ? [-1, 1].map((s) => { const x = lerp(X + s * .41 * k, X + s * lerp(.22 * k, mw * .2, down), ev), y = lerp(Y - .13 * k, ty + (s < 0 ? .1 * k * ed : 0), ev); return TK.ear({ x, y, k, side: s, up: ev, ceil: y - .85 * k, len: lerp(1.0, .76, ev), t: st.t ?? 1, rim: ST.rim, lamp: st.lamp, dark: st.dark, flat: st.flat }); }).join("") : "";
  // the hood: the hump's own skin comes down over the brow, over the eyes, over the chin
  const id = TY.uid("fh"), ey = lerp(Y - .42 * k, Y + 1.1 * k, win(v, .27, .45)), hw = .9 * k, edge = [[X - hw, ey + .1 * k], [X - .4 * k, ey - .02 * k], [X, ey - .09 * k], [X + .4 * k, ey - .02 * k], [X + hw, ey + .1 * k]];
  let mid = `<g id="${id}">${S.svg}</g>`;
  if (H0) mid += H0.back + H0.front + (v > .27 ? `<clipPath id="${id}c"><path d="${path(edge, false)}V-3000H${f1(X - hw)}Z"/></clipPath><use href="#${id}" clip-path="url(#${id}c)"/>` + (st.flat ? "" : (() => { const w = (x) => { for (let i = 0; i <= 20; i++) { const p = S.at(i / 20, 1); if (p[1] >= ey) return p[0] - X; } return 0; }, r = w() * .97; return r > 5 ? taperLine([[X - r, ey + .06 * k], [X - r * .5, ey - .03 * k], [X, ey - .09 * k], [X + r * .5, ey - .03 * k], [X + r, ey + .06 * k]], TK.lwOf(k) * 1.2) : ""; })()) : "");
  ins += back + C.inside(ears + mid) + AL[0] + AR[0];
  front += AL[1] + AR[1];
  return { behind: "", svg: "", inside: C.defs + ins + C.inside(loose(st, v, X, Y)), front: front + (burn > 0 && !st.flat ? smoke(st, S.at, burn * (1 - win(v, .45, .72)), v) : "") };
}
// small coins jump off and are swallowed too
function loose(st, v, X, Y) {
  if (st.flat || st.coins === 0) return ""; const [mx, my] = st.mouth, k = st.k; let s = "";
  for (let i = 0; i < (st.coins ?? 6); i++) { const a = .06 + .1 * i, u = (v - a) / .34; if (u <= 0 || u >= 1) continue; const h = (n) => hash(i + 5, n), x0 = X + (h(1) - .5) * 1.5 * k, y0 = Y - (.1 + .6 * h(2)) * k, x = lerp(x0, mx + (h(3) - .5) * 40, u), y = lerp(y0, my + .2 * k, u) - Math.sin(Math.PI * Math.min(1, u * 1.15)) * k * (.5 + .4 * h(4)) * (1 - u * .4); s += TK.grown(x, y, k * .05, { ang: u * 500 * (h(5) - .5), sx: Math.abs(Math.cos(u * 9 + i)) * .8 + .2, v: i % 2 }); }
  return s;
}
export function toyolFold(st) {
  const z = { ...st, mouth: st.mouth ?? [540, 1245, 250], k: st.k ?? (st.dir === "in" ? 330 : 430) }, r = z.dir === "in" ? shared(into)(z) : out(z);
  return { ...r, svg: r.behind + r.inside + r.front };
}
