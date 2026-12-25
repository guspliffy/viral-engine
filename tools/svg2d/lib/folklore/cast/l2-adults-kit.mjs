// Lock it twice: THE WORKSHOP of Bruno and Mama (designer P, 25 Dec 2026): a person laid into the picture by his HEAD numbers, one or two people painted in one scene(). Scenes use l2-adults.mjs, never this file.
// lay(name, H, o, t, b) -> F: joints + camera; F.to(S, [x, y] px, { z, aim, palm, pose, to, u, elbow, swing }) sends a hand to a screen point; F.up(a, d) = head + a, d hh; paint([F, ...]) -> { svg, at: { bruno, mama } }; over(F, ["L"]) = forearm + hand once more, to lay over what it touches
// Made from the lay() / paint() of lb-boys.mjs and lb-mama.mjs (those stay as they are): new = both people in one camera, Mama's black band, the torn sleeve.
import * as LB from "../../legend-lb-look.mjs";
import "../base/moves.mjs";
import { makeBruno } from "../base/people/lobizon-boys.mjs";
import { makeMama } from "../base/people/lobizon-mama.mjs";
import { slim } from "../base/people/eg-egle.mjs";
import { onArm } from "../base/wardrobe.mjs";
import { cape, colour } from "../base/garments.mjs";
import { scene, camera, reach, within, solved, resetIds, surf } from "../base/figure.mjs";
import { HANDS as SHAPE } from "../base/limbs.mjs";
import { standing } from "../base/stand.mjs";
import { lighten, lightC, path, sample, taperLine, f1, form, P0, ss } from "./lb-mama-kit.mjs";
import { blinkNow, BRUNO_EXPR } from "./lb-boys-heads.mjs";
import { MAMA_EXPR } from "./lb-mama-heads.mjs";
import { bandOn } from "./l2-wolf-cloth.mjs";
import { add, sub, mul, dot, len, unit, mv, Ry } from "../../kit/skeleton.mjs";
export { path, sample, taperLine, f1, form, P0, ss, solved, SHAPE, bandOn, add, sub, mul, unit };
const { M, E, lerp, clamp, mix } = LB, D = Math.PI / 180;
export const L2p = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, sst = (a, b, v) => sm((v - a) / (b - a)), sdOf = (S) => (S === "L" ? 1 : -1);
const SEED = { bruno: 7, mama: 0 };
// a fist round a stick, simple: mitten, short thumb across (as lb-boys.mjs)
SHAPE.lbHold ??= { ...SHAPE.fist, t: [[0.3, -0.27], [0.38, -0.255], [0.46, -0.225], [0.53, -0.175]], tw: [0.095, 0.085], n: [[[0.73, -0.01], [0.63, 0.005], [0.52, 0.0]], [[0.715, 0.145], [0.62, 0.14], [0.52, 0.125]]] };
// this film's own faces (added to the old tables, nothing old changes)
const face = (T, o) => { for (const n in o) T[n] ??= o[n]; };
face(BRUNO_EXPR, { holdfast: { open: 1.04, iris: 0.92, bi: 0.012, bo: -0.008, kn: 0.016, ms: -0.8, mw: 0.8, fur: 1, bl: 0.05, wet: 0.4 }, shutTight: { open: 0, low: 0.42, bi: -0.012, kn: 0.018, mo: 0.02, mt: 0.6, ms: -0.7, mw: 0.9, fur: 1, bl: 0.2 }, hard: { open: 0.86, low: 0.08, bi: -0.016, bo: 0.0, kn: 0.012, ms: -0.7, mw: 0.82, fur: 1, bl: 0.1 }, sad: { open: 0.92, low: 0.04, bi: 0.05, bo: -0.018, kn: 0.004, ms: -0.6, mw: 0.8, fur: 0.6, bl: 0.2, wet: 0.7 },
  listen: { open: 1.04, bi: 0.03, bo: 0.0, kn: 0.006, mo: 0.014, mw: 0.78, ms: -0.4, fur: 0.7, bl: 0.1 }, hope: { open: 1.18, iris: 0.96, bi: 0.056, bo: 0.004, mo: 0.026, mw: 0.86, ms: 0.05, fur: 0.4, bl: 0.35, wet: 0.8 }, effortOpen: { open: 0.82, low: 0.14, bi: -0.006, bo: 0, kn: 0.014, mt: 0.7, mo: 0.034, mw: 1.0, ms: -0.6, fur: 1, bl: 0.6 } });
face(MAMA_EXPR, { grave: { open: 0.96, low: 0.02, bi: 0.024, bo: -0.012, kn: 0.008, ms: -0.3, mw: 0.84, bl: 0.2, pit: 0.45 }, plead: { open: 1.12, low: 0.02, bi: 0.056, bo: -0.016, mo: 0.034, mw: 0.92, ms: -0.4, bl: 0.2, wet: 0.7, pit: 0.7 }, run: { open: 1.1, iris: 0.92, bi: 0.05, bo: -0.012, mo: 0.05, mw: 0.95, ms: -0.4, bl: 0.6, wet: 0.5, pit: 0.6 }, listen: { open: 1.12, iris: 0.9, bi: 0.044, bo: -0.012, ms: -0.2, mw: 0.76, bl: 0.1, wet: 0.5, pit: 0.5 },
  joy: { open: 0.6, low: 0.34, bi: 0.06, bo: -0.01, mo: 0.075, mw: 1.3, ms: 1.2, bl: 1.1, wet: 1, tear: 0.6, crow: 1, fold: 1, pit: 0.4 }, kiss: { open: 0, arc: 0.1, low: 0.1, bi: 0.02, bo: -0.004, mw: 0.56, mr: 0.6, ms: 0.1, bl: 0.7 } });
const ids = (svg) => { const u = LB.uid("p") + "_"; return svg.replace(/(id="|#)(mb|eg)/g, `$1${u}$2`); };

// ---------------------------------------------------------------- the two people. Mama: band on her left upper arm below the shawl | torn = the left sleeve ripped open at the forearm
const KEPT = new Map();
const bandArt = (q) => { const st = q.st, J = solved(st).J, c = st.cam2; if (!c) return ""; const a = c.px(J.shoulderL), b = c.px(J.elbowL), l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = c.k; if (l < 0.35 * k) return ""; const u = Math.max(0.6, (st.P.arm.over.to ?? 0.42) + 0.3), p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; st.bandAt = { x: p[0], y: p[1], w: 0.375 * k, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) / D }; const o = { ...st.bandAt, t: st.t, side: st.bandSide ?? 1 }; return String(bandOn(o).svg); };
// the rip: from the cloth's crooked end the bare forearm comes out; two strips still hang on it
const ripArt = (q, from) => { const A = onArm(q, from), S = [[1.16, -1.3], [1.3, -0.8], [1.2, -0.45], [1.42, -0.1], [1.26, 0.2], [1.5, 0.55], [1.3, 0.85], [1.38, 1.3]], P = (a, v) => A(a, v)?.p; if (!P(1.2, 0)) return ""; const edge = S.map(([a, v]) => P(a, v)), end = [[2, 1.4], [2, -1.4]].map(([a, v]) => P(a, v)), k = q.k, w = Math.max(3, 0.018 * k), c1 = (L) => L.map((p) => [...p, 1]);
  const sk = path(c1([...edge, ...end])), sh = path([P(1.2, 0.35), P(1.6, 0.3), P(2, 0.35), P(2, 1.4), P(1.2, 1.4)]), strip = (a, v, l, g) => { const r = P(a, v), e = P(a + l, v + g), m = P(a + l * 0.5, v + 0.24), n = P(a, v + 0.34); return form([path([[...r, 1], P(a + l * 0.5, v - 0.02), [...e, 1], m, [...n, 1]])], M.dress, w * 0.7); };
  return `<path d="${sk}" fill="${M.mskin}"/>` + P0(sh, M.mskinS, ' opacity=".6"') + taperLine(edge.map((p) => [...p, 1]), w * 1.15, { a: 0.05, b: 0.05 }) + strip(1.3, -0.62, 0.42, 0.1) + strip(1.34, 0.3, 0.3, 0.22); };
export function person(name, o = {}) {
  const key = name === "bruno" ? `b|${M.skin}${M.linen}${M.kerch}${M.trous}${M.sash}` : `m|${o.torn ? 1 : 0}${o.band ? 1 : 0}${o.short ?? ""}`; if (KEPT.has(key)) return KEPT.get(key); if (KEPT.size > 60) KEPT.clear(); let P;
  if (name === "bruno") { P = makeBruno(); P.arm = { ...P.arm, weld: true }; const head = P.head, coll = P.collar, ke = colour(M.kerch, M.kerchD, M.kerchL); let neckerchief = "";
    // the kerchief lies OVER the shoulders of the shirt: its upper part is drawn once more after the arms
    P.collar = (q) => { neckerchief = cape(q, ke, { low: (a) => 3.94 - 0.14 * Math.max(0, 1 - a / 42) ** 1.2 + 0.09 * Math.exp(-(((a - 80) / 34) ** 2)) - 0.4 * Math.max(0, (a - 118) / 62) ** 1.25, out: 0.06, top: -0.02, n: 40, sh: 0.05 }); return coll(q); };
    const draw = P.draw; P.draw = (st, cam) => { neckerchief = ""; const d = draw(st, cam); return { ...d, headFront: neckerchief + d.headFront }; };
    P.head = (st, a) => { const h = head(st, a), u = st.peek ?? 0; if (u < 0.02) return h; const st2 = { ...st, face: { ...st.face, expr: { ...st.face.expr, open: 0.72 * u, low: 0.12, bi: 0.03, bo: 0.0, kn: 0 }, look: st.peekLook ?? [-0.5, 0.1] } }, g = head(st2, a), e = g.at.eyeR, k = st.hd.k, id = LB.uid("pk"); return { ...h, front: h.front + `<clipPath id="${id}"><path d="${path([[e[0] - 0.115 * k, e[1] - 0.02 * k], [e[0] - 0.06 * k, e[1] - 0.115 * k], [e[0] + 0.05 * k, e[1] - 0.11 * k], [e[0] + 0.095 * k, e[1] - 0.02 * k], [e[0] + 0.06 * k, e[1] + 0.075 * k], [e[0] - 0.07 * k, e[1] + 0.075 * k]])}"/></clipPath><g clip-path="url(#${id})">${g.front}</g>` }; }; }
  else { P = makeMama(); const A = P.arm, O = A.over, rip = (f, from) => (q) => (q.S === "L" && o.torn ? ripArt(q, from) : "") + f(q); P.arm = { ...A, inside: (q) => (q.upper ? A.inside(q) : rip(A.inside, false)(q)), foreInside: rip(A.foreInside, true), over: { ...O, to: o.short ?? 0.42, widths: [0.232, 0.255, 0.276, 0.29], hem: (q) => (q.S === "L" && o.band ? bandArt(q) : "") + O.hem({ ...q, P: (v, e = 0) => q.P(v, e * 0.8) }) } }; }
  KEPT.set(key, P); return P;
}

// ---------------------------------------------------------------- a person laid into the picture
export function lay(name, H0, o, t, b = {}) {
  const P = person(name, { band: o.band ?? b.band, torn: o.torn ?? b.torn, short: b.short }), H = { x: 540, y: 900, k: 200, yaw: 0, pitch: 0, roll: 0, ...(H0 ?? {}), ...(b.head ?? {}) }, sd = SEED[name]; for (const q of ["x", "y", "k", "yaw", "pitch", "roll"]) if (o[q] !== undefined) H[q] = o[q];
  const k = b.cam?.k ?? H.k, br = Math.sin(t * (b.fast ?? 1.85) + sd) * (o.breath ?? 1); H.x += (o.dx ?? 0) + (b.dx ?? 0) * k + (o.shake ?? 0) * Math.sin(t * 58); H.y += (o.dy ?? 0) + (b.dy ?? 0) * k - 0.007 * k * br; H.pitch += b.nod ?? 0; H.roll += b.roll ?? 0; H.yaw += b.turn ?? 0;
  const yaw = (b.yaw ?? H.yaw) + (o.turn ?? 0), turn = ((H.yaw - yaw + 540) % 360) - 180, back = Math.abs(((yaw + 540) % 360) - 180) > 90, pose = { pitch: 0, bend: 0, side: 0, ...(b.pose ?? {}) }; pose.bend += o.lean ?? 0; pose.side += o.side ?? 0; pose.breath = 1; pose.breathAmp = (b.breathAmp ?? 0.024) * br; pose.breathSh = (b.shrug ?? 0) + 0.02 * br;
  pose.head = { yaw: clamp(turn, -76, 76), nod: clamp(H.pitch * 0.85, -30, 32), tilt: H.roll * (back ? -1 : 1), ...(b.neck ?? {}) };
  const q = standing(P, { t, yaw, pos: [0, 0, b.z ?? 0], stance: b.stance, pose, ...(b.L ? { L: b.L } : {}), ...(b.R ? { R: b.R } : {}) }); if (b.feet) q.pose.feet = b.feet; q._s = null; const lt = o.light ?? o.rim?.side ?? b.light ?? 1;
  let cam = b.cam; if (cam) { const p = cam.px(solved(q).J.head); q.pos = [(H.x - p[0]) / k, (p[1] - H.y) / k, b.z ?? 0]; q._s = null; } else { const tilt = b.tilt ?? 0.08, c0 = camera({ x: 0, y: 0, k, yaw: 0, tilt }), p = c0.px(solved(q).J.head); cam = { ...camera({ x: H.x - p[0], y: H.y - p[1], k, yaw: 0, tilt }), lt }; }
  q.hd = { x: H.x, y: H.y, k: H.k, yaw: ((H.yaw + 540) % 360) - 180, pitch: H.pitch, roll: H.roll }; for (const s of ["straw", "tired"]) if ((o[s] ?? b[s]) !== undefined) q.hd[s] = o[s] ?? b[s];
  const wi = o.wind ?? [0, 0], la = o.lag ?? b.lag ?? [0, 0]; q.wind = [wi[0] * (0.75 + 0.25 * Math.sin(t * 2.3 + sd)) + la[0] * 0.6, wi[1] + la[1] * 0.6]; q.lag = la; q.rim = o.rim || undefined; q.legRim = false; q.lt = lt; q.light = lt; q.cam2 = cam; q.keyCord = o.keyCord ?? b.keyCord ?? 0; q.keyHide = b.keyHide; q.covered = !!b.covered; q.t = t; q.bandSide = b.bandSide;
  const tears = o.tears ?? b.tears; q.face = { expr: o.expr ?? b.expr ?? "calm", look: o.look ?? b.look ?? [0, 0], talk: Math.max(o.talk ?? 0, b.talk ?? 0), blink: o.blink ?? (b.noBlink ? 0 : blinkNow(t, sd + 1)), ...(tears != null ? { tears, tears0: tears } : {}), hairBlow: o.hairBlow }; q.swing = { braid: null, skirt: { o: [q.wind[0] * 0.5, 0, 0], tw: 0, fl: b.flare ?? 0 } };
  const F = { name, P, q, cam, H, k, t, o, b, zc: solved(q).J.chest[2] };
  F.w = ([x, y], z = 0) => [(x - cam.x) / k, (cam.y - y + z * k * cam.tilt) / k, z]; F.px = (p) => cam.px(p).slice(0, 2); F.J = () => solved(q).J; F.up = (a, d) => [H.x + a * k, H.y + d * k]; F.refresh = () => { F.zc = F.J().chest[2]; };
  F.scr = (sx) => { const J = F.J(); return (cam.px(J.shoulderL)[0] < cam.px(J.shoulderR)[0]) === (sx < 0) ? "L" : "R"; };
  F.to = (S, p, g = {}) => {
    const G = { z: 0.4, pose: "relax", aim: [0, -1, 0.2], ...g, ...(o.hands?.[S] ?? {}) }, at = o.grips?.[S] ?? p, v = ([x, y, z = 0]) => [x, -y, z], q0 = { p: F.w(at, F.zc + G.z), aim: v(G.aim), palm: G.palm ? v(G.palm) : undefined, pose: G.pose, to: G.to, u: G.u, swing: G.swing ?? 28, ...(G.pole ? { pole: G.pole } : {}), side: G.side };
    const lay1 = () => { const w = within(q, S, q0, 0.985); reach(q, S, w.p, w); if (G.elbow) { const m = mul(add(solved(q).J["shoulder" + S], w.p), 0.5); q.pose.hands[S].elbow = L2p(q.pose.hands[S].elbow, mv(Ry(-(q.yaw ?? 0)), sub(add(m, mul(unit(v(G.elbow)), 3)), q.pos ?? [0, 0, 0])), G.eu ?? 1); q._s = null; } }; lay1();
    for (let i = 0; i < 5; i++) { const J = F.J(), f = unit(sub(J["wrist" + S], J["elbow" + S])), a = unit(q0.aim), c = clamp(dot(a, f), -1, 1), max = G.bend ?? 52; if (Math.acos(c) / D <= max + 1) break; let s = sub(a, mul(f, c)); if (len(s) < 1e-3) s = [0, 0, 1]; q0.aim = add(mul(f, Math.cos(max * D)), mul(unit(s), Math.sin(max * D))); lay1(); }
    if (G.touch) q.hands[S].touch = { id: G.touch }; if (G.top) q.hands[S].top = true; const held = o.held?.[S] ?? G.held; if (held) q.hands[S].held = () => held(F.px(q.hands[S].target), F); return F;
  };
  return F;
}
// where her plait lies: from behind the ear over the shoulder and down the chest; bent forward it hangs free (lb-mama.mjs)
function plait(F) {
  const { q, P, o, t } = F, H = [].concat(P.hang ?? [])[0]; if (!H) return; const s = solved(q), N = 9, W = (v) => add(s.J.head, mv(s.Rh, v)), root = W(H.root), y0 = P.prop.head + H.root[1], sh = P.prop.shoulder + 0.2, up = mv(s.Ru, [0, 1, 0]), tilt = clamp((0.93 - up[1]) / 0.3), dg = o.drag ?? F.b.drag ?? [0, 0], w0 = q.wind ?? [0, 0]; let plumb = null;
  q.swing.braid = [Array.from({ length: N }, (_, i) => { const u = i / (N - 1), y = y0 - u * H.len * 0.97, ph = F.b.phi ?? H.phi, phi = lerp(ph[0], ph[1], clamp((sh - y) / 0.8)), at = surf(q, Math.min(y, sh), phi, H.r * 1.25).p, z = (y0 - y) / (y0 - sh); let p = y > sh ? L2p(root, at, z * z * (3 - 2 * z)) : at; if (y <= sh) { plumb ??= [p, y]; const g = add(plumb[0], [0, y - plumb[1], 0.02]); p = L2p(p, [g[0], g[1], Math.max(g[2], p[2])], tilt * 0.85); } const f = u * u; return add(p, [(dg[0] + w0[0] * 0.8 + 0.014 * Math.sin(t * 1.6)) * f, (dg[1] ?? 0) * f, 0.02 * Math.sin(t * 1.2 + 1) * f]); })];
}
// what lies more than 170 px outside the picture is not written (legs and skirts of the close shots)
const cull = (svg) => svg.replace(/<path((?: id="[^"]*")?) d="(M[^"]*)"([^>]*)\/>/g, (all, id, d, rest) => { let x = 0, y = 0, a = 1e9, b = -1e9, c = 1e9, e = -1e9, sx = 0, sy = 0; for (const [, q, n] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) { const v = (n.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number), u = q.toLowerCase(), rel = q === u, st = { m: 2, l: 2, c: 6 }[u]; if (u === "z") { x = sx; y = sy; continue; } if (!st) return all; for (let i = 0; i + st <= v.length; i += st) { const X = x, Y = y; for (let j = 0; j < st; j += 2) { x = (rel ? X : 0) + v[i + j]; y = (rel ? Y : 0) + v[i + j + 1]; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); } if (u === "m" && !i) { sx = x; sy = y; } } } return b < -170 || a > 1250 || e < -170 || c > 2090 ? (id ? `<path${id} d="M0 0"${rest}/>` : "") : all; });
const lite = (svg, k) => cull(lighten(lightC(ids(slim(svg)), k), clamp(0.0034 * k, 0.5, 1.3)));
// The base lays a round piece of forearm over the elbow when the forearm points away. Bruno's sleeve ends just there, so the skin sat on his shirt like a patch: taken out again (his arms only, known by the skin)
const noPatch = (svg) => { let i = 0; for (;;) { const m = /<clipPath id="(?:[^"]*_)?mbe\d+"><circle/g; m.lastIndex = i; const a = m.exec(svg); if (!a) return svg; const g = svg.indexOf("<g clip-path", a.index); let d = 0, e = g; const tag = /<g[\s>]|<\/g>/g; tag.lastIndex = g; for (let q; (q = tag.exec(svg));) { d += q[0] === "</g>" ? -1 : 1; if (!d) { e = tag.lastIndex; break; } } const part = svg.slice(g, e); if (!part.includes(M.skin) || part.includes(M.dress)) { i = a.index + 5; continue; } const p = svg.startsWith("<path", e) ? svg.indexOf("/>", e) + 2 : e; svg = svg.slice(0, a.index) + svg.slice(p); i = a.index; } };
const atOf = (F, head) => { const J = F.J(), at = { ...(head ?? {}), k: F.k }, r = (p) => p.map(f1).map(Number); for (const S of ["L", "R"]) { at["hand" + S] = r(F.px(F.q.hands?.[S]?.target ?? J["wrist" + S])); for (const j of ["wrist", "elbow", "shoulder", "knee"]) at[j + S] = r(F.px(J[j + S])); at["foot" + S] = r(F.px(J["ankle" + S])); } at.chest = r(F.px(J.chest)); at.hip = r(F.px(J.pelvis)); if (F.q.bandAt) at.band = F.q.bandAt; return Object.assign(at, F.extra ?? {}); };
// everybody in one scene. o.hide = { mama: { R: true } }
export function paint(FF, o = {}) {
  const cam = FF[0].cam, heads = {}; resetIds();
  const ppl = FF.map((F) => { if (F.name === "mama") plait(F); const draw = F.P.draw; return { ...F.q, hide: o.hide?.[F.name], P: { ...F.P, draw: (st, c) => { const r = draw(st, c); heads[F.name] = r.at; return o.noHead ? { ...r, headFront: "", headBack: "" } : r; } } }; });
  const svg = lite(noPatch(scene(ppl, [], cam).svg), cam.k), at = {}; for (const F of FF) { const p = ppl[FF.indexOf(F)]; F.q.bandAt = p.bandAt; at[F.name] = atOf(F, heads[F.name]); } return { svg, at };
}
// his head alone, over somebody's shoulder
export function paintHead(F) { resetIds(); const d = F.P.draw(F.q, F.cam); return lite((d.headBack ?? "") + d.headFront, F.k); }
// forearms and hands once more, over what they touch. o.from = where on the forearm it begins (0 elbow .. 1 wrist); o.whole = the whole arm
const CAP = (a, b, ra, rb) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), A = (c, z, f) => Array.from({ length: 9 }, (_, i) => { const w = f + Math.PI * i / 8; return `${Math.round(c[0] + Math.cos(w) * z)} ${Math.round(c[1] + Math.sin(w) * z)}`; }); return `<path d="M${[...A(b, rb, an - Math.PI / 2), ...A(a, ra, an + Math.PI / 2)].join("L")}Z"/>`; };
export function over(F, SS, o = {}) {
  const G = globalThis, logs = [G.__ARMLOG, G.__HANDLOG, G.__LEGLOG]; G.__ARMLOG = G.__HANDLOG = G.__LEGLOG = null; resetIds(); const none = () => ({ lower: "", torso: "", headBack: "", headFront: "", at: {} }), k = F.k, s = lite(noPatch(scene([{ ...F.q, P: { ...F.P, draw: none }, hide: { L: !SS.includes("L"), R: !SS.includes("R") } }], [], F.cam).svg), k); [G.__ARMLOG, G.__HANDLOG, G.__LEGLOG] = logs; if (o.whole) return s;
  const id = LB.uid("f"), J = F.J(); return `<clipPath id="${id}">${SS.map((S) => { const e = F.px(J["elbow" + S]), w = F.px(J["wrist" + S]), tip = F.px(add(J["wrist" + S], mul(F.q.hands[S]?.aim ?? [0, -1, 0], F.P.handLen * 1.1))); return CAP(L2p(e, w, o.from ?? 0.2), w, 0.2 * k, 0.24 * k) + CAP(w, tip, 0.26 * k, 0.36 * k); }).join("")}</clipPath><g clip-path="url(#${id})">${s}</g>`;
}
export const clipY = (svg, y) => { const id = LB.uid("t"); return `<clipPath id="${id}"><path d="M-900 -900H2000V${f1(y)}H-900Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
export const feet = (L) => Object.fromEntries(["L", "R"].map((S, i) => [S, { ball: [L[i][0], L[i][1] ?? 0, L[i][2]], yaw: L[i][3] ?? 0, pitch: L[i][4] ?? 0, planted: !(L[i][4] || L[i][1] > 0.02), flat: false }]));
// the dark place on the ground under somebody who sits (so he sits, not floats)
export const sitShade = (F, w = 0.95) => { const p = F.q.pos, c = F.px([p[0], p[1], p[2] + 0.5]), k = F.k; return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(w * k)}" ry="${f1(0.2 * k)}" fill="${E.ink}" opacity=".34"/>`; };
export const seat = (o = {}) => ({ root: [0, o.y ?? 0.42, 0], pitch: o.pitch ?? 0, bend: o.bend ?? 8, legPoles: o.poles ?? { L: [0.3, 1, 0.6], R: [-0.3, 1, 0.6] } });
void E; void mix;
