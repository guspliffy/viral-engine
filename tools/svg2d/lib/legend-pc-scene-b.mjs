// Pesta, the plague child: SHOTS 14-24 (the broom comes nearer, the ribbon, the hands in the fire, the bolt, "there"): the full pictures and their movement. Composer SB (Opus 5.6), 28 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, tools, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i). No board time and no shot length is typed below.
//   One function per framing, FR.TABLE({ t, s, d, x, at, say }): s = seconds inside the framing, d = its length, at(name, i) = the second of a shared mark inside the framing, say(id, word) = the second of a word.
//   The beast's one long finger (14, 16) = finger(points, width): it grows out of the crown of the broom, its last joints hold the bun / the lock of hair.
// ===================================================================
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as RM from "./legend-pc-room.mjs";
import * as PR from "./legend-pc-props.mjs";
import * as G from "./legend-pc-girl.mjs";
import * as PT from "./legend-pc-tools.mjs";
import * as PEO from "./legend-pc-people.mjs";
import { drawTwig } from "./folklore/cast/pc-broom.mjs";
import { cloth } from "./folklore/cast/pc-girl-body.mjs";
const { M, E, INK, mix, hash } = PC, V = PP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), hit = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;          // soft in and out | full speed at once, comes to rest
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const ex = (s, K) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? .24)) }; };     // [[from second, expression, blend], ..]
const pulse = (s, a, len, up = .05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px = 8, len = .25) => { const q = s < a ? 0 : clamp(1 - (s - a) / len) ** 1.5; return [q * px * Math.sin((s - a) * 95 + 1), q * px * .8 * Math.cos((s - a) * 81)]; };
const f1 = (v) => (+v).toFixed(1);
// ---------------------------------------------------------------- picture
const cam = (z, p, s, dx = 0, dy = 0) => `<g transform="${PP.push(z, p, dx, dy)}">${s}</g>`;
const g = (s, dx, dy = 0, r = 0, p = [540, 960]) => `<g transform="translate(${f1(dx)} ${f1(dy)})${r ? ` rotate(${r.toFixed(2)} ${f1(p[0])} ${f1(p[1])})` : ""}">${s}</g>`;
const clipP = (d, svg) => { const id = PC.uid("sbp"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
const man = (who, view, R, o) => PEO.person({ who, ...V[view].who[who], light: R?.at?.fire ? { from: R.at.fire } : 1, ...o });
const kid = (view, o) => G.girl({ ...V[view].who.girl, at: view, ...o });
const veil = (a, x, y, r0, r) => { if (a <= .004) return ""; const id = PC.uid("sbv"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"><stop offset="${r0}" stop-color="${E.vig}" stop-opacity="0"/><stop offset="${Math.min(1, r0 + .4)}" stop-color="${E.vig}" stop-opacity="${a.toFixed(3)}"/></radialGradient><rect x="-250" y="-250" width="1580" height="2420" fill="url(#${id})"/>`; };
const pool = (x, y, rx, ry, col, a, blend = "") => { if (a <= .004) return ""; const id = PC.uid("sbg"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset=".55" stop-color="${col}" stop-opacity="${(a * .5).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}/>`; };
const finger = (P, w, light, seed = 3) => drawTwig(P, P.map((_, i) => w * lerp(1, .26, (i / (P.length - 1)) ** 1.5)), { fill: M.twig, dark: M.twigS, edge: mix(M.twigL, E.pool, .75), tip: M.twigD, ink: E.ink, lw: Math.max(3.5, w * .13), light, det: 2, seed, spurs: 2 });
const inside = (svg, light) => { const a = PC.uid("sbm"), b = PC.uid("sbk"); return `<g id="${a}">${svg}</g><mask id="${b}" maskUnits="userSpaceOnUse" x="-250" y="-250" width="1580" height="2420" style="mask-type:alpha"><use href="#${a}"/></mask><g style="mix-blend-mode:multiply"><g mask="url(#${b})">${light[0]}</g></g><g style="mix-blend-mode:screen"><g mask="url(#${b})">${light[1]}</g></g>`; };      // light and shade only on this body
const LEAN = { open: .8, claw: .9, crawl: .22 };

const FR = {};
// ---------------------------------------------------------------- 14 it leans at the table and takes a bun
FR.TABLE = ({ t, s, d, at }) => {
  const R = RM.room("TABLE", { t }), c = at("creak14"), see = at("see14"), tu = seg(s, c + .02, see + .22), B0 = { tie: [250, 640], foot: [150, 1650], k: 330 };
  const [bx, by] = R.at.table.bowl, u = seg(s, see - .1, see + .75), up = seg(s, see + .8, d + .2), tip = [bx + 10, by - 50 - 95 * up], hv = [(1 - u) * 60, -(1 - u) * 330];
  const F = [[B0.tie[0] - 6, B0.tie[1] - 30], [300, 520], [400, 440 + 20 * u], [510, 520 - 20 * up], [bx + 74 + hv[0] * .5, 820 + hv[1] * .5 - 60 * up], [tip[0] + 96 + hv[0], tip[1] - 110 + hv[1]], [tip[0] + 84 + hv[0] * .8, tip[1] + 6 + hv[1]], [tip[0] + 20 + hv[0] * .4, tip[1] + 46 + hv[1]], [tip[0] - 62 * u + hv[0] * 1.2, tip[1] + 22 + hv[1]]];
  const b = PT.broom({ ...B0, ...LEAN, lean: .8, light: R.at.fire, t }), el = man("elsa", "TABLE", R, { t, pose: "turnRound", x: 800, yaw: lerp(46, -62, tu), headYaw: lerp(30, -62, seg(s, c, see + .1)), expr: ex(s, [[0, "calm"], [see, "frozen", .2]]), look: [lerp(.2, -.85, seg(s, c - .06, c + .1)), lerp(0, .35, seg(s, see + .3, see + .7))], past: (q) => ({ x: 40 * q * pulse(s, c + .1, .5, .12), y: 0, roll: 0 }) });
  return cam(lerp(1, 1.07, sm(s / d)), [bx, by - 150], R.back + PT.rake({ tie: [985, 540], foot: [905, 1640], k: 340, size: 1.15, light: R.at.fire }).svg + R.mid + b.svg + PR.bun({ x: tip[0], y: by - 50 - 95 * up, w: 136 }) + finger(F, 42, R.at.fire) + el.front + el.hands + R.front + R.light);
};
// the hay rake, the same one that leans in the kitchen: first its whole head on its handle, a little crooked, six worn pegs; then we go in through it until her face fills the middle gap
FR.TEETH = ({ t, s, d, say }) => {
  const R = RM.room("TEETH", { t }), sl = say("L16", "slip"), go = seg(s, sl - .2, sl + .26), e = tk(s, [[0, 0], [.5, .05], [sl + .1, .93], [d, 1]]), k = 1000 * 3.06 ** e, q = (k - 1000) / 2060, A = 9, an = A * Math.PI / 180, tie = [lerp(505, 424, q), lerp(1185, 1585, q)], D = [Math.sin(an), -Math.cos(an)];
  const ink = lerp(1, .4, clamp(q * 1.6)), rk = PT.rake({ tie, foot: [tie[0] - D[0] * 2.2 * k, tie[1] - D[1] * 2.2 * k], k, light: [540, 2300], edge: mix(M.rakeL, E.pool, .72) }).svg.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${f1(w * ink)}"`);
  const G1 = .1576 * k, y = lerp(905, 885, q), h = (tie[1] - y) / -D[1], mid = (i) => tie[0] + D[0] * h + i * G1 / -D[1];      // the middle of a gap at the height of her face (0 = the middle one)
  const X = lerp(mid(-.5), mid(0), go), el = man("elsa", "TEETH", null, { t, k: lerp(300, 480, q), y, x: X, pose: "bust", expr: ex(s, [[0, "frozen"], [sl + .06, "calm", .35]]), light: -1, fire: 1, roll: lerp(-3, A, go), look: [lerp(.6, 0, seg(s, sl - .3, sl)) * seg(s, .1, .3), 0], blink: 0 });
  const w = .047 * k, S = PT.stripes({ gaps: [-2, -1, 0, 1, 2].map((i) => [tie[0] + (i - .5) * G1 + w / 2, tie[0] + (i + .5) * G1 - w / 2]), t, base: tie[1], y0: y - 420, y1: 1960, from: [540, 2300], u: 1 - .35 * go }), rot = (v) => `<g transform="rotate(${A} ${f1(tie[0])} ${f1(tie[1])})">${v}</g>`;
  return cam(1.02 + .03 * s / d, [540, 930], cam(lerp(1, 1.18, q), [540, 900], R.back + R.mid) + inside(el.front + el.hands, [rot(S.shade), rot(S.light) + pool(X, y + 20, lerp(200, 330, q), lerp(240, 430, q), E.pool, .42 * go)]) + rk + (R.front ?? "") + (R.light ?? ""));
};
// ---------------------------------------------------------------- 15 the ribbon
FR.RIBBON = ({ t, s, d, x, at }) => {
  const R = RM.room("RIBBON", { t }), st = at("stop15"), ti = at("tie15"), u = tk(s, [[0, .12], [ti, .2], [ti + .7, .55], [d, .8]]), h = seg(s, st, st + .34), stir = t * .8, stop = Math.min(t, t - s + st + .05) * .8;
  const gi = kid("RIBBON", { t, pose: "spoon", yaw: lerp(-24, 46, h), roll: -9 * seg(s, st + .3, st + .6), look: [lerp(-.4, .7, seg(s, st - .05, st + .15)), .1], expr: ex(s, [[0, "sweet"], [st + .1, "watch", .3], [say0(x, "L17") - .1, "ask", .15], [x.voEnd("L17") - x.f0 + .02, "watch", .2]]), talk: x.talk("L17", t), stir: stop }); void stir;
  const mo = man("mom", "RIBBON", R, { t, pose: "tieRibbon", u, expr: "warm", look: [.2, .9] }), el = man("elsa", "RIBBON", R, { t, pose: "sitBraid", u, expr: ex(s, [[0, "calm"], [st + .5, "dread", .3]]), look: [lerp(.1, -.8, seg(s, st + .35, st + .5)), .1] });
  const a = gi.at.gripR, b = gi.at.gripL, dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dv = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl], spn = PR.spoon({ from: [a[0] - dv[0] * 90, a[1] - dv[1] * 90], to: [b[0] + dv[0] * 190, b[1] + dv[1] * 190], w: 22 });
  return cam(lerp(1, 1.06, sm(s / d)), [640, 1080], R.back + R.mid + mo.front + el.front + el.hands + mo.hands + gi.back + gi.front + spn + gi.hands + R.front + R.light);
};
const say0 = (x, id) => x.word(id, 0) - x.f0;
FR.STARE = ({ t, s, d, x, at }) => {
  const R = RM.room("STARE", { t }), p = at("pull15"), u = tk(s, [[p, 0], [p + .3, .45], [p + .5, .5], [p + .95, 1]]), ve = x.voEnd("L18") - x.f0, H = PEO.ribbonHands({ u, t });
  const gi = kid("STARE", { t, pose: "bust", expr: ex(s, [[0, "watch"], [ve + .1, "ask", .15], [ve + .78, "watch", .2]]), talk: x.talk("L18", t - (x.voEnd("L18") - x.at("L18")) - .14) * .45, red: lerp(.45, 1, u), look: [.45, .45], roll: lerp(-6, -10, seg(s, p + .3, d)) });
  return cam(lerp(1, 1.1, sm(s / d)), [440, 880], R.back + (R.mid ?? "") + gi.svg + (R.front ?? "") + R.light + g(H.svg, 0, lerp(20, 0, u)));
};
// ---------------------------------------------------------------- 16 it strokes Mom's hair
FR.CHAIR = ({ t, s, d, x, at }) => {
  const R = RM.room("CHAIR", { t }), th = at("touch16"), lk = at("look16"), cr = at("creak16"), dn = seg(s, cr - 1.5, cr + .25), lift = seg(s, cr + .2, cr + .62), B0 = { tie: [875, 400], foot: [935, 1650], k: 350 };
  const mo = man("mom", "CHAIR", R, { t, pose: "chair", expr: "warm", look: [-.7, .4], talk: x.talk("L19", t), roll: 4 - 3 * lift }), cr0 = mo.at.crown, q = [cr0[0] - 2, cr0[1] - lerp(190, 6, dn) - 46 * lift];
  const F = [[B0.tie[0] - 4, B0.tie[1] - 40], [B0.tie[0] - 30, 250], [B0.tie[0] - 120, 200 + 40 * dn], [q[0] + 34, lerp(230, 320, dn)], [q[0] + 6, q[1] - 170], [q[0] + 22, q[1] - 74], [q[0] + 2, q[1]], [q[0] - 34, q[1] - 12 + 10 * (1 - lift)]];
  const lock = lift > .01 ? `<path d="M${f1(cr0[0] - 34)} ${f1(cr0[1] + 34)}C${f1(cr0[0] - 60)} ${f1(cr0[1] - 14 * lift)} ${f1(q[0] - 60 * lift)} ${f1(q[1] + 4)} ${f1(q[0] + 2)} ${f1(q[1] - 2)}C${f1(q[0] + 34)} ${f1(q[1] + 8)} ${f1(cr0[0] + 46)} ${f1(cr0[1] - 8)} ${f1(cr0[0] + 38)} ${f1(cr0[1] + 30)}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${f1(cr0[0] - 34)} ${f1(cr0[1] + 34)}C${f1(cr0[0] - 60)} ${f1(cr0[1] - 14 * lift)} ${f1(q[0] - 60 * lift)} ${f1(q[1] + 4)} ${f1(q[0] + 2)} ${f1(q[1] - 2)}C${f1(q[0] + 34)} ${f1(q[1] + 8)} ${f1(cr0[0] + 46)} ${f1(cr0[1] - 8)} ${f1(cr0[0] + 38)} ${f1(cr0[1] + 30)}" fill="none" stroke="${M.honeyL}" stroke-width="9" stroke-linecap="round"/>` : "";
  const gi = kid("CHAIR", { t, pose: "touchHair", expr: ex(s, [[0, "sweet"], [th - .4, "watch", .3]]), u: G.late(clamp((s - th + 1.35) / 1.35)), look: [.6, -.15] });
  const el = man("elsa", "CHAIR", R, { t, pose: "low", yaw: lerp(-20, 30, seg(s, lk - .28, lk + .06)), pitch: lerp(4, -12, seg(s, lk - .2, lk + .1)), expr: ex(s, [[0, "calm"], [lk - .1, "dread", .2]]), look: tk(s, [[0, [-.6, -.1]], [lk - .42, [-.6, -.1]], [lk - .26, [.5, -.4]], [lk, [.6, -.95]]]) });
  const b = PT.broom({ ...B0, ...LEAN, claw: 1, lean: -.8, light: R.at.fire, t });
  return cam(tk(s, [[0, 1], [lk - .12, 1.04], [d + .1, 1.42]]), [770, 600], R.back + b.svg + R.mid + mo.front + mo.hands + lock + finger(F, 40, R.at.fire, 7) + R.front + gi.svg + el.front + el.hands + R.light);
};
// ---------------------------------------------------------------- 17 her hands in the fire
FR.FLAMES = ({ t, s, d, at }) => {
  const R = RM.room("FLAMES", { t, fire: .85 }), f = at("fire17"), u = seg(s, f - .1, f + .85), h = V.FLAMES.hands, off = [-215 * (1 - u), 40 * (1 - u)], H = h.map(([a, b]) => [a + off[0], b + off[1]]), F = R.at.fire, i = seg(s, f + .22, f + .7);
  const gi = kid("FLAMES", { t, pose: "inFire", expr: ex(s, [[0, "sweet"], [f + .4, "kind", .5]]), look: [.3, .3], hands: { left: { at: H[0], pose: "fire" }, right: { at: H[1], pose: "fire" } } });
  const cold = (svg) => svg.split(E.flameO).join(E.rimIce).split(E.flameL).join(E.flake).split(E.flame).join(M.waxL), hx = (H[0][0] + H[1][0]) / 2 + 30, foot = F[1] + 290;
  return cam(lerp(1, 1.1, sm(s / d)), [780, 1060], R.back + R.mid + pool(hx, 1130, 250, 260, E.rimIce, .55 * i, "screen") + (i > .02 ? cold(PR.flames({ x: hx, y: foot, w: 330, h: 520 * i, t, fire: 1, logs: false, seed: 3 })) : "") + gi.back + gi.front + gi.hands + PR.flames({ x: F[0] + 75, y: foot + 8, w: 350, h: 190, t: t + 3, fire: .85, logs: false, seed: 5 }) + R.front + R.light);
};
FR.LASH = ({ t, s, d, at }) => {
  const l = at("lash17"), u = seg(s, l, l + .8);
  return cam(lerp(1, 1.09, sm(s / d)), [540, 960], G.eyeMacro({ x: 540, y: 960, w: 600, flames: lerp(.7, 1.15, u), t }));
};
// ---------------------------------------------------------------- 18 the empty basket
FR.BASKET = ({ t, s, d, x, at }) => {
  const R = RM.room("BASKET", { t }), sh = at("shake18"), v0 = x.voEnd("L20") - x.f0, q0 = say0(x, "L21"), q1 = x.voEnd("L21") - x.f0, tilt = seg(s, v0 - .1, v0 + .22), up = seg(s, v0 + .05, v0 + .34), fall = v0 + .5, sk = s < sh - .15 ? 0 : seg(s, sh - .15, sh) * (1 - .55 * seg(s, v0, v0 + .3));
  const gi = kid("BASKET", { t, pose: "lookUp", yaw: lerp(4, 30, tilt), roll: lerp(0, -12, tilt), pitch: lerp(0, -10, up), look: [lerp(-.2, .5, up), lerp(.1, -.85, up)], expr: ex(s, [[0, "sweet"], [v0, "tilt", .3], [q0 - .1, "ask", .15], [q1, "sweet", .25]]), talk: x.talk("L21", t) });
  const el = man("elsa", "BASKET", R, { t, pose: "basket", shake: sk, expr: ex(s, [[0, "brave"], [fall, "plead", .35], [q0 + .5, "horror", .4]]), pitch: lerp(0, 7, seg(s, fall + .1, fall + .6)), look: tk(s, [[0, [-.9, .1]], [fall, [-.9, 0]], [fall + .18, [-.5, -.7]], [q0 + .5, [-.6, -.6]], [q0 + .75, [-.95, .1]]]), talk: x.talk("L20", t) });
  const [bx, by] = el.at.basket, b = PR.basket({ x: bx, y: by + 40, w: V.BASKET.basket[2], logs: 0, r: 3 * sk * Math.sin(t * 43) }), br = PT.broom({ ...V.BASKET.broom, ...LEAN, lean: -.8, light: R.at.fire, t });
  return cam(lerp(1, 1.06, sm(s / d)), [420, 940], R.back + br.svg + R.mid + gi.svg + el.front + b.back + b.front + el.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 19 "Yes, darling."
FR.NOD = ({ t, s, d, x, at }) => {
  const R = RM.room("NOD", { t }), n = at("nod19"), nod = Math.sin(Math.PI * clamp((s - n - .28) / .55)) ** 2;
  const mo = man("mom", "NOD", R, { t, pose: "bust", yaw: lerp(-24, -40, seg(s, 0, n + .2)), roll: lerp(4, 10, seg(s, n, n + .4)), pitch: 13 * nod, expr: ex(s, [[0, "tired"], [n, "warm", .35]]), look: [-.65, .6], talk: x.talk("L22", t) });
  return cam(lerp(1, 1.05, sm(s / d)), [540, 880], R.back + R.mid + mo.front + mo.hands + R.front + R.light);
};
FR.SKIP = ({ t, s, d, at }) => {
  const hop = [0, 1, 2].map((i) => at("hop19", i)), P = [.0, ...hop.map((_, i) => i + 1)], u = tk(s, [[hop[0] - .3, 0], [hop[0], .5], [hop[1], 1.4], [hop[2], 2.3], [hop[2] + .35, 3.2]], (q) => q), k = 215 / (1 + .3 * u), step = u * .5 + .12, R = RM.room("SKIP", { t, doorOpen: 1 - .5 * seg(s, d - .2, d + .12) }), fy = R.at.feet(k) - 30 * clamp(u); void P;
  const gi = kid("SKIP", { t, pose: "skip", step, x: 505 + 16 * u + 12 * Math.sin(u * Math.PI), y: fy - 4.1 * k, k, cut: 1990 });
  return cam(lerp(1, 1.04, sm(s / d)), [540, 960], R.back + R.mid + gi.svg + `<g opacity="${f1(.9 * seg(s, hop[0], d))}">${clipP(`M${R.at.door[0]} ${R.at.door[1]}h${R.at.door[2]}v${R.at.door[3]}h${-R.at.door[2]}z`, PR.dust({ x: 540, y: 520, w: 640, h: 1100, t, u: .35 + .25 * s / d, n: 46 }))}</g>` + R.front + R.light);
};
// ---------------------------------------------------------------- 20 the bolt
FR.BOLT = ({ t, s, d, at }) => {
  const a = at("slam20"), b = at("bolt20"), j = [shake(s, a, 11, .3), shake(s, b, 8, .25)], u = tk(s, [[a + .12, 0], [b - .14, -.0], [b, 1]], (q) => q * q), wind = pulse(s, b - .22, .2, .1);
  const R = RM.room("BOLT", { t, bolt: u, doorOpen: s < a ? .22 * (1 - (s / a) ** 2) : 0, knocks: [t - s + a, t - s + b] }), fly = 1 - hit(s, 0, a + .04);
  const el = man("elsa", "BOLT", R, { t, pose: "slam", u, x: V.BOLT.who.elsa.x - 230 * fly, expr: ex(s, [[0, "shout"], [b + .12, "relief", .3]]), look: [.7, .4], roll: 4 + 8 * fly - 3 * wind, lean: lerp(13, 1, u), hands: { L: { at: [lerp(775, 668, u) - 230 * fly, 1092], z: .85, pose: "fist", aim: [.75, -.55, .1], palm: "away", pole: [-.6, 1, .3] }, R: { at: [lerp(880, 771, u) - 230 * fly, 1112], z: .7, pose: "fist", aim: [.8, -.5, .1], palm: "away", pole: [.3, 1, .2] } }, past: (q) => ({ x: (-60 * fly + 26 * pulse(s, a, .4)) * q, y: 0, roll: 0 }) });
  return cam(lerp(1.02, 1.07, sm(s / d)), [640, 1060], R.back + R.mid + el.front + el.hands + R.front + R.light, j[0][0] + j[1][0], j[0][1] + j[1][1]);
};
const LX = [500, 900];
const leanPic = (R, el, br) => R.back + R.mid + el.front + el.hands + R.front + R.light + br;
FR.LEAN = ({ t, s, d, x, at }) => {
  if (x.shot === 21) return FR.SEE({ t, s, d, x, at });
  const c = at("chair20"), l = at("laugh20"), j = shake(s, c, 7, .22), dn = seg(s, .1, .8), R = RM.room("LEAN", { t, jam: 1 - .06 * (1 - hit(s, 0, c + .02)), knocks: [t - s + c] });
  const el = man("elsa", "LEAN", R, { t, pose: "lean", puff: 1, x: LX[0], y: LX[1] - 40 + 40 * dn, expr: ex(s, [[0, "relief"], [l - .05, "triumph", .4]]), look: tk(s, [[0, [.6, .5]], [l - .1, [.6, .5]], [l + .1, [.1, -.3]]]), roll: lerp(3, -5, seg(s, l, l + .4)) });
  const br = g(PT.broom({ ...V.LEAN.broom, ...LEAN, lean: .5, light: [-300, 1200], t }).svg, lerp(-620, -230, seg(s, l - .25, d)));
  return cam(lerp(1.1, 1, sm(s / d)), [620, 900], leanPic(R, el, br), ...j);
};
// ---------------------------------------------------------------- 21 it is inside
FR.SEE = ({ t, s, d, at }) => {
  const a = at("see21"), r = at("reach21"), R = RM.room("LEAN", { t }), go = seg(s, r - .22, r + .32), W = { ...V.LEAN.who.elsa, x: LX[0], y: LX[1] }, X = W.x - 40 * go, br = PT.broom({ ...V.LEAN.broom, ...LEAN, claw: .6, open: .9, lean: .5, light: [-300, 1200], t }), H = br.at.handle(.42);
  const near = [X - .66 * W.k, W.y + 2.28 * W.k], hand = [lerp(near[0], H[0] + 60, go), lerp(near[1], H[1] + 6, go) - 90 * Math.sin(Math.PI * go)];
  const el = man("elsa", "LEAN", R, { t, pose: "lean", puff: 1 - seg(s, a - .1, a + .1), x: X, y: W.y + 10 * go, yaw: lerp(-14, -58, seg(s, a, a + .26)), roll: -9 * go, lean: -9 * go, expr: ex(s, [[0, "triumph"], [a - .12, "horror", .28], [r - .15, "shout", .2]]), look: tk(s, [[0, [.1, -.3]], [a - .16, [.1, -.3]], [a - .02, [-.95, .1]]]), ...(go > .001 ? { hands: { L: { at: hand, z: lerp(-.12, .9, go), pose: "relax", aim: [-.95, -.2 + .5 * (1 - go), .2], palm: "down", pole: [-.2, 1, 0], spread: .9, curl: .1, over: true } } } : {}), past: (q) => ({ x: 60 * q * pulse(s, r - .1, .4, .1), y: 0, roll: 0 }) });
  return cam(lerp(1, 1.08, sm(s / d)), [300, 900], leanPic(R, el, g(br.svg, lerp(-230, 0, seg(s, -.35, .55)))));
};
FR.WRIST = ({ t, s, d, at }) => {
  const g0 = at("grab21", 0), g1 = at("grab21", 1), u = clamp((s - g0) / (g1 - g0)), R = RM.room("WRIST", { t, fire: .9 }), F = V.WRIST.fireAt, held = seg(s, g0 + .5, g1);
  const tug = tk(s, [[0, 0], [.1, .1], [g0, 1], [g0 + .5, .85], [g1, .25], [g1 + .16, .42], [d, .2]]), sh = .25 + .75 * held, H = PEO.wristHand({ u: 1, t, shake: sh * .8, x: 520, y: 1010, k: 360 });
  const br = PT.broom({ tie: [620, -560], foot: [470, 2150], k: 900, light: F, t }), wr = PT.wristGrab({ x: H.at.wrist[0], y: H.at.wrist[1], k: 640, r: H.at.wristW * .55, ang: H.at.arm - 180, from: [630, -140], u, t, n: 5, light: F });
  const all = br.parts.handle + H.back + br.parts.grabBack ?? ""; void all;
  return cam(lerp(1, 1.07, sm(s / d)), [600, 1000], (R.back ?? "") + (R.mid ?? "") + g(wr.back + H.back + br.parts.handle + H.front + wr.front, -95 * tug, 26 * tug, -5 * tug, [540, 1960]) + (R.front ?? "") + (R.light ?? ""));
};
// ---------------------------------------------------------------- 22 there
FR.BEHIND = ({ t, s, d, x, at }) => {
  const R = RM.room("BEHIND", { t }), BB = { tie: [205, 420], foot: [70, 1950], k: 380 }, w = at("woodDrop"), tu = at("turn22"), v1 = x.voEnd("L23") - x.f0, he = seg(s, tu + .3, tu + .85);
  const gi = kid("BEHIND", { t, pose: "wood", expr: ex(s, [[0, "still"], [say0(x, "L23") - .06, "ask", .12], [v1, "still", .2]]), talk: x.talk("L23", t), look: tk(s, [[0, [-.5, 0]], [v1, [-.5, 0]], [v1 + .1, [-.1, 0]]]) }), W = gi.at.wood;
  const HH = PT.broom({ ...BB, t }).at.handle(.4), el = man("elsa", "BEHIND", R, { t, pose: "wristHeld", x: 392, hands: { L: { at: HH, z: .95, pose: "fist", aim: [-.35, -.9, .1], palm: [-.6, 0, .7], pole: [-.5, 1, 0] } }, yaw: lerp(-6, 40, he), roll: -4 * he, expr: ex(s, [[0, "frozen"], [tu, "dread", .25]]), terror: seg(s, tu, tu + .3), look: tk(s, [[0, [-.7, .3]], [tu, [-.7, .3]], [tu + .13, [.95, 0]]]) });
  const br = PT.broom({ ...BB, open: .9, claw: .5, lean: .5, crawl: .15, light: R.at.fire, t, grab: { at: el.at.wristL ?? V.BEHIND.wrist, u: 1, r: 44, ang: 25, n: 4 } });
  const q = s - w, fall = q < 0 ? "" : PR.log({ x: W[0] + 150 + 70 * q, y: W[1] - 40 + 90 * q + 2600 * q * q, w: 300, r: 12 + 190 * q, seed: 4 });
  return cam(lerp(1, 1.06, sm(s / d)), [560, 860], R.back + R.mid + gi.back + PR.woodArm({ x: W[0], y: W[1], w: W[2] }) + gi.front + gi.hands + fall + el.front + br.back + el.hands + br.front + R.front + R.light, ...shake(s, w + .35, 5, .2));
};
// ---------------------------------------------------------------- 23 the bolt, still shut
const moonPane = ([x, y], a) => { const q = (dx, dy) => `M${x + dx} ${y + dy}l172-34 0 250-172 34z`; return a < .01 ? "" : `<path d="${q(-215, -190)}${q(-25, -228)}${q(-215, 78)}${q(-25, 40)}${q(-215, 346)}${q(-25, 308)}" fill="${E.moon}" opacity="${(.3 * a).toFixed(3)}" style="mix-blend-mode:screen"/>`; };      // the moon through the panes, hard-edged, on the door
FR.SHUT = ({ t, s, d, at }) => {
  const R = RM.room("SHUT", { t, fire: .55 }), l = at("look23"), li = seg(s, l - .15, l + .55), B = V.SHUT.bolt;
  const el = man("elsa", "SHUT", R, { t, pose: "bust", x: 350, expr: "dread", tear: .1, idle: .5, shake: .3, look: tk(s, [[0, [.9, 0]], [.28, [.9, 0]], [.4, [-.2, .3]], [l - .1, [-.2, .3]], [l + .05, [.95, -.05]], [l + 1.0, [.95, -.05]], [l + 1.12, [.1, .1]], [l + 1.7, [.1, .1]], [l + 1.82, [.9, .2]]]), yaw: lerp(-16, 4, seg(s, l + .1, l + .8)) });
  return cam(lerp(1, 1.16, sm(s / d)), [B[0], B[1]], R.back + moonPane(B, li) + PR.bolt({ ...R.at.bolt, u: 1 }) + R.mid + veil(.2 * (1 - li), 240, 930, .2, 900) + el.front + el.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 24 the gown
FR.GOWN = ({ t, s, d, x, at }) => {
  const R = RM.room("GOWN", { t }), W = V.GOWN.who.girl, k = W.k, a = at("gown24"), h = at("hug24"), give = seg(s, a - .34, a + .06), hu = G.late(clamp((s - h + .1) / .9)), back = seg(s, a + .45, a + 1.05), dip = 14 * pulse(s, a + .02, .3, .06);
  // the cloth: folded on Mom's arms -> in hers -> pressed to the face
  const q = [lerp(.1, .08, hu) * k + W.x, lerp(1.2, .52, hu) * k + W.y + dip], c = [lerp(q[0] + 175, q[0], give), lerp(q[1] - 95, q[1], give)];
  const gi = kid("GOWN", { t, pose: "lookUp", bodyYaw: 18, expr: ex(s, [[0, "sweet"], [h + .3, "watch", .4]]), look: tk(s, [[0, [.6, -.5]], [a, [.6, -.5]], [a + .2, [.2, .5]], [h + .3, [.2, .4]], [h + .55, [.8, .15]]]), yaw: lerp(30, 20, hu), roll: 6 * hu, hands: { left: { at: [q[0] - .33 * k, q[1] + .3 * k], pose: "flat", dir: null, spread: .25, curl: .3, top: true, w: .23, elbowAt: [-.5, 1.42] }, right: { at: [q[0] + .33 * k, q[1] + .24 * k], pose: "flat", dir: null, spread: .25, curl: .3, top: true, w: .23, flip: -1, elbowAt: [.56, 1.42] } } });
  const cl = cloth({ x: c[0], y: c[1], w: k, t });
  const L0 = [c[0] + 150, c[1] + 60], R0 = [c[0] + 190, c[1] + 150];
  const mo = man("mom", "GOWN", R, { t, pose: "layGown", expr: "warm", look: [-.7, .7], talk: x.talk("L25", t), y: V.GOWN.who.mom.y - 14 * back, hands: { L: { at: mixV(L0, [628, 1262], back), z: 1.2, pose: "relax", aim: [-.9, .25, .2], palm: "up", pole: [-.1, 1, 0], curl: .4 }, R: { at: mixV(R0, [712, 1282], back), z: 1, pose: "relax", aim: [-.85, .35, .3], palm: "up", pole: [.6, 1, 0], curl: .4 } } });
  const br = PT.broom({ tie: [985, 560], foot: [930, 1700], k: 330, ...LEAN, lean: .4, light: R.at.fire, t });
  return cam(lerp(1, 1.07, sm(s / d)), [420, 960], R.back + br.svg + R.mid + mo.front + gi.back + mo.hands + cl + gi.front + gi.hands + R.front + R.light);
};

// ---------------------------------------------------------------- the board's door
const FRAMES = { 14: 1, 15: 1, 16: "CHAIR", 17: 1, 18: "BASKET", 19: 1, 20: 1, 21: 1, 22: "BEHIND", 23: "SHUT", 24: "GOWN" };
export const HAS = Object.keys(FRAMES).map(Number);
export function draw(shot, t, x0) {
  const F = x0.framing ?? FRAMES[shot], f0 = x0.f0 ?? x0.t0, end = x0.f1 ?? x0.t1, x = { ...x0, f0, f1: end };
  PEO.resetIds();
  return FR[F]({ t, s: t - f0, d: end - f0, x, at: (n, i = 0) => x.mark(n, i) - f0, say: (id, w) => x.word(id, w) - f0 });
}
