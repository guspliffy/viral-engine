// He is already home (vardøger): THE FILM, shots 1-18 (four at the table, the warm past, the empty stairs, the man who does not move). SA (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   HAS = shots done;  draw(shot, t, x) -> svg body (set, people, light). x = the board's kit (board.mjs header). The board does mood, grade, vignette, grain, captions.
//   roomFrame(st)   ROOM (1, 18, 20, 34's set): the thumbnail. st = { t, push, pushAt, candle, step, boots 0..1, gapA, snow, swing, nail, set: { ..any kitchen("ROOM") option }, and per person { dad, mother, nils, astrid } = options over his own, or false = not there;
//                   hold: number = Nils on Dad's lap, arms closed 0..1 (18); mid = svg between the table and Astrid; over = svg in front of everybody, under the light }
//   gapFrame(st)    GAP (6A, 11B, 31): one camera. st = { t, push 1.., a (light), boots 0..1 (0 = EMPTY), come 0..1 (four steps up to the door: soles down at .20 .45 .70 .95), swing, snow, knock (the leaf shivers), dust 0..1 }. Pushes go to [540, 1010].
//   gapArt(gain, o)  the light of a gap, stronger and bluer at both edges: kitchen(view, { gap: { a: 1, boots: 1, art: gapArt(1) } }); o = more options for the two boots (at, come, swing, pitch)
//   hold({ t, u, dad, nils, light })   16, 18: Dad's forearms close crossed over Nils's chest, u 0..1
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
  d.hands = { L: { at: [lerp(x - .95 * k, x + .5 * k, e), lerp(c + .42 * k, c + .02 * k, e)], z: lerp(.7, 1.24, e), pose: "flat", palm: [.1, 0, -1], aim: [1, lerp(.3, -.12, e), .02], pole: [-.6, 1, .1], swing: 46 }, R: { at: [lerp(x + 1.1 * k, x - .42 * k, e), lerp(c + .42 * k, c + .2 * k, e)], z: lerp(.7, 1.36, e), pose: "flat", palm: [-.1, 0, -1], aim: [-1, lerp(.3, -.1, e), .02], pole: [.6, 1, .1], swing: 46 }, ...(dad.hands ?? {}) };
  n.hands = { L: { at: [x - .2 * k, c - .1 * k], z: lerp(1.1, .72, e), pose: "chest", aim: [.4, -.7, .1], pole: [-.5, 1, 0] }, R: { at: [x + .2 * k, c - .12 * k], z: lerp(1.1, .72, e), pose: "chest", aim: [-.4, -.7, .1], pole: [.5, 1, 0] }, ...(nils.hands ?? {}) };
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
  return roomFrame({ t, push: lerp(1, 1.05, ease(x.u)), step: clamp((s - (k0 - .2)) / .25), swing: 16 * damp(s, k0, 2.2, 3), set: { knock: .25 * pulse(s, k0, .14) }, nils: { ...fl("nils", .03, { shake: .3 * hit }), look: [.9, -.1 + .3 * hit] }, mother: fl("mother", .06), astrid: { ...fl("astrid", 0), headYaw: 40 + 6 * hit, look: [.95, .1 * hit], shake: .25 * hit }, over: dust });
};

export const HAS = [1];
export function draw(shot, t, x) { PP.resetIds(); return SHOT[shot](t, x); }
