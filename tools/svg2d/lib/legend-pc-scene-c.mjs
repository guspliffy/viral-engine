// Pesta, the plague child: SHOTS 25-35 (the gown, THE QUESTION, Rake!, one of you may stay, Mama, the night, the morning): the full pictures and their movement. Composer SC (Opus 5.6), 28 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, tools, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   x = the board's kit: s, d, framing f0 f1, word(id, n), voEnd(id), talk(id, t), mark(name, i), marks(name). No board time and no shot length is typed below.
//   One function per framing, FR.NAME(t, x, s, at, L): s = seconds inside the framing; at(name, i) = the second of a shared mark inside the framing (< 0: before it), L = its length.
//   Layers of a room: R.back, people and tools, R.mid where the plan wants it, R.front, R.light; one <g> of PP.push round all of it.
// ===================================================================
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as G from "./legend-pc-girl.mjs";
import * as PT from "./legend-pc-tools.mjs";
import * as PEO from "./legend-pc-people.mjs";
import * as RM from "./legend-pc-room.mjs";
import * as PR from "./legend-pc-props.mjs";
import * as BD from "./legend-pc-bed.mjs";
const { M, E } = PC, V = PP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a)), snap = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };      // [[second, value], ..]
const ex = (s, K, d = 0.24) => { let i = 0; while (i < K.length - 1 && s >= K[i + 1][0]) i++; return i === 0 ? K[0][1] : { from: K[i - 1][1], to: K[i][1], u: sm((s - K[i][0]) / (K[i][2] ?? d)) }; };      // [[from second, expression, (blend)], ..]
const pulse = (s, a, len, up = 0.05) => (s < a ? 0 : clamp((s - a) / up) * Math.exp(-Math.max(0, s - a - up) / len * 3));
const shake = (s, a, px = 8, len = 0.25) => { const q = s < a ? 0 : clamp(1 - (s - a) / len) ** 1.5; return [q * px * Math.sin((s - a) * 95 + 1), q * px * 0.8 * Math.cos((s - a) * 81)]; };
const f1 = (v) => (+v).toFixed(1);
// ---------------------------------------------------------------- picture
const cam = (z, at, s, dx = 0, dy = 0) => `<g transform="${PP.push(z, at, dx, dy)}">${s}</g>`;
const man = (who, view, slot, o) => PEO.person({ who, ...V[view].who[slot], light: V[view].fireAt ? { from: V[view].fireAt } : 1, ...o });
const op = (svg, a) => (a <= 0.004 ? "" : a > 0.996 ? svg : `<g opacity="${a.toFixed(3)}">${svg}</g>`);
const NIGHT = { wear: "night", undone: 1 };
const dark = (a, x = 540, y = 900, r0 = 0.3, r = 1200) => { if (a <= 0.004) return ""; const id = PC.uid("scv"); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"><stop offset="${r0}" stop-color="${E.vig}" stop-opacity="0"/><stop offset="1" stop-color="${E.vig}" stop-opacity="${a.toFixed(3)}"/></radialGradient><rect x="-200" y="-200" width="1480" height="2320" fill="url(#${id})"/>`; };
const lit = (x, y, rx, ry, col, a, blend = "screen") => { if (a <= 0.004) return ""; const id = PC.uid("scl"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a.toFixed(3)}"/><stop offset=".55" stop-color="${col}" stop-opacity="${(a * 0.45).toFixed(3)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`; };
// every point of every path of a picture through f([x, y]) -> [x, y] (the straight shadow of the rake over the hills of the quilt)
const warp = (svg, f) => svg.replace(/ d="([^"]+)"/g, (_, d) => {
  const T = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g); let i = 0, c = "", X = 0, Y = 0, x0 = 0, y0 = 0, px = 0, py = 0, o = ""; const num = () => +T[i++], P = (x, y) => { const q = f([x, y]); return `${f1(q[0])} ${f1(q[1])}`; };
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), ax = r ? X : 0, ay = r ? Y : 0;
    if (C === "Z") { o += "z"; X = x0; Y = y0; continue; }
    if (C === "M") { X = ax + num(); Y = ay + num(); x0 = X; y0 = Y; o += "M" + P(X, Y); c = r ? "l" : "L"; px = X; py = Y; continue; }
    if (C === "L" || C === "H" || C === "V") { const nx = C === "V" ? X : ax + num(), ny = C === "H" ? Y : ay + num(); X = nx; Y = ny; o += "L" + P(X, Y); px = X; py = Y; continue; }
    if (C === "C" || C === "S") { let a = 2 * X - px, b = 2 * Y - py; if (C === "C") { a = ax + num(); b = ay + num(); } const q = ax + num(), w = ay + num(), nx = ax + num(), ny = ay + num(); o += `C${P(a, b)} ${P(q, w)} ${P(nx, ny)}`; px = q; py = w; X = nx; Y = ny; continue; }
    if (C === "Q") { const a = ax + num(), b = ay + num(), nx = ax + num(), ny = ay + num(); o += `Q${P(a, b)} ${P(nx, ny)}`; X = px = nx; Y = py = ny; continue; }
    throw new Error("scene c: path letter " + c);
  }
  return ` d="${o}"`;
});

// a fist on the crooked handle of a tool at the height y
const hold = (b, y) => { let u = 0, best = 1e9; for (let i = 0; i <= 80; i++) { const e = Math.abs(b.at.handle(i / 80)[1] - y); if (e < best) { best = e; u = i / 80; } } const p = b.at.handle(u), q = b.at.handle(Math.min(1, u + 0.03)); return { at: p, axis: Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, pose: "grip" }; };

const FR = {};
// ---------------------------------------------------------------- 25 the gown, then THE QUESTION
// the broom turns round her fist: a = where the twigs point (deg, 0 up, + clockwise)
const turned = (piv, a, r1, r2) => { const q = a * Math.PI / 180, d = [Math.sin(q), -Math.cos(q)]; return { tie: [piv[0] + d[0] * r1, piv[1] + d[1] * r1], foot: [piv[0] - d[0] * r2, piv[1] - d[1] * r2], d }; };
FR.TAKE = (t, x, s, at, L) => {
  const R = RM.room("TAKE", { t }), k = V.TAKE.broom.k, d0 = at("down25"), go = tk(s, [[d0 - 0.62, 0], [d0 - 0.36, -0.03], [L - 0.1, 1]]), piv = [tk(go, [[0, 352], [0.5, 286], [0.9, 272], [1, 300]]), lerp(1235, 1190, clamp(go))], a = lerp(-24, -182, go), T = turned(piv, a, lerp(330, 120, clamp(go)), tk(go, [[0, 760], [0.5, 230], [0.9, 290], [1, 960]]));      // in the middle of the turn the handle points at us (short): it never passes over her face
  const tool = { tie: T.tie, foot: T.foot, k }, b = PT.broom({ ...tool, open: lerp(0.62, 0.72, clamp(go)), claw: lerp(0.5, 0.15, clamp(go)), lean: 0.4, crawl: 0.2, sway: 0.4 * Math.sin(Math.PI * clamp(go)), t, light: V.TAKE.fireAt });
  // one fist is the hinge, the other leads the handle over
  const on = (px) => { let u = 0, best = 1e9; for (let i = 0; i <= 60; i++) { const p = b.at.handle(i / 60), e = Math.abs(Math.hypot(p[0] - T.tie[0], p[1] - T.tie[1]) - px); if (e < best) { best = e; u = i / 60; } } const p = b.at.handle(u), q = b.at.handle(Math.min(1, u + 0.03)); return { at: p, axis: Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI }; };
  const h1 = on(lerp(330, 120, clamp(go))), h2 = on(lerp(330, 120, clamp(go)) + lerp(165, 118, clamp(go))), tk0 = seg(s, at("take25") - 0.14, at("take25") + 0.24), rest = [700, 1600];
  const grip2 = tk0 > 0.96 ? { ...h2, pose: "grip" } : { at: mixV(rest, h2.at, tk0), pose: tk0 > 0.7 ? "grip" : "flat", axis: h2.axis, dir: lerp(80, 170, tk0) };
  const g = G.girl({ ...V.TAKE.who.girl, x: 584, at: "TAKE", pose: "broomDown", t, yaw: lerp(4, -10, clamp(go)), roll: lerp(-4, -9, sm(go)), expr: "kind", look: [lerp(0, -0.5, clamp(go)), lerp(0, 0.35, clamp(go))], talk: x.talk("L26", t), broom: tool, hands: { left: { at: h1.at, axis: h1.axis, pose: "grip" }, right: grip2 }, light: { at: R.at.fire, warm: 0.45 } });
  return cam(lerp(1, 1.05, s / L), [470, 1100], R.back + R.mid + g.back + b.back + b.front + g.front + g.hands + R.front + R.light);
};
FR.QUESTION = (t, x, s, at, L) => {
  const r0 = at("reach25"), r1 = at("reach25", 1), q = V.QUESTION, reach = tk(s, [[r0 - 0.06, 0.12], [r0 + 0.5, 0.45], [r1 - 0.25, 0.9], [r1 + 0.1, 1]]), hush = seg(s, r1 - 0.2, r1 + 0.8), cl = tk(s, [[-0.2, 0.3], [r0 + 0.3, 0.42], [r1, 0.9], [L, 1]]);
  const R = RM.room("QUESTION", { t, fire: lerp(0.42, 0.33, hush) });
  // the fire throws its light on wall and ceiling, and in it stands ONE huge hand: up from the broom behind the girl, over the top of the wall, down over Mom and Elsa. It falls on everything there, nothing lies in front of it
  const shadow = lit(640, 330, 640, 470, E.pool, 0.4) + PT.handShadow({ close: cl, t, a: seg(cl, 0.1, 0.4) });
  const b = PT.broom({ ...q.broom, reach, open: lerp(0.62, 0.8, reach), claw: 0, floor: q.floor, gap: 28, under: 1, crawl: 0.1 + 0.12 * hush, shiver: 0.3 * hush, light: q.fireAt, t });
  const g = G.girl({ ...q.who.girl, at: "QUESTION", pose: "broomDown", t, expr: { from: "ask", to: "sweet", u: seg(s, x.voEnd("L26") - x.f0, x.voEnd("L26") - x.f0 + 0.2) }, roll: tk(s, [[0, 0], [r0 - 0.05, -9]]), talk: x.talk("L26", t), look: [0.35, 0.1], light: { at: q.fireAt, warm: 0.6 }, hands: { left: hold(b, 690), right: hold(b, 812) } });
  const mom = man("mom", "QUESTION", "mom", { t, x: 905, pose: "bedEdge", expr: ex(s, [[0, "soft"], [r1 + 0.15, "yawn", 0.55]]), look: [-0.6, 0], pitch: -9 * seg(s, r1 + 0.15, r1 + 0.9), roll: 4 + 4 * seg(s, r1 + 0.15, r1 + 0.9), light: { from: R.at.fire } });
  const elsa = man("elsa", "QUESTION", "elsa", { t, x: 678, y: 745, pose: "besideMom", yaw: tk(s, [[r0 + 0.1, 24], [r0 + 0.35, -20]]), turn: 20, expr: ex(s, [[0, "frozen"], [r0 + 0.35, "horror", 0.3]]), look: tk(s, [[r0, [0.2, 0.2]], [r0 + 0.12, [-0.9, 0.5]], [r1, [-0.9, 0.9]], [r1 + 0.6, [-0.9, 0.9]], [r1 + 0.75, [0.8, -0.3]]]), light: { from: R.at.fire } });
  return cam(lerp(1, 1.06, sm(s / L)), [380, 1500], R.back + shadow + mom.front + mom.hands + elsa.front + elsa.hands + g.back + R.mid + lit(330, q.floor + 10, 760, lerp(120, 230, reach), E.flameO, lerp(0.35, 0.7, reach)) + PT.gapLight({ x: 330, y: q.floor, w: 1700, gap: 28, a: lerp(0.45, 1, reach) }) + b.back + b.front + g.front + g.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 26 Rake!
FR.RAKE = (t, x, s, at, L) => {
  const j = at("jump26"), c = at("clap26"), R = RM.room("RAKE", { t }), u = clamp((s - j + 0.1) / (c - j + 0.14)), hit = pulse(s, c, 0.45), sh = shake(s, c, 14, 0.32), e = x.voEnd("L28") - x.f0;
  const mom = man("mom", "RAKE", "mom", { t, pose: "bedEdge", idle: 0.6, expr: ex(s, [[0, "yawn"], [x.word("L27", 0) - x.f0 - 0.12, { name: "tired", mo: 0.05, ms: 0.5 }, 0.2], [c - 0.02, { name: "warm", open: 1.22, bi: 0.05, ba: 0.02, mo: 0.02, ms: 0.1 }, 0.1], [e + 0.1, { name: "warm", open: 0.8, low: 0.34, cheek: 0.8 }, 0.35]]), talk: x.talk("L27", t), blink: 0, look: tk(s, [[c, [-0.3, 0.1]], [c + 0.1, [-0.7, 0.35]]]), roll: 6 + 5 * hit, pitch: -5 * hit, y: V.RAKE.who.mom.y + 10 * hit });
  let el = ""; if (s > j - 0.12) { const w = V.RAKE.who.elsa, off = -430 * (1 - u) ** 1.3; const q = man("elsa", "RAKE", "elsa", { t, pose: "jumpMouth", u, x: w.x + off, x0: w.x, y0: w.y, expr: ex(s, [[0, "shout"], [e + 0.12, { name: "plead", mo: 0.05 }, 0.25]]), yaw: tk(s, [[c, 34], [c + 0.1, 6]]), look: tk(s, [[c, [0.8, 0]], [c + 0.07, [-0.15, 0.05]]]), talk: Math.max(x.talk("L28", t), s < c + 0.1 ? 0.3 : 0), swing: 0.35 * hit, idle: 1, shake: 0.5 * seg(s, c + 0.1, c + 0.3) }); el = q.front + q.hands; }
  return cam(lerp(1, 1.05, sm(s / L)), [640, 860], R.back + mom.front + mom.hands + R.mid + el + R.front + R.light + lit(500, 900, 560, 460, E.pool, 0.2), sh[0], sh[1] + 7 * hit);
};
// ---------------------------------------------------------------- 27 the tips, then the change
FR.HAIR = (t, x, s, at, L) => {
  const R = RM.room("HAIR", { t }), a = at("shiver27"), b = at("up27"), shv = seg(s, a - 0.1, a + 0.1) * lerp(1, 0.45, seg(s, b, b + 0.4)), up = tk(s, [[b - 0.05, 0], [L + 0.25, 0.95]], (u) => u ** 1.5), T = PT.twigTips({ floor: V.HAIR.floor, gap: V.HAIR.gap, k: 900, shiver: shv, up, t, a: 1 - 0.15 * shv * (0.5 + 0.5 * Math.sin(t * 47)) });
  return cam(lerp(1, 1.06, s / L), [520, 1240], R.back + R.mid + T.back + T.front + R.front + R.light, 1.5 * shv * Math.sin(t * 71));
};
FR.CHANGE = (t, x, s, at, L) => {
  const R = RM.room("CHANGE", { t, fire: lerp(0.2, 0.12, seg(s, 0, 0.8)) }), w = at("wall27"), r = at("rake27"), v = V.CHANGE, u = tk(s, [[w - 0.2, 0.06], [w + 0.22, 0.42], [r - 0.1, 0.84], [L, 1]], (q) => q), set = seg(s, 0, w + 0.05), br = { ...v.broom, tie: [v.broom.tie[0] + 26 * (1 - set), v.broom.tie[1] + 8 * (1 - set)] };
  const b = PT.broom({ ...br, open: 0.8, claw: lerp(0.3, 0.6, set), lean: 0.5, crawl: 0.25, light: R.at.fire, t }), rk = PT.rake({ ...v.rake, light: R.at.fire }), g = G.girl({ ...v.who.girl, at: "CHANGE", pose: "swap", u, t, yaw: tk(s, [[w, -16], [r - 0.15, 14], [L, 6]]), roll: -4, expr: "kind", look: tk(s, [[w, [-0.4, 0.1]], [w + 0.3, [0.6, 0]], [r + 0.15, [0.5, 0]], [r + 0.4, [0, 0]]]), broom: br, light: { at: R.at.fire, warm: 0.7 } });
  return cam(lerp(1.02, 1.07, s / L), [540, 960], R.back + R.mid + g.back + b.back + b.front + rk.back + g.front + g.hands + R.front + R.light);
};
// ---------------------------------------------------------------- 28 one of you
FR.FINGER = (t, x, s, at, L) => {
  const R = RM.room("FINGER", { t }), e0 = at("eyes28"), e1 = at("eyes28", 1), f = at("finger28"), v = V.FINGER, u = clamp((s - f + 0.28) / 1.25), rk = PT.rake({ ...v.rake, light: v.fireAt });
  const g = G.girl({ ...v.who.girl, at: "FINGER", pose: "finger", u, t, expr: { from: "sweet", to: "kind", u: seg(s, f, f + 0.4) }, talk: x.talk("L29", t), look: tk(s, [[e0 - 0.1, [0, 0]], [e0 + 0.05, [-0.75, 0.6]], [e1 - 0.03, [-0.75, 0.6]], [e1 + 0.12, [0.75, -0.6]], [f + 0.02, [0.75, -0.6]], [f + 0.16, [0, 0]]]), yaw: tk(s, [[e0, 0], [e0 + 0.25, -7], [e1 + 0.05, -7], [e1 + 0.35, 8], [f + 0.1, 8], [f + 0.4, 0]]), roll: tk(s, [[f, -5], [f + 0.5, -10]]), light: { at: v.fireAt, warm: 0.75 } });
  return cam(lerp(1, 1.05, sm(s / L)), [560, 940], R.back + R.mid + g.back + rk.back + g.front + g.hands + R.front + R.light);
};
FR.WHO = (t, x, s, at, L) => {
  const R = RM.room("WHO", { t }), v = V.WHO, w = at("who28"), go = tk(s, [[w + 0.5, 0], [w + 1.25, 1]]), bg = -34 * go, dx = lerp(-10, 60, go), h0 = v.who.girlBack;
  const mom = man("mom", "WHO", "mom", { t, pose: "bedEdge", expr: ex(s, [[0, "warm"], [w + 1.15, { name: "laugh", mo: 0.03 }, 0.5]]), look: [-0.7, 0.4] }), elsa = man("elsa", "WHO", "elsa", { t, pose: "besideMom", expr: "frozen", look: tk(s, [[w + 0.5, [-0.7, 0.3]], [w + 0.62, [-0.3, 0.1]], [w + 1.1, [-0.2, 0]], [w + 1.25, [0.8, -0.6]]]), yaw: tk(s, [[w + 1.15, -16], [w + 1.5, 6]]) });
  const X = h0.x + dx, g = G.girl({ ...h0, x: X, at: "WHO", pose: "back", finger: true, wear: "gown", u: 1, t, yaw: 172, bodyYaw: 176, sway: 0.12 * Math.sin(Math.PI * go), hands: { left: { at: [X - 230, 2000], pose: "flat", dir: 90 }, right: { at: [lerp(474, 742, go), lerp(1010, 868, go)], pose: "one", dir: -90, w: 0.33, flip: -1, u: 1, elbowAt: [lerp(0.72, 1.02, go), 1.45] } }, light: { at: R.at.fire ?? [-60, 1300], warm: 0.6 } });
  return cam(lerp(1, 1.03, s / L), [600, 900], `<g transform="translate(${f1(bg)} 0)">${R.back}${mom.front}${mom.hands}${elsa.front}${elsa.hands}${R.mid}${R.front}</g>` + g.back + g.front + g.hands + R.light + lit(640, 820, 480, 380, E.pool, 0.13));
};
// ---------------------------------------------------------------- 29 two on the bed
FR.TWO = (t, x, s, at, L) => {
  const R = RM.room("TWO", { t }), la = at("laugh29"), st = at("stroke29"), lo = at("look29"), end = L - 0.62, ha = pulse(s, la, 1.1, 0.12), lk = seg(s, lo - 0.05, lo + 0.5);
  // Elsa's near braid lies in Mom's hand, held out between the two (as when she tied it in 15): the hand glides slowly down it. Her other arm goes round Elsa's back, unseen
  const end2 = [676, 1300 - 6 * ha], go = tk(s, [[st - 0.1, 0], [st + 1.9, 1], [L + 0.4, 0.92]]), braid = [lerp(596, 648, go), lerp(1212, 1250, go)];
  const mom = man("mom", "TWO", "mom", { t, pose: "stroke", hands: { L: { at: [500, 1330], z: -0.5, pose: "rest", aim: [-0.8, 0.5, 0], palm: "down", over: false }, R: { at: [braid[0] + 10, braid[1] + 16], z: 1.0, pose: "relax", aim: [-0.92, tk(s, [[st, -0.25], [st + 1.9, 0.05]]), 0.2], palm: "up", pole: [0.7, 1, 0.1], curl: 0.55, spread: 0.1 } }, expr: ex(s, [[0, "warm"], [la, "laugh", 0.25], [la + 1.5, "loving", 0.5]]), look: [-0.75, 0.6], blink: 0, y: V.TWO.who.mom.y - 5 * ha * Math.abs(Math.sin((s - la) * 13)), roll: 8 + 2 * ha });
  const elsa = man("elsa", "TWO", "elsa", { t, pose: "lookUp", pull: { R: end2 }, tie: 1, yaw: lerp(8, 27, lk), roll: lerp(-2, -10, lk), pitch: lerp(6, -8, lk), expr: ex(s, [[0, "frozen"], [lo + 0.5, { name: "love", mo: 0.02 }, 0.6], [end, "decide", 0.35]]), tear: 0.24 * seg(s, lo + 0.4, lo + 1.6), look: tk(s, [[lo - 0.1, [-0.5, 0.2]], [lo + 0.05, [0.7, -0.8]], [1.6, [0.6, -0.7]], [1.75, [0.8, -0.45]], [2.2, [0.8, -0.45]], [2.32, [0.65, -0.9]]]), blink: 0 });
  return cam(lerp(1, 1.07, sm(s / L)), [500, 860], R.back + mom.front + R.mid + elsa.front + elsa.hands + mom.hands + R.front + R.light + lit(500, 860, 560, 520, E.pool, 0.17) + dark(0.35, 500, 900, 0.35));
};
// ---------------------------------------------------------------- 30 Mama
FR.MAMA = (t, x, s, at, L) => {
  const R = RM.room("MAMA", { t }), p = at("point30"), m = at("mama30"), u = tk(s, [[p - 0.08, 0], [p + 0.1, 0.05], [p + 0.62, 1]]);
  const e = man("elsa", "MAMA", "elsa", { t, pose: "pointMama", u, expr: ex(s, [[0, "decide"], [m - 0.1, { name: "decide", press: 0 }, 0.12], [x.voEnd("L31") - x.f0 + 0.05, "decide", 0.25]]), talk: 0.85 * x.talk("L31", t), tear: lerp(0.2, 0.3, seg(s, 0, 1)), fire: 0.8, blink: 0, idle: 0.45, hands: { L: { at: undefined, over: false }, R: { at: [lerp(748, 784, u), lerp(2090, 1384, u)], wrist: true, z: 1.1, pole: [-0.25, 1, 0.3] } }, look: [-0.06, 0.02], shake: 0.35 * u, roll: tk(s, [[m - 0.1, 0], [m + 0.2, -3]]) });
  return cam(lerp(1, 1.06, sm(s / L)), [500, 900], R.back + R.mid + e.front + e.hands + R.front + R.light);
};
FR.YES = (t, x, s, at, L) => {
  const tu = at("turn30"), k = seg(s, tu - 0.05, tu + 0.55), sink = seg(s, L - 0.75, L), R = RM.room("YES", { t, fire: lerp(0.16, 0.08, sink) });
  const m = man("mom", "YES", "mom", { t, pose: "bust", yaw: lerp(16, -26, k), roll: lerp(2, 9, k), expr: ex(s, [[0, "warm"], [tu + 0.1, "loving", 0.6]]), talk: x.talk("L32", t), look: tk(s, [[tu - 0.1, [0.1, 0.1]], [tu + 0.08, [-0.6, 0.35]]]), fire: lerp(0.8, 0.35, sink), blink: tk(s, [[tu + 0.1, 0], [tu + 0.18, 0.9], [tu + 0.3, 0]]), idle: 0.6 });
  return cam(lerp(1.0, 1.07, sm(s / L)), [540, 880], R.back + R.mid + m.front + m.hands + R.front + R.light + lit(300, 1120, 620, 760, E.pool, 0.16 * (1 - sink)));
};
// ---------------------------------------------------------------- 31, 32 the same bed, night and morning
FR.BEDTOP = (t, x, s, at, L) => {
  const R = BD.bed("BEDTOP", { t }), a = at("scrape31"), p = at("pass31"), e = at("elsa31"), v = V.BEDTOP, pull = (s0) => [[s0, 0], [s0 + 0.24, 1]];
  // the way of the tips up the bed, in jerks: a drag, a rest, a drag
  const steps = [[a, 1700, 1560], [a + (p - a) * 0.36, 1560, 1400], [a + (p - a) * 0.7, 1400, 1230], [p - 0.06, 1230, 1085], [p + (e - p) * 0.38, 1085, 1010], [p + (e - p) * 0.72, 1010, 945], [e - 0.08, 945, 892], [e + 0.5, 892, 876]]; let y = 1700; for (const [s0, y0, y1] of steps) if (s >= s0) y = lerp(y0, y1, snap(s, s0, s0 + 0.3)); void pull;
  const sq = pulse(s, e + 0.22, 0.6, 0.12), c = [330, y], q = -9 * Math.PI / 180, co = Math.cos(q), si = Math.sin(q);
  const S = PT.rakeShadow({ cx: 467, y, w: 1690, u: 0, folds: 0.6, t, foot: 2300 }), bent = warp(S.svg, ([X, Y]) => { const dx = X - c[0], dy = Y - c[1], nx = c[0] + dx * co - dy * si, ny = c[1] + dx * si + dy * co, h = R.at.surface(nx, Math.max(ny, 905)), f = clamp((ny - 860) / 90); return [nx + h[0] * 1.15 * f, ny + h[1] * 0.75 * f]; });
  const mom = man("mom", "BEDTOP", "mom", { t, pose: "bed", ...NIGHT, expr: "asleep", light: 1 }), elsa = man("elsa", "BEDTOP", "elsa", { t, pose: "bed", wear: "gown", expr: ex(s, [[0, "love"], [e - 0.1, { name: "frozen", tear: 0.2 }, 0.3]]), blink: 0, look: tk(s, [[a + 0.5, [0.85, 0.05]], [a + 0.65, [0.3, 0.9]], [p + 0.3, [0.3, 0.9]], [p + 0.45, [0.85, 0.05]], [e, [0.85, 0.05]], [e + 0.1, [0.1, 0.95]]]), light: 1 });
  return cam(lerp(1.0, 1.07, sm(s / L)), [500, 760], R.back + R.mid + mom.front + mom.hands + elsa.front + elsa.hands + R.quilt + PEO.handInHand({ squeeze: sq, t, k: 122 }).svg + R.front + op(bent, seg(s, a - 0.05, a + 0.2)) + R.light);
};
// a small bird crosses the sun on the sheet
export const birdShadow = (s, a) => { const u = (s - a) / 0.75; if (u <= 0 || u >= 1) return ""; const X = lerp(-150, 1230, u), Y = 1240 - 420 * u - 60 * Math.sin(Math.PI * u), f = Math.sin(s * 34); return `<path transform="translate(${f1(X)} ${f1(Y)}) rotate(-18)" d="M-62 6Q-30-14 0-10Q${f1(-30)} ${f1(-70 - 26 * f)} -6 ${f1(-104 - 40 * f)}Q24 ${f1(-60 - 20 * f)} 30 -8Q58-14 74 0Q50 14 26 10Q${f1(6)} ${f1(56 + 22 * f)} ${f1(-26)} ${f1(82 + 30 * f)}Q-20 34 -8 12Q-34 14 -62 6z" fill="${M.quiltS}" style="mix-blend-mode:multiply" opacity=".8"/>`; };
// the one long hair in the hollow: when the sun reaches it, it shines
const hair = (d, a) => { const l = (c, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o.toFixed(2)}"/>`; return l(M.wheatD, 8.5, 1) + l(M.wheat, 5, 1) + l(M.wheatL, 2.4, a); };
// (28 Dec 2026, no false ending) the morning is not over: somebody stands at the foot of the bed. A girl's shadow, two plaits, slides up the sheet and stops over the open hand;
// and in the hollow of the empty pillow lie three of the snowflakes that never melt.
const girlShadow = (cx, y, k, t) => { const w = 3 * Math.sin(t * 1.3), X = (v) => f1(cx + v * k + w), Y = (v) => f1(y + v * k), plait = (d) => { let o = ""; for (let i = 0; i < 7; i++) o += `<ellipse cx="${X(d * (0.66 + 0.05 * i))}" cy="${Y(0.42 + 0.27 * i)}" rx="${f1(0.155 * k)}" ry="${f1(0.18 * k)}"/>`; return o + `<path d="M${X(d * 0.98)} ${Y(2.16)}L${X(d * 0.98 - 0.34)} ${Y(2.02)}L${X(d * 0.98 - 0.3)} ${Y(2.44)}ZM${X(d * 0.98)} ${Y(2.16)}L${X(d * 0.98 + 0.34)} ${Y(2.02)}L${X(d * 0.98 + 0.3)} ${Y(2.44)}Z"/>`; };
  return `<g fill="#3a3358" opacity=".66" style="mix-blend-mode:multiply"><g>${plait(-1)}${plait(1)}<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${f1(0.62 * k)}" ry="${f1(0.72 * k)}"/><path d="M${X(-0.2)} ${Y(0.6)}L${X(0.2)} ${Y(0.6)}L${X(0.22)} ${Y(0.95)}Q${X(0.52)} ${Y(1.0)} ${X(0.58)} ${Y(1.35)}L${X(0.86)} ${Y(3.0)}L${X(1.5)} ${Y(7)}L${X(-1.5)} ${Y(7)}L${X(-0.86)} ${Y(3.0)}L${X(-0.58)} ${Y(1.35)}Q${X(-0.52)} ${Y(1.0)} ${X(-0.22)} ${Y(0.95)}Z"/></g></g>`; };
FR.PILLOW = (t, x, s, at, L) => {
  const h = at("hollow32"), R = BD.bed("PILLOW", { t, sun: lerp(0.35, 1, seg(s, 0, h)) }), m = man("mom", "PILLOW", "mom", { t, pose: "bed", ...NIGHT, expr: "asleep", light: -1, roll: tk(s, [[h, -10], [h + 1.4, -13]]) });
  const feel = tk(s, [[0.5, 0.05], [0.95, 0.75], [1.35, 0.25], [1.8, 0.95], [2.5, 0.5]]);
  return cam(lerp(1, 1.09, sm(s / L)), [410, 720], R.back + R.mid + hair(R.at.hairD, seg(s, h - 0.35, h + 0.15)) + m.front + m.hands + R.quilt + PEO.openHand({ u: feel, t }).svg + [[236, 540, 25, 10], [452, 742, 21, 34], [196, 716, 17, 52]].map(([X, Y, r, a], i) => op(G.flake(X, Y, r, a), seg(s, 0.1 + 0.12 * i, 0.35 + 0.12 * i))).join("") + girlShadow(lerp(230, 330, seg(s, 0.3, 1.8)), tk(s, [[0.3, 1900], [0.95, 1330], [1.2, 1310], [1.8, 690]]), 160, t) + R.front + R.light + lit(370, 650, 330, 300, E.sun, 0.3 * seg(s, h - 0.5, h + 0.2)));
};
// ---------------------------------------------------------------- 33, 34 breakfast
FR.WAKE = (t, x, s, at, L) => {
  const R = BD.bed("WAKE", { t }), p = at("pot33"), q = at("smile33"), m = man("mom", "WAKE", "mom", { t, pose: "pillow", ...NIGHT, expr: ex(s, [[0, "asleep"], [p, "wake", 0.4], [q, { name: "smileHold", open: 0.7 }, 0.5]]), look: tk(s, [[p + 0.2, [0, 0.2]], [q, [-0.6, 0.1]]]), blink: 0, light: 1 });
  return cam(lerp(1, 1.05, sm(s / L)), [560, 900], R.back + R.mid + m.front + m.hands + R.quilt + R.front + R.light);
};
const stove = (t, x, s, { u = 0, stir = t * 0.9, tone = 1, cold = 0, z = 1 }) => {
  const v = V.STOVE, R = RM.room("STOVE", { t }), g = G.girl({ ...v.who.girl, at: "STOVE", pose: "stove", u, stir, hairTone: tone, t, expr: "kind", light: { at: R.at.fire, warm: 0.6 } }), b = PT.broom({ ...v.broom, tie: [985, 430], foot: [1000, 1560], braids: 5, open: 0.85, claw: 0.7, lean: -0.5, crawl: 0.12, light: R.at.fire, t, near: false }), a = stir * 2 * Math.PI, P = R.at.pot;
  const sp = PR.spoon({ from: [v.who.girl.x + 54 + 9 * Math.cos(a), v.who.girl.y + 104 + 5 * Math.sin(a)], to: [P.x - 34 + 26 * Math.cos(a), P.y + 26 + 8 * Math.sin(a)], w: 40 });
  const hand = PEO.openHand({ x: v.mhand[0], y: v.mhand[1] + 10, k: 150, u: 0.4, shoulder: { mom: [1240, 1990] }, lt: -1 });
  // the cold tone runs in from the side of her face (screen right): the same girl once more in ash, behind a soft edge that moves over her
  let ice = ""; if (cold > 0) { const w = v.who.girl, q = G.girl({ ...w, at: "STOVE", pose: "stove", u, stir, hairTone: 0.04, t, expr: "kind", light: { at: R.at.fire, warm: 0.6 } }), id = PC.uid("scf"), X = lerp(w.x + 0.75 * w.k, w.x - 0.75 * w.k, cold); ice = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(X - 0.14 * w.k)}" y1="${f1(w.y + 10)}" x2="${f1(X + 0.14 * w.k)}" y2="${f1(w.y - 10)}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1920"><rect width="1080" height="1920" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${q.back}${q.front}</g>`; }
  return cam(z, [540, 860], R.back + sp + R.mid + b.back + b.front + g.back + g.front + ice + g.hands + R.front + hand.svg + R.light);
};
FR.STOVE = (t, x, s, at, L) => {
  if (x.shot === 33) return stove(t, x, s, { z: lerp(1, 1.05, s / L) });
  const st = at("stop34"), a = at("turn34"), T = t - Math.max(0, s - st);      // the spoon stops
  return stove(t, x, s, { stir: T * 0.9, u: 0.06 + 0.42 * clamp((s - a) / (L - a)) ** 1.3, cold: 0.8 * clamp((s - a - 0.36) / (L - a - 0.36)), z: lerp(1.05, 1.09, s / L) });
};
// her hair is loose round the face as in the first picture and only from the jaw down it is plaited: the braids come out from under the chin and the locks
FR.TURN = (t, x, s, at, L) => {
  const v = V.TURN, R = RM.room("TURN", { t }), a = clamp(s / Math.max(0.05, at("turn34", 1) + 0.12)), k = 1 - (1 - a) ** 2.2, b = PT.broom({ ...v.broom, braids: 4, near: true, open: 0.85, claw: 0.7, lean: -0.4, crawl: 0.15, sway: 0.09 * Math.sin(t * 2.1), light: R.at.fire, t });
  // the fifth braid, new, wheat-blond, a red bow: longer than the others and before them
  const bk = v.broom.k, fifth = PT.braid({ at: [v.broom.tie[0] - 0.03 * bk, v.broom.tie[1] + 0.04 * bk], ang: 0.05, L: 0.98 * bk, w: 0.112 * bk, col: M.wheat, rib: M.RED, lod: 2, lw: 4.4, sway: 0.08 * Math.sin(t * 2.1), seed: 3.4 });
  const w = v.who.girl, H = w.k, yaw = lerp(78, 9, k), roll = lerp(-2, -12, k), g = G.girl({ ...w, at: "TURN", pose: "bust", wear: "gown", hairDo: "loose", hairLen: 0.46, t, yaw, bodyYaw: 128, roll, expr: "kind", talk: x.talk("L35", t), hairTone: 0, light: { at: R.at.fire, warm: 0.7 }, rim: 0.4 });
  const q = roll * Math.PI / 180, P = (u, z) => [w.x + (u * Math.cos(q) - z * Math.sin(q)) * H, w.y + (u * Math.sin(q) + z * Math.cos(q)) * H], T = { m: M.ash, l: M.ashL, s: M.ashS, d: M.ashD }, mid = w.x + lerp(-0.12, 0.02, k) * H;
  let br = ""; for (const [i, z] of [[0, -1], [1, 1]]) { const an = (yaw + z * 128) * Math.PI / 180, p0 = P(0.35 * Math.sin(an) + 0.02 * z, 0.35), sw = 0.012 * H * Math.sin(t * 1.1 + i), e = [mid + z * 0.21 * H + sw, w.y + 1.5 * H]; br += G.plait([p0, [lerp(p0[0], mid + z * 0.25 * H, 0.7), w.y + 0.62 * H], [mid + z * 0.23 * H + sw * 0.5, w.y + 1.05 * H], e], 0.1 * H, T, { n: 9 }) + G.bow({ x: e[0], y: e[1] + 8, w: 0.44 * H, t }); }
  const id = PC.uid("sct"), D = [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.3], [0.4, 0.5], [0.35, 0.38], [0.3, 0.52], [0.25, 0.37], [0.21, 0.47], [0.17, 0.36], [0.07, 0.47], [0, 0.505], [-0.07, 0.47], [-0.17, 0.36], [-0.21, 0.47], [-0.25, 0.37], [-0.3, 0.52], [-0.35, 0.38], [-0.4, 0.5], [-0.9, 0.3]].map(([u, z]) => P(u, z).map(f1).join(" ")).join("L");
  // the strands that hang behind her are near black in the lib; in the morning sun they are ash-grey, like the painting
  const cutAt = g.back.search(/<g id="[^"]*gw[^"]*">/), lift = (q) => q.replace(/fill="(#[0-9a-f]{6})"/gi, (m, c) => { const v = parseInt(c.slice(1), 16), l = (0.3 * (v >> 16) + 0.59 * (v >> 8 & 255) + 0.11 * (v & 255)) / 255; return l < 0.56 ? `fill="${PC.mix(c, M.ashS, l < 0.2 ? 0.5 : 0.75)}"` : m; }), whole = cutAt > 0 ? lift(g.back.slice(0, cutAt)) + g.back.slice(cutAt) : g.back;
  const girl = `<g id="${id}h">${whole}</g>${br}<clipPath id="${id}"><path d="M${D}z"/></clipPath><g clip-path="url(#${id})"><use href="#${id}h"/></g>${g.front}${g.hands}`;
  return cam(lerp(1, 1.06, sm(s / L)), [500, 880], R.back + R.mid + b.back + b.front + fifth + girl + R.front + R.light);
};
// ---------------------------------------------------------------- 35 only the eyes
FR.MOM35 = (t, x, s, at, L) => {
  const e = seg(s, at("eyes35"), at("eyes35", 1)), R = BD.bed("MOM35", { t, dim: 0.55 * e }), m = man("mom", "MOM35", "mom", { t, pose: "bust", ...NIGHT, expr: "smileHold", eyes: e, look: [0.1, 0.05], blink: 0, idle: 0.35, light: 1 });
  return cam(lerp(1, 1.07, sm(s / L)), [540, 860], R.back + R.mid + m.front + m.hands + R.quilt + R.front + R.light);
};

export const HAS = [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
export function draw(shot, t, x) {
  PEO.resetIds(); const f = x.framing ?? x.view, f0 = x.f0 ?? x.t0, L = (x.f1 ?? x.t1) - f0; if (!FR[f]) throw new Error(`scene c: no framing ${f}`);
  return FR[f](t, { ...x, f0, f1: f0 + L }, t - f0, (n, i = 0) => x.mark(n, i) - f0, L);
}
