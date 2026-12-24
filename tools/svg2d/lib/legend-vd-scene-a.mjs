// He is already home (vardøger): THE FILM, shots 1-18 (four at the table, the warm past, the empty stairs, the man who does not move). SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   roomFrame(st)   ROOM (1, 18, 20, 34's set): the thumbnail. st = { t, push, pushAt, candle, step, boots 0..1, gapA, snow, swing, nail, set: { ..any kitchen("ROOM") option }, and per person { dad, mother, nils, astrid } = options over his own, or false = not there;
//                   hold: number = Nils on Dad's lap, arms closed 0..1, .76 = both forearms seen (18); mid = svg between the table and Astrid; over = svg in front of everybody, under the light }
//   gapFrame(st)    GAP (6A, 11B, 31): one camera. st = { t, push 1.., a (light), boots 0..1 (0 = EMPTY), come 0..1 (four steps up to the door: soles down at .20 .45 .70 .95), swing, snow, knock (the leaf shivers), dust 0..1 }. Pushes go to [540, 1010].
//   gapArt(gain, o)  the light of a gap, stronger and bluer at both edges: kitchen(view, { gap: { a: 1, boots: 1, art: gapArt(1) } }); o = more options for the two boots (at, come, swing, pitch)
//   hold({ t, u, dad, nils, light })   16, 18: Dad's forearms close crossed over Nils's chest, u 0 (his hands hold him at the sides) .. .76 (closed, both arms seen)
//   tk(s, [[t, v], ...]) keyed value (number or array, eased); seg(s, a, b) 0..1 eased; pulse(s, a, d) 1 -> 0 linear; heads(s, keys) -> { headYaw, look, yaw }: the eyes go first, then the head, then the shoulders.
// Pure functions of their numbers. No random, no clock.
// ===================================================================
import * as VD from "./legend-vd-look.mjs";
import * as VP from "./legend-vd-plan.mjs";
import * as VN from "./legend-vd-kitchen.mjs";
import * as VS from "./legend-vd-stairs.mjs";
import * as VR from "./legend-vd-props.mjs";
import * as PP from "./legend-vd-people.mjs";
const { M, E, INK, clamp, lerp, mix, hash } = VD, V = VP.VIEWS, P = PP.person, r1 = (v) => Math.round(v * 10) / 10;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const seg = (s, a, b) => ease((s - a) / (b - a));
export const pulse = (s, a, d) => (s < a || s > a + d ? 0 : 1 - (s - a) / d);
export const tk = (s, K) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) { const u = ease((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
const damp = (s, a, f = 3, d = 5) => (s < a ? 0 : Math.sin((s - a) * f * 2 * Math.PI) * Math.exp(-(s - a) * d));      // a hanging thing after a jerk
// keys [t, headYaw, lookX, lookY]: eyes .07 s before the head, shoulders .12 s behind it and a third of the way
export const heads = (s, K, body = 0, share = .3) => { const lk = tk(s + .07, K.map(([t, , a, b]) => [t, [a ?? 0, b ?? 0]])), y = tk(s, K.map(([t, y]) => [t, y])); return { headYaw: y, look: lk, yaw: body + share * tk(s - .12, K.map(([t, y]) => [t, y])) }; };
const at = (view, who) => { const [x, y, k] = V[view].people[who]; return { x, y, k }; };
const stand = (who, x, y, floor) => ({ x, y, k: PP.fitK(who, y, floor) });
const warm = (view, a = .3) => ({ from: V[view].candle ?? [300, 1500], col: E.candlePool, a }), cold = (x, y, a = .3) => ({ from: [x, y], col: E.snowLight, a });
const pushed = (z, p, body, dx = 0, dy = 0) => ((z && z !== 1) || dx || dy ? `<g transform="${VP.push(z ?? 1, p, dx, dy)}">${body}</g>` : body);
const quad = (a) => `M${a.map((p) => p.map(r1).join(" ")).join("L")}Z`;

// ---------------------------------------------------------------- the gap
export const gapArt = (gain = 1, o = {}) => (G, X) => {
  const q = X.gap, run = G.run ?? [0, 1], base = { q: [G.top[0], G.top[1], G.bot[1], G.bot[0]], dir: [run[0] * G.depth, run[1] * G.depth], depth: G.depth, spread: G.spread ?? .35, low: !!G.low, t: X.t };
  const bo = q.boots > .004 && G.boots.length ? { a: q.boots, step: q.step, k: G.k, at: G.boots, snow: q.snow ?? .6, look: G.look ?? 14, swing: X.kn * 14 * Math.sin(X.t * 19), ...o } : null, z = VR.gapLight({ ...base, a: q.a, boots: bo });
  const more = gain > .01 ? `<g opacity="${r1(gain * .62 * q.a * 10) / 10}">${VR.gapLight({ ...base, a: 1 }).light}</g>` : "", [A, B] = G.top, [D, C] = G.bot, m = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], blue = mix(E.snowRim, M.sky2, .45), a = gain * q.a;
  const [d1, u1] = VR.grad("l", [...m(A, D, .5), ...m(B, C, .5)], [[0, blue, .95], [.1, blue, .72], [.3, blue, 0], [.7, blue, 0], [.9, blue, .72], [1, blue, .95]]);
  const edge = d1 + VR.fill(quad([A, B, C, D]), u1, a) + VR.line(`M${A.join(" ")}L${B.join(" ")}`, blue, 9, .7 * a) + VR.line(`M${D.join(" ")}L${C.join(" ")}`, E.glint, 5, .8 * a);
  return more + z.light + z.slot + edge + z.front;
};
export function gapFrame(s = {}) {
  const t = s.t ?? 0, R = VN.kitchen("GAP", { t, knock: s.knock ?? 0, gap: { a: s.a ?? 1, boots: s.boots ?? 0, step: 1, snow: s.snow ?? .8, art: gapArt(.8, { come: s.come ?? 1, swing: s.swing ?? 0 }) } });
  return pushed(s.push, [540, 1010], R.back + R.table + R.things + R.front + R.light);
}

// ---------------------------------------------------------------- his arms close round Nils
export function hold({ t = 0, u = 1, dad = {}, nils = {}, light } = {}) {
  const d = { who: "dad", ...at("LAP", "dad"), t, yaw: 6, headYaw: 38, look: [.8, 0], legs: false, light, ...dad }, n = { who: "nils", ...at("LAP", "nils"), t, yaw: 4, headYaw: 30, pose: "lap", legs: false, z: .4, expr: "afraid", look: [.8, -.2], light, ...nils }, k = d.k, x = n.x, c = n.y + .86 * n.k, e = ease(u);
  d.hands = { L: { at: [lerp(x - .46 * k, x + .5 * k, e), lerp(c - .06 * k, c - .02 * k, e)], z: lerp(.8, 1.3, e), pose: "flat", palm: [.1, 0, -1], aim: [1, lerp(-.3, -.06, e), .02], pole: [-.8, 1, .1], swing: 46 }, R: { at: [lerp(x + .46 * k, x - .4 * k, e), lerp(c - .06 * k, c + .34 * k, e)], z: lerp(.8, 1.4, e), pose: "flat", palm: [-.1, 0, -1], aim: [-1, lerp(-.3, -.04, e), .02], pole: [.8, 1, .1], swing: 46 }, ...(dad.hands ?? {}) };
  n.hands = { L: { at: [x - .2 * k, c - .16 * k], z: lerp(1.1, .74, e), pose: "chest", aim: [.4, -.7, .1], pole: [-.1, 1, -.4] }, R: { at: [x + .2 * k, c - .18 * k], z: lerp(1.1, .74, e), pose: "chest", aim: [-.4, -.7, .1], pole: [.1, 1, -.4] }, ...(nils.hands ?? {}) };
  return PP.group([d, n]);
}
// ---------------------------------------------------------------- ROOM: the thumbnail
export function roomFrame(s = {}) {
  const t = s.t ?? .5, R = VN.kitchen("ROOM", { t, candle: s.candle ?? 1, nail: s.nail ?? 0, ...s.set, gap: { a: s.gapA ?? 1, boots: s.boots ?? 1, snow: s.snow ?? .8, step: s.step ?? 1, art: gapArt(1, { swing: s.swing ?? 0 }), ...s.set?.gap } }), light = warm("ROOM"), tb = V.ROOM.tableBack, no = { front: "", hands: "" }, held = s.hold != null;
  const O = { nils: { ...at("ROOM", "nils"), yaw: 34, headYaw: 44, look: [.9, -.1], expr: "stare", table: tb }, mother: { ...at("ROOM", "mother"), yaw: 26, headYaw: 38, look: [.9, 0], expr: "stare", table: tb }, dad: { ...at("ROOM", "dad"), yaw: 24, headYaw: 36, look: [.8, 0], table: tb },
    astrid: { ...at("ROOM", "astrid"), yaw: 24, headYaw: 40, look: [.9, -.1], expr: "afraid", pose: "sit", legs: true, hands: { L: { at: [430, 1322], z: .4, pose: "flat", palm: "down", aim: [-1, .12, .1], pole: [-.3, 1, 0] }, R: { at: [590, 1480], z: .7, pose: "relax", aim: [-.8, .5, .2] } } } };
  const one = (w) => (s[w] === false ? no : P(w, { t, light, ...O[w], ...s[w] })), m = one("mother"), a = one("astrid"), n = held ? no : one("nils"), d = held ? { front: hold({ t, u: s.hold, light, dad: { ...O.dad, table: undefined, ...s.dad }, nils: { ...at("ROOM", "nils"), ...s.nils } }).svg, hands: "" } : one("dad");
  return pushed(s.push, s.pushAt ?? [870, 1380], R.back + (held ? m.front + d.front : d.front + m.front) + (held ? "" : m.hands) + n.front + R.table + n.hands + d.hands + R.things + (held ? m.hands : "") + (s.mid ?? "") + a.front + a.hands + (s.over ?? "") + R.front + R.light);
}

const SHOT = {};
// ---------------------------------------------------------------- 1 ROOM: frame 0
SHOT[1] = (t, x) => {
  const s = x.s, k0 = x.EV.step1[0], hit = seg(s, k0 + .04, k0 + .14) * (1 - .55 * seg(s, k0 + .5, k0 + 1.1)), f = (d) => seg(s, k0 + .04 + d, k0 + .14 + d) * (1 - .6 * seg(s, k0 + .55 + d, k0 + 1.2 + d));
  const fl = (w, d, o = {}) => { const [px, py] = V.ROOM.people[w], u = f(d); return { x: px - 7 * u, y: py + (w === "astrid" ? -4 : 7) * u, ...o }; }, puff = pulse(s, k0, .55), pu = 1 - puff;
  const dust = puff > 0 && s >= k0 ? [-1, -.6, .5, 1].map((d, i) => `<ellipse cx="${r1(925 + d * (34 + 60 * pu))}" cy="${r1(1478 - 16 * pu * (1 + i % 2))}" rx="${r1(9 + 16 * pu)}" ry="${r1(5 + 8 * pu)}" fill="${E.snowLightL}" opacity="${r1(puff * 7) / 10}"/>`).join("") : "";
  return roomFrame({ t, push: lerp(1, 1.05, ease(x.u)), step: clamp((s - (k0 - .2)) / .25), swing: 16 * damp(s, k0, 2.2, 3), set: { knock: .25 * pulse(s, k0, .14) }, nils: { ...fl("nils", .03, { shake: .3 * hit }), look: [.9, -.1 + .3 * hit] }, mother: fl("mother", .06), astrid: { ...fl("astrid", 0), headYaw: 40 + 6 * hit, look: [.95, .1 * hit], shake: .25 * hit, blink: 0 }, over: dust });
};

// ---------------------------------------------------------------- 2 DOORLOW: the latch, twice; the cough lifts him on his toes
SHOT[2] = (t, x) => {
  const s = x.s, H = x.EV.handle.map((h) => h - x.t0), c = x.EV.cough[0] - x.t0, cough = Math.max(pulse(s, c, .22), .8 * pulse(s, c + .26, .22)), up = Math.sin(Math.PI * clamp(cough)), sh = Math.max(...H.map((h) => pulse(s, h, .2)));
  const at2 = V.DOORLOW.boots.map(([a, b], i) => [a + 3 * up * (i ? 1 : -1), b - 20 * up]), R = VN.kitchen("DOORLOW", { t, handle: x.handle, knock: .5 * sh, gap: { a: 1, boots: 1, step: 1, snow: s < H[0] + .06 ? 1 : .75, art: gapArt(.8, { at: at2, pitch: -13 * up, swing: 14 * Math.max(...H.map((h) => damp(s, h, 2.4, 4))) + 10 * damp(s, c, 2.4, 3) }) } });
  let fall = ""; H.forEach((h, j) => { for (let i = 0; i < 9; i++) { const q = s - h - .03 - .02 * i; if (q < 0 || q > .7) continue; const bx = V.DOORLOW.boots[(i + j) % 2][0] - 46 + 104 * hash(i * 3 + j), y = Math.min(1438, 1366 + 900 * q * q), r = 6 + 8 * hash(i + j * 7); fall += `<ellipse cx="${r1(bx + (hash(i * 5 + j) - .5) * 160 * q)}" cy="${r1(y)}" rx="${r1(r * (y > 1437 ? 1.5 : 1))}" ry="${r1(r * (y > 1437 ? .5 : 1))}" fill="${E.snowLightL}" stroke="${INK}" stroke-width="2.5" opacity="${r1(10 * Math.min(1, (.7 - q) * 6)) / 10}"/>`; } });
  return pushed(lerp(1, 1.04, ease(x.u)), [520, 1250], R.back + fall + R.table + R.things + R.front + R.light);
};
// ---------------------------------------------------------------- 3, 13 PAIR: she and the man who does not move
function pair(s = {}) {
  const t = s.t, R = VN.kitchen("PAIR", { t }), light = { from: [420, 1500], col: E.candlePool, a: .35 }, tb = V.PAIR.tableBack;
  const d = P("dad", { ...at("PAIR", "dad"), t, yaw: 20, headYaw: 30, look: [.7, 0], blink: 0, table: tb, light, hands: { L: { at: [172, 1562], z: .8, pose: "rest", aim: [.8, .1, .4] }, R: { at: [470, 1640], z: .4, pose: "rest", aim: [-.3, 1, .2], pole: [.2, 1, -.3], over: false } }, ...s.dad }), a = P("astrid", { ...at("PAIR", "astrid"), t, yaw: -30, headYaw: -52, look: [-.8, -.1], expr: "doubt", table: tb, light, hands: { L: { at: [610, 1600], z: 1.05, pose: "rest", aim: [.6, .1, .5], pole: [-1, .8, 0] }, R: { at: [850, 1590], z: .8, pose: "rest", aim: [-.8, .1, .4], pole: [.4, 1, 0] } }, ...s.astrid });
  return pushed(s.push, [500, 850], R.back + d.front + a.front + R.table + R.things + d.hands + a.hands + R.front + R.light);
}
SHOT[3] = (t, x) => {
  const s = x.s, w = x.word("L02", 2) - x.t0, h = heads(s, [[.08, 62, .9, -.05], [.46, -47, -.85, -.1], [w, -50, -.8, -.12], [w + .25, -48, -.72, .32], [2.5, -46, -.7, .34]], -18, .22);
  return pair({ t, astrid: { ...h, expr: { from: "afraid", to: "doubt", u: seg(s, .2, .7) }, talk: x.talk("L02", t), pitch: tk(s, [[.1, 0], [.5, -5]]), blink: Math.max(0, 1 - Math.abs(s - .27) / .09), x: 680 + 10 * seg(s, .1, .5) } });
};
SHOT[13] = (t, x) => {
  const s = x.s, e = x.voEnd("L12") - x.t0, sm = seg(s, .15, .5) * (1 - seg(s, e - .1, e + .25)), ln = seg(s, 0, .6) - .5 * seg(s, e, e + .4);
  return pair({ t, astrid: { x: 680 - 26 * ln, lean: -4 * ln, yaw: -30, headYaw: tk(s, [[0, -44], [.5, -54], [e, -52], [e + .3, -30]]), look: tk(s, [[0, [-.8, -.1]], [e - .05, [-.8, -.1]], [e + .12, [-.35, .9]]]), pitch: tk(s, [[0, -4], [e, -4], [e + .35, 13]]), expr: sm > .02 || s < e ? { from: "doubt", to: "smile", u: .55 * sm } : "doubt", talk: x.talk("L12", t) } });
};
// ---------------------------------------------------------------- 4, 14A DADSEAT: he is big; only the candle lives on him
function seat(s = {}) {
  const t = s.t, R = VN.kitchen("DADSEAT", { t }), fl = .5 + .1 * Math.sin(t * 7.3) + .06 * Math.sin(t * 12.1 + 1), d = P("dad", { ...at("DADSEAT", "dad"), t, blink: 0, table: V.DADSEAT.tableBack, light: warm("DADSEAT", fl), ...s.dad });
  return pushed(s.push, [540, 800], R.back + d.front + R.table + d.hands + R.things + R.front + R.light);
}
SHOT[4] = (t, x) => seat({ t, push: lerp(1, 1.06, x.u), dad: { talk: .42 * x.talk("L03", t), look: [.12, -.02] } });
// ---------------------------------------------------------------- 5, 10 TABLE: other nights, tonight
const NH = { L: { at: [652, 1268], z: .7, pose: "rest", aim: [.6, .1, .5] }, R: { at: [748, 1268], z: .7, pose: "rest", aim: [-.6, .1, .5] } };
const bowls = (L) => L.map((q) => VR.bowl({ spoon: false, fill: .5, ...q }).svg).join(""), heldSpoon = ([gx, gy], ang, len, soup = 0) => { const a = ang * Math.PI / 180; return VR.spoon({ x: gx + Math.cos(a) * .4 * len, y: gy + Math.sin(a) * .4 * len, len, ang, soup }).svg; };
const TB = { mother: { x: 430, y: 1326, r: 74 }, dad: { x: 212, y: 1360, r: 82 }, nils: { x: 716, y: 1350, r: 72 }, astrid: { x: 900, y: 1390, r: 80 } };
function table(s = {}) {
  const t = s.t, R = VN.kitchen("TABLE", { t, chair: "empty", ...s.set, bowls: !s.bowls }), light = warm("TABLE"), tb = V.TABLE.tableBack, W = s.who ?? ["mother", "nils", "astrid"], L = W.map((w) => P(w, { ...at("TABLE", w), t, table: tb, light, ...(w === "nils" ? { hands: NH } : {}), ...s[w] })), of = (w) => L[W.indexOf(w)];
  return pushed(s.push, [540, 900], R.back + L.map((q) => q.front).join("") + R.table + (s.bowls ? bowls(s.bowls) : "") + (s.mid ? s.mid(of) : "") + L.map((q) => q.hands).join("") + R.things + (s.over ? s.over(of) : "") + R.front + R.light);
}
SHOT[5] = (t, x) => {
  const s = x.s, b = x.EV.boots[0][0] - x.t0, up = (d) => seg(s, b + d, b + d + .22), set = 1 - seg(s, 0, .62), beam = (d) => seg(s, b + d + .1, b + d + .5), boy = Math.abs(Math.sin((s - b - .3) * Math.PI * 2.6)) * seg(s, b + .3, b + .45);
  const eat = s < b + .1 ? clamp(.5 - .5 * Math.cos((s + .28) * Math.PI * 2 / 1.12)) : clamp(.5 - .5 * Math.cos((b + .38) * Math.PI * 2 / 1.12)) * (1 - seg(s, b + .25, b + .5)), sp = [lerp(846, 852, eat), lerp(1300, 1022, eat)], ang = lerp(62, -48, eat), bw = [348 + 5 * Math.sin(s * 5) * set, 1196 - 12 * set];
  return table({ t, set: { stove: 1 }, bowls: [{ ...TB.dad, fill: 0 }, TB.nils, TB.astrid], mid: () => VR.bowl({ x: bw[0], y: bw[1], r: 74, fill: .72, spoon: false }).svg + heldSpoon(sp, ang, 118, 0),
    mother: { yaw: 14, ...(heads(s, [[0, 14, .3, .7], [.55, 16, .4, .7], [b + .02, 18, .5, .5], [b + .24, 52, .9, 0]], 14, .25)), pitch: 9 * (1 - up(0)), expr: { from: "calm", to: "smile", u: .5 + .5 * beam(0) }, hands: { L: { at: [bw[0] - 78, bw[1] + 6], z: .8, pose: "hold", aim: [.7, .3, .3], pole: [-.5, 1, 0] }, R: { at: [bw[0] + 78, bw[1] + 6], z: .8, pose: "hold", aim: [-.7, .3, .3], pole: [.5, 1, 0] } } },
    astrid: { ...(heads(s, [[0, -30, -.4, .6], [b + .12, -26, -.4, .6], [b + .36, 46, .9, 0]], -12, .3)), pitch: 10 * (1 - up(.12)), expr: { from: "calm", to: "smile", u: .4 + .6 * beam(.14) }, hands: { L: { at: sp, z: .85, pose: "grip", aim: [.75, lerp(.3, -.7, eat), .2], pole: [-.8, 1, 0] } } },
    nils: { ...(heads(s, [[0, -6, 0, .6], [b + .26, -4, 0, .6], [b + .5, 50, .9, -.05]], 6, .3)), y: 890 - 20 * boy, expr: { from: "calm", to: "joy", u: beam(.3) } } });
};
SHOT[10] = (t, x) => {
  const s = x.f, mid = [TB.mother, TB.nils, TB.astrid];
  if (x.fr === 1) { const L = VS.stairs("STAIRS", { t, snow: .8, door: 1 }); return L.back + L.front + L.light; }
  if (x.fr === 0) return table({ t, bowls: [{ ...TB.dad, fill: 0 }, ...mid], mother: { yaw: 14, headYaw: tk(s, [[0, 34], [.5, 40]]), look: [.85, 0], expr: "listen" }, nils: { yaw: 10, headYaw: 40, look: [.8, -.1], expr: "listen", hands: NH }, astrid: { ...heads(s, [[.3, 32, .8, 0], [.72, -34, -.9, -.15]], -8, .3), expr: "listen" } });
  const sat = x.word("L09", "sat.") - x.f0, h = heads(s, [[sat - .22, 30, .8, 0], [sat + .12, -52, -.9, 0]], -6, .3);
  return table({ t, who: ["dad", "mother", "nils", "astrid"], dad: { yaw: 40, headYaw: 58, look: [.8, 0], blink: 0, light: { ...warm("TABLE"), a: .55 } }, mother: { yaw: 14, headYaw: 46, expr: "stare", look: [.9, 0] }, nils: { yaw: 10, headYaw: 46, expr: "afraid", look: [.8, 0], hands: NH }, astrid: { ...h, expr: { from: "listen", to: "stare", u: seg(s, sat - .05, sat + .15) }, blink: Math.max(0, 1 - Math.abs(s - sat + .06) / .08) } });
};
// ---------------------------------------------------------------- 6, 7B, 9B DOORWAY
const leafClip = (R, inner) => { const [[ex, ey], [ex2, ey2]] = R.at.doorEdge, id = VD.uid("lc"); return `<clipPath id="${id}"><path d="${quad([[ex - 2, ey], [ex2 - 2, ey2], [ex2 - 2, 2060], [ex > 838 ? ex : 1240, 2060], [ex > 838 ? ex : 1240, -160], [ex - 2, -160]])}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
// the light of the shut door's gap stays under the leaf while it begins to move: no pop between shut and open
const crack = (R, o, t) => { if (o < .02 || o > .5) return ""; const [ex, ey] = R.at.doorEdge[1], id = VD.uid("ck"), g = VR.gapLight({ q: [[330, 1380], [840, 1380], [840, 1480], [330, 1480]], dir: [0, 420], depth: 420, t }); return `<clipPath id="${id}"><path d="${quad([[330, 1381], [ex, ey + 2], [ex, 1381], [1240, 1381], [1240, 2060], [-120, 2060], [-120, 1481], [330, 1481]])}"/></clipPath><g clip-path="url(#${id})" opacity="${r1(10 * (1 - seg(o, .08, .5))) / 10}">${g.light}${g.slot}</g>`; };
SHOT[6] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) return gapFrame({ t, push: lerp(1, 1.12, ease(x.f / x.fd)), knock: Math.max(.7 * pulse(t, x.EV.key[0], .16), .5 * pulse(t, x.EV.key[0] + .2, .14)) });
  const d = x.EV.doorOpen[0] - x.f0, o = .67 * seg(s, d - .06, d + .3), R = VN.kitchen("DOORWAY", { t, open: o, gap: { a: 1 }, oldBoots: true }), L = R.at.latch, free = seg(s, d + .3, d + .6), out = seg(s, d + .2, d + .5), drop = seg(s, d + .62, d + .95), nb = x.word("L05", "there.") - x.f0;
  const q = stand("mother", lerp(330, 262, seg(s, d, d + .35)), 700, 1580), hand = [lerp(L[0] + 8, q.x + .2 * q.k, free), lerp(L[1] + 20, q.y + 2.3 * q.k, free)];      // the hand stays on the latch while the leaf moves, the leaf stops in front of her
  const m = P("mother", { ...q, y: q.y + 9 * drop, t, yaw: 60, headYaw: tk(s, [[d + .1, 62], [d + .5, 82], [nb - .1, 80], [nb + .3, 58]]), pitch: tk(s, [[d + .2, 0], [d + .55, 5], [nb + .1, 2]]), look: tk(s, [[d + .3, [.8, .3]], [nb, [.8, .3]], [nb + .2, [.7, 0]]]), expr: { from: "listen", to: "smile", u: drop }, light: cold(600, 900), hands: { ...(free < .99 ? { R: { at: hand, z: lerp(.5, .2, free), pose: free < .12 ? "grip" : "relax", palm: [-.3, -.8, -.5], aim: [lerp(.9, .1, ease(free * 2)), lerp(.1, 1, ease(free * 2)), .1], pole: [-.2, 1, 0] } } : { R: { at: hand, z: .2, pose: "relax", aim: [.1, 1, .1], pole: [-.2, 1, 0] } }) } });
  return pushed(1, [600, 1000], R.back + crack(R, o, t) + R.table + R.things + m.svg + R.front + R.light);
};
SHOT[7] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) {
    const R = VN.kitchen("WALL", { t }), n = 3.2, uu = clamp(s / 2.2) * n, u = (Math.floor(uu) + ease((uu % 1) * 1.6)) / n, g = x.word("L06", "guards") - x.f0, st = seg(s, g - .12, g + .16), dn = seg(s, g + .2, g + .6), AK = V.WALL.people.astrid, k = AK[2] * .82, ax = AK[0] + 60, ay = AK[1] - 80, by = ay + lerp(1.42, 1.02, clamp(u)) * k, base = [ax - .13 * k + .1 * k, by - .02 * k], ck = [ax - lerp(.5, .56, dn) * k, ay + lerp(.8, 1.02, dn) * k];
    const b = PP.buttoning({ t, u: clamp(u), light: { from: [900, 1500], col: E.candlePool, a: .35 }, mother: { legs: true, talk: x.talk("L06", t), expr: "smile", ...heads(s, [[0, 46, .6, .75], [.55, 44, .6, .75], [.8, 44, .75, .35], [1.6, 46, .75, .35], [1.8, 46, .6, .7], [g - .1, 46, .75, .3]], 40, .25) }, astrid: { legs: true, expr: { from: "listen", to: "smile", u: .8 * seg(s, g, g + .3) }, headYaw: -34 + 5 * st, look: [-.65, -.35], roll: 4 * st }, hands: st > .01 ? { R: { at: [lerp(base[0], ck[0], st), lerp(base[1], ck[1], st)], z: lerp(.4, .6, st), pose: "flat", palm: "away", aim: [.8, lerp(-.4, -.35, st), .05], pole: [.2, 1, .2] } } : undefined });
    return pushed(1, [520, 950], R.back + b.svg + R.table + R.things + R.front + R.light);
  }
  const d = x.EV.doorShut[0] - x.f0, o = tk(s, [[0, .66], [d - .85, .6], [d, 0]]), kn = .6 * pulse(s, d, .16), R = VN.kitchen("DOORWAY", { t, open: o < .012 ? 0 : o, oldBoots: true, knock: kn, gap: { a: 1 } }), ex = (R.at.doorEdge[0][0] + R.at.doorEdge[1][0]) / 2, c = clamp((ex - 250) / 590), k = 318;
  const q = { x: lerp(236, 372, ease(c)), y: 700, k }, hand = [lerp(330, ex, .67), lerp(985, 1010, c)], on = `<ellipse cx="${r1(hand[0] + 14)}" cy="${r1(hand[1] + 8)}" rx="52" ry="62" fill="${INK}" opacity=".3"/>`;      // the palm lies flat on the leaf, its shadow on the wood
  const m = P("mother", { ...q, t, yaw: 142, headYaw: tk(s, [[0, 118], [d, 112]]), look: [.7, .4], expr: "smile", lean: 3 * c, light: cold(700, 900, .3), hands: { R: { at: hand, z: -.75, pose: "flat", palm: "away", aim: [.6, -.8, -.1], pole: [.3, 1, 0], over: false } } });
  return pushed(1, [600, 1000], R.back + crack(R, o, t) + R.table + R.things + on + m.svg + R.front + R.light);
};
// ---------------------------------------------------------------- 8, 9A, 12A TOP: Nils and the nail
const NAIL_L = 20;
function nailAt(foot, k, nailY, out) {      // the loose nail, out px before it sits (0 = exactly the firm nail of the candle)
  const q = k / 100, a = -4 * Math.PI / 180, cx = foot[0] + q * (6.5 + 11 * Math.cos(a)) + out * Math.cos(a), cy = foot[1] + q * (-100 * nailY + 11 * Math.sin(a)) + out * Math.sin(a), id = VD.uid("nc");
  return { svg: `<clipPath id="${id}"><rect x="${r1(foot[0] + 5.2 * q)}" y="0" width="1200" height="1920"/></clipPath><g clip-path="url(#${id})">${VR.nail({ x: cx, y: cy, k, ang: -4 }).svg}</g>`, head: [cx + q * NAIL_L * Math.cos(a), cy + q * NAIL_L * Math.sin(a)] };
}
function top(s = {}) {
  const t = s.t, [cx, , k] = V.TOP.candle, foot = [cx, 1500], loose = s.out > .5, R = VN.kitchen("TOP", { t, wax: s.wax ?? .8, nail: 0, nailLeft: !loose, candleArt: s.fall == null, ...s.set }), nl = nailAt(foot, k, .52, s.out ?? 0), cd = s.fall == null ? "" : `<g transform="translate(0 ${r1(s.jump ?? 0)})">${VR.candle({ x: cx, y: 1500, k, h: s.wax ?? .8, t, ...(s.fall > 0 ? { fall: s.fall } : { nail: 1 }) }).svg}</g>`;
  const n = P("nils", { ...at("TOP", "nils"), t, table: V.TOP.tableBack, light: warm("TOP", .4), ...s.nils(nl.head) });
  return pushed(s.push, [540, 1000], R.back + n.front + R.table + R.things + cd + (loose ? nl.svg : "") + n.hands + R.front + R.light);
}
const press = (h, o = {}) => ({ at: [h[0] + 6, h[1] + 2], z: .95, pose: "pointUp", aim: [-1, .05, .2], pole: [.7, 1, .1], ...o }), LAPH = { at: [640, 1400], z: .3, pose: "relax", aim: [.3, 1, .2], over: false };      // one arm works, the other hand lies under the table: nothing covers the candle
SHOT[8] = (t, x) => {
  const s = x.s, i = x.EV.nailIn[0] - x.t0, out = 150 * (1 - seg(s, 0, .16)) + 52 * (1 - seg(s, i - .16, i + .02)), away = seg(s, .72, .98), pt = seg(s, .88, 1.1), sh = damp(s, 1.08, 3, 6);
  const h = heads(s, [[0, -26, -.7, .8], [.5, -24, -.6, .7], [.85, -8, .1, -.1], [1.06, 40, .9, -.05], [1.6, 34, .8, -.05], [1.8, 22, .5, 0]], -10, .3);
  return top({ t, wax: 1, out, nils: (hd) => { const g = tk(s, [[i + .06, [hd[0] + 6, hd[1] + 2]], [i + .3, [622, 1258]], [.76, [622, 1254]], [.9, [800, 1240]], [1.08, [985, 1000]], [3, [985, 1000]]]), ax = tk(s, [[.76, -1], [1.02, 1]]); return { ...h, x: 735, y: 830 - 14 * pt + 10 * sh, roll: tk(s, [[0, -4], [i, -5], [1.05, 5]]), expr: { from: "smile", to: "joy", u: seg(s, .5, .85) }, talk: x.talk("L07", t), hands: { L: LAPH, R: { at: [g[0] + 14 * sh, g[1]], z: .95, pose: "pointUp", aim: [ax, lerp(.05, -.3, pt), .2 + .7 * (1 - Math.abs(ax))], pole: [.7, 1, .1] } } }; } });
};
SHOT[9] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) { const d = x.EV.ding[0] - x.f0, u = clamp(.46 + (s - d) / .9, .001, 1); return top({ t, wax: .42, fall: u, jump: -4 * pulse(s, d, .1), nils: () => ({ yaw: -6, ...(heads(s, [[0, -26, -.6, .7], [d, -24, -.6, .9], [d + .3, 6, .3, 0]], -6, .3)), expr: { from: "smile", to: "laugh", u: seg(s, d - .1, d + .15) }, x: 735, y: 830 - 12 * Math.abs(Math.sin((s - d) * 11)) * seg(s, d + .1, d + .25), hands: { L: LAPH, R: { at: [760, 1290], z: .7, pose: "rest", aim: [-.6, .1, .5], pole: [.5, 1, 0] } } }) }); }
  const d = x.EV.doorOpen[1] - x.f0, o = seg(s, d - .05, d + .17), R = VN.kitchen("DOORWAY", { t, open: o, oldBoots: true, gap: { a: 1 } }), come = seg(s, d, d + .34), arms = lerp(.5, 1, seg(s, d + .1, d + .46)), q = stand("dad", 585, lerp(660, 640, come), lerp(1462, 1492, come)), k = q.k, wv = 4 * Math.sin(s * 9) * arms, lit = { from: [585, 1500], col: E.candlePool, a: .75 };
  const hd = (g) => ({ at: [585 + g * lerp(.75, 1.75, arms) * k, 640 + lerp(1.9, .98, arms) * k + g * wv], z: .7, pose: "relax", palm: "us", aim: [g * lerp(.3, .8, arms), lerp(.8, -.35, arms), .4], swing: 40 }), was = Object.fromEntries(["coat", "coatS", "coatL"].map((c) => [c, M[c]])); M.coat = mix(M.coat, M.trous, .4); M.coat = mix(M.coat, E.candlePool, .14); M.coatS = mix(M.coatS, M.hairMS, .4); M.coatL = mix(M.coatL, E.candlePool, .3);
  const dd = o < .02 ? "" : P("dad", { ...q, t, wear: "past", snow: .45, pale: 0, expr: { from: "smile", to: "joy", u: come }, roll: 3 * Math.sin(s * 7) * arms, headYaw: 0, look: [-.15, .4], light: lit, hands: { L: hd(-1), R: hd(1) } }).svg; Object.assign(M, was);
  const run = seg(s, d + .2, d + 1.15), rr = clamp((s - d - .2) / .95), n = s < d + .2 ? "" : P("nils", { x: lerp(330, 452, run), y: lerp(1820, 1290, run), k: lerp(262, 196, run), t, yaw: 170, headYaw: 168, pose: "run", step: 1.7 * rr, expr: "joy", light: cold(585, 900, .2) }).svg;
  return pushed(1, [585, 900], R.back + crack(R, o, t) + R.table + R.things + R.light + (o < .98 ? leafClip(R, dd) : dd) + VS.snowAir({ t, a: .7 * come, box: [330, 430, 1000, 1500], near: true, skip: [{ x: 585, y: 660, rx: 110, ry: 130 }] }) + n + R.front);
};
// ---------------------------------------------------------------- 11 the wet prints; the boots come up
SHOT[11] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) { const L = VS.stairs("LANDING", { t, prints: 1, warm: 1 }), [px, py] = L.at.prints, u = ease(s / x.fd), pr = VR.wetPrints({ x: px, y: py, k: 205, a: .8 }); return pushed(lerp(1.15, 2, u), [px, py], L.back + L.front + pr.svg + L.light, -330 * u, -330 * u); }
  const S = x.step(1).map((q) => q - x.f0), K = [[S[0] - .32, 0], [S[0], .2], [S[1], .45], [S[2], .7], [S[3], .95], [S[3] + .08, 1]]; let come = 1; if (s < S[3] + .08) { let i = 1; while (s >= K[i][0]) i++; come = lerp(K[i - 1][1], K[i][1], clamp((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); }
  return gapFrame({ t, boots: 1, come, swing: 22 * damp(s, S[3], 1.7, 2.2), snow: 1 });
};
SHOT[12] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) { const i = x.EV.nailIn[1] - x.f0, out = 90 * (1 - seg(s, 0, .3)) + 70 * (1 - seg(s, .3, i + .03)), j = 1 - seg(s, i, i + .3), sx = j * (5 * Math.sin(t * 41) + 3 * Math.sin(t * 27)), sy = j * 5 * Math.sin(t * 36 + 1), b = seg(s, i + .22, i + .55);
    return top({ t, wax: .9, out: Math.max(0, out + sx * (out > 6 ? 1 : 0)), nils: (h) => ({ yaw: -12, ...(heads(s, [[0, -20, -.7, .38], [i, -20, -.7, .38], [i + .3, 14, .8, -.1]], -8, .3)), shake: .35, pitch: 3 * (1 - b), expr: { from: "afraid", to: "terror", u: .45 + .3 * seg(s, i, i + .3) }, ...(s < i + .25 ? { blink: 0 } : {}), x: 735, hands: { L: LAPH, R: press([lerp(h[0], h[0] + 60, b), lerp(h[1] + sy, h[1] + 30, b)]) } }) }); }
  const w = (n) => x.word("L11", n) - x.f0, em = w("empty"), wr = w("wrong"), re = w("real"), h = heads(s, [[0, 0, 0, 0], [wr - .15, 0, 0, 0], [wr + .1, -22, -.95, .02], [re - .3, -22, -.95, .02], [re, 24, .95, .1], [em - .1, 24, .95, .1], [em + .15, 24, .95, .25], [em + .75, 0, 0, 0]], 0, .15), R = VN.kitchen("BETWEEN", { t, gap: { a: 1, boots: 1, snow: .7, step: seg(s, em, em + .26), art: gapArt(.8, { swing: 16 * damp(s, em + .26, 2, 3) }) } });
  const d = P("dad", { ...at("BETWEEN", "dad"), t, yaw: 24, headYaw: 40, look: [.8, 0], blink: 0, table: V.BETWEEN.tableBack, light: warm("ROOM") }), a = P("astrid", { ...at("BETWEEN", "astrid"), t, ...h, expr: { from: "afraid", to: "terror", u: .35 * seg(s, em, em + .3) }, light: { from: [250, 1500], col: E.candlePool, a: .35 } });
  return pushed(lerp(1, 1.07, ease(x.f / x.fd)), [600, 1010], R.back + d.front + R.table + R.things + d.hands + a.svg + R.front + R.light);
};
// ---------------------------------------------------------------- 14 his face, his soup, his boots
SHOT[14] = (t, x) => {
  const s = x.f;
  if (x.fr === 0) return seat({ t, push: 1.03, dad: { yaw: 14, headYaw: 38, look: [.8, 0], blink: (() => { const u = s - .5; return u < 0 || u > .62 ? 0 : u < .24 ? ease(u / .24) : 1 - seg(u, .3, .62); })() } });
  if (x.fr === 1) { const R = VN.kitchen("SOUP", { t }), h = PP.sleeveHands({}), [bx, by, r] = V.SOUP.bowl, sk = `<path d="M${bx - .5 * r} ${by - 14}c40 -16 90 -4 120 -14M${bx - .1 * r} ${by + 26}c50 10 90 -8 130 4M${bx + .2 * r} ${by - 40}c20 -8 40 -2 56 2" fill="none" stroke="${M.soupL}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`; return R.back + R.table + R.things + sk + h.svg + R.front + R.light; }
  const l = seg(s, 0, .5), R = VN.kitchen("CLOTH", { t, lift: l }), g = R.at.grip, h = PP.clothHand({ x: g[0], y: g[1], t }); return R.back + R.table + R.things + h.back + R.front + h.front + R.light;
};
// ---------------------------------------------------------------- 15 up on to his lap; 16 the arms close
SHOT[15] = (t, x) => {
  const s = x.s, u = seg(s, -.15, 1.55), R = VN.kitchen("TOP", { t, nail: lerp(.55, .8, x.u), wax: .4 }), pos = [lerp(400, 650, u) , lerp(1110, 950, u) - 150 * Math.sin(Math.PI * u) * (1 - .3 * u)];
  const g = hold({ t, u: .4 * seg(s, 1.35, 1.9), light: warm("TOP", .45), dad: { x: 600, y: 640, k: 320, blink: 0, headYaw: 36 }, nils: { x: pos[0], y: pos[1], k: 250, expr: { from: "stare", to: "afraid", u: seg(s, 1, 1.6) }, headYaw: tk(s, [[0, -20], [.7, -4], [1.5, 26]]), look: tk(s, [[0, [-.4, -.3]], [.6, [.1, -.8]], [1.4, [.8, 0]]]), roll: tk(s, [[0, -9], [.8, 6], [1.6, 0]]) } });
  return R.back + g.svg + R.table + R.things + R.front + R.light;
};
SHOT[16] = (t, x) => {
  const s = x.s, u = lerp(.4, .76, seg(s, 0, .7)), rc = seg(s, .9, 1.7), pull = seg(s, 1.8, 2.05) - seg(s, 2.2, 2.5), R = VN.kitchen("LAP", { t, nail: .82, wax: .36 }), light = { from: [860, 1650], col: E.candlePool, a: .35 }, sq = seg(s, .3, .7);
  const g = hold({ t, u, light, dad: { blink: 0, headYaw: 38 }, nils: { x: 470 + 4 * pull, y: 1010 - 8 * sq, headYaw: 40, look: [.95, -.35], roll: -7 * sq, expr: { from: "afraid", to: "plead", u: sq }, shake: .15 * sq } });
  const m = P("mother", { x: lerp(960, 900, rc) + 12 * pull, y: 760, k: 280, t, yaw: -48, headYaw: -56, expr: "plead", look: tk(s, [[1.6, [-.8, .4]], [2.2, [-.8, .4]], [2.45, [-.8, -.4]]]), legs: false, lean: -6 * rc + 9 * pull, light, hands: { L: { at: [lerp(880, 694, rc) + 7 * pull, lerp(1230, 1128, rc)], z: 1.2, pose: "grip", aim: [-1, .1, .1], pole: [.2, 1, 0] }, R: { at: [lerp(960, 712, rc) + 7 * pull, lerp(1330, 1262, rc)], z: 1.3, pose: "grip", aim: [-1, -.1, .1], pole: [.3, 1, 0] } } });
  return R.back + m.front + g.svg + m.hands + R.table + R.things + R.front + R.light;
};
// ---------------------------------------------------------------- 17 the nail
SHOT[17] = (t, x) => {
  const s = x.s, d = x.EV.ding[1] - x.t0, f = d - .46 * .9, u = (s - f) / .9, R = VN.kitchen("NAIL", { t, candleArt: false, wax: .52 }), hit = pulse(s, d, .3), c = VR.candle({ x: 540, y: 1800 - 5 * pulse(s, d, .08), k: 1100, h: .52, nailY: .44, t, flame: 1 - .35 * hit * Math.abs(Math.sin(s * 34)), lean: 0, ...(u > 0 ? { fall: clamp(u, .001, 1) } : { nail: lerp(.85, 1, ease(s / f)) }) });
  return pushed(1, [540, 960], R.back + R.table + c.svg + R.front + R.light, -80 * seg(s, .5, 1.05));
};
// ---------------------------------------------------------------- 18 ROOM: nobody dares
SHOT[18] = (t, x) => roomFrame({ t, push: lerp(1, 1.06, x.u), hold: .76, mid: VR.nailFall({ x: V.ROOM.candle[0], y: V.ROOM.candle[1] + 34, k: 150, u: 1 }).svg, set: { nailLeft: false, wax: .34 }, step: 1, swing: 3 * Math.sin(t * 1.7), dad: { x: 436, y: 905, k: 190, headYaw: 40, blink: 0 }, nils: { x: 396, y: 1062, k: 142, headYaw: 44, look: [.9, -.1], expr: "terror" }, mother: { x: 236, y: 900, k: 184, yaw: 40, headYaw: 46, look: [.9, .1], expr: "terror", lean: 6, idle: .2, hands: { L: { at: [250, 1190], z: 1, pose: "relax", aim: [1, .1, .2], pole: [-.3, 1, 0] }, R: { at: [330, 1160], z: 1, pose: "relax", aim: [1, -.1, .2], pole: [.2, 1, 0] } } },
  astrid: { ...stand("astrid", 632, 985, 1770), pose: "stand", yaw: 40, headYaw: 48, look: [.9, .1], expr: "terror", idle: .2, hands: undefined }, });

export const HAS = Object.keys(SHOT).map(Number);
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
