// Folklore stock PROP: an EMPTY SKIN as cloth (Painted Skin DESIGN.md section 2 "Empty"; Fable 5.2, 11 Dec 2026). Any stock person (makeStock /
// preset) drawn as a flat paper doll of itself: its own colours 12 % toward cream, eyes = REAL holes (what is behind shows through), the inner
// side cream silk. Cloth only: no red, no wet, no flesh, no bones. A later video can empty any stock person with it.
//   import { skinCloth, skinLast } from "./folklore/stock/skin.mjs";
//   resetIds();                                                     // stock.mjs, once per frame (clip ids)
//   svg += skinCloth(person, state, u, { at: { x, y, k } });        // k = px per head height (hh), the person's own scale
// state / u / where `at` is:
//   "flat"   lying on a table, head toward o.dir (1 = screen right), the skirt's last o.over hh (default 1.2) hanging over the near edge.
//            at = the point on the table's near edge where the skin bends. u = s since the lip painting began: the mouth is blank, stroke 1
//            (upper lip) is painted 0.3-0.9 s, stroke 2 (lower lip) 0.9-1.5 s (u >= 1.5: lips done; u < 0: blank; o.lips: colour, default
//            #b8334a). skinLast().mouth = the mouth's screen point, skinLast().tip = where the brush tip is now (hand target).
//   "held"   hanging from two shoulder grips 1.3 hh apart; at = the floor point under it, o.lift (hh, default 0.25) = hem above the floor.
//            u = s (clock); o.shake 0..1 = shake strength (default 0): a wave +-0.12 hh at the shoulders to +-0.3 at the hem, o.hz (3) Hz,
//            3 f delay per hh down, the sleeves flap +-25 deg (lag 4 f), the head flops (lag 6 f). skinLast().L / .R = the two grips (px):
//            put the holder's hands there every frame (hold.mjs reachTo).
//   "slide"  u 0..1: falling off a wearer like a coat off the shoulders: the top folds down over the rest, cream lining out, the heap grows.
//            at = the floor point under it. (PS.slideOff in legend-pskin-creature.mjs stages it behind the demon.)
//   "pile"   the heap on the floor, 1.6 x 0.35 hh, 5 folds, ONE connected slack shape with the face lying on the collapsed hood.
//            at = the floor point under its middle; u 0..1 = settling (0 = just landed, 1 = still); o.dir 1 | -1 = which end the hood lies at.
//   "roll"   rolled up as a scroll 0.5 x 2.2 hh, lining (o.lining's face, or its own) out; at = the scroll's centre, o.rot deg (0 = lying
//            level, -80 = standing like the sheet). u 0..1 = the rolling (30 f): the face crosses the cylinder twice (x = r sin a), the loose
//            end shrinks; u = 1: closed, a 3-turn cream spiral on the end, no ribbon.
// o (all optional): at, dir, lining: a second stock person whose FACE is painted on the cream inner side (one skin, two sides: the old
//   woman outside, the girl on the lining); side: "out" (default) | "in" (flat / held: show the lining side); draw: (person, pose, at) => svg
//   (default drawLayered when the person has layers, else drawStock); tone: 0.12 (how far the colours go toward cream).
// Sizes (hh): the doll is the person's own height; eye holes 0.19 x 0.10 over each stock eye (DESIGN 0.16 x 0.07 leaves the lid arc showing);
//   pile 1.6 x 0.35; roll 0.5 x 2.2; held grips 1.3 apart. No limb logs (cloth is not a figure). Deterministic: hashes only.
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";
import { INK, n, lerp, clamp, mix, uid, smoothD, pathD } from "./draw.mjs";

export const CREAM = "#f4ead8", CREAM_S = "#d9cbb2";
const F30 = 1 / 30, LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
const quiet = (fn) => { const sv = LOGS.map((g) => { const v = globalThis[g]; if (v !== undefined) globalThis[g] = null; return v; }); try { return fn(); } finally { LOGS.forEach((g, i) => { if (sv[i] !== undefined) globalThis[g] = sv[i]; }); } };
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
let LAST = {};
export const skinLast = () => LAST;

const toned = (person, tone) => ({ ...person, colours: Object.fromEntries(Object.entries(person.colours).map(([a, v]) => [a, typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? mix(v, CREAM, tone) : v])) });
// the paper doll: the person front-on at the origin (0, 0 = floor point), arms out `arm` deg, eyes shut; returns the svg and its measures (px)
function doll(person, k, o = {}) {
  const P = person.fig.P, D2 = Math.PI / 180, arm = (o.arm ?? 28) * D2, armL = o.armL != null ? o.armL * D2 : arm, armR = o.armR != null ? o.armR * D2 : arm, len = (P.ua + P.fa) * 0.97;
  const pose = { root: [0, P.hip * 0.99, 0], yaw: 0, pitch: 0, side: 0, roll: 0, head: { yaw: 0, tilt: 0, nod: 0 }, blink: 1, expr: { state: "calm", blink: 1 }, breath: 0,
    feet: { L: { ball: [0.17, 0.1, 0.1], planted: false, pitch: 62, yaw: 6 }, R: { ball: [-0.17, 0.1, 0.1], planted: false, pitch: 62, yaw: -6 } },
    hands: { L: { at: [P.sw + Math.sin(armL) * len, P.shoulder - Math.cos(armL) * len, 0], pose: "open" }, R: { at: [-P.sw - Math.sin(armR) * len, P.shoulder - Math.cos(armR) * len, 0], pose: "open" } }, cloth: { run: 0, kneel: 0, sit: 0 } };
  const p2 = toned(person, o.tone ?? 0.12), at = { x: 0, y: 0, k, yaw: 0 };
  const svg = quiet(() => (o.draw ?? (person.layers?.length ? drawLayered : drawStock))(p2, pose, at));
  const hy = -P.head * k, top = -(P.head + 0.62) * k;
  return { svg, pose, P, hy, top, H: P.head + 0.62, eyes: [[-0.18 * k, hy - 0.06 * k], [0.18 * k, hy - 0.06 * k]], mouth: [0, hy + 0.3 * k], sh: P.shoulder, sw: P.sw, skin: p2.colours.skin, skinS: p2.colours.skinS ?? mix(p2.colours.skin, "#1a1040", 0.2), c: p2.colours };
}
const liningOf = (svg) => svg.replace(/fill="(#[0-9a-fA-F]{3,8})"/g, `fill="${CREAM}"`).replace(/stroke="(#[0-9a-fA-F]{3,8})"/g, `stroke="${CREAM_S}"`).replace(/ opacity="[^"]*"/g, "");
// defs: the doll with its eye holes cut (mask), ready for <use>; lin = the cream inner side (optionally with a second person's face on it)
function defsOf(person, k, o) {
  const D = doll(person, k, o), id = uid("sk"), mid = uid("skm"), B = 12 * k, er = [0.095 * k, 0.05 * k];
  const holes = D.eyes.map((e) => `<ellipse cx="${n(e[0])}" cy="${n(e[1] - 0.012 * k)}" rx="${n(er[0])}" ry="${n(er[1])}" fill="#000"/>`).join("");
  const rims = D.eyes.map((e) => `<ellipse cx="${n(e[0])}" cy="${n(e[1] - 0.012 * k)}" rx="${n(er[0])}" ry="${n(er[1])}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1, 0.016 * k))}"/>`).join("");
  let body = o.side === "in" ? liningOf(D.svg) : D.svg, face = "";
  if (o.lining && o.side === "in") {   // the second face, painted on the lining: that person's head, clipped to the face
    const G = doll(o.lining, k, { ...o, tone: 0.3 }), cid = uid("skf");
    face = `<clipPath id="${cid}"><ellipse cx="0" cy="${n(G.hy + 0.02 * k)}" rx="${n(0.36 * k)}" ry="${n(0.5 * k)}"/></clipPath><g clip-path="url(#${cid})" transform="translate(0 ${n(D.hy - G.hy)})">${G.svg}</g>`;
  }
  // 6 fold lines in the darker tone (the doll was folded away): 3 across, 3 down
  let folds = "";
  if (k >= 40) { const col = o.side === "in" ? CREAM_S : mix(D.c.main ?? D.skinS, "#2a1f3a", 0.35), w = Math.max(1, 0.014 * k), cid = uid("skc");
    for (const h of [0.72, 0.5, 0.26]) folds += `M${n(-1.6 * k)},${n(-h * D.H * k)} q${n(0.8 * k)},${n(0.04 * k)} ${n(1.6 * k)},0 t${n(1.6 * k)},0`;
    for (const x of [-0.22, 0.02, 0.2]) folds += `M${n(x * k)},${n(-(D.sh - 0.5) * k)} q${n(0.05 * k)},${n(D.sh * 0.45 * k)} ${n(-0.02 * k)},${n((D.sh - 0.7) * k)}`;
    folds = `<path d="${folds}" fill="none" stroke="${col}" stroke-width="${n(w)}" opacity="0.5" stroke-linecap="round"/>`; void cid; }
  const defs = `<defs><mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(1.5 * B)}"><rect x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(1.5 * B)}" fill="#fff"/>${holes}</mask>`
    + `<g id="${id}"><g mask="url(#${mid})">${body}${face}</g>${rims}</g><g id="${id}f">${folds}</g></defs>`;
  return { ...D, id, defs };
}
// horizontal bands of the doll, each moved by map(h) -> [x (hh, screen right), h' (hh up), sx] (h = height above the doll's floor point);
// pieces between two heights are sheared so the cloth stays one piece
function bands(D, k, at, map, o = {}) {
  const NB = o.n ?? 26, h0 = o.from ?? -0.05, h1 = o.to ?? D.H, BW = 6 * k, withFolds = o.folds !== false;
  let s = "";
  for (let i = 0; i < NB; i++) {
    const ha = lerp(h0, h1, i / NB), hb = lerp(h0, h1, (i + 1) / NB), A = map(ha), Bq = map(hb), sxv = ((A[2] ?? 1) + (Bq[2] ?? 1)) / 2;
    // doll px: y = -h k. target: X = at.x + (x(h) + sx * xd / k) k, Y = at.y - h'(h) k
    const dh = hb - ha, m = ((Bq[0] - A[0]) / dh), sy = (Bq[1] - A[1]) / dh, cid = uid("skb");
    // X = sx * xd + at.x + k (A0 + m (h - ha)), with h = -yd / k  ->  X = sx xd - m yd + at.x + k A0 - m k ha
    // Y = at.y - k (A1 + sy (h - ha)) = sy yd + at.y - k A1 + sy k ha
    const tr = `matrix(${n4(sxv)} 0 ${n4(-m)} ${n4(sy)} ${n(at.x + k * A[0] - m * k * ha)} ${n(at.y - k * A[1] + sy * k * ha)})`;
    const yTop = -hb * k - (sy < 0 ? 0 : 0.6), ht = dh * k + 1.2;
    s += `<clipPath id="${cid}"><rect x="${n(-BW)}" y="${n(yTop)}" width="${n(2 * BW)}" height="${n(ht)}"/></clipPath><g transform="${tr}"><g clip-path="url(#${cid})"><use href="#${D.id}"/>${withFolds ? `<use href="#${D.id}f"/>` : ""}</g></g>`;
  }
  return s;
}
const n4 = (v) => Math.round(v * 10000) / 10000;

export function skinCloth(person, state, u = 0, o = {}) {
  const at = { x: 0, y: 0, k: 100, ...(o.at ?? {}) }, k = at.k, dir = o.dir ?? 1;
  LAST = {};
  if (state === "pile") return pile(person, u, at, k, dir, o);
  if (state === "roll") return roll(person, u, at, k, o);
  if (state === "held") {
    const t = u, hz = o.hz ?? 3, A = clamp(o.shake ?? 0), w = 2 * Math.PI * hz, flap = 25 * A * Math.sin(w * (t - 4 * F30)), lift = o.lift ?? 0.25;
    const D = defsOf(person, k, { ...o, armL: (34 + flap) , armR: (34 - flap) }), sh = D.sh, st = 0.65 / D.sw;   // grips 1.3 apart: the shoulders are pulled wide
    const wave = (h) => { const d = Math.max(0, sh - h), amp = lerp(0.12, 0.3, clamp(d / sh)); return A * amp * Math.sin(w * (t - 3 * F30 * d)); };
    const map = (h) => { const above = Math.max(0, h - sh), flop = above > 0 ? A * 0.3 * Math.sin(w * (t - 6 * F30)) * (above / 1.3) + (0.16 + 0.03 * Math.sin(1.3 * t)) * above * above : 0;
      return [wave(Math.min(h, sh)) + flop, h + lift - 0.13 * above * above, lerp(1, st, clamp((h - sh + 1.6) / 1.6)) * (h > sh + 0.25 ? lerp(st, 1, clamp((h - sh - 0.25) / 0.4)) / st : 1)]; };
    const g = (sd) => [at.x + (wave(sh) + sd * 0.65) * k, at.y - (sh + lift) * k];
    LAST = { L: g(1), R: g(-1), top: at.y - (D.H + lift) * k };
    return D.defs + bands(D, k, at, map);
  }
  if (state === "slide") {
    const D = defsOf(person, k, o), Di = defsOf(person, k, { ...o, side: "in" }), uu = ease(u), T = lerp(D.H, 0.4, uu), wob = (h) => 0.05 * Math.sin(h * 2.3 + (o.t ?? 0) * 9) * uu;
    // below the fold line the cloth still stands but sags and widens; above it the top hangs down inside out (lining)
    const sag = (h) => h * lerp(1, 0.42, uu * uu), Ts = sag(T);
    const lower = bands(D, k, at, (h) => [wob(h), sag(h), 1 + 0.35 * uu * (1 - h / D.H)], { to: T });
    const flapLen = (D.H - T), upper = flapLen > 0.02 ? bands(Di, k, at, (h) => [wob(h) + 0.12 * uu * Math.sin((h - T) * 1.5), Ts - (h - T) * lerp(0.5, 0.16, uu) + 0.04, 1 + 0.3 * uu], { from: T, to: D.H, n: 14 }) : "";
    const rim = `<path d="M${n(at.x - 0.62 * k * (1 + 0.3 * uu))},${n(at.y - Ts * k)} q${n(0.3 * k)},${n(-0.07 * k)} ${n(0.62 * k * (1 + 0.3 * uu))},0 t${n(0.62 * k * (1 + 0.3 * uu))},0" fill="none" stroke="${INK}" stroke-width="${n(0.05 * k + 2)}" stroke-linecap="round"/><path d="M${n(at.x - 0.62 * k * (1 + 0.3 * uu))},${n(at.y - Ts * k)} q${n(0.3 * k)},${n(-0.07 * k)} ${n(0.62 * k * (1 + 0.3 * uu))},0 t${n(0.62 * k * (1 + 0.3 * uu))},0" fill="none" stroke="${CREAM}" stroke-width="${n(0.05 * k)}" stroke-linecap="round"/>`;
    return D.defs + Di.defs + lower + upper + (u > 0.03 ? rim : "");
  }
  // "flat": on the table. The part above the bend lies along the table (head toward dir, seen from above: 0.5 deep), the rest hangs over the edge
  const D = defsOf(person, k, { ...o, arm: 5 }), over = o.over ?? 1.2, hem = hemOf(person), hE = hem + over, sq = o.squash ?? 0.5, cidA = uid("ska"), cidB = uid("skl"), BW = 8 * k;
  const hang = `<clipPath id="${cidA}"><rect x="${n(-BW)}" y="${n(-hE * k)}" width="${n(2 * BW)}" height="${n(hE * k + k)}"/></clipPath><g transform="translate(${n(at.x)} ${n(at.y + hE * k)})"><g clip-path="url(#${cidA})"><use href="#${D.id}"/></g></g>`;
  // lying: doll (xd, yd) -> X = at.x + dir (-(yd) - hE k), Y = at.y - 0.3 k + sq xd  (rotate 90, squash the width)
  const yT = at.y - 0.32 * k, tr = `matrix(0 ${n4(sq)} ${n4(dir)} 0 ${n(at.x - dir * hE * k)} ${n(yT)})`;   // X = dir * (-yd) ... as matrix(a b c d e f): X = a xd + c yd + e, Y = b xd + d yd + f
  const trL = `matrix(0 ${n4(sq)} ${n4(-dir)} 0 ${n(at.x - dir * hE * k)} ${n(yT)})`; void tr;
  const lie = `<clipPath id="${cidB}"><rect x="${n(-BW)}" y="${n(-D.H * k - k)}" width="${n(2 * BW)}" height="${n((D.H - hE) * k + k)}"/></clipPath><g transform="${trL}"><g clip-path="url(#${cidB})"><use href="#${D.id}"/><use href="#${D.id}f"/>${lips(D, k, u, o)}</g></g>`;
  const P = (xd, yd) => [at.x - dir * hE * k - dir * yd, yT + sq * xd], m = P(D.mouth[0], D.mouth[1]);
  LAST = { mouth: m, tip: lipTip(D, k, u, P), head: P(0, D.hy) };
  // the bend: a soft shade line where the cloth goes over the edge
  const fold = `<path d="M${n(at.x - 0.55 * k)},${n(at.y - 0.02 * k)} q${n(0.55 * k)},${n(0.07 * k)} ${n(1.1 * k)},0" fill="none" stroke="${mix(D.c.main ?? "#888888", "#2a1f3a", 0.35)}" stroke-width="${n(Math.max(1, 0.02 * k))}" opacity="0.6"/>`;
  return D.defs + lie + hang + fold;
}
// how high the garment's hem hangs above the floor (hh): where the hanging part of "flat" is measured from
const hemOf = (person) => (person.id?.garment === "blouse" ? person.fig.P.knee * 0.45 + 0.1 : 0.12);
// the lips: a blank patch, then 2 strokes (0.3-0.9 s, 0.9-1.5 s), in doll px
const LIP = [[[-0.085, 0.0], [-0.04, -0.028], [0, -0.012], [0.04, -0.028], [0.085, 0.0]], [[0.08, 0.008], [0.03, 0.04], [-0.03, 0.04], [-0.08, 0.008]]];
function lips(D, k, u, o) {
  const col = o.lips ?? "#b8334a", m = D.mouth, w = Math.max(1.5, 0.034 * k); let s = `<ellipse cx="${n(m[0])}" cy="${n(m[1] + 0.008 * k)}" rx="${n(0.13 * k)}" ry="${n(0.06 * k)}" fill="${D.skin}"/>`;
  LIP.forEach((st, i) => { const p = clamp((u - (0.3 + 0.6 * i)) / 0.6); if (p <= 0) return; const pts = st.map((q) => [m[0] + q[0] * k, m[1] + q[1] * k]), L = 0.26 * k;
    s += `<path d="${smoothD(pts, false, 0.4)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-dasharray="${n(L * p)} ${n(L * 2)}"/>`; });
  return s;
}
function lipTip(D, k, u, P) {
  const i = u < 0.9 ? 0 : 1, p = clamp((u - (0.3 + 0.6 * i)) / 0.6), st = LIP[i], f = p * (st.length - 1), j = Math.min(st.length - 2, Math.floor(f)), q = [lerp(st[j][0], st[j + 1][0], f - j), lerp(st[j][1], st[j + 1][1], f - j)];
  return P(D.mouth[0] + q[0] * k, D.mouth[1] + q[1] * k);
}

// the heap: one connected slack shape (garment lumps + cream lining tongues), the face on the collapsed hood at one end
function pile(person, u, at, k, dir, o) {
  const D = defsOf(person, k, { ...o, arm: 10 }), c = D.c, W = 1.6, Hh = 0.35 * lerp(1.25, 1, ease(u)), x = (v) => at.x + dir * v * W * k * lerp(0.92, 1, ease(u)), y = (h) => at.y - h * Hh * k;
  const main = c.main ?? c.blouse ?? "#888888", mainS = c.mainS ?? mix(main, "#1a1040", 0.28), topc = c.blouse ?? main, topS = c.blouseS ?? mix(topc, "#1a1040", 0.25);
  const sh = (pts, f, st = INK, w = Math.max(1.5, 0.028 * k)) => `<path d="${smoothD(pts, true, 0.4)}" fill="${f}" stroke="${st}" stroke-width="${n(w)}" stroke-linejoin="round"/>`;
  let s = D.defs + `<ellipse cx="${n(at.x)}" cy="${n(at.y)}" rx="${n(0.86 * k)}" ry="${n(0.07 * k)}" fill="#0b0710" opacity="0.22"/>`;
  // skirt lump (back, wide), lining tongue, top lump, hood
  s += sh([[x(-0.5), y(0)], [x(-0.47), y(0.5)], [x(-0.3), y(0.85)], [x(-0.1), y(0.7)], [x(0.08), y(1.0)], [x(0.26), y(0.72)], [x(0.4), y(0.4)], [x(0.44), y(0)]], main);
  s += sh([[x(-0.5), y(0)], [x(-0.52), y(0.2)], [x(-0.36), y(0.34)], [x(-0.2), y(0.16)], [x(-0.05), y(0.3)], [x(0.05), y(0)]], CREAM, INK, Math.max(1.2, 0.02 * k));
  s += sh([[x(-0.12), y(0)], [x(-0.06), y(0.46)], [x(0.1), y(0.74)], [x(0.3), y(0.62)], [x(0.44), y(0.3)], [x(0.5), y(0)]], topc);
  // 5 folds
  const fl = (a, b, col) => `<path d="M${n(a[0])},${n(a[1])} Q${n((a[0] + b[0]) / 2)},${n(Math.min(a[1], b[1]) - 0.05 * k)} ${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(Math.max(1, 0.018 * k))}" stroke-linecap="round"/>`;
  s += fl([x(-0.4), y(0.42)], [x(-0.22), y(0.2)], mainS) + fl([x(-0.2), y(0.62)], [x(-0.02), y(0.28)], mainS) + fl([x(0.02), y(0.5)], [x(0.2), y(0.2)], topS) + fl([x(0.22), y(0.5)], [x(0.36), y(0.14)], topS) + fl([x(-0.44), y(0.14)], [x(-0.28), y(0.1)], CREAM_S);
  // the hood: the doll's head, squashed flat, lying on the heap's end, joined by a slack neck of cloth; a cream patch behind so the eye holes read
  const hx = x(0.62), hyy = y(0.42), cid = uid("skh");
  s += sh([[x(0.2), y(0)], [x(0.24), y(0.5)], [x(0.4), y(0.86)], [x(0.7), y(0.92)], [x(0.9), y(0.6)], [x(0.93), y(0.12)], [x(0.8), y(0)]], CREAM, INK, Math.max(1.2, 0.02 * k));
  s += `<g transform="translate(${n(hx)} ${n(hyy)}) rotate(${n(dir * 90)}) scale(0.4 0.74)"><clipPath id="${cid}"><ellipse cx="0" cy="${n(D.hy - 0.02 * k)}" rx="${n(0.56 * k)}" ry="${n(0.64 * k)}"/></clipPath>`
    + `<ellipse cx="0" cy="${n(0.0)}" rx="${n(0.34 * k)}" ry="${n(0.46 * k)}" fill="${CREAM_S}"/><g transform="translate(0 ${n(-D.hy)})"><g clip-path="url(#${cid})"><use href="#${D.id}"/></g></g></g>`;
  s += sh([[x(0.06), y(0)], [x(0.12), y(0.3)], [x(0.26), y(0.42)], [x(0.4), y(0.2)], [x(0.44), y(0)]], topc, INK, Math.max(1.2, 0.02 * k)) + fl([x(0.14), y(0.22)], [x(0.34), y(0.1)], topS);
  LAST = { w: W * k, h: Hh * k };
  return s;
}

// the scroll: local X = along the axis (2.2), local Y = across (0.5)
function roll(person, u, at, k, o) {
  const face = o.lining ?? person, G = doll(face, k, { ...o, arm: 8, tone: 0.3 }), L = 2.2 * k, r = lerp(0.14, 0.25, ease(u)) * k, rot = o.rot ?? 0, a = 4 * Math.PI * clamp(u), cA = Math.cos(a), sA = Math.sin(a);
  const c = doll(person, k, o).c, main = c.main ?? "#888888", cid = uid("skr"), fc = uid("skq");
  let s = `<g transform="translate(${n(at.x)} ${n(at.y)}) rotate(${n(rot)})">`;
  // the loose end still lying flat (outer side up), shrinking as it is rolled in
  const loose = (1 - ease(u)) * 0.55 * k;
  if (loose > 2) s += `<path d="M${n(-L / 2)},${n(r * 0.6)} L${n(L / 2)},${n(r * 0.6)} L${n(L / 2 + 0.16 * k)},${n(r + loose)} Q${n(0)},${n(r + loose * 1.25)} ${n(-L / 2 - 0.16 * k)},${n(r + loose)} Z" fill="${mix(main, CREAM, 0.12)}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.028 * k))}" stroke-linejoin="round"/>`
    + `<path d="M${n(-L / 2)},${n(r + loose * 0.5)} L${n(L / 2)},${n(r + loose * 0.55)}" fill="none" stroke="${c.mainS ?? mix(main, "#1a1040", 0.28)}" stroke-width="${n(Math.max(1, 0.016 * k))}"/>`;
  // the cylinder (cream lining out), shaded underneath
  s += `<rect x="${n(-L / 2)}" y="${n(-r)}" width="${n(L)}" height="${n(2 * r)}" rx="${n(r * 0.3)}" fill="${CREAM}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.03 * k))}"/>`;
  s += `<clipPath id="${cid}"><rect x="${n(-L / 2)}" y="${n(-r)}" width="${n(L)}" height="${n(2 * r)}" rx="${n(r * 0.3)}"/></clipPath><g clip-path="url(#${cid})"><rect x="${n(-L / 2)}" y="${n(r * 0.45)}" width="${n(L)}" height="${n(r)}" fill="${CREAM_S}"/>`;
  // the garment's edge wound in: 3 seam lines along the axis that travel across with the turn
  for (let i = 0; i < 3; i++) { const b = a + (i * 2 * Math.PI) / 3; if (Math.cos(b) > 0) s += `<path d="M${n(-L / 2)},${n(r * Math.sin(b))} L${n(L / 2)},${n(r * Math.sin(b))}" stroke="${CREAM_S}" stroke-width="${n(Math.max(1, 0.014 * k))}" fill="none"/>`; }
  // the face: crosses the cylinder twice (y = r sin a), squeezed by cos a, hidden on the far side
  if (cA > 0.06) { const sc = 0.5, fx = L * 0.2;
    s += `<clipPath id="${fc}"><ellipse cx="0" cy="${n(G.hy + 0.02 * k)}" rx="${n(0.37 * k)}" ry="${n(0.5 * k)}"/></clipPath>`
      + `<g transform="translate(${n(fx)} ${n(r * sA)}) rotate(90) scale(${n4(sc * cA)} ${n4(sc)}) translate(0 ${n(-G.hy)})" opacity="${cA > 0.25 ? 1 : n4(cA * 4)}"><g clip-path="url(#${fc})">${G.svg}</g></g>`; }
  s += `</g>`;
  // the end: a 3-turn cream spiral
  const ex = -L / 2, sp = []; for (let i = 0; i <= 48; i++) { const q = i / 48, ang = q * 6 * Math.PI, rr = r * (1 - 0.86 * q); sp.push([ex + 0.36 * rr * Math.cos(ang), rr * Math.sin(ang)]); }
  s += `<ellipse cx="${n(ex)}" cy="0" rx="${n(0.36 * r)}" ry="${n(r)}" fill="${CREAM}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.028 * k))}"/><path d="${pathD(sp, false)}" fill="none" stroke="${CREAM_S}" stroke-width="${n(Math.max(1, 0.02 * k))}"/>`;
  LAST = { len: L, r };
  return s + "</g>";
}
