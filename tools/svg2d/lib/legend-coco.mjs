// Legend channel, "El Coco" (Spain; the lullaby "Duermete nino ... que viene el Coco", Goya 1799): the designs, code-drawn.
// The bedroom is a world set on the legend.mjs projection (metres, X right, Y up, Z into the picture; camera c = { x, y, z,
// f?, h0? }); the roof, the window from outside and the close-ups are 2D screen space (1080 x 1920; move the camera with
// view()). Figures: local cm, feet at 0, up = -y, placed at p { x, y, s } (s = px per metre). Hand-made: every chip, crack,
// stitch and curl is seeded with hash(); no Math.random, no clock. No lettering anywhere.
// LIGHT RULE: night is moonlit BLUE, never black. Whitewash and sky stay lighter than his cloak, so the Coco always reads as
// a dark shape with a moon rim; warm candle / window light is the second colour. Draw the *.light layers LAST.
// HANDS: hand() is never drawn alone: arm() draws sleeve + bare wrist + hand in ONE group from a root (a shoulder, or a
// frame edge via limbs.mjs rootPoint) to the wrist. Heads sit on a neck / cowl drawn from the shoulder to the head centre,
// so the join holds on every turn, tilt and lean.
//
// FRAME ORDER (bedroom): resetIds() -> defs()  room.back  room.bed  [abuela]  room.tint  room.light  [coco]  finish()
//                        (the Coco is painted in night colours already: draw him AFTER tint + light so he stays a solid dark shape)
//
// BASICS    defs()  resetIds()  finish(vig)  view(svg, { x, y, z, rot })  C = palette
//           hand(o)                 local units (palm 60 wide, wrist at 0,0, fingers to -y). o { who "coco"|"lucia"|"abuela",
//                                   len, thick, curl 0..1 | [4], lift 0..1 | [4] (a finger raised to tap), claw 0|1 (planted on
//                                   its tips like a spider), spread, thumb 0..1, tcurl, bend 1|-1, side 1|-1, nail, age 0..1 }
//           arm(o)                  o { root {x,y} | "left"|"right"|"top"|"bottom" | { edge, at }, wrist {x,y}, bend, s (hand
//                                   scale), w0, w1, bare 0..1, sleeve, cuff "rag"|"lace"|"band", rot, hand {..}, t }
// CAST      coco(p, st, t)          st { pose "stand"|"walk"|"crouch"|"lean"|"hang", dir 1|-1, turn 0 (profile) .. 1 (faces the
//                                   camera), tilt deg, reveal 0..1 (how much face the hood lets out), glint 0..1, blink 0..1,
//                                   talk 0..1, sniff 0..1, ear 0..1, sway (hood + rags + smoke hem), breathe, walk (phase),
//                                   A / B { x, y (screen wrist), rot, bend, hand {..} } } -> { svg, head, handA, handB, p }
//           lucia(p, st, t)         st { pose "lie"|"sit", turn, eyes 0..1, squeeze 0..1, tremble 0..1, look, brow, talk, smile,
//                                   pale 0..1, breathe, grip 0..1, sway } (in bed she is drawn by bedroom(), o.lucia)
//           abuela(p, st, t)        st { pose "sit"|"stand", dir, lean deg, turn, talk, blow 0..1, blink, smile, sway,
//                                   A / B { x, y (screen wrist), rot, hand {..} }, rosary 0|1 } -> { svg, head, mouth }
//           cat(p, st, t)           st { pose "walk"|"sit"|"bolt", dir, ph (walk phase), tail, look }
//           coconut(x, y, r, o)     o { turn 0..1 (the three holes swing round to face the bed), dawn 0..1 }
// SETS      roofs(t, o)             (a) moonlit Andalusian rooftops. o { warm 0..1, moon {x,y} } -> { back, tiles, chimney,
//                                   front, light, base {x,y}, wall {x,y}, tile {x,y} }
//           roofHero(t, o)          FRAME 0: he crouches at the chimney, ear to it. o { turn, tap 0..1, glint, blink, talk,
//                                   sway, breathe }
//           bedroom(c, t, o)        (b) o { state "candle"|"moon"|"dawn", flame 0..1, shutter 0..1 (open), curtain 0..1 (closed),
//                                   coconut 0..1, hang 0..1 (he hangs outside the window), cat {..}|null, puff 0..1, lucia
//                                   { pose "lie"|"tent"|"sit", torch 0..1, ... } } -> { back, bed, tint, light, at(X,Y,Z),
//                                   bedP(x,y), spots { corner, bedside, window, candle, pillow, shelf, sill } }
//           windowOutside(t, o)     (c) o { hang 0..1, turn, glint, warm 0..1, shutter 0..1, sway }
// CLOSE 2D  heldMoment(t, o)        his face over Lucia's closed eyes. o { near 0..1, sniff, talk, tremble, glint, blink, breath }
//           luciaClose(t, o)        her face on the pillow. o { eyes, squeeze, tremble, breathe, shadow 0..1 (his shadow falls) }
//           shadowFingers(t, o)     o { u 0..1 (the shadow hand slides over the shutter), curl, creak 0..1 }
//           dustFall(t, o)          o { tap 0..1 (the hit), u 0..1 (the dust falls) }
//           torchTent(t, o)         Lucia's POV under the quilt. o { shake 0..1, off 0..1, turnPage 0..1 }
//           coconutClose(t, o)      o { turn 0..1, dawn 0..1 }
//           twistClose(t, o)        THE ENDING (dawn): "Abuela's" hand in Lucia's hair, the fingers far too long. o { fake 0..1,
//                                   stroke (phase), eyes, look, pale }   (abuela(): fake 0..1, fakeHint 0..1, fakeBoth, glint;
//                                   bedroom(): door 0..1 opens on the lit hallway, hallFigure {..} = the real Abuela's silhouette)
import { W, H, P, n, lerp, clamp, ease, hash, mix } from "./legend.mjs";
import { rootPoint } from "./limbs.mjs";

const TAU = Math.PI * 2, D = Math.PI / 180, INK = "#15142c";
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const V = (x, y) => ({ x, y });
const lp = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) });
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const poly = (a, fill, extra = "") => `<polygon points="${a.map(pt).join(" ")}" fill="${fill}" ${extra}/>`;
const blob = (a) => { const m = a.map((p, i) => lp(p, a[(i + 1) % a.length], 0.5)); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const curve = (a) => { let d = `M${pt(a[0])}`; for (let i = 1; i < a.length - 1; i++) d += ` Q${pt(a[i])} ${pt(lp(a[i], a[i + 1], 0.5))}`; return d + ` L${pt(a[a.length - 1])}`; };
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect width="${W}" height="${H}" fill="${fill}" ${extra}/>`;
const circ = (p, r, fill, extra = "") => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const seg = (a, b, w, col, extra = "") => `<path d="M${pt(a)} L${pt(b)}" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" fill="none" ${extra}/>`;
const stroke = (d, col, w, extra = "") => `<path d="${d}" stroke="${col}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
// painted light: nested hand-cut flat shapes, screen blend
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
const lerpPts = (a, b, u) => a.map((p, i) => V(lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)));
let UID = 0;
export function resetIds() { UID = 0; }

export const C = {
  sky0: "#1c2f6e", sky1: "#35589f", sky2: "#6f96d0", sky3: "#a9c1e2", moon: "#f6f1d4", moonCol: "#a9c4f4", star: "#fff6e0",
  cloak0: "#161c42", cloak1: "#1f2858", cloak2: "#28336a", cloak3: "#36447e", rim: "#b4ceff", hoodIn: "#1b2556",
  bone: "#aab7d0", boneS: "#66769f", eye: "#f6f2c4",
  tile: "#b05c40", tileN: "#75597a", white: "#eef0ea", whiteN: "#b4c4e6", whiteS: "#7f93c6", warm: "#ffb85a", warmHi: "#ffe6a8", flame: "#fff1b8",
  wood: "#7a5234", woodS: "#4d3220", woodL: "#a2744c", iron: "#2c2f44", brass: "#d6a94a",
  skin: "#eab892", skinS: "#c98e6c", hair: "#231a2a", hairL: "#4a3654", night: "#f4efe6", nightS: "#cfc6d6", thread: "#c8475c",
  skinA: "#d9a57c", skinAS: "#a8744f", black: "#23202e", blackL: "#3a3648", grey: "#b9b6bd", greyS: "#8a8794",
  quilt: "#b9463f", quiltS: "#8c2f33", quiltL: "#e0a04a", sheet: "#f1ece0", coco: "#6e4a2e", cocoS: "#3f2818", cocoL: "#a17a4e",
};
const SKINS = {
  coco: { skin: "#909dbf", shade: "#5c6a94", nail: "#dfe6f0", ink: "#1a1c38" },
  lucia: { skin: C.skin, shade: C.skinS, nail: "#f8dccb", ink: "#3a2030" },
  abuela: { skin: C.skinA, shade: C.skinAS, nail: "#f0d4bc", ink: "#3a2030" },
};
export function defs() {
  return `<defs>
  <linearGradient id="co-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky0}"/><stop offset="0.42" stop-color="${C.sky1}"/><stop offset="0.8" stop-color="${C.sky2}"/><stop offset="1" stop-color="${C.sky3}"/></linearGradient>
  <linearGradient id="co-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa6d8"/><stop offset="0.55" stop-color="#f3c9b0"/><stop offset="1" stop-color="#ffe2a0"/></linearGradient>
  <radialGradient id="co-vig" cx="0.5" cy="0.5" r="0.8"><stop offset="0.55" stop-color="#0c1030" stop-opacity="0"/><stop offset="1" stop-color="#0c1030" stop-opacity="0.55"/></radialGradient>
  <filter id="co-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="co-smoke" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>
  <filter id="co-soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="co-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.6 -0.45"/></filter>
</defs>`;
}
// vignette + paper grain over the finished frame
export const finish = (vig = 0.7) => `<rect width="${W}" height="${H}" fill="url(#co-vig)" opacity="${op(vig)}"/><rect width="${W}" height="${H}" filter="url(#co-grain)" opacity="0.1" style="mix-blend-mode:overlay"/>`;
// camera move for the 2D sets: (x, y) lands on the frame centre, z = zoom
export const view = (svg, v = {}) => `<g transform="translate(${W / 2},${H / 2}) rotate(${n(v.rot || 0)}) scale(${(v.z ?? 1).toFixed(4)}) translate(${n(-(v.x ?? W / 2))},${n(-(v.y ?? H / 2))})">${svg}</g>`;

// ================================================================= hands + arms
// a jointed chain: heading a0 (deg, 0 = up, clockwise +), a bend before each bone
function chain(x, y, a0, lens, bends) { const pts = [{ x, y, a: a0 }]; let a = a0; lens.forEach((l, i) => { a += bends[i]; const q = pts[pts.length - 1]; pts.push({ x: q.x + Math.sin(a * D) * l, y: q.y - Math.cos(a * D) * l, a }); }); return pts; }
function fingerSvg(pts, w, K, nail, age) {
  const m = pts.length - 1, wd = (i) => w * (1 - 0.15 * i); let s = "";
  for (let i = 0; i < m; i++) s += seg(pts[i], pts[i + 1], wd(i) + 3.4, K.ink);
  for (let i = 1; i < m; i++) s += circ(pts[i], wd(i) * 0.6 + 1.7, K.ink);
  for (let i = 0; i < m; i++) s += seg(pts[i], pts[i + 1], wd(i), K.skin);
  for (let i = 0; i < m; i++) s += circ(pts[i], wd(i) * (i ? 0.6 : 0.64), K.skin);
  for (let i = 0; i < m; i++) {                                                       // a shaded side + knuckle creases
    const a = pts[i + 1].a * D, nx = Math.cos(a), ny = Math.sin(a), o = wd(i) * 0.3;
    s += seg(V(pts[i].x + nx * o, pts[i].y + ny * o), V(pts[i + 1].x + nx * o, pts[i + 1].y + ny * o), wd(i) * 0.26, K.shade, `opacity="0.55"`);
    const h = wd(i) * 0.36;
    s += `<path transform="translate(${pt(pts[i])}) rotate(${n(pts[i + 1].a)})" d="M${n(-h)},0 Q0,${n(-h * 0.7)} ${n(h)},0${age ? ` M${n(-h * 0.7)},${n(-h * 0.7)} Q0,${n(-h * 1.3)} ${n(h * 0.7)},${n(-h * 0.7)}` : ""}" stroke="${K.shade}" stroke-width="1.15" fill="none" stroke-linecap="round"/>`;
  }
  const tip = pts[m], nw = wd(m - 1) * 0.34, nh = wd(m - 1) * 0.5, ex = nail * 12;
  s += `<path transform="translate(${pt(tip)}) rotate(${n(tip.a)})" d="M${n(-nw)},${n(nh * 0.5)} Q${n(-nw * 1.05)},${n(-nh)} 0,${n(-nh - ex)} Q${n(nw * 1.05)},${n(-nh)} ${n(nw)},${n(nh * 0.5)} Q0,${n(nh * 0.9)} ${n(-nw)},${n(nh * 0.5)} Z" fill="${K.nail}" stroke="${K.ink}" stroke-width="0.9" stroke-linejoin="round"/>`;
  return s;
}
export function hand(o = {}) {
  const K = { ...(SKINS[o.who] || SKINS.lucia) }; if (o.skin) K.skin = o.skin; if (o.shade) K.shade = o.shade;
  const len = o.len ?? 1, th = o.thick ?? 1, spread = o.spread ?? 1, nail = o.nail ?? (o.who === "coco" ? 0.55 : 0.05), age = o.age ?? (o.who === "abuela" ? 1 : 0);
  const arr = (v, d) => Array.isArray(v) ? v : [0, 1, 2, 3].map(() => v ?? d), curl = arr(o.curl, 0.12), lift = arr(o.lift, 0), bd = o.bend ?? 1, claw = o.claw ?? 0;
  const bx = [-23, -8, 8, 22], by = [-57, -63, -62, -55], fl = [0.92, 1, 0.95, 0.76], ba = [-13, -4, 5, 15];
  let s = "";
  // thumb (behind the palm)
  const tc = o.tcurl ?? 0.2, tp = chain(-22, -18, -(38 + 34 * (o.thumb ?? 0.5)), [27 * len ** 0.7, 21 * len ** 0.7], [tc * 35, tc * 55]);
  s += fingerSvg(tp, 14 * th, K, nail, age);
  // palm: back of the hand, tendons to each knuckle
  s += `<path d="M-19,4 Q-29,-20 -31,-44 Q-31,-58 -23,-61 L22,-59 Q31,-52 29,-36 Q27,-14 18,4 Q0,9 -19,4 Z" fill="${K.skin}" stroke="${K.ink}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M14,2 Q24,-18 25,-40 Q26,-52 21,-57 L12,-57 Q17,-30 9,3 Z" fill="${K.shade}" opacity="0.4"/>`;
  for (let i = 0; i < 4; i++) s += stroke(`M${bx[i] * 0.9},${by[i] + 12} Q${bx[i] * 0.6},-30 ${bx[i] * 0.3},-6`, K.shade, 1.3, `opacity="${age ? 0.75 : o.who === "coco" ? 0.22 : 0.4}"`);
  if (age) s += stroke("M-20,-36 Q-10,-30 -6,-18 Q-2,-10 -8,-2 M6,-44 Q12,-30 8,-16", "#8f7f9a", 1.6, `opacity="0.5"`) + ell(-12, -22, 2.2, 1.6, K.shade, `opacity="0.5"`) + ell(12, -30, 1.8, 1.4, K.shade, `opacity="0.5"`);
  // four fingers, each three bones
  for (const i of [3, 2, 0, 1]) {
    const sg = Math.sign(ba[i]), dirI = claw ? -sg * (i === 1 || i === 2 ? 0.55 : 1) : bd, li = lift[i], c = curl[i] * (1 - 0.55 * li);
    const a0 = ba[i] * spread + (claw ? sg * li * 9 : -bd * li * 14);
    const fp = chain(bx[i], by[i], a0, [30, 21, 16].map((v) => v * fl[i] * len), [c * 55 * dirI, c * 80 * dirI, c * 55 * dirI]);
    s += fingerSvg(fp, (i === 3 ? 10 : 11.6) * th, K, nail, age);
    s += stroke(`M${bx[i] - 4.5},${by[i] + 5} Q${bx[i]},${by[i] + 1} ${bx[i] + 4.5},${by[i] + 5}`, K.shade, 1.3);                    // the big knuckle
  }
  return `<g transform="scale(${o.side ?? 1},1)">${s}</g>`;
}
// where the fingertips are (same maths as hand(), local hand units, side applied): [index..little] + the thumb tip
export function handTips(o = {}) {
  const len = o.len ?? 1, spread = o.spread ?? 1, arr = (v, d) => Array.isArray(v) ? v : [0, 1, 2, 3].map(() => v ?? d), curl = arr(o.curl, 0.12), lift = arr(o.lift, 0), bd = o.bend ?? 1, claw = o.claw ?? 0;
  const bx = [-23, -8, 8, 22], by = [-57, -63, -62, -55], fl = [0.92, 1, 0.95, 0.76], ba = [-13, -4, 5, 15], sd = o.side ?? 1, out = [];
  for (let i = 0; i < 4; i++) {
    const sg = Math.sign(ba[i]), dirI = claw ? -sg * (i === 1 || i === 2 ? 0.55 : 1) : bd, li = lift[i], c = curl[i] * (1 - 0.55 * li), a0 = ba[i] * spread + (claw ? sg * li * 9 : -bd * li * 14);
    const q = chain(bx[i], by[i], a0, [30, 21, 16].map((v) => v * fl[i] * len), [c * 55 * dirI, c * 80 * dirI, c * 55 * dirI]).pop(); out.push(V(q.x * sd, q.y));
  }
  const tc = o.tcurl ?? 0.2, tq = chain(-22, -18, -(38 + 34 * (o.thumb ?? 0.5)), [27 * len ** 0.7, 21 * len ** 0.7], [tc * 35, tc * 55]).pop(); out.push(V(tq.x * sd, tq.y));
  return out;
}
// the same for an arm(): tips in the frame the arm's wrist is given in
export function armTips(o = {}) {
  const r = o.root && o.root.x != null ? o.root : rootPoint(o.root, W, H), w = o.wrist, bend = o.bend ?? 0.2, s = o.s ?? 1, dx = w.x - r.x, dy = w.y - r.y, c = V((r.x + w.x) / 2 - dy * bend, (r.y + w.y) / 2 + dx * bend), tx = w.x - c.x, ty = w.y - c.y, l = Math.hypot(tx, ty) || 1;
  const ang = (Math.atan2(tx / l, -ty / l) / D + (o.rot || 0)) * D, ca = Math.cos(ang), sa = Math.sin(ang);
  return handTips(o.hand).map((q) => V(w.x + (q.x * ca - q.y * sa) * s, w.y + (q.x * sa + q.y * ca) * s));
}
// sleeve + bare wrist + hand, ONE group: the hand cannot exist without its arm
export function arm(o = {}) {
  const r = o.root && o.root.x != null ? o.root : rootPoint(o.root, W, H), w = o.wrist, s = o.s ?? 1, bend = o.bend ?? 0.2, seed = o.seed ?? 1, t = o.t ?? 0;
  const dx = w.x - r.x, dy = w.y - r.y, c = V((r.x + w.x) / 2 - dy * bend, (r.y + w.y) / 2 + dx * bend);
  const B = (u) => V((1 - u) ** 2 * r.x + 2 * u * (1 - u) * c.x + u * u * w.x, (1 - u) ** 2 * r.y + 2 * u * (1 - u) * c.y + u * u * w.y);
  const T = (u) => { const x = (1 - u) * (c.x - r.x) + u * (w.x - c.x), y = (1 - u) * (c.y - r.y) + u * (w.y - c.y), l = Math.hypot(x, y) || 1; return V(x / l, y / l); };
  const K = SKINS[o.hand?.who] || SKINS.lucia, w0 = o.w0 ?? 64 * s, w1 = o.w1 ?? 46 * s, uE = 1 - (o.bare ?? 0.22), sl = o.sleeve ?? C.cloak2, slS = mix(sl, "#0a0c22", 0.45), ink = o.ink ?? INK, lw = Math.max(0.3, 2.6 * s);
  let g = "";
  const bp = [0, 1, 2, 3, 4].map((i) => B(lerp(Math.max(0, uE - 0.1), 1, i / 4))), bd = "M" + bp.map(pt).join(" L");   // bare forearm + wrist
  g += stroke(bd, K.ink, 27 * s + 2 * lw) + stroke(bd, K.skin, 27 * s) + circ(B(0.97), 15.5 * s, K.skin) + stroke(`M${pt(B(0.9))} L${pt(B(0.99))}`, K.shade, 5 * s, `opacity="0.5"`);
  const N = 9, Lp = [], Rp = [];
  for (let i = 0; i <= N; i++) { const u = i / N * uE, q = B(u), tt = T(u), wd = lerp(w0, w1, i / N) * (1 + 0.07 * Math.sin(i * 2.1 + seed)) / 2; Lp.push(V(q.x - tt.y * wd, q.y + tt.x * wd)); Rp.push(V(q.x + tt.y * wd, q.y - tt.x * wd)); }
  const te = T(uE), end = [];
  if (o.cuff === "rag") for (let i = 1; i < 8; i++) { const q = lp(Lp[N], Rp[N], i / 8), e = i % 2 ? (0.25 + 0.5 * hash(seed + i * 3.7)) * w1 : 0, sw = i % 2 ? Math.sin(t * 1.5 + i + seed) * w1 * 0.07 : 0; end.push(V(q.x + te.x * e - te.y * sw, q.y + te.y * e + te.x * sw)); }
  if (r.body !== false && o.root && o.root.x != null) g += circ(r, w0 / 2, sl, `stroke="${ink}" stroke-width="${n(lw)}"`);
  g += `<path d="M${Lp.map(pt).join(" L")} L${end.map(pt).join(" L")}${end.length ? " L" : ""}${Rp.slice().reverse().map(pt).join(" L")} Z" fill="${sl}" stroke="${ink}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;
  for (const u of [0.3, 0.48, 0.62, 0.8]) { const i = Math.round(u * N), a = lp(Lp[i], Rp[i], 0.12), b = lp(Lp[Math.min(N, i + 1)], Rp[Math.min(N, i + 1)], 0.7 + 0.2 * hash(seed + u)); g += stroke(`M${pt(a)} Q${pt(lp(a, b, 0.5))} ${pt(b)}`, slS, lw * 1.2, `opacity="0.7"`); }
  if (o.cuff === "lace") { for (let i = 0; i <= 5; i++) g += circ(lp(Lp[N], Rp[N], i / 5), w1 * 0.13, "#fbf8f0", `stroke="${ink}" stroke-width="${n(lw * 0.5)}"`); g += seg(Lp[N - 1], Rp[N - 1], w1 * 0.09, C.thread, `opacity="0.8"`); }
  if (o.cuff === "band") g += seg(lp(Lp[N], Rp[N], 0.04), lp(Rp[N], Lp[N], 0.04), w1 * 0.2, mix(sl, "#ffffff", 0.14));
  const te1 = T(1), ang = Math.atan2(te1.x, -te1.y) / D + (o.rot || 0);
  g += `<g transform="translate(${pt(w)}) rotate(${n(ang)}) scale(${s.toFixed(4)})">${hand(o.hand)}</g>`;
  return `<g>${g}</g>`;
}

// ================================================================= El Coco
const CP = {   // cm, facing +x: hip, shoulder, head centre; half widths [hem, hip, shoulder]; head tilt; wrists A (near) + B
  stand: { hip: [0, -100], sh: [5, -186], head: [13, -212], w: [38, 28, 23], tilt: 0, A: [30, -96, 150], B: [-6, -92, 175] },
  walk: { hip: [6, -98], sh: [24, -180], head: [38, -203], w: [44, 29, 23], tilt: 10, A: [50, -100, 140], B: [0, -94, 170] },
  crouch: { hip: [-6, -44], sh: [16, -90], head: [42, -106], w: [40, 36, 26], tilt: 8, A: [58, -6, 170], B: [64, -84, 60] },
  lean: { hip: [0, -100], sh: [34, -160], head: [62, -146], w: [40, 29, 23], tilt: 52, A: [84, -72, 150], B: [28, -74, 170] },
  hang: { hip: [0, 52], sh: [3, 104], head: [8, 132], w: [17, 25, 24], tilt: 0, A: [34, 150, 175], B: [-28, 60, 10] },
};
function hoodSvg(st, t, hang) {
  const turn = clamp(st.turn ?? 0), sway = st.sway ?? 1, fl = Math.sin(t * 1.3) * 1.6 * sway, rv = clamp(st.reveal ?? 0.25), g = clamp(st.glint ?? 1), talk = clamp(st.talk || 0), sn = clamp(st.sniff || 0) * (0.5 + 0.5 * Math.sin(t * 9));
  const out = lerpPts([[-11, 15], [-17, 3], [-15, -11], [-12 - fl, -25], [1, -19], [11, -13], [15, 0], [10, 14], [0, 18]], [[-13, 15], [-17.5, 2], [-14, -12], [-5 - fl, -26], [5, -19], [14, -12], [17.5, 2], [13, 15], [0, 19]], turn);
  const o = V(lerp(7.4, 0, turn), lerp(1.5, 2.6, turn)), rx = lerp(6.6, 11, turn), ry = lerp(12, 13.6, turn);
  // a moon rim along the moon side of the hood (blue separation from the dark cloak behind it), then the hood itself
  let s = `<path d="${blob(out)}" fill="${C.rim}" stroke="${C.rim}" stroke-width="1.1" opacity="0.5" transform="translate(${n(-0.9)},${n(-0.6)})"/>`;
  s += `<path d="${blob(out)}" fill="${C.cloak1}" stroke="${INK}" stroke-width="0.5" transform="translate(0.35,0.3)"/>`;
  s += `<path d="${blob(out.map((q) => V(q.x * 0.97 - 0.9, q.y * 0.97 + 0.7)))}" fill="${C.cloak2}"/>`;
  s += stroke(`M${pt(out[3])} Q${n(-4)},-10 ${n(o.x - rx * 0.6)},${n(o.y - ry * 0.9)} M${pt(out[3])} Q-12,-6 -11,8 M${pt(lp(out[3], out[4], 0.5))} Q${n(o.x + 2)},-17 ${n(o.x + rx * 0.5)},${n(o.y - ry * 0.95)}`, C.cloak0, 0.6, `opacity="0.8"`);
  s += stroke(`M${pt(out[2])} Q-9,-4 -9,10`, C.cloak3, 0.35, `stroke-dasharray="1 0.9" opacity="0.8"`);                                         // a mended seam
  s += `<path d="M-13,-2 l5,1.2 l-0.8,5.2 l-4.6,-1 Z" fill="${C.cloak3}" opacity="0.7"/>` + stroke("M-13,-2 l5,1.2 l-0.8,5.2 l-4.6,-1 Z", C.cloak0, 0.25, `stroke-dasharray="0.8 0.7"`);
  // the opening: thick frayed rim, the dark inside
  s += ell(o.x, o.y, rx + 1.5, ry + 1.5, C.cloak3, `stroke="${INK}" stroke-width="0.4"`) + ell(o.x, o.y, rx + 0.6, ry + 0.6, "none", `stroke="${C.cloak0}" stroke-width="0.3" stroke-dasharray="0.9 0.8"`);
  s += ell(o.x, o.y, rx, ry, C.hoodIn);
  // the ear that listens (front side of the hood)
  const earK = (st.ear ?? 0) * clamp(1 - (turn - 0.4) / 0.2);   // the ear folds away into the hood as the face turns to us (no pale fleck at the rim)
  if (earK > 0.02) { const e = earK, ex = lerp(o.x + rx * 0.2, o.x + rx + 1.2, turn), sx = turn > 0.5 ? 1 : 0.6; s += `<g transform="translate(${n(ex)},${n(o.y - 1)}) scale(${n(sx * e * 0.62)},${n(e * 0.62)})"><path d="M-1,7 Q-2.5,0 0.5,-6 Q3,-13 7.5,-17 Q6.5,-8 4.5,-1 Q3.5,5 1.5,8 Z" fill="${C.bone}" stroke="${INK}" stroke-width="0.4" stroke-linejoin="round"/><path d="M1,4 Q1,-3 4.8,-11" stroke="${C.boneS}" stroke-width="0.8" fill="none" stroke-linecap="round"/></g>`; }
  // the long pale face: gaunt and human (long jaw, thin long nose, sunken cheeks, a thin lipless mouth), never a beak
  const f = lerpPts([[-3, -5], [2.5, -6], [5, -2], [6.4, 1.8], [5, 4.8], [4.8, 9], [4.2, 15.5], [1.5, 17], [-1.5, 13], [-3, 7], [-3.6, 1]], [[-5.6, -5], [5.6, -5], [6.3, 0.5], [5.5, 6], [4.4, 11.5], [2.9, 16], [0, 17.4 + talk * 1.2], [-2.9, 16], [-4.4, 11.5], [-5.5, 6], [-6.3, 0.5]], turn).map((q) => V(q.x + o.x, q.y + o.y));
  s += `<path d="${blob(f)}" fill="${C.bone}" stroke="${INK}" stroke-width="0.4"/>`;
  const fx = (x) => o.x + lerp(x * 0.35 + 2.2, x, turn), cheek = (sx, a) => `<path d="M${n(fx(sx * 4.9))},${n(o.y + 3.6)} Q${n(fx(sx * 2.5))},${n(o.y + 7.5)} ${n(fx(sx * 3.3))},${n(o.y + 12.6)} Q${n(fx(sx * 5))},${n(o.y + 8.5)} ${n(fx(sx * 4.9))},${n(o.y + 3.6)} Z" fill="${C.boneS}" opacity="${op(a)}"/>`;
  s += cheek(-1, 0.6) + (turn > 0.4 ? cheek(1, (turn - 0.4) * 0.9) : "");
  for (const sx of turn > 0.4 ? [-1, 1] : [1]) s += ell(fx(sx * 2.8), o.y - 1.5, 2.3, 1.7, C.boneS, `opacity="0.55"`);                                   // sunken sockets
  const nx = o.x + lerp(5.4, 0, turn), ny = o.y + lerp(4, 6.2, turn), snf = sn * 0.3;                                                                   // thin long nose: bridge, small tip, two nostrils
  s += stroke(`M${n(nx - lerp(1.2, 0.55, turn))},${n(o.y - 2.2)} Q${n(nx - lerp(0.2, 0.75, turn))},${n(o.y + 2)} ${n(nx - lerp(0, 0.9, turn))},${n(ny - 0.4 - snf)}`, C.boneS, 0.45) + (turn > 0.5 ? stroke(`M${n(nx + 0.55)},${n(o.y - 2.2)} Q${n(nx + 0.75)},${n(o.y + 2)} ${n(nx + 0.9)},${n(ny - 0.4 - snf)}`, C.boneS, 0.35, `opacity="0.7"`) : "");
  s += stroke(`M${n(nx - 1.15)},${n(ny - 0.3 - snf)} Q${n(nx)},${n(ny + 1.1 - snf)} ${n(nx + lerp(0.2, 1.15, turn))},${n(ny - 0.3 - snf)}`, "#3a3a5c", 0.4);
  for (const sx of turn > 0.4 ? [-1, 1] : [-1]) s += ell(nx + sx * 0.6, ny + 0.1 - snf, 0.3 * (1 + sn * 0.6), 0.2 * (1 + sn * 0.6), "#2a2440");
  const mo = V(o.x + lerp(3.6, 0, turn), o.y + lerp(8.6, 10.4, turn)), mw = lerp(1.8, 2.9, turn);                                                        // lipless mouth, opens a little
  s += talk > 0.08 ? `<path d="M${n(mo.x - mw)},${n(mo.y)} Q${n(mo.x)},${n(mo.y - 0.3)} ${n(mo.x + mw)},${n(mo.y)} Q${n(mo.x)},${n(mo.y + 0.5 + talk * 2.2)} ${n(mo.x - mw)},${n(mo.y)} Z" fill="#1a1226" stroke="${INK}" stroke-width="0.25"/>`
    : stroke(`M${n(mo.x - mw)},${n(mo.y + 0.25)} Q${n(mo.x)},${n(mo.y - 0.25)} ${n(mo.x + mw)},${n(mo.y + 0.25)}`, "#2a2440", 0.42);
  s += stroke(`M${n(mo.x - mw - 0.5)},${n(mo.y - 0.5)} l-0.5,1.2${turn > 0.4 ? ` M${n(mo.x + mw + 0.5)},${n(mo.y - 0.5)} l0.5,1.2` : ""} M${n(mo.x - 0.9)},${n(mo.y + 2.6)} q0.9,0.5 1.8,0`, C.boneS, 0.3);
  // the hood's shadow: only the jaw is out; two eyes glint in the dark
  const ys = lerp(ry * 0.25, -ry * 0.55, rv), xr = rx * Math.sqrt(Math.max(0, 1 - (ys / ry) ** 2));
  s += `<path d="M${n(o.x - xr)},${n(o.y + ys)} A${n(rx)},${n(ry)} 0 ${ys > 0 ? 1 : 0} 1 ${n(o.x + xr)},${n(o.y + ys)} Q${n(o.x)},${n(o.y + ys + 3.2)} ${n(o.x - xr)},${n(o.y + ys)} Z" fill="${C.hoodIn}" opacity="0.96"/>`;
  s += `<path d="M${n(o.x - xr)},${n(o.y + ys)} Q${n(o.x)},${n(o.y + ys + 8)} ${n(o.x + xr)},${n(o.y + ys)} Z" fill="${C.hoodIn}" opacity="0.4"/>`;
  const ey = [[lerp(2.8, 2.7, turn), lerp(-2.2, -1.6, turn), 1], [lerp(5.4, -2.7, turn), lerp(-2.5, -1.6, turn), lerp(0.55, 1, turn)]], bl = 1 - clamp(st.blink || 0);
  ey.forEach(([x, y, k], i) => { const rot = (i ? 1 : -1) * lerp(-4, 14, turn), tf = `transform="rotate(${n(rot)},${n(o.x + x)},${n(o.y + y)})"`; s += circ(V(o.x + x, o.y + y), 2.6 * k, C.eye, `opacity="${op(0.2 * g * bl)}" ${SCR}`) + ell(o.x + x, o.y + y, 1.5 * k, 0.78 * k * bl * (0.6 + 0.4 * g), C.eye, `opacity="${op(0.3 + 0.7 * g)}" ${tf}`) + ell(o.x + x + 0.1, o.y + y, 0.2 * k, 0.5 * k * bl, "#1a1226", tf); });
  return s;
}
const blendPose = (a, b, m) => Array.isArray(a) ? a.map((v, i) => blendPose(v, b[i], m)) : typeof a === "number" ? lerp(a, b, m) : a;
export function coco(p, st = {}, t = 0) {
  const k = p.s / 100, dir = st.dir ?? 1, pose = st.pose || "stand", A = st.poseB ? Object.fromEntries(Object.keys(CP[pose]).map((q) => [q, blendPose(CP[pose][q], CP[st.poseB][q], clamp(st.mix ?? 0))])) : CP[pose], hang = pose === "hang", sway = st.sway ?? 1, br = Math.sin(t * 1.7) * (st.breathe ?? 1);
  const wk = st.walk != null ? Math.sin(st.walk * TAU) : 0, gy = hang ? 1 : -1;
  const ws = st.walk != null ? wk : 0, hip = V(A.hip[0] + ws * 4.2, A.hip[1] + (hang ? 0 : -Math.abs(wk) * 3)), sh = V(A.sh[0] - ws * 3.4, A.sh[1] + gy * br * 1.1 - (hang ? 0 : Math.abs(wk) * 4.2)), hd = V(A.head[0] - ws * 2.8 + (st.headX || 0), A.head[1] + gy * br * 1.5 + (st.headY || 0) - (hang ? 0 : Math.abs(wk) * 4.2));   // a walk: the weight passes hip to hip, the shoulders answer the other way
  const scr = (l) => V(p.x + l.x * k * dir, p.y + l.y * k), loc = (q) => V((q.x - p.x) / (k * dir), (q.y - p.y) / k);
  const w = A.w.map((v, i) => v * (i ? 1 + 0.02 * br : 1));
  const unit = (a, b) => { const x = b.x - a.x, y = b.y - a.y, l = Math.hypot(x, y) || 1; return V(x / l, y / l); };
  const sp = (f) => { const up = f < 0.5, u = up ? f / 0.5 : (f - 0.5) / 0.5, a = up ? sh : hip, b = up ? hip : V(0, 0), tg = unit(a, b); return { c: lp(a, b, u), w: up ? lerp(w[2], w[1], u) : lerp(w[1], w[0], u), nr: V(-tg.y, tg.x) }; };
  const side = (f, sgn, kw = 1) => { const q = sp(f); return V(q.c.x + q.nr.x * q.w * sgn * kw, q.c.y + q.nr.y * q.w * sgn * kw); };
  const up = unit(hip, sh), cap = V(sh.x + up.x * w[2] * 0.75, sh.y + up.y * w[2] * 0.75);
  const body = [V(-w[0], 0), side(0.75, hang ? -1 : 1), side(0.5, hang ? -1 : 1), side(0.2, hang ? -1 : 1), side(0, hang ? -1 : 1), cap, side(0, hang ? 1 : -1), side(0.2, hang ? 1 : -1), side(0.5, hang ? 1 : -1), side(0.75, hang ? 1 : -1), V(w[0], 0), V(0, hang ? -4 : 5)];
  const bd = blob(body);
  let s = "";
  const mkArm = (key, shp, seed) => {
    const a = st[key] || {}, wl = a.x != null ? loc(a) : V(A[key][0] + (key === "A" ? wk * 4 : -wk * 4), A[key][1] + (key === "A" ? wk * 9 : -wk * 9));
    const ao = { root: { x: shp.x, y: shp.y }, wrist: wl, s: 0.2, w0: 15, w1: 10.5, bare: a.bare ?? 0.26, bend: a.bend ?? (key === "A" ? 0.18 : -0.14), sleeve: key === "A" ? C.cloak2 : C.cloak1, cuff: "rag", seed, t, ink: INK, rot: a.rot ?? 0, hand: { who: "coco", len: 1.75, thick: 1.85, curl: 0.25, spread: 1.1, ...(a.hand || {}) } };
    let sv = arm(ao).replace(/stroke-width="0\.4"/g, 'stroke-width="0.45"');
    // a: shadow { dx, dy, op } = the same arm blacked out, offset and softened, under it (a contact shadow tight to the fingertips)
    if (a.shadow) sv = `<g opacity="${op(a.shadow.op ?? 0.4)}" filter="url(#co-smoke)" transform="translate(${n(a.shadow.dx ?? 1.2)},${n(a.shadow.dy ?? -0.8)})"><g style="filter:brightness(0)">${sv}</g></g>` + sv;
    return { svg: sv, w: wl, tips: armTips(ao), tips0: armTips({ ...ao, hand: { ...ao.hand, lift: [0, 0, 0, 0] } }) };
  };
  const aA = mkArm("A", V(sh.x + 5, sh.y + 6 * -gy), 11), aB = mkArm("B", V(sh.x - 5, sh.y + 7 * -gy), 23);
  const behindB = st.B?.front ? false : pose !== "crouch" && pose !== "hang";
  if (behindB) s += aB.svg;
  // the hem: rag tails that move like smoke (they fall with gravity; when he hangs they drift down past his head)
  const hc = hang ? V(sh.x, sh.y - 6) : V(0, -2), hw = hang ? w[2] * 1.5 : w[0] * 1.12, drift = (st.drift ?? 0) + (st.walk != null ? -6 - 5 * Math.abs(wk) : 0);
  let hem = "", smoke = "";
  let feet = "";
  if (st.walk != null && !hang) for (const sg of [-1, 1]) { const a = st.walk * TAU + (sg > 0 ? 0 : Math.PI), fx = sg * 10 + Math.sin(a) * 12, lift = Math.max(0, Math.cos(a)) * 6, fy = 13;   // alternating steps: the planted foot carries the weight (dark contact shadow, the hem drags), the other one swings forward and up
    feet += ell(fx + 2, fy + 5, 10 - lift * 0.5, 2.6 - lift * 0.2, "#0c1030", `opacity="${(0.55 * (1 - lift / 7)).toFixed(2)}"`) + `<path d="M${n(fx - 6)},${n(fy - lift)} q6,-6 13,-2 q3,3 -0.6,5 l-12.4,0 Z" fill="${C.bone}" stroke="${INK}" stroke-width="0.4"/>` + (lift < 0.5 ? ell(fx + 8, fy + 5.6, 5 + 3 * (1 - lift * 2), 1.2, "#d8cdb0", `opacity="0.22"`) : ""); }
  for (let i = 0; i < 21; i++) {
    const x = hc.x + lerp(-hw, hw, i / 20), L = (hang ? 20 : 10) + 24 * hash(i * 3.3 + 2) - (st.walk != null ? 17 * Math.max(0, Math.sin(st.walk * TAU + (i < 10 ? 0 : Math.PI))) : 0), ph = t * 1.15 + i * 0.9, tx = x + jit(i * 5.1, 6) + Math.sin(ph) * 4.5 * sway + drift, hw2 = 2.2 + 1.8 * hash(i + 40);
    hem += `<path d="M${n(x - hw2)},${n(hc.y - 6)} Q${n(x - hw2 * 0.5 + Math.sin(ph + 1) * 2 * sway)},${n(hc.y + L * 0.55)} ${n(tx)},${n(hc.y + L)} Q${n(x + hw2 * 0.9 + Math.sin(ph + 1) * 2 * sway)},${n(hc.y + L * 0.5)} ${n(x + hw2)},${n(hc.y - 6)} Z" fill="${i % 3 ? C.cloak1 : C.cloak2}" stroke="${INK}" stroke-width="0.3"/>`;
    const L2 = L * 1.7, tx2 = x + jit(i * 5.1, 9) + Math.sin(ph * 0.8 + 2) * 9 * sway + drift * 1.8;
    smoke += `<path d="M${n(x - hw2 * 0.8)},${n(hc.y)} Q${n(x - 4 + Math.sin(ph) * 5 * sway)},${n(hc.y + L2 * 0.6)} ${n(tx2)},${n(hc.y + L2)} Q${n(x + 5 + Math.sin(ph) * 5 * sway)},${n(hc.y + L2 * 0.5)} ${n(x + hw2 * 0.8)},${n(hc.y)} Z" fill="${C.cloak1}" opacity="${op((st.walk != null ? 0.16 : 0.3) * (st.smoke ?? 1))}"/>`;
  }
  s += ((st.smoke ?? 1) > 0 ? `<g filter="url(#co-smoke)">${smoke}</g>` : "") + hem + feet;
  // the body: one shapeless mound, moon rim on one side
  const rs = (st.rimSide ?? 1) * dir;
  s += `<path d="${bd}" fill="${C.rim}" stroke="${C.rim}" stroke-width="1.5" opacity="${op(st.rim ?? 0.9)}"/><path d="${bd}" fill="${C.cloak1}" stroke="${INK}" stroke-width="0.5" transform="translate(${n(-rs * 1.5)},0.9)"/>`;
  // layered rags, top layer last
  const layer = (f0, f1, col, j, kw = 1.1) => {
    const a = sp(f0), b = sp(f1), m = 7, pts = [V(a.c.x - a.nr.x * a.w * kw, a.c.y - a.nr.y * a.w * kw), V(a.c.x + a.nr.x * a.w * kw, a.c.y + a.nr.y * a.w * kw)];
    for (let i = 0; i <= 2 * m; i++) { const u = lerp(1, -1, i / (2 * m)), odd = i % 2, tooth = odd ? 5 + 7 * hash(j * 17 + i) : 0; pts.push(V(b.c.x + b.nr.x * b.w * kw * u + (odd ? Math.sin(t * 1.3 + j * 1.7 + i * 0.6) * 1.8 * sway : 0), b.c.y + b.nr.y * b.w * kw * u + tooth)); }
    let r = `<path d="M${pts.map(pt).join(" L")} Z" fill="${col}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>`;
    for (let i = 0; i < 5; i++) { const u = jit(j * 9 + i, 0.75), x0 = lerp(a.c.x, b.c.x, 0.25) + lerp(a.nr.x * a.w, b.nr.x * b.w, 0.5) * u, y0 = lerp(a.c.y, b.c.y, 0.25) + lerp(a.nr.y * a.w, b.nr.y * b.w, 0.5) * u; r += stroke(`M${n(x0)},${n(y0)} q${n(jit(i + j, 2))},${n((b.c.y - a.c.y) * 0.3)} ${n(jit(i * 2 + j, 3))},${n((b.c.y - a.c.y) * 0.55)}`, C.cloak0, 0.5, `opacity="0.7"`); }
    return r;
  };
  const cols = [C.cloak1, C.cloak2, C.cloak1, C.cloak3, C.cloak2];
  [[0.62, 0.97], [0.42, 0.78], [0.22, 0.58], [0.04, 0.38]].forEach(([a, b], j) => { s += hang ? layer(1 - b, 1 - a + 0.02, cols[3 - j], 3 - j) : layer(a, b, cols[j], j); });
  // patches + stitches + weave
  for (let i = 0; i < 4; i++) { const q = sp(0.2 + 0.2 * i), x = q.c.x + q.nr.x * q.w * jit(i * 7 + 3, 0.5), y = q.c.y + q.nr.y * q.w * jit(i * 7 + 3, 0.5) + 6, a = jit(i + 9, 20), d = `M-4,-3.4 L4.2,-2.8 L3.6,3.6 L-3.6,3 Z`; s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(a)})"><path d="${d}" fill="${i % 2 ? C.cloak3 : "#343058"}" opacity="0.85"/>${stroke(d, C.rim, 0.28, `stroke-dasharray="0.9 0.8" opacity="0.5"`)}</g>`; }
  for (let i = 0; i < 26; i++) { const q = sp(hash(i * 2.9) * 0.95), u = jit(i * 4.3, 0.8), x = q.c.x + q.nr.x * q.w * u, y = q.c.y + q.nr.y * q.w * u; s += stroke(`M${n(x)},${n(y)} l${n(jit(i, 1.2))},${n(2.5 + 3 * hash(i + 5))}`, i % 4 ? C.cloak0 : C.cloak3, 0.3, `opacity="0.6"`); }
  // the cowl joins shoulders and hood (the head can never come off)
  s += seg(sh, hd, w[2] * 1.5 + 1, INK) + seg(sh, hd, w[2] * 1.5, C.cloak1);
  const mant = [], nrm = V(-up.y, up.x); for (let i = 0; i <= 12; i++) { const u = lerp(-1, 1, i / 12), odd = i % 2; const dd = (odd ? 7 + 5 * hash(i + 60) : 2) + Math.abs(u) * 5 - 4; mant.push(V(sh.x + nrm.x * u * w[2] * 1.25 - up.x * dd, sh.y + nrm.y * u * w[2] * 1.25 - up.y * dd + (odd ? 3 : 0))); }
  s += `<path d="M${n(sh.x - nrm.x * w[2] * 1.2 + up.x * 12)},${n(sh.y - nrm.y * w[2] * 1.2 + up.y * 12)} L${mant.map(pt).join(" L")} L${n(sh.x + nrm.x * w[2] * 1.2 + up.x * 12)},${n(sh.y + nrm.y * w[2] * 1.2 + up.y * 12)} Z" fill="${C.cloak2}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>`;
  if (hang) for (const sx of [-1, 1]) s += `<g transform="translate(${n(sx * 9)},3) rotate(${sx * 8}) scale(0.11)">${hand({ who: "coco", len: 1.3, curl: 0.55, thumb: 0.1, side: sx })}</g>`;   // toes hooked over the eave
  if (!behindB) s += aB.svg;
  s += aA.svg;
  const tilt = A.tilt + (st.tilt || 0) + Math.sin(t * 0.9) * 1.2 * sway + ws * 3;
  s += `<g transform="translate(${pt(hd)}) rotate(${n(tilt)})${hang ? " scale(1,-1)" : ""}${(st.headDir ?? 1) < 0 ? " scale(-1,1)" : ""}">${hoodSvg(st, t, hang)}</g>`;   // headDir -1: the head looks back over the shoulder while the body keeps walking away
  return { svg: `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${(k * dir).toFixed(4)},${k.toFixed(4)})">${s}</g>`, light: "", head: scr(hd), handA: scr(aA.w), handB: scr(aB.w), tipsA: aA.tips.map(scr), tipsB: aB.tips.map(scr), tipsA0: aA.tips0.map(scr), p };
}

// ================================================================= (a) the moonlit rooftops
// whitewash detail: hairline cracks, damp stains, a patch where the plaster fell off the brick
function plaster(x, y, w, h, seed, o = {}) {
  let s = ""; const crack = o.crack ?? "#56689c", stain = o.stain ?? "#7388b8", cnt = o.cnt ?? 5;
  for (let i = 0; i < cnt; i++) { let px = x + hash(seed + i * 3.1) * w, py = y + hash(seed + i * 5.7) * h * 0.8; const pts = [V(px, py)]; for (let j = 0; j < 5; j++) { px += jit(seed + i * 11 + j, w * 0.05); py += (0.03 + 0.05 * hash(seed + i + j * 7)) * h; pts.push(V(px, py)); } s += stroke("M" + pts.map(pt).join(" L"), crack, o.lw ?? 2, `opacity="0.7"`); if (i % 2) s += stroke(`M${pt(pts[2])} l${n(jit(seed + i, w * 0.08))},${n(h * 0.05)}`, crack, (o.lw ?? 2) * 0.7, `opacity="0.6"`); }
  for (let i = 0; i < cnt; i++) s += cut(x + hash(seed + i * 8.3) * w, y + hash(seed + i * 2.9) * h, w * (0.06 + 0.1 * hash(seed + i)), h * (0.03 + 0.05 * hash(seed + i * 4)), seed + i * 13, i % 2 ? stain : (o.light ?? "#ffffff"), `opacity="${i % 2 ? 0.3 : 0.14}"`);
  return s;
}
function bricks(x, y, w, h, seed, col = "#8a5a58") {
  let s = cut(x + w / 2, y + h / 2, w * 0.6, h * 0.6, seed, mix(col, "#2a2f5c", 0.35), "", 10, 0.2);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const bx = x + (i + (r % 2) * 0.5 - 0.2) * w / 3, by = y + r * h / 4; if (hash(seed + r * 5 + i) > 0.25) s += rect(bx + w * 0.03, by + h * 0.03, w / 3 - w * 0.06, h / 4 - h * 0.06, mix(col, "#b87060", hash(seed + r + i * 3)), `rx="2"`); }
  return s;
}
const RC = 11, RR = 9;
const RP = (u, v) => { const x = W / 2 + (u - 0.5) * RC * lerp(112, 168, v); return V(x, 990 + 765 * v ** 1.2 - (x - W / 2) * 0.03); };
export function roofs(t = 0, o = {}) {
  const warm = o.warm ?? 1, mn = o.moon ?? V(830, 330), wsrc = V(330, 1830);
  let back = full("url(#co-sky)");
  for (let i = 0; i < 110; i++) { const x = hash(i * 1.3) * W, y = hash(i * 2.7 + 5) ** 1.3 * 900, r = 1 + hash(i + 99) ** 3 * 3.4, tw = 0.6 + 0.4 * Math.sin(t * (1.5 + hash(i + 3) * 3) + i); back += circ(V(x, y), r, C.star, `opacity="${op((0.3 + 0.6 * hash(i + 7)) * tw)}"`); if (r > 3.2) back += stroke(`M${n(x - r * 3)},${n(y)} h${n(r * 6)} M${n(x)},${n(y - r * 3)} v${n(r * 6)}`, C.star, 0.8, `opacity="${op(0.5 * tw)}"`); }
  back += lightBlobs(mn.x, mn.y, [560, 380, 240, 165], C.moonCol, [0.1, 0.13, 0.16, 0.22], 71);
  back += circ(mn, 118, C.moon) + `<path d="M${n(mn.x - 20)},${n(mn.y - 116)} A118,118 0 0 0 ${n(mn.x - 20)},${n(mn.y + 116)} A150,118 0 0 1 ${n(mn.x - 20)},${n(mn.y - 116)} Z" fill="#cfd6d8" opacity="0.5"/>`;
  for (const [dx, dy, r] of [[-34, -30, 22], [26, 40, 15], [-50, 36, 11], [44, -44, 10], [-6, 8, 9], [58, 6, 7], [-22, 70, 8], [10, -70, 12]]) back += cut(mn.x + dx, mn.y + dy, r, r * 0.9, dx + dy, "#d9d6bc", `opacity="0.75"`, 9, 0.14) + stroke(`M${n(mn.x + dx - r * 0.8)},${n(mn.y + dy + r * 0.3)} Q${n(mn.x + dx)},${n(mn.y + dy + r)} ${n(mn.x + dx + r * 0.8)},${n(mn.y + dy + r * 0.3)}`, "#fffbe6", 1.6, `opacity="0.6"`);
  for (let i = 0; i < 7; i++) { const y = 140 + i * 105 + 30 * hash(i + 9), w = 380 + 300 * hash(i + 4), x = ((hash(i + 13) * 1700 + t * (10 + 7 * hash(i))) % 1900) - 500, d = `M${n(x)},${n(y)} q${n(w * 0.2)},-30 ${n(w * 0.42)},-10 q${n(w * 0.2)},-26 ${n(w * 0.4)},-2 q${n(w * 0.12)},10 ${n(w * 0.18)},18 q${n(-w * 0.5)},14 ${-n(w)},-6 Z`; back += `<path d="${d}" fill="#8fb0e6" opacity="${op(0.22 + 0.2 * hash(i + 2))}"/>` + stroke(`M${n(x + w * 0.2)},${n(y - 14)} q${n(w * 0.12)},-14 ${n(w * 0.24)},-4`, "#e6f0ff", 2.5, `opacity="0.4"`); }
  // far: hills, the white town, the church tower
  const hills = (y, col, amp, sd) => `<path d="M-50,${y} ${Array.from({ length: 12 }, (_, i) => `Q${i * 100 + 50},${n(y - amp * (0.5 + hash(i + sd)))} ${i * 100 + 100},${n(y - amp * 0.3 * hash(i + sd + 31))}`).join(" ")} L1130,1100 L-50,1100 Z" fill="${col}"/>`;
  back += hills(880, "#4f6fb0", 110, 3) + hills(930, "#3f5c9c", 70, 17);
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120 + jit(i * 3, 40), y = 905 + jit(i, 14); back += `<path d="M${n(x)},${y} q-10,-60 0,-110 q10,50 0,110 Z" fill="#27407c"/>`; }   // cypresses
  const house = (x, y, w, h, sd, lit) => {
    let s = rect(x, y - h, w, h, "#a9bde4") + rect(x + w * 0.62, y - h, w * 0.38, h, "#7d95c8") + `<path d="M${n(x - 6)},${n(y - h)} L${n(x + w * 0.2)},${n(y - h - h * 0.22)} L${n(x + w + 6)},${n(y - h - h * 0.1)} L${n(x + w + 6)},${n(y - h + 5)} L${n(x - 6)},${n(y - h + 5)} Z" fill="#6a5886"/>`;
    for (let j = 0; j < 6; j++) s += stroke(`M${n(x + w * j / 6)},${n(y - h - h * (0.2 - 0.02 * j))} v${n(h * 0.2)}`, "#54466e", 1.5, `opacity="0.7"`);
    const wx = x + w * (0.2 + 0.3 * hash(sd)), wy = y - h * (0.5 + 0.2 * hash(sd + 1));
    s += rect(wx, wy, w * 0.14, h * 0.24, lit ? "#ffc46b" : "#33497f") + (lit ? circ(V(wx + w * 0.07, wy + h * 0.12), w * 0.3, C.warm, `opacity="0.25" ${SCR}`) : "");
    return s;
  };
  for (let i = 0; i < 15; i++) { const x = -40 + i * 82 + jit(i * 7, 20), w = 70 + 60 * hash(i + 21), h = 60 + 80 * hash(i * 3 + 2); back += house(x, 985 + jit(i * 2, 12), w, h, i, i % 4 === 1); }
  // the church tower, far right
  { const x = 925, y = 990; back += rect(x, y - 400, 84, 400, "#aabfe6") + rect(x + 54, y - 400, 30, 400, "#7e96ca") + rect(x - 8, y - 410, 100, 14, "#8ea6d6") + rect(x - 8, y - 290, 100, 10, "#8ea6d6");
    for (const ax of [x + 14, x + 48]) back += `<path d="M${ax},${y - 300} v-56 a11,11 0 0 1 22,0 v56 Z" fill="#2f4682"/>` + circ(V(ax + 11, y - 322), 7, "#c9a24a") + stroke(`M${ax + 11},${y - 356} v28`, "#2a2f5c", 2);
    back += `<path d="M${x - 2},${y - 410} Q${x + 42},${y - 500} ${x + 86},${y - 410} Z" fill="#6a5886"/>` + stroke(`M${x + 42},${y - 455} v-52 M${x + 30},${y - 490} h24`, "#2a3a70", 5) + circ(V(x + 42, y - 458), 7, "#2a3a70");
    back += rect(x + 30, y - 220, 16, 30, "#33497f") + plaster(x, y - 400, 84, 380, 91, { cnt: 4, lw: 1.3 }); }
  // a nearer house on the right, a lit window with a shutter
  { const x = 880, y = 1010; back += rect(x, y - 190, 240, 190, "#b7c8ea") + `<path d="M${x - 14},${y - 186} L${x + 40},${y - 236} L1100,${y - 236} L1100,${y - 186} Z" fill="#6f5c88"/>`;
    for (let j = 0; j < 9; j++) back += stroke(`M${x + 40 + j * 26},${y - 236} l-12,50`, "#55476f", 3);
    back += rect(x + 60, y - 140, 58, 84, "#ffcf7a") + stroke(`M${x + 89},${y - 140} v84 M${x + 60},${y - 100} h58`, "#8a5a2c", 4) + rect(x + 120, y - 144, 30, 92, "#4a6a5c", `stroke="${INK}" stroke-width="1.5"`) + lightBlobs(x + 89, y - 98, [130, 70], C.warm, [0.14 * warm, 0.2 * warm], 55) + plaster(x, y - 180, 200, 170, 33, { cnt: 4, lw: 1.5 }); }
  back += rect(0, 880, W, 160, "#9db8e2", `opacity="0.14"`);
  // the roof: curved terracotta tiles, a canal between every two covers; rows drawn from the eave up so each lip overlaps the next
  const base = RP(0, 0), b1 = RP(1, 0), e0 = RP(0, 1.03), e1 = RP(1, 1.03);
  let tiles = poly([base, b1, e1, e0], "#343c70");
  const wf = (q) => clamp(1 - Math.hypot(q.x - wsrc.x, (q.y - wsrc.y) * 1.3) / 780) * warm;
  for (let r = RR - 1; r >= 0; r--) for (let i = 0; i < RC; i++) {
    const id = r * 31 + i * 7, v0 = r / RR, v1 = (r + 1) / RR + 0.022, g = 0.13 / RC, u0 = i / RC + g, u1 = (i + 1) / RC - g;
    const a = RP(u0 + g * 0.3, v0), b = RP(u1 - g * 0.3, v0), c = RP(u1, v1), d = RP(u0, v1), mid = lp(d, c, 0.5), lip = 13 + 12 * v1, wg = wf(mid);
    let col = mix(mix("#7a5c7c", "#8f6470", hash(id)), "#5c5486", hash(id + 3) * 0.6); col = mix(col, "#e58a4c", wg * 0.75);
    const hi = mix(mix(col, "#c4d2f2", 0.42), "#ffd08a", wg * 0.5), lo = mix(col, "#232a58", 0.5);
    const cn = RP(i / RC + 0.5 / RC - 0.5 / RC, v0), cw = RP(i / RC, v1);                         // the canal tile under the left gap
    tiles += poly([RP(i / RC - g, v0), RP(i / RC + g * 1.4, v0), RP(i / RC + g * 1.4, v1), RP(i / RC - g, v1)], mix("#3c4276", "#b8643c", wg * 0.5)) + stroke(`M${pt(lp(cn, cw, 0.96))} q${n(g * 600)},10 ${n(g * 1500)},0`, "#232a58", 3, `opacity="0.7"`);
    tiles += `<path d="M${pt(V(d.x - 2, d.y + 7))} Q${pt(V(mid.x, mid.y + lip + 9))} ${pt(V(c.x + 2, c.y + 7))} L${pt(b)} L${pt(a)} Z" fill="#1d2350" opacity="0.6"/>`;                // the lip's shadow on the tile below
    const body = `M${pt(a)} L${pt(b)} L${pt(c)} Q${pt(V(mid.x, mid.y + lip))} ${pt(d)} Z`;
    tiles += `<path d="${body}" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
    tiles += `<path d="M${pt(lp(a, b, 0.62))} L${pt(lp(a, b, 0.88))} L${pt(lp(d, c, 0.9))} L${pt(lp(d, c, 0.6))} Z" fill="${hi}" opacity="0.8"/>` + `<path d="M${pt(a)} L${pt(lp(a, b, 0.2))} L${pt(lp(d, c, 0.17))} L${pt(d)} Z" fill="${lo}" opacity="0.7"/>`;
    tiles += stroke(`M${pt(V(d.x + 3, d.y - 2))} Q${pt(V(mid.x, mid.y + lip - 5))} ${pt(V(c.x - 3, c.y - 2))}`, mix(hi, "#ffffff", 0.2), 2.4, `opacity="0.75"`);                         // the lit lip edge
    const hh = hash(id + 11), tw = c.x - d.x, thh = d.y - a.y;
    if (hh < 0.2) tiles += `<path d="M${n(d.x + tw * (0.2 + hh * 2))},${n(mid.y + lip * 0.75)} l${n(tw * 0.1)},${n(-thh * 0.14)} l${n(tw * 0.1)},${n(thh * 0.1)} l${n(tw * 0.05)},${n(thh * 0.07)} Z" fill="#232a58"/>`;   // chipped lip
    else if (hh < 0.48) { const mx = d.x + tw * (0.25 + 0.5 * hash(id + 5)), my = a.y + thh * (0.3 + 0.5 * hash(id + 6)), mc = mix(mix("#5f8a6c", "#8aa860", hash(id + 8)), "#d8b060", wg * 0.4); tiles += cut(mx, my, tw * 0.2, thh * 0.13, id, mc, `opacity="0.9"`, 9, 0.25) + cut(mx + tw * 0.12, my + thh * 0.1, tw * 0.09, thh * 0.06, id + 2, mix(mc, "#d6e6a0", 0.3), "", 7, 0.25); for (let q = 0; q < 4; q++) tiles += circ(V(mx + jit(id + q, tw * 0.3), my + jit(id + q * 3, thh * 0.2)), 2.2, mix(mc, "#e8f0c0", 0.4), `opacity="0.8"`); }
    else if (hh < 0.6) tiles += stroke(`M${pt(lp(a, b, 0.3 + hh * 0.4))} l${n(jit(id, 8))},${n(thh * 0.4)} l${n(jit(id + 1, 10))},${n(thh * 0.35)}`, "#232a58", 1.8, `opacity="0.8"`);                              // a crack
    else if (hh < 0.75) for (let q = 0; q < 5; q++) tiles += circ(V(d.x + tw * hash(id + q * 2.1), a.y + thh * hash(id + q * 4.3)), 1.8 + 2 * hash(id + q), "#c4cfe6", `opacity="0.4"`);     // lichen
  }
  // the ridge: half-round cap tiles bedded in white mortar
  for (let i = -1; i < 10; i++) { const x = i * 124 - 20, y = 984 - (x - 480) * 0.03; tiles += cut(x + 122, y + 12, 16, 22, i + 300, "#b4c4e6", "", 8, 0.2) + `<path d="M${x},${n(y + 20)} Q${x - 4},${n(y - 24)} ${x + 20},${n(y - 26)} L${x + 112},${n(y - 30)} Q${x + 128},${n(y - 24)} ${x + 124},${n(y + 16)} Z" fill="${mix("#7a5c7c", "#8f6470", hash(i + 70))}" stroke="${INK}" stroke-width="1.8"/>` + stroke(`M${x + 14},${n(y - 19)} L${x + 112},${n(y - 23)}`, "#c4d2f2", 5, `opacity="0.6"`) + stroke(`M${x + 6},${n(y + 10)} L${x + 118},${n(y + 6)}`, "#232a58", 6, `opacity="0.45"`); }
  // the chimney: whitewashed, a tiled cap with two arched vents
  const cx0 = 52, cx1 = 286, cx2 = 326, cyT = 470, cyB = 1322;
  let ch = poly([V(cx1, cyT), V(cx2, cyT + 14), V(cx2, cyB - 30), V(cx1, cyB)], C.whiteS) + poly([V(cx0, cyT), V(cx1, cyT), V(cx1, cyB), V(cx0, cyB + 22)], C.whiteN, `stroke="${INK}" stroke-width="2"`);
  ch += poly([V(cx0, cyT), V(cx0 + 70, cyT), V(cx0 + 46, cyB + 14), V(cx0, cyB + 22)], "#9db0da", `opacity="0.6"`) + rect(cx1 - 26, cyT, 26, cyB - cyT - 4, "#dce6f8", `opacity="0.55"`);
  ch += plaster(cx0, cyT + 30, cx1 - cx0, cyB - cyT - 60, 7, { cnt: 8, lw: 2.2 }) + bricks(cx0 + 22, cyB - 250, 96, 88, 5) + bricks(cx0 + 150, cyT + 140, 60, 50, 9);
  for (let i = 0; i < 7; i++) ch += stroke(`M${cx0 + 20 + i * 34},${cyT + 34} q${n(jit(i, 6))},${n(60 + 90 * hash(i + 2))} ${n(jit(i + 4, 8))},${n(110 + 150 * hash(i + 2))}`, "#6f84b6", 5, `opacity="0.3"`);     // rain streaks under the cap
  ch += cut(cx0 + 60, cyB - 20, 70, 26, 41, "#5f8a6c", `opacity="0.8"`, 11, 0.25) + cut(cx0 + 190, cyB - 8, 46, 18, 43, "#6f9a6c", `opacity="0.7"`, 9, 0.25);                                                       // moss at the foot
  ch += poly([V(cx0 - 22, cyT - 26), V(cx2 + 16, cyT - 26), V(cx2 + 16, cyT + 12), V(cx0 - 22, cyT + 12)], "#c4d2f0", `stroke="${INK}" stroke-width="2"`) + rect(cx0 - 22, cyT, cx2 - cx0 + 38, 12, "#7f93c6");
  ch += rect(cx0 + 6, cyT - 126, cx1 - cx0 - 12, 100, C.whiteN, `stroke="${INK}" stroke-width="2"`) + rect(cx1 - 6, cyT - 122, 34, 96, C.whiteS);
  for (const ax of [cx0 + 30, cx0 + 126]) ch += `<path d="M${ax},${cyT - 30} v-52 a34,34 0 0 1 68,0 v52 Z" fill="#27325e" stroke="${INK}" stroke-width="2"/>` + `<path d="M${ax + 8},${cyT - 30} v-50 a26,26 0 0 1 20,-25" fill="none" stroke="#4d5f96" stroke-width="5"/>`;
  ch += `<path d="M${cx0 - 30},${cyT - 120} L${cx0 + 110},${cyT - 196} L${cx2 + 22},${cyT - 120} L${cx2 + 22},${cyT - 104} L${cx0 - 30},${cyT - 104} Z" fill="#7a5c7c" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(cx0 - 24, cx2 + 16, u), ty = cyT - 120 - 74 * (1 - Math.abs(u - 0.4) / 0.6) * 0.92; ch += stroke(`M${n(x)},${cyT - 108} L${n(lerp(x, cx0 + 110, 0.55))},${n(ty + 8)}`, "#4f4470", 3) + ell(x, cyT - 108, 15, 9, mix("#8f6470", "#c4d2f2", 0.2), `stroke="${INK}" stroke-width="1.5"`); }
  ch += ell(170, cyB + 14, 190, 30, "#1d2350", `opacity="0.45"`);
  // the eave + the lane below: the warm window throws its light on the wall across
  const ey = RP(0.5, 1.03).y + 14;
  let front = poly([V(0, ey + 20), V(W, ey - 12), V(W, H), V(0, H)], "#56689e");
  front += `<path d="M0,${n(ey + 30)} L${W},${n(ey)} L${W},${H} L0,${H} Z" fill="${mix("#7f93c6", "#e8b068", 0.55 * warm)}"/>` + plaster(0, ey + 40, W, 150, 201, { cnt: 7, lw: 2, crack: "#8a6a5a", stain: "#b8865a" });
  front += poly([V(150, ey + 62), V(480, ey + 50), V(540, H), V(110, H)], mix("#7f93c6", "#ffe2a0", warm), `opacity="0.95"`) + stroke(`M${315},${n(ey + 56)} L325,${H} M130,${n(ey + 130)} L510,${n(ey + 120)}`, mix("#56689e", "#b8743a", warm), 12);
  for (let i = 0; i < 5; i++) { const x = 600 + i * 104, y = ey + 100 + jit(i + 3, 14); front += stroke(`M${x - 26},${n(y - 6)} h52`, C.iron, 4) + `<path d="M${x - 24},${n(y - 4)} L${x + 24},${n(y - 4)} L${x + 17},${n(y + 40)} L${x - 17},${n(y + 40)} Z" fill="${mix("#b05c40", "#e8894a", 0.4 * warm)}" stroke="${INK}" stroke-width="1.6"/>` + rect(x - 27, y - 8, 54, 9, "#c4704a", `stroke="${INK}" stroke-width="1.4" rx="3"`);
    for (let q = 0; q < 7; q++) { const lx = x + jit(i * 9 + q, 30), ly = y - 14 - hash(i + q * 3) * 36 + Math.sin(t * 1.4 + q + i) * 1.5; front += cut(lx, ly, 12, 9, i * 20 + q, q % 3 ? "#4f8a5c" : "#3f744e", "", 7, 0.2); if (q % 2) front += cut(lx + 4, ly - 8, 8, 7, i * 20 + q + 5, q % 4 === 1 ? "#f06a6a" : "#e23e4e", "", 7, 0.25); } }
  for (let i = 0; i < 12; i++) { const x = i * 100 - 30, y = ey + 22 - x * 0.03; front += rect(x, y - 6, 26, 34, C.woodS, `stroke="${INK}" stroke-width="1.5"`) + rect(x + 3, y - 6, 6, 34, C.wood, `opacity="0.8"`); }  // rafter tails
  const eaveSh = `<path d="M0,${n(ey + 12)} L${W},${n(ey - 18)} L${W},${n(ey + 14)} L0,${n(ey + 44)} Z" fill="#1d2350" opacity="0.55"/>`, frontLo = front;
  front += eaveSh;
  let light = lightBlobs(wsrc.x, wsrc.y, [760, 520, 300], C.warm, [0.09 * warm, 0.12 * warm, 0.16 * warm], 77, 0.62);
  return { back, tiles, chimney: ch, front, frontLo, eaveSh, laneD: `M0,${n(ey + 20)} L${W},${n(ey - 12)} L${W},${H} L0,${H} Z`, light, base: V(742, 1424), wall: V(cx2, 700), tile: RP };
}
// FRAME 0: the Coco crouched at the chimney, ear pressed to it, one long hand on the tiles; the head turns to the camera
export function roofHero(t = 0, o = {}) {
  const R = roofs(t, o), turn = o.turn ?? 1, tap = o.tap ?? 1, p = { x: R.base.x, y: R.base.y, s: 720 };
  const drum = [0, 1, 2, 3].map((i) => tap * Math.max(0, Math.sin(t * TAU * 1.7 - i * 0.95)) ** 3);
  const co = coco(p, { pose: "crouch", dir: -1, turn, tilt: lerp(-4, -14, turn) + (o.tilt || 0), headX: lerp(0, -2, turn), reveal: o.reveal ?? lerp(0.15, 0.3, turn), glint: o.glint ?? 1, blink: o.blink, talk: o.talk, sniff: o.sniff, ear: o.ear ?? 1, sway: o.sway ?? 1, breathe: o.breathe ?? 1, rimSide: -1,
    A: { x: 500, y: 1480, rot: 14, bend: -0.12, bare: 0.34, hand: { claw: 1, spread: 2.5, curl: [0.62, 0.5, 0.5, 0.66], lift: drum, thumb: 0.9, tcurl: 0.5, side: -1 } },
    B: { x: 262, y: 905, rot: -38, bend: 0.2, bare: 0.3, hand: { spread: 1.7, curl: 0.06, thumb: 1, tcurl: 0, side: 1, lift: [0, 0, 0, o.wallTap ?? 0] } } }, t);
  // contact shadows: body on the tiles, fingers on the tiles, hand on the whitewash
  const sh = ell(p.x + 60, p.y + 26, 340, 46, "#141a40", `opacity="0.5"`) + ell(co.handA.x - 20, co.handA.y + 150, 150, 26, "#141a40", `opacity="0.4"`) + cut(co.handB.x - 30, co.handB.y - 60, 90, 120, 3, "#56689c", `opacity="0.35"`, 10, 0.15);
  const warmRim = `<g filter="url(#co-soft2)">${lightBlobs(p.x - 40, p.y + 40, [330, 190], C.warm, [0.12, 0.12], 88, 0.4)}</g>`;
  return R.back + R.tiles + R.chimney + sh + co.svg + warmRim + R.front + R.light;
}

// ================================================================= faces + hair (Lucia, Abuela): cm, head centre at 0,0
const HP0 = [[-1, -11], [5, -10.2], [9, -6.5], [10.2, -1.5], [10.6, 2.6], [9.4, 6.2], [7.4, 10.4], [2, 11.2], [-4, 8.6], [-9, 3.2], [-10.6, -3], [-7, -9.2]];
const HP1 = [[0, -11.2], [5.6, -10], [9.2, -5.4], [9.9, 0.5], [9, 5], [6.6, 8.8], [3, 11.2], [-3, 11.2], [-6.6, 8.8], [-9.4, 4], [-9.9, -2], [-6.4, -9.4]];
// o { who, turn 0 (profile, +x) .. 1 (front), eyes 0..1, squeeze, tremble, look -1..1, brow -1 (afraid) .. 1 (stern), talk, smile,
//     blow, pale, glint 0..1 (a wrong, Coco-like glint) }
function face(o = {}, t = 0) {
  const ab = o.who === "abuela", K = SKINS[ab ? "abuela" : "lucia"], turn = clamp(o.turn ?? 0), pale = clamp(o.pale || 0), ink = "#3a2030";
  const skin = mix(K.skin, "#eee6e2", pale * 0.75), shade = mix(K.shade, "#b9aeb8", pale * 0.6), e = clamp(o.eyes ?? 1), sq = clamp(o.squeeze || 0), tr = clamp(o.tremble || 0), talk = clamp(o.talk || 0), blow = clamp(o.blow || 0), smile = o.smile ?? 0.2, look = o.look ?? 0, brow = o.brow ?? 0, hairC = ab ? C.greyS : C.hair;
  const ear = (x, sx) => `<g transform="translate(${n(x)},1.4) scale(${sx},1)">${ell(0, 0, 2.1, 3.1, skin, `stroke="${ink}" stroke-width="0.4"`)}${stroke("M0.7,-1.6 Q-1,0 0.5,1.7", shade, 0.5)}${ab ? circ(V(-0.2, 3.9), 1.3, "none", `stroke="${C.brass}" stroke-width="0.55"`) : ""}</g>`;
  let s = "";
  if (turn > 0.6) s += ear(9.5, -1);
  if (turn > 0.3) s += ear(lerp(-1.5, -9.5, turn), 1);
  s += `<path d="${blob(lerpPts(HP0, HP1, turn))}" fill="${skin}" stroke="${ink}" stroke-width="0.5"/>`;
  s += `<path d="${blob(lerpPts(HP0, HP1, turn).slice(6, 12).concat([V(lerp(-3, -5, turn), 0)]))}" fill="${shade}" opacity="0.28"/>`;
  const nz = ab ? 1.35 : 1, nx = lerp(10.9, 0.5, turn), ny = lerp(2.7, 3.9, turn);
  if (turn < 0.5) s += circ(V(nx - 1.3 * nz, ny - 0.2), 1.75 * nz, skin) + stroke(`M${n(nx - 1.9 * nz)},${n(ny - 3.6)} Q${n(nx + 1.5 * nz)},${n(ny - 0.2)} ${n(nx - 1.2)},${n(ny + 1.3)}`, ink, 0.5);
  else s += stroke(`M${n(nx - 1.1 * nz)},${n(ny - 2.2)} Q${n(nx + 1.4 * nz)},${n(ny + 0.4)} ${n(nx - 0.9)},${n(ny + 1)}`, shade, 0.55) + circ(V(nx - 1, ny + 0.5), 0.3, shade);
  if (turn <= 0.3) s += ear(lerp(-1.5, -9.5, turn), 1);
  // cheeks
  for (const sx of turn > 0.5 ? [1, -1] : [1]) s += ell(sx * lerp(4.4, 5.8, turn), 4.4, 2.6, 1.7, "#e8766a", `opacity="${op((ab ? 0.2 : 0.3) * (1 - pale))}"`);
  if (blow > 0.1) s += circ(V(lerp(5.5, 5, turn), 5), 2.8 * blow, skin, `stroke="${shade}" stroke-width="0.4"`);
  // eyes
  const eye = (x, y, k, idx, flip) => {
    const ew = 2.5 * k, jy = tr * Math.sin(t * 41 + idx * 2) * 0.24, lx = look * 0.9 * k * (flip ? -1 : 1), ly = clamp(o.lookY ?? 0, -1, 1) * 0.75 * k; let r = "";
    if (e > 0.15 && sq < 0.3) {
      const h = 2.1 * e * k * (ab ? 0.8 : 1);
      r += `<path d="M${n(-ew)},0.2 Q0,${n(-h * 1.5)} ${n(ew)},0 Q0,${n(h * 1.1)} ${n(-ew)},0.2 Z" fill="#fbf6ee"/>` + ell(lx, ly, 1.5 * k, Math.min(1.5 * k, h * 0.85), ab ? "#4a3020" : "#3a2418") + circ(V(lx, ly), 0.65 * k * Math.min(1, e * 1.2), "#120a10") + circ(V(lx - 0.5 * k, ly - 0.5 * k), 0.38 * k, "#fff");
      if (o.glint) r += circ(V(lx, 0), 2.4 * k, C.eye, `opacity="${op(0.3 * o.glint)}" ${SCR}`) + ell(lx, 0, 1.0 * k, 0.4 * k, C.eye, `opacity="${op(o.glint)}"`) + ell(lx, 0, 0.16 * k, 0.4 * k, "#120a10", `opacity="${op(o.glint)}"`);
      r += stroke(`M${n(-ew)},0.2 Q0,${n(-h * 1.5)} ${n(ew)},0`, ink, 0.6) + stroke(`M${n(ew * 0.72)},${n(-h * 0.45)} l1,-0.9 M${n(ew * 0.95)},${n(-h * 0.1)} l1.1,-0.5`, ink, 0.35) + stroke(`M${n(-ew * 0.8)},${n(h * 0.5)} Q0,${n(h * 1.05)} ${n(ew * 0.8)},${n(h * 0.4)}`, shade, 0.35);
    } else {
      const d = 1.5 * (1 - sq * 0.6);
      r += stroke(`M${n(-ew)},0 Q0,${n(d)} ${n(ew)},0`, ink, 0.6);
      for (let i = 0; i < 5; i++) { const x0 = lerp(-ew * 0.7, ew * 0.92, i / 4), y0 = d * 0.5 * (1 - (x0 / ew) ** 2); r += stroke(`M${n(x0)},${n(y0)} l${n(0.25 + i * 0.12 + tr * Math.sin(t * 37 + i) * 0.15)},${n(0.9 + 0.2 * (i % 2))}`, ink, 0.3); }
      if (sq > 0.2) r += stroke(`M${n(-ew * 0.9)},-1.3 Q0,-0.3 ${n(ew * 0.9)},-1.2 M${n(-ew * 0.7)},1.9 Q0,2.6 ${n(ew * 0.7)},1.8 M${n(ew * 1.1)},-0.6 l1.2,-0.8 M${n(ew * 1.15)},0.2 l1.4,0.1 M${n(ew * 1.1)},0.9 l1.1,0.8`, shade, 0.35, `opacity="${op(sq)}"`);
    }
    if (ab) r += stroke(`M${n(-ew * 0.8)},2.2 Q0,3.2 ${n(ew * 0.9)},2 M${n(ew * 1.1)},-0.8 l1.3,-0.9 M${n(ew * 1.2)},0.4 l1.4,0.3`, shade, 0.32);
    const b0 = -3.4 - 0.5 * e + sq * 1.2, bi = brow < 0 ? brow * 1.3 : brow * -0.9, bo = brow < 0 ? -brow * 0.5 : brow * 0.7;    // inner end is at -x here
    r += stroke(`M${n(-ew * 1.05)},${n(b0 + bi)} Q0,${n(b0 - 1.1)} ${n(ew * 1.1)},${n(b0 + bo + 0.5)}`, hairC, ab ? 0.6 : 0.8);
    return `<g transform="translate(${n(x)},${n(y + jy)}) scale(${flip ? -1 : 1},1)">${r}</g>`;
  };
  const ey = lerp(-0.6, 0.3, turn);
  if (turn > 0.3) s += eye(lerp(9.2, -4.3, turn), ey, lerp(0.45, 1, (turn - 0.3) / 0.7), 1, true);
  s += eye(lerp(5.9, 4.3, turn), ey, 1, 0, turn < 0.4);
  // mouth
  const mx = lerp(7.7, 0, turn), my = lerp(6.7, 7.2, turn), mw = lerp(1.7, 2.8, turn);
  if (blow > 0.3) s += ell(mx + lerp(1, 0, turn), my, 0.9, 1.1, "#7a2a3a", `stroke="${ink}" stroke-width="0.35"`);
  else if (talk > 0.1) s += ell(mx, my + talk * 0.5, mw * 0.8, 0.5 + talk * 1.5, "#6a1f30", `stroke="${ink}" stroke-width="0.4"`) + ell(mx, my + talk * 1.3, mw * 0.5, talk * 0.6, "#d8707a");
  else s += stroke(`M${n(mx - mw)},${n(my - smile * 0.8)} Q${n(mx)},${n(my + smile * 1.6)} ${n(mx + mw)},${n(my - smile * 0.8)}`, ink, 0.5) + stroke(`M${n(mx - mw * 0.5)},${n(my + 1.5)} Q${n(mx)},${n(my + 1.9)} ${n(mx + mw * 0.5)},${n(my + 1.5)}`, shade, 0.35);
  if (ab) s += stroke(`M${n(mx - mw - 1.6)},${n(my - 3.4)} Q${n(mx - mw - 2.4)},${n(my - 0.5)} ${n(mx - mw - 1)},${n(my + 1.2)} M${n(lerp(1, -4.5, turn))},-6.6 q3,-0.9 6,0 M${n(lerp(2, -3.5, turn))},-8.1 q2.4,-0.7 4.8,0 M${n(mx - 1)},${n(my + 3)} q1,0.5 2,0`, shade, 0.34) + (turn > 0.5 ? stroke(`M${n(mx + mw + 1.6)},${n(my - 3.4)} Q${n(mx + mw + 2.4)},${n(my - 0.5)} ${n(mx + mw + 1)},${n(my + 1.2)}`, shade, 0.34) : "");
  return s;
}
// Lucia's dark curls: a back mass + loose springs that sway
function curlsBack(turn, t, sway = 1, spread = 0) {
  const cx = lerp(-3.2, 0, turn), col = C.hair; let s = cut(cx, -2.2, 13.2 + spread * 2.5, 12.8 + spread, 5, col, `stroke="${INK}" stroke-width="0.4"`, 18, 0.1);
  for (let i = 0; i < 22; i++) { const an = i / 22 * TAU + 0.3, sideOnly = turn < 0.5 && Math.cos(an) > 0.55 && Math.sin(an) > -0.5; if (sideOnly) continue; const r = 12.2 + spread * 2 + jit(i * 3, 1.2), x = cx + Math.cos(an) * r + Math.sin(t * 1.2 + i) * 0.25 * sway, y = -2.2 + Math.sin(an) * r * 0.97, rr = 2.3 + 1.3 * hash(i + 9); s += circ(V(x, y), rr, col, `stroke="${INK}" stroke-width="0.35"`) + stroke(`M${n(x - rr * 0.5)},${n(y - rr * 0.2)} a${n(rr * 0.55)},${n(rr * 0.55)} 0 1 1 ${n(rr * 0.6)},${n(rr * 0.5)}`, C.hairL, 0.4); }
  return s;
}
// dent { u 0..1 (where on the crown the palm is), k 0..1 (how hard it presses), dx (stroke drift) }: the curls under it flatten and slide, then spring back
function curlsFront(turn, t, sway = 1, lying = 0, dent = null) {
  let s = ""; const col = C.hair;
  for (let i = 0; i < 7; i++) { const u = i / 6, w = dent ? Math.max(0, 1 - Math.abs(u - dent.u) / 0.26) : 0, x = lerp(lerp(-8.5, -8.6, turn), lerp(9, 8.6, turn), u) + (dent ? w * (dent.dx ?? 0) * 2.2 : 0), y = -7.6 - Math.sin(u * Math.PI) * 3.2 + (turn < 0.5 ? u * 2.4 : 0) + w * (dent?.k ?? 0) * 3.4, rr = (2.5 + 1.1 * hash(i + 30)) * (1 - 0.3 * w * (dent?.k ?? 0)); s += circ(V(x, y), rr, col, `stroke="${INK}" stroke-width="0.35"`) + stroke(`M${n(x - rr * 0.5)},${n(y)} a${n(rr * 0.5)},${n(rr * 0.5)} 0 1 1 ${n(rr * 0.7)},${n(rr * 0.4)}`, C.hairL, 0.4); }
  s += cut(lerp(-1, 0, turn), -9.6, lerp(8, 8.4, turn), 3.2, 12, col, "", 10, 0.12);
  const spring = (x, y, L, sd) => { const pts = []; for (let j = 0; j <= 8; j++) pts.push(V(x + (j % 2 ? 1.3 : -1.3) * (j ? 1 : 0) + Math.sin(t * 1.6 + sd + j * 0.5) * 0.14 * j * sway, y + L * j / 8)); return stroke(curve(pts), INK, 1.5) + stroke(curve(pts), col, 1.0) + stroke(curve(pts.slice(2, 6)), C.hairL, 0.3); };
  if (!lying) s += spring(lerp(-3.5, -9.2, turn), -4, 9, 1) + spring(lerp(-6, -10.4, turn), -3, 7, 2) + (turn > 0.5 ? spring(9.3, -4, 8.5, 3) + spring(10.4, -2, 6, 4) : spring(1.5, -8.5, 5, 5));
  return s;
}
function bunBack(turn, hair = C.grey) {
  const bx = lerp(-11, -1, turn), by = lerp(-5.5, -13.2, turn); let s = cut(lerp(-2.4, 0, turn), -2.6, 11.2, 10.6, 21, hair, `stroke="${INK}" stroke-width="0.4"`, 14, 0.04);
  s += circ(V(bx, by), 4.8, hair, `stroke="${INK}" stroke-width="0.4"`) + stroke(`M${n(bx - 3)},${n(by)} a3,3 0 1 1 3,3 a1.6,1.6 0 1 1 -1.4,-2`, C.greyS, 0.45) + stroke(`M${n(bx - 5.5)},${n(by - 4.2)} l10.5,7.6`, C.brass, 0.6) + circ(V(bx - 5.5, by - 4.2), 0.8, C.brass);
  return s;
}
function bunFront(turn, hair = C.grey) {
  let s = `<path d="${blob(lerpPts([[-10.4, 1], [-10, -7], [-4, -11.6], [4, -11], [9.2, -7], [7.6, -4.6], [2, -7.6], [-3, -5.2], [-4.6, 0.4]], [[-9.9, -1], [-8.6, -8], [-3, -11.8], [3, -11.8], [8.6, -8], [9.9, -1], [7.6, -6], [0, -8.2], [-7.6, -6]], turn))}" fill="${hair}" stroke="${INK}" stroke-width="0.4"/>`;
  for (let i = 0; i < 7; i++) { const x = lerp(-7, 7, i / 6) + lerp(-1.5, 0, turn); s += stroke(`M${n(x)},-10.6 q${n(lerp(-2.4, x * -0.1, turn))},2 ${n(lerp(-4, x * 0.1, turn))},${n(3.4 - Math.abs(i - 3) * 0.3)}`, i % 2 ? C.greyS : "#dcdade", 0.35); }
  return s;
}
export const luciaHead = (st, t) => curlsBack(clamp(st.turn ?? 0), t, st.sway ?? 1, st.spread ?? 0) + face({ ...st, who: "lucia" }, t) + curlsFront(clamp(st.turn ?? 0), t, st.sway ?? 1, st.lying, st.dent);
const abuelaHead = (st, t) => bunBack(clamp(st.turn ?? 0)) + face({ ...st, who: "abuela" }, t) + bunFront(clamp(st.turn ?? 0));
// little embroidered flower (thread), r in local units
const flower = (x, y, r, col = C.thread, mid = "#f0c24a") => [0, 1, 2, 3, 4].map((i) => circ(V(x + Math.cos(i * TAU / 5 - 1.57) * r, y + Math.sin(i * TAU / 5 - 1.57) * r), r * 0.62, col)).join("") + circ(V(x, y), r * 0.5, mid);

// Lucia sitting up (bust from the hips; in bed the quilt covers her legs). p = her seat.
export function lucia(p, st = {}, t = 0) {
  const k = p.s / 100, dir = st.dir ?? 1, br = Math.sin(t * (st.fast ? 4 : 1.6)) * (st.breathe ?? 1), lean = (st.lean ?? -6) * D;
  const hip = V(0, 0), S = V(Math.sin(lean) * 37, -Math.cos(lean) * 37 - br * 0.5), hd = V(S.x + Math.sin(lean) * 4 + 1.5, S.y - 14.2), loc = (q) => V((q.x - p.x) / (k * dir), (q.y - p.y) / k);
  let s = "";
  const aw = (key, d) => { const a = st[key] || {}; return { wrist: a.x != null ? loc(a) : V(d[0], d[1]), a }; };
  const mk = (key, d, root, seed) => { const { wrist, a } = aw(key, d); return arm({ root, wrist, s: 0.105, w0: 9.5, w1: 6.6, bare: 0.2, bend: a.bend ?? 0.22, sleeve: C.night, cuff: "lace", seed, ink: "#3a2030", rot: a.rot ?? 0, hand: { who: "lucia", curl: 0.3 + 0.6 * (st.grip ?? 0), thumb: 0.4, ...(a.hand || {}) } }); };
  s += mk("B", [18, -6], V(S.x - 9.5, S.y + 6.5), 3);
  // a real torso: hips, waist, chest, sloping shoulders (drawn upright, turned by the lean about the hips)
  let b = `<path d="M-9.5,5 L-8.6,-10 Q-8,-18 -10.6,-25 Q-13.6,-29 -13,-33 Q-11,-37.6 -4.6,-38.6 L4.6,-38.6 Q11,-37.6 13,-33 Q13.6,-29 10.6,-25 Q8,-18 8.6,-10 L9.5,5 Q0,7.5 -9.5,5 Z" fill="${C.night}" stroke="#3a2030" stroke-width="0.45" stroke-linejoin="round"/>`;
  b += stroke("M-6.4,-25 q-1.4,13 -0.6,27 M0.6,-27 q0.9,14 0.3,30 M6.2,-24 q1.2,10 0.8,24 M-8,-12 q8,2.4 16,0", C.nightS, 0.45) + stroke("M-9.4,1 h18.8", C.thread, 0.5, `stroke-dasharray="1.2 1"`);
  b += `<path d="M-9,-35.4 Q0,-25.5 9,-35.4 L6.6,-38.4 Q0,-32.4 -6.6,-38.4 Z" fill="#fbf8f0" stroke="#3a2030" stroke-width="0.35"/>`;                              // embroidered yoke
  for (let i = 0; i < 5; i++) { const u = lerp(-0.8, 0.8, i / 4); b += flower(u * 7.2, -30.6 - Math.abs(u) * 4, 0.75, i % 2 ? C.thread : "#4a7ab8"); }
  for (let i = 0; i < 9; i++) b += circ(V(lerp(-8.6, 8.6, i / 8), -26.4 - Math.abs(lerp(-1, 1, i / 8)) ** 1.5 * 8.4), 0.6, "#fbf8f0", `stroke="#3a2030" stroke-width="0.2"`);
  s += `<g transform="rotate(${n(lean / D)}) translate(0,${n(-br * 0.5)})">${b}</g>`;
  s += seg(V(S.x + 0.5, S.y), V(hd.x - 0.5, hd.y + 6), 6.6, "#3a2030") + seg(V(S.x + 0.5, S.y), V(hd.x - 0.5, hd.y + 6), 5.7, mix(C.skin, "#eee6e2", (st.pale || 0) * 0.75));
  s += `<g transform="translate(${pt(hd)}) rotate(${n((st.tilt || 0) + lean / D * 0.4)})">${luciaHead(st, t)}</g>`;
  s += mk("A", [22, -4], V(S.x + 9.5, S.y + 6.5), 7);
  return { svg: `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${(k * dir).toFixed(4)},${k.toFixed(4)})">${s}</g>`, head: V(p.x + hd.x * k * dir, p.y + hd.y * k) };
}
// Abuela: black dress, knitted shawl with fringe, grey bun, rosary. fake 0..1 = the Coco wearing her shape: the stroking hand
// (A) stretches thin and long with his nails, still on her arm; her face stays hers but for a glint when she turns.
export function abuela(p, st = {}, t = 0) {
  const k = p.s / 100, dir = st.dir ?? 1, sit = (st.pose || "sit") === "sit", lean = (st.lean ?? (sit ? 5 : 0)) * D, fake = clamp(st.fake || 0), hint = clamp(st.fakeHint || 0), br = Math.sin(t * 1.5) * (st.breathe ?? 1), sway = st.sway ?? 1;
  const hip = V(0, sit ? -(st.seat ?? 50) : -88), S = V(hip.x + Math.sin(lean) * 44, hip.y - Math.cos(lean) * 44 - br * 0.6), hd = V(S.x + Math.sin(lean * 1.4) * 15 + 2, S.y - Math.cos(lean * 1.4) * 15.5), loc = (q) => V((q.x - p.x) / (k * dir), (q.y - p.y) / k), scr = (l) => V(p.x + l.x * k * dir, p.y + l.y * k);
  const fh = { who: "abuela", len: 1 + 0.2 * hint + 1.0 * fake, thick: 1 - 0.06 * hint - 0.2 * fake, nail: 0.05 + 0.16 * hint + 0.6 * fake, skin: mix(C.skinA, C.bone, 0.12 * hint + 0.5 * fake), shade: mix(C.skinAS, C.boneS, 0.1 * hint + 0.5 * fake), spread: 1 + 0.5 * fake };
  const mk = (key, d, root, seed, hopt) => { const a = st[key] || {}, wrist = a.x != null ? loc(a) : V(d[0], d[1]); return { svg: arm({ root, wrist, s: 0.165 * (key === "A" ? 1 + 0.08 * fake : 1), w0: 15, w1: 9.5, bare: 0.16, bend: a.bend ?? 0.2, sleeve: C.black, cuff: "band", seed, ink: "#0e0c16", rot: a.rot ?? 0, hand: { ...hopt, curl: 0.25, thumb: 0.4, ...(a.hand || {}) } }), wrist }; };
  const aB = mk("B", sit ? [20, -60] : [-4, -62], V(S.x - 7, S.y + 7), 5, st.fakeBoth ? fh : { who: "abuela" }), aA = mk("A", sit ? [30, -66] : [20, -66], V(S.x + 7, S.y + 7), 9, fh);
  let s = "";
  // skirt + shoes
  const sk = sit ? [V(-19, hip.y - 4), V(8, hip.y - 9), V(40, hip.y - 3), V(44, -30), V(41, -3), V(16, -2), V(10, -30), V(-12, -4), V(-22, -30)] : [V(-17, hip.y - 2), V(0, hip.y - 6), V(17, hip.y - 2), V(23, -40), V(25, -2), V(0, 1), V(-25, -2), V(-23, -40)];
  for (const fx of sit ? [24, 34] : [-9, 9]) s += ell(fx + 5, -2.5, 8, 3.6, "#17141e", `stroke="#0e0c16" stroke-width="0.4"`) + ell(fx + 8, -4, 3, 1, "#4a4658");
  s += `<path d="${blob(sk)}" fill="${C.black}" stroke="#0e0c16" stroke-width="0.5"/>`;
  for (let i = 0; i < 6; i++) { const x = sit ? lerp(14, 40, i / 5) : lerp(-18, 18, i / 5); s += stroke(`M${n(x * 0.8)},${n(hip.y + 10)} q${n(jit(i, 3))},${n(-hip.y * 0.4)} ${n(x * 0.25 + Math.sin(t + i) * 0.4 * sway)},${n(-hip.y - 16)}`, i % 2 ? C.blackL : "#15121c", 0.7, `opacity="0.8"`); }
  s += stroke(`M${n(sk[sit ? 4 : 6].x)},-6 Q${sit ? 28 : 0},-3 ${n(sk[sit ? 5 : 4].x)},-6`, "#5a5568", 0.5, `stroke-dasharray="1.2 1"`);
  s += aB.svg;
  // torso
  s += `<path d="${blob([V(hip.x - 18, hip.y + 3), V(hip.x - 18.5, hip.y - 20), V(S.x - 15, S.y + 3), V(S.x, S.y - 3.5), V(S.x + 15, S.y + 3), V(hip.x + 18.5, hip.y - 20), V(hip.x + 18, hip.y + 3), V(hip.x, hip.y + 7)])}" fill="${C.black}" stroke="#0e0c16" stroke-width="0.5"/>`;
  for (let i = 0; i < 5; i++) s += circ(lp(V(S.x + 2, S.y + 10), V(hip.x + 3, hip.y - 4), i / 4), 0.9, "#57526a");
  // rosary: beads from her lap hand, a small cross
  if (st.rosary ?? 1) { const w0 = aB.wrist, sw = Math.sin(t * 1.3) * 2 * sway, pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = u * Math.PI; pts.push(V(w0.x + 3 + Math.cos(a) * -5 + 5 + sw * Math.sin(a) * 0.6, w0.y + 6 + Math.sin(a) * 15)); } s += stroke("M" + pts.map(pt).join(" L"), "#5a4630", 0.3) + pts.map((q, i) => circ(q, i % 5 === 2 ? 1 : 0.7, i % 5 === 2 ? "#8a2f3c" : "#3a2a1c", `stroke="#0e0c16" stroke-width="0.15"`)).join(""); const cq = V(pts[7].x + sw * 0.4, pts[7].y); s += stroke(`M${n(cq.x)},${n(cq.y)} v8 M${n(cq.x - 2)},${n(cq.y + 3.4)} h4`, C.brass, 0.9); }
  // shawl: knitted, fringed, three embroidered roses
  const shw = [V(S.x - 17, S.y + 2), V(S.x - 8, S.y - 4.5), V(S.x + 8, S.y - 4.5), V(S.x + 17.5, S.y + 2), V(S.x + 19, S.y + 20), V(S.x + 11, S.y + 31), V(S.x + 3, S.y + 14), V(S.x - 6, S.y + 28), V(S.x - 19, S.y + 22)];
  s += `<path d="M${shw.map(pt).join(" L")} Z" fill="#2f2a3e" stroke="#0e0c16" stroke-width="0.5" stroke-linejoin="round"/>`;
  for (let i = 0; i < 9; i++) s += stroke(`M${n(S.x - 16 + i * 4)},${n(S.y + 1)} l${n(4 + i * 0.3)},${n(20 - Math.abs(i - 4) * 1.5)}`, "#4a4460", 0.3, `opacity="0.8"`) + stroke(`M${n(S.x + 16 - i * 4)},${n(S.y + 1)} l${n(-4 - i * 0.3)},${n(20 - Math.abs(i - 4) * 1.5)}`, "#3d3852", 0.3, `opacity="0.8"`);
  for (const [a, b] of [[4, 5], [5, 6], [6, 7], [7, 8]]) for (let i = 0; i <= 5; i++) { const q = lp(shw[a], shw[b], i / 5); s += stroke(`M${pt(q)} l${n(Math.sin(t * 1.4 + i + a) * 0.7 * sway)},${n(4 + hash(i + a * 7))}`, "#4a4460", 0.4); }
  for (const [fx, fy] of [[-11, 13], [12, 12], [-2, 6]]) s += flower(S.x + fx, S.y + fy, 1.2, "#a8324a", "#d6a94a") + stroke(`M${n(S.x + fx - 1)},${n(S.y + fy + 2)} q-1.5,1 -2.6,0.4`, "#4f8a5c", 0.5);
  // neck (always shoulder -> head), lace collar, head
  s += seg(V(S.x + 1, S.y - 1), V(hd.x - 1, hd.y + 6), 7.6, "#3a2030") + seg(V(S.x + 1, S.y - 1), V(hd.x - 1, hd.y + 6), 6.7, C.skinA) + stroke(`M${n(S.x - 1)},${n(S.y - 5)} q2.5,1 5,0`, C.skinAS, 0.35);
  s += `<path d="M${n(S.x - 6)},${n(S.y - 3.5)} Q${n(S.x + 1)},${n(S.y + 2.5)} ${n(S.x + 8)},${n(S.y - 3.5)}" fill="none" stroke="#f1ece0" stroke-width="1.6" stroke-dasharray="1.2 0.5"/>`;
  s += `<g transform="translate(${pt(hd)}) rotate(${n((st.tilt || 0) + lean / D * 0.5)}) scale(1.08)">${abuelaHead({ ...st, glint: st.glint ?? fake * clamp(((st.turn ?? 0) - 0.35) * 2.5) * 0.9 }, t)}</g>`;
  s += aA.svg;
  return { svg: `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${(k * dir).toFixed(4)},${k.toFixed(4)})">${s}</g>`, head: scr(hd), mouth: scr(V(hd.x + 8, hd.y + 7)), handA: scr(aA.wrist) };
}
// the grey striped cat
export function cat(p, st = {}, t = 0) {
  const k = p.s / 100, dir = st.dir ?? 1, pose = st.pose || "walk", ph = (st.ph ?? t * 1.4) * TAU, g = "#8f9099", gs = "#5c5d6a", gl = "#c2c3cc", ink = "#22202e"; let s = "";
  const tailSw = Math.sin(t * 2.2) * (st.tail ?? 1);
  const al = clamp(st.alarm ?? 0);   // alarm 0..1: ears pinned out and back, eyes round and wide, pupils dilated, a small hissing mouth (the fur and the fat tail are drawn by the caller's ov)
  if (pose === "sit") {
    if (al < 0.02) s += stroke(`M-7,-3 Q-20,-1 -16,-9 Q-13,${n(-14 + tailSw * 2)} -17,${n(-17 + tailSw * 3)}`, ink, 4.6) + stroke(`M-7,-3 Q-20,-1 -16,-9 Q-13,${n(-14 + tailSw * 2)} -17,${n(-17 + tailSw * 3)}`, g, 3.6);
    s += `<path d="${blob([V(-9, 0), V(-10, -12), V(-3, -25), V(5, -25), V(8, -12), V(9, 0), V(0, 1)])}" fill="${g}" stroke="${ink}" stroke-width="0.5"/>` + ell(3, -8, 4, 8, gl, `opacity="0.7"`);
    for (let i = 0; i < 4; i++) s += stroke(`M${-8 + i * 0.6},${-6 - i * 4.4} q4,-2.4 7,-0.6`, gs, 1.1);
    for (const x of [3, 7]) s += stroke(`M${x},-10 v9`, ink, 3.8) + stroke(`M${x},-10 v9`, gl, 2.9);
  } else {
    const bolt = pose === "bolt", rx = bolt ? 20 : 15, by = bolt ? -14 : -17;
    const td = bolt ? `M${-rx + 2},${by - 2} Q${-rx - 12},${by - 6} ${-rx - 24},${n(by - 2 + tailSw)}` : `M${-rx + 2},${by - 2} Q${-rx - 9},${by - 4} ${-rx - 8},${n(by - 16 + tailSw)} Q${-rx - 7},${n(by - 24)} ${n(-rx - 2 + tailSw * 3)},${n(by - 27)}`;
    s += stroke(td, ink, 4.4) + stroke(td, g, 3.4) + stroke(td, gs, 3.4, `stroke-dasharray="1.6 3.4" stroke-linecap="butt"`);
    const leg = (x, a, far) => { const l = bolt ? 13 : 11, q = V(x + Math.sin(a) * l, by + 4 + Math.cos(a) * l), c2 = far ? gs : g; return seg(V(x, by + 3), q, 4.6, ink) + seg(V(x, by + 3), q, 3.6, c2) + ell(q.x + 1.2, q.y, 2.6, 1.5, far ? g : gl, `stroke="${ink}" stroke-width="0.4"`); };
    const sw = (o) => bolt ? o : Math.sin(ph + o) * 0.5;
    s += leg(-rx + 5, bolt ? -1.15 : sw(Math.PI), 1) + leg(rx - 6, bolt ? 1.2 : sw(0), 1);
    s += ell(0, by, rx, bolt ? 6 : 7.6, g, `stroke="${ink}" stroke-width="0.5"`) + ell(1, by + 3.4, rx * 0.8, 3, gl, `opacity="0.6"`);
    for (let i = 0; i < 6; i++) { const x = lerp(-rx * 0.75, rx * 0.6, i / 5); s += stroke(`M${n(x)},${n(by - 6.6 + Math.abs(i - 2.5) * 0.5)} q1.6,4 0,7`, gs, 1.2); }
    s += leg(-rx + 9, bolt ? -0.95 : sw(0), 0) + leg(rx - 3, bolt ? 1.05 : sw(Math.PI), 0);
  }
  const hx = pose === "sit" ? 3 : pose === "bolt" ? 22 : 16, hy = pose === "sit" ? -31 : pose === "bolt" ? -18 : -25 + Math.sin(ph * 2) * 0.3, look = st.look ?? 0;
  const er = clamp(st.ear ?? 0);   // one ear swivels toward the sound before the eyes follow
  s += `<g transform="translate(${n(hx + look * 1.2)},${n(hy)})">` + [-1, 1].map((sx) => `<path d="M${sx * 2},-4.6 L${n(sx * (pose === "bolt" ? 7.5 : lerp(5.6, 8.6, al)) + (sx > 0 ? er * 2.6 : 0))},${n((pose === "bolt" ? -6 : lerp(-11, -7.4, al)) - (sx > 0 ? er * 3 : 0))} L${sx * 6},-2 Z" fill="${g}" stroke="${ink}" stroke-width="0.45" stroke-linejoin="round"/><path d="M${sx * 3.4},-5 L${sx * lerp(5.2, 7, al)},${lerp(-8.6, -6.4, al)} L${sx * 5.2},-3.6 Z" fill="#d8a0a0"/>`).join("") + ell(0, 0, 7, 6.2, g, `stroke="${ink}" stroke-width="0.5"`) + ell(1, 2.6, 3.6, 2.6, gl);
  s += stroke("M-2,-5.6 v2.6 M0,-6 v3 M2,-5.6 v2.6 M-6.4,0 h2.4 M4.6,0.4 h2", gs, 0.8);
  for (const sx of [-1, 1]) s += ell(sx * 2.7 + 0.5, -0.6, 1.7 + 0.35 * al, pose === "bolt" ? 1.9 : 1.5 + 0.55 * al, "#d9d86a", `stroke="${ink}" stroke-width="0.35"`) + ell(sx * 2.7 + 0.5 + look * 0.9, -0.6, pose === "bolt" ? 1 : 0.45 + 0.85 * al, 1.3 + 0.5 * al, "#15121c") + circ(V(sx * 2.7 + 0.1, -1.1), 0.4, "#fff");
  s += `<path d="M0.4,1.8 l1.2,0 l-0.6,0.9 Z" fill="#d88a8a"/>` + (al > 0.5 ? `<path d="M-1.3,3 Q0.5,5.1 2.3,3 Q0.5,3.5 -1.3,3 Z" fill="#7a2a3a" stroke="${ink}" stroke-width="0.25"/>` : stroke("M1,2.7 q-1,1.2 -2,0.6 M1,2.7 q1,1.2 2,0.6", ink, 0.3)) + stroke("M3.4,2.2 l6.5,-1 M3.4,2.9 l6.6,0.6 M-1.6,2.2 l-6,-1 M-1.6,2.9 l-6,0.8", "#f1f1f4", 0.25) + "</g>";
  return { svg: `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${(k * dir).toFixed(4)},${k.toFixed(4)})">${s}</g>` };
}
// THE COCONUT: brown, hairy, three dark holes like a face; turn 0..1 swings the face round (kept as a shelf prop)
export function coconut(x, y, r, o = {}) {
  const a = lerp(-70, 0, clamp(o.turn ?? 0.6)) * D, ca = Math.cos(a), sa = Math.sin(a);
  let s = ell(x, y + r * 0.96, r * 0.95, r * 0.12, "#1d1830", `opacity="0.4"`) + cut(x, y, r, r * 0.97, 61, C.coco, `stroke="${INK}" stroke-width="${n(Math.max(0.5, r * 0.025))}"`, 16, 0.03);
  s += cut(x - r * 0.28, y - r * 0.3, r * 0.52, r * 0.46, 63, C.cocoL, `opacity="0.5"`, 10, 0.1) + `<path d="M${n(x - r * 0.6)},${n(y + r * 0.78)} Q${n(x + r * 0.5)},${n(y + r * 1.02)} ${n(x + r * 0.96)},${n(y + r * 0.1)} Q${n(x + r * 0.7)},${n(y + r * 0.7)} ${n(x - r * 0.6)},${n(y + r * 0.78)} Z" fill="${C.cocoS}" opacity="0.6"/>`;
  for (let i = 0; i < 90; i++) { const an = hash(i * 1.7) * TAU, rr = Math.sqrt(hash(i * 3.1 + 1)) * r * 0.95, fx = x + Math.cos(an) * rr, fy = y + Math.sin(an) * rr, L = r * (0.12 + 0.16 * hash(i + 4)); s += stroke(`M${n(fx)},${n(fy)} q${n(jit(i, r * 0.05))},${n(L * 0.5)} ${n((fx - x) * 0.12)},${n(L)}`, i % 3 ? C.cocoS : C.cocoL, Math.max(0.3, r * 0.012), `opacity="0.75"`); }
  for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + jit(i, 0.5), L = r * (0.1 + 0.16 * hash(i + 20)); s += stroke(`M${n(x + Math.cos(an) * r * 0.9)},${n(y + Math.sin(an) * r * 0.9)} q${n(jit(i + 5, r * 0.06))},${n(-L * 0.6)} ${n(jit(i + 9, r * 0.1))},${n(-L)}`, C.cocoL, Math.max(0.3, r * 0.014)); }
  for (const [dx, dy, k2] of [[-0.27, -0.14, 1], [0.27, -0.14, 1], [0, 0.24, 1.15]]) { const px = sa * 0.8 + dx * ca; if (Math.abs(px) > 0.93) continue; const w2 = r * 0.13 * k2 * Math.max(0.25, Math.sqrt(1 - px * px) * ca + 0.15); s += ell(x + px * r, y + dy * r, w2 * 1.25, r * 0.15 * k2, C.cocoS) + ell(x + px * r, y + dy * r + r * 0.015, w2, r * 0.12 * k2, "#170f14") + stroke(`M${n(x + px * r - w2 * 0.6)},${n(y + dy * r - r * 0.07 * k2)} q${n(w2 * 0.6)},${n(-r * 0.04)} ${n(w2 * 1.2)},0`, C.cocoL, Math.max(0.3, r * 0.015), `opacity="0.7"`); }
  return s;
}

// ================================================================= (b) Lucia's bedroom (world set)
export const ROOM = { back: 5, left: -2.4, right: 2.5, ceil: 2.55, bedX: -1.0, bedZ: 3.95,
  corner: { X: 2.12, Z: 4.6 }, bedside: { X: 0.14, Z: 3.93 }, lean: { X: 0.22, Z: 3.85 }, window: { X: 1.25, Z: 4.8 }, hall: { X: -1.85, Z: 5 }, candle: { X: -1.42, Z: 4.35 } };
const grainLines = (x, y, w, h, seed, col, cnt = 5, lw = 0.4) => { let s = ""; for (let i = 0; i < cnt; i++) { const yy = y + h * (i + 0.5 + jit(seed + i, 0.3)) / cnt; s += stroke(`M${n(x + w * 0.04)},${n(yy)} q${n(w * 0.25)},${n(jit(seed + i * 3, h * 0.05))} ${n(w * 0.5)},${n(jit(seed + i * 5, h * 0.03))} t${n(w * 0.42)},${n(jit(seed + i * 7, h * 0.03))}`, col, lw, `opacity="0.7"`); } return s; };
const vGrain = (x, y, w, h, seed, col, cnt = 3, lw = 0.4) => { let s = ""; for (let i = 0; i < cnt; i++) { const xx = x + w * (i + 0.5 + jit(seed + i, 0.3)) / cnt; s += stroke(`M${n(xx)},${n(y + h * 0.03)} q${n(jit(seed + i * 3, w * 0.12))},${n(h * 0.3)} ${n(jit(seed + i * 5, w * 0.08))},${n(h * 0.55)} t${n(jit(seed + i * 7, w * 0.08))},${n(h * 0.4)}`, col, lw, `opacity="0.7"`); } if (hash(seed) > 0.4) s += ell(x + w * (0.3 + 0.4 * hash(seed + 2)), y + h * (0.2 + 0.6 * hash(seed + 3)), w * 0.13, w * 0.2, col, `opacity="0.8"`); return s; };
function flameSvg(x, y, k, t, a = 1) {
  const f = 1 + 0.08 * Math.sin(t * 9) + 0.05 * Math.sin(t * 13.7), lx = Math.sin(t * 5.3) * 0.5 * k;
  return `<path d="M${n(x - 1.5 * k)},${n(y)} Q${n(x - 2.2 * k)},${n(y - 3 * k * f)} ${n(x + lx)},${n(y - 7.4 * k * f)} Q${n(x + 2.2 * k)},${n(y - 3 * k * f)} ${n(x + 1.5 * k)},${n(y)} Q${n(x)},${n(y + 1.2 * k)} ${n(x - 1.5 * k)},${n(y)} Z" fill="#ffb347" opacity="${op(a)}"/><path d="M${n(x - 0.8 * k)},${n(y - 0.2 * k)} Q${n(x - 1.1 * k)},${n(y - 2.4 * k * f)} ${n(x + lx * 0.6)},${n(y - 5 * k * f)} Q${n(x + 1.1 * k)},${n(y - 2.4 * k * f)} ${n(x + 0.8 * k)},${n(y - 0.2 * k)} Z" fill="${C.flame}" opacity="${op(a)}"/><ellipse cx="${n(x)}" cy="${n(y - 0.5 * k)}" rx="${n(0.7 * k)}" ry="${n(1.1 * k)}" fill="#7aa0e8" opacity="${op(0.7 * a)}"/>`;
}
export function quiltPattern(x0, y0, x1, y1, seed, glow = 0) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, mix(C.quilt, "#ffb060", glow * 0.5)); const cols = [C.quilt, C.quiltS, C.quiltL, "#eadcbc", "#3f7486", C.quilt, "#c96a3a"], d = 13;
  for (let r = 0, y = y0; y < y1 + d; y += d / 2, r++) for (let x = x0 + (r % 2 ? d / 2 : 0), i = 0; x < x1 + d; x += d, i++) {
    const id = seed + r * 37 + i * 11, col = mix(cols[Math.floor(hash(id) * cols.length)], "#ffc070", glow * 0.45);
    s += `<path d="M${n(x)},${n(y - d / 2)} L${n(x + d / 2)},${n(y)} L${n(x)},${n(y + d / 2)} L${n(x - d / 2)},${n(y)} Z" fill="${col}" stroke="${mix(C.quiltS, "#000000", 0.25)}" stroke-width="0.25"/>` + `<path d="M${n(x)},${n(y - d / 2 + 1.4)} L${n(x + d / 2 - 1.4)},${n(y)} L${n(x)},${n(y + d / 2 - 1.4)} L${n(x - d / 2 + 1.4)},${n(y)} Z" fill="none" stroke="#f6ecd2" stroke-width="0.22" stroke-dasharray="0.8 0.7" opacity="0.7"/>`;
    const h = hash(id + 5); if (h < 0.3) s += flower(x, y, 1.35, h < 0.15 ? "#f6ecd2" : C.thread, "#f0c24a"); else if (h < 0.42) s += stroke(`M${n(x - 2)},${n(y)} h4 M${n(x)},${n(y - 2)} v4 M${n(x - 1.4)},${n(y - 1.4)} l2.8,2.8 M${n(x + 1.4)},${n(y - 1.4)} l-2.8,2.8`, "#f6ecd2", 0.3);
  }
  return s;
}
function bedSvg(t, o) {
  const L = o.lucia || {}, pose = L.pose || "lie", br = Math.sin(t * (L.fast ? 4.2 : 1.4)) * (L.breathe ?? 1), stl = L.settle ?? 1, torch = pose === "tent" ? (L.torch ?? 1) : (pose === "lie" && stl < 1 ? 0.9 * (1 - stl) : 0), shake = (L.shake || 0) * Math.sin(t * 31) * 0.8;
  const board = (x, h, sx, near) => {
    const fx = x + sx * 15; let r = "";
    if (!near) { r += seg(V(fx, -6), V(fx, -h + 4), 2.6, C.iron) + stroke(`M${x},${-h} Q${x + sx * 7.5},${-h - 10} ${fx},${-h + 4}`, C.iron, 2.4) + seg(V(x, -h * 0.55), V(fx, -h * 0.55 + 4), 1.8, C.iron);
      for (let i = 1; i < 4; i++) { const xb = x + sx * 15 * i / 4; r += seg(V(xb, -h * 0.55 + i), V(xb, -h - 6 + Math.abs(i - 2) * 3), 1.1, C.iron) + circ(V(xb, -h * 0.78), 1.2, C.brass); }
      r += stroke(`M${x + sx * 2},${-h * 0.66} q${sx * 3.5},-7 ${sx * 6},0 q${sx * -1.6},3.6 ${sx * -3.4},1.2 M${x + sx * 13},${-h * 0.66} q${sx * -3.5},-7 ${sx * -6},0`, C.iron, 0.9) + circ(V(fx, -h + 1.5), 2.4, C.brass, `stroke="${INK}" stroke-width="0.4"`);
    } else r += seg(V(x, 0), V(x, -h), 3.8, C.iron) + seg(V(x - 0.8, -4), V(x - 0.8, -h + 2), 0.8, "#6a7090") + rect(x - 2.6, -h * 0.55 - 2, 5.2, 4, C.brass, `stroke="${INK}" stroke-width="0.3"`) + circ(V(x, -h - 2.6), 3.4, C.brass, `stroke="${INK}" stroke-width="0.4"`) + circ(V(x - 1, -h - 3.6), 1, "#fff0b8");
    return r;
  };
  let s = board(0, 120, 1, 0) + board(195, 94, -1, 0);
  s += rect(3, -32, 189, 32, "#3a4270", `opacity="0.5"`);                                                         // under the bed: slippers, the chamber pot
  for (const x of [34, 46]) s += ell(x, -2.5, 6, 2.6, "#a8324a", `stroke="${INK}" stroke-width="0.3"`) + ell(x - 2, -3, 3, 1.5, "#5a1c2a") + circ(V(x + 4, -3), 1, "#f0c24a");
  s += `<path d="M112,-16 q-2,14 3,15 h16 q5,-1 3,-15 Z" fill="#eef0ea" stroke="${INK}" stroke-width="0.4"/>` + stroke("M111,-16 h24", "#3f6aa8", 1.4) + stroke("M134,-12 q6,1 4,7 q-2,3 -5,2", "#eef0ea", 1.6);
  s += rect(0, -37, 195, 6, C.iron) + rect(1, -53, 193, 16, "#e9dfca", `stroke="${INK}" stroke-width="0.4" rx="2"`);
  for (let x = 5; x < 193; x += 6) s += stroke(`M${x},-52 v14`, "#7f93c0", 0.5, `opacity="0.7"`);
  s += `<path d="M3,-54 L72,-54 L72,-45 Q62,-41 52,-45 Q42,-40 32,-45 Q22,-40 12,-45 Q7,-42 3,-45 Z" fill="${C.sheet}" stroke="${INK}" stroke-width="0.35"/>`;
  // pillow (propped up when she sits)
  const sit = pose === "sit", pil = sit ? [V(4, -55), V(3, -80), V(9, -97), V(19, -96), V(27, -78), V(30, -55), V(16, -52)] : [V(4, -55), V(2, -66), V(12, -75), V(38, -77), V(60, -71), V(65, -58), V(38, -52)];
  s += `<path d="${blob(pil)}" fill="#fbf8f0" stroke="${INK}" stroke-width="0.45"/>` + stroke(sit ? "M8,-64 q5,-14 2,-30 M17,-62 q4,-14 1,-34" : "M10,-60 q10,-6 22,-3 M40,-58 q10,-5 20,-3", C.nightS, 0.5);
  if (!sit) { for (let i = 0; i < 9; i++) s += circ(V(8 + i * 6.6, -54.5 - Math.sin(i / 8 * Math.PI) * 0.6), 1.5, "#fbf8f0", `stroke="${INK}" stroke-width="0.25"`); s += flower(56, -63, 1.3) + flower(52, -60, 0.9, "#4a7ab8"); }
  // Lucia
  if (pose === "lie") {
    s += `<g opacity="${op(stl < 1 ? (stl - 0.3) / 0.4 : 1)}">` + seg(V(44, -75), V(58, -71), 6.4, "#3a2030") + seg(V(44, -75), V(58, -71), 5.5, mix(C.skin, "#eee6e2", (L.pale || 0) * 0.75));
    s += `<path d="${blob([V(52, -79), V(66, -84 - br), V(84, -80 - br), V(84, -62), V(54, -64)])}" fill="${C.night}" stroke="#3a2030" stroke-width="0.45"/>` + flower(57, -74, 0.8) + flower(60, -77, 0.7, "#4a7ab8");
    s += `<g transform="translate(34,${n(-79 - br * 0.3)}) rotate(${n(-90 + (L.roll || 0))})">${luciaHead({ spread: 0.6, lying: 1, ...L }, t)}</g></g>`;
  } else if (sit) s += lucia({ x: 46, y: -57, s: 100 }, { lean: -12, A: { x: 72, y: -75, rot: 30, bend: -0.3 }, B: { x: 66, y: -78, rot: 20, bend: -0.3 }, ...L }, t).svg;
  // the embroidered quilt
  const tentTop = [V(12, -58), V(26, -98 + br * 0.8), V(60, -130 + shake + br * 1.3), V(92, -113 + br * 0.9), V(128, -96), V(158, -82), V(176, -86), V(189, -74), V(193, -52)];
  const lieTop = [V(57, -62), V(63, -78 - br * 2), V(84, -84 - br * 3.4), V(112, -79 - br * 1.8), V(136, -83 - br * 0.8), V(158, -78), V(176, -86), V(189, -74), V(193, -52)];
  const top = pose === "tent" ? tentTop : pose === "lie" && stl < 1 ? tentTop.map((q, i) => lp(q, lieTop[i], ease(stl))) : sit ? [V(60, -57), V(66, -73), V(96, -79), V(132, -84), V(158, -79), V(176, -86), V(189, -74), V(193, -52)] : [V(57, -62), V(63, -78 - br * 2), V(84, -84 - br * 3.4), V(112, -79 - br * 1.8), V(136, -83 - br * 0.8), V(158, -78), V(176, -86), V(189, -74), V(193, -52)];
  let hem = ""; for (let x = 193; x > top[0].x + 2; x -= 8) hem += ` Q${n(x - 4)},${n(-17 + Math.sin(x) * 0.8)} ${n(Math.max(top[0].x, x - 8))},-23`;
  const qd = curve(top) + ` L193,-23${hem} L${n(top[0].x)},-23 Z`, id = `co-q${UID++}`;
  s += `<clipPath id="${id}"><path d="${qd}"/></clipPath><g clip-path="url(#${id})">${quiltPattern(0, -140, 200, -14, 3, torch)}`;
  s += rect(0, -34, 200, 6, "#eadcbc") + stroke("M0,-31 " + Array.from({ length: 50 }, (_, i) => `l2,${i % 2 ? 3 : -3}`).join(" "), C.thread, 0.5) + stroke("M0,-34.5 h200 M0,-27.5 h200", "#4a7ab8", 0.5);
  for (let i = 1; i < top.length - 1; i++) s += stroke(`M${n(top[i].x)},${n(top[i].y + 3)} q${n(jit(i, 5))},${n(18)} ${n(jit(i + 3, 7))},${n(34 + 10 * hash(i))}`, mix(C.quiltS, "#000000", 0.3), 1.1, `opacity="0.45"`) + stroke(`M${n(top[i].x + 5)},${n(top[i].y + 3)} q2,10 1,20`, "#ffd9a0", 0.8, `opacity="0.3"`);
  s += `</g><path d="${qd}" fill="none" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`;
  if (pose === "lie") { s += `<path d="M57,-62 L63,${n(-78 - br * 2)} L71,${n(-80 - br * 2.3)} L66,-61 Z" fill="${C.sheet}" stroke="${INK}" stroke-width="0.35"/>`;
    s += arm({ root: V(62, -74 - br), wrist: L.wrist ?? V(92, -85 - br * 1.6), s: 0.105, w0: 9.5, w1: 6.6, bare: 0.2, bend: -0.16, sleeve: C.night, cuff: "lace", seed: 4, ink: "#3a2030", rot: 8, hand: { who: "lucia", curl: 0.2 + 0.7 * (L.grip ?? 0), bend: 1, thumb: 0.3, tcurl: L.grip ?? 0 } }); }
  // the torch under the quilt: the cloth glows from inside (drawn in the LIGHT pass, over the room tint), her curly head,
  // her arms and the open book are crisp shadows on it
  let glow = "";
  if (torch > 0.02) { const dk = "#6e2416", a = op(0.82 * torch);
    const hb = 0.7 * Math.sin(t * 1.1) + 0.5 * br, pf = Math.max(0, Math.sin(t * 1.9)) ** 5, bw = 1.2 * Math.sin(t * 0.8);
    glow += `<g clip-path="url(#${id})"><path d="${blob([V(14, -56), V(26, -100), V(60, -132), V(96, -114), V(132, -96), V(150, -60), V(80, -50)])}" fill="#ffc45a" opacity="${op(0.5 * torch)}" ${SCR}/><path d="${blob([V(40, -60), V(46, -104), V(66, -124), V(96, -108), V(118, -84), V(110, -58)])}" fill="#ffe9a8" opacity="${op(0.55 * torch)}" ${SCR}/>`;
    glow += `<path d="M66,-84 L${n(112 + 3 * bw)},${n(-104 + 2 * bw)} L${n(116 + 4 * bw)},${n(-70 + 3 * bw)} Z" fill="#fff6d0" opacity="${op(0.5 * torch)}" ${SCR}/>`;
    glow += `<g opacity="${a}"><g transform="translate(${n(0.4 * hb)},${n(hb)}) rotate(${n(1.2 * Math.sin(t * 0.7))},46,-80)">` + cut(46, -98, 11.5, 11.5, 7, dk, "", 14, 0.16) + [0, 1, 2, 3, 4, 5, 6].map((i) => circ(V(46 + Math.cos(2.2 + i * 0.6) * 11.5, -98 + Math.sin(2.2 + i * 0.6) * 11.5), 3.2, dk)).join("") + `<path d="M36,-56 Q30,-80 40,-90 L54,-88 Q62,-78 60,-56 Z" fill="${dk}"/></g>` + stroke(`M52,-84 Q64,${n(-74 + 1.4 * Math.sin(t * 1.7))} 74,${n(-82 + 1.8 * Math.sin(t * 1.7 + 1))} M50,-80 Q60,${n(-66 + 1.2 * Math.sin(t * 1.7 + 2))} 72,${n(-74 + 1.5 * Math.sin(t * 1.7 + 2))}`, dk, 4.6) + `<path d="M86,-96 L${n(98 + 7 * Math.sin(t * 1.1))},${n(-100 + 4 * Math.cos(t * 1.1))} L${n(100 + 5 * Math.sin(t * 1.1))},-82 L90,-84 Z" fill="${dk}"/>` + `<g transform="translate(0,${n(bw)})"><path d="M72,-86 L88,-98 L98,-80 L82,-68 Z M82,-68 L98,-80 L100,-77 L84,-65 Z" fill="${dk}"/><path d="M88,-98 L${n(88 + 12 * pf)},${n(-98 - 9 * Math.sin(pf * 3.1))} L${n(98 + 10 * pf)},${n(-80 - 8 * pf)} L98,-80 Z" fill="${dk}"/></g>` + stroke("M80,-92 L90,-76", "#ffe9a8", 0.7) + `<path d="M60,-56 Q72,-78 92,-62 L96,-56 Z" fill="${dk}"/>` + seg(V(64, -84), V(71, -87), 3.6, dk) + "</g></g>";
    glow += `<path d="M12,-58 L26,-98 L20,-60 Z" fill="#fff3c4" opacity="${op(0.85 * torch)}"/>`; }                      // the gap: torchlight leaks at the pillow end
  return { svg: s + board(0, 120, 1, 1) + board(195, 94, -1, 1), glow };
}
export function bedroom(c, t = 0, o = {}) {
  const state = o.state || "candle", moon = state === "moon", dawn = state === "dawn", flame = clamp(o.flame ?? (state === "candle" ? 1 : 0)), R = ROOM, near = c.z + 0.35;
  const at = (X, Y, Z) => P(c, X, Y, Math.max(near, Z)), G = (q, body) => `<g transform="translate(${n(q.x)},${n(q.y)}) scale(${(q.s / 100).toFixed(4)})">${body}</g>`;
  const wl = at(0, 0, R.back), k5 = wl.s / 100, wp = (x, y) => V(wl.x + x * k5, wl.y + y * k5);
  const shut = clamp(o.shutter ?? 0), cu = clamp(o.curtain ?? 0.3), dopen = clamp(o.door ?? 0);
  // shell: ceiling with beams, side walls, floor of clay tiles, a rag rug
  let back = full("#e9e2d2");
  back += poly([at(R.left, R.ceil, R.back), at(R.right, R.ceil, R.back), at(R.right, R.ceil, near), at(R.left, R.ceil, near)], "#d9cfbc");   // a visibly darker ceiling plane: the beams read as fixed to it
  for (let X = -2.1; X < 2.5; X += 0.72) { const y0 = R.ceil, y1 = R.ceil - 0.16, sx = X > c.x ? -0.07 : 0.07; back += poly([at(X + sx, y0, R.back), at(X + sx, y0, near), at(X + sx, y1, near), at(X + sx, y1, R.back)], C.woodS) + poly([at(X - 0.07, y1, R.back), at(X + 0.07, y1, R.back), at(X + 0.07, y1, near), at(X - 0.07, y1, near)], C.wood, `stroke="${INK}" stroke-width="1.5"`); const a = at(X, y1, R.back), b = at(X, y1, near); back += stroke(`M${pt(a)} L${pt(b)}`, C.woodL, 2, `opacity="0.5" stroke-dasharray="40 26 90 18"`); }
  back += poly([at(R.left, R.ceil, R.back), at(R.left, R.ceil, near), at(R.left, 0, near), at(R.left, 0, R.back)], "#ddd4c2") + poly([at(R.right, R.ceil, R.back), at(R.right, R.ceil, near), at(R.right, 0, near), at(R.right, 0, R.back)], "#d6ccba");
  back += poly([at(R.left, 0.9, R.back), at(R.left, 0.9, near), at(R.left, 0, near), at(R.left, 0, R.back)], "#c79756") + poly([at(R.right, 0.9, R.back), at(R.right, 0.9, near), at(R.right, 0, near), at(R.right, 0, R.back)], "#bf8f50");
  back += poly([at(R.left, 0, R.back), at(R.right, 0, R.back), at(R.right, 0, near), at(R.left, 0, near)], "#b9714a");
  for (let X = R.left; X <= R.right + 0.01; X += 0.35) back += stroke(`M${pt(at(X, 0, R.back))} L${pt(at(X, 0, near))}`, "#8a4a30", 2, `opacity="0.7"`);
  for (let Z = R.back; Z > near; Z -= 0.35) back += stroke(`M${pt(at(R.left, 0, Z))} L${pt(at(R.right, 0, Z))}`, "#8a4a30", 2, `opacity="0.7"`);
  for (let i = 0; i < 26; i++) { const X = R.left + Math.floor(hash(i * 3) * 14) * 0.35, Z = R.back - (1 + Math.floor(hash(i * 5 + 1) * 11)) * 0.35; if (Z > near + 0.4) back += poly([at(X, 0, Z + 0.35), at(X + 0.35, 0, Z + 0.35), at(X + 0.35, 0, Z), at(X, 0, Z)], i % 2 ? "#c98458" : "#a8623e", `opacity="0.6"`); }
  { const q = [at(-0.7, 0, 3.85), at(1.0, 0, 3.85), at(1.05, 0, 3.05), at(-0.75, 0, 3.05)], cols = ["#b9463f", "#eadcbc", "#3f7486", "#e0a04a", "#5a7a4a", "#eadcbc", "#8c2f33"]; for (let i = 0; i < 14; i++) back += poly([lp(q[0], q[3], i / 14), lp(q[1], q[2], i / 14), lp(q[1], q[2], (i + 1) / 14), lp(q[0], q[3], (i + 1) / 14)], cols[i % 7]); for (let i = 0; i <= 16; i++) back += seg(lp(q[0], q[3], i / 16), V(lp(q[0], q[3], i / 16).x - 14, lp(q[0], q[3], i / 16).y + 2), 2, "#eadcbc") + seg(lp(q[1], q[2], i / 16), V(lp(q[1], q[2], i / 16).x + 14, lp(q[1], q[2], i / 16).y + 2), 2, "#eadcbc"); }
  // the back wall, in wall cm (x = world X * 100, floor at 0)
  let w = rect(R.left * 100, -R.ceil * 100, (R.right - R.left) * 100, R.ceil * 100, "#efe9dc") + rect(R.left * 100, -90, (R.right - R.left) * 100, 90, "#cf9f5c") + rect(R.left * 100, -94, (R.right - R.left) * 100, 5, "#8a4a2c") + rect(R.left * 100, -8, (R.right - R.left) * 100, 8, "#7a4428");
  for (let x = R.left * 100 + 10; x < R.right * 100; x += 22) w += `<path d="M${x},-52 l6,-8 l6,8 l-6,8 Z" fill="none" stroke="#a8743c" stroke-width="0.8"/>` + circ(V(x + 6, -52), 1.2, "#a8743c");
  w += rect(R.left * 100, -R.ceil * 100, (R.right - R.left) * 100, 9, "#b08a5c", `stroke="${INK}" stroke-width="0.5"`) + rect(R.left * 100, -R.ceil * 100 + 9, (R.right - R.left) * 100, 3, "#8a6a48", `opacity="0.6"`);   // the cornice where the wall meets the ceiling
  w += plaster(R.left * 100, -R.ceil * 100, (R.right - R.left) * 100, 160, 51, { cnt: 9, lw: 0.5, crack: "#b3a690", stain: "#d6cab2" }) + cut(-60, -96, 26, 7, 55, "#efe9dc", "", 9, 0.3) + cut(196, -88, 18, 9, 57, "#efe9dc", "", 9, 0.3) + bricks(205, -150, 22, 18, 12, "#b87a5a");
  // the hallway door
  w += rect(-234, -212, 98, 212, C.woodS, `stroke="${INK}" stroke-width="0.6"`);
  if (dopen > 0.02) {
    w += rect(-228, -205, 86, 205, "#f6e3b4") + rect(-228, -84, 86, 84, "#d2a465") + rect(-228, -88, 86, 4, "#8a4a2c") + rect(-228, -12, 86, 12, "#a8643e");
    w += rect(-200, -168, 22, 28, C.wood, `stroke="${INK}" stroke-width="0.5"`) + rect(-197, -165, 16, 22, "#bcd6e6") + `<path d="M-197,-150 l5,-6 l4,4 l4,-7 l3,5 v11 h-16 Z" fill="#6a9a6a"/>` + circ(V(-185, -160), 2, "#ffe6a8");
    w += rect(-172, -66, 28, 3.5, C.wood, `stroke="${INK}" stroke-width="0.4"`) + stroke("M-169,-63 v51 M-147,-63 v51", C.woodS, 2.4) + `<path d="M-163,-66 q-3,-8 5,-9 q8,1 5,9 Z" fill="${C.brass}" stroke="${INK}" stroke-width="0.4"/>` + rect(-161, -86, 6, 12, "#fff3c4", `opacity="0.85"`) + flameSvg(-158, -77, 0.9, t) + circ(V(-158, -80), 30, C.warmHi, `opacity="0.35" ${SCR}`);
    if (o.hallFigure) w += `<g style="filter:brightness(${o.hallFigure.dark ?? 0.32}) saturate(0.7)">${abuela({ x: -192, y: -4, s: 93 }, { pose: "stand", turn: 0.85, rosary: 1, ...o.hallFigure }, t).svg}</g>` + ell(-192, -4, 26, 4, "#5a3a2a", `opacity="0.5"`) + `<g filter="url(#co-smoke)">` + ell(-196, -153, 11, 14, C.warmHi, `opacity="0.4" ${SCR}`) + ell(-200, -170, 9, 7, "#ffffff", `opacity="0.45" ${SCR}`) + stroke("M-205,-150 q-3,10 -1,22", C.warmHi, 2.4, `opacity="0.5"`) + `</g>`;   // hall bounce light on her cheek, silver bun and shawl edge
  }
  { const lw = 86 * (1 - 0.8 * dopen), x0 = -228; w += rect(x0, -205, lw, 205, C.wood, `stroke="${INK}" stroke-width="0.6"`); for (let i = 0; i < 4; i++) w += rect(x0 + lw * i / 4 + lw * 0.02, -203, lw / 4 - lw * 0.04, 201, i % 2 ? "#84593a" : C.wood) + vGrain(x0 + lw * i / 4, -203, lw / 4, 201, i * 7 + 60, C.woodS, 2, 0.5); w += rect(x0, -150, lw, 7, C.woodS) + rect(x0, -50, lw, 7, C.woodS) + circ(V(x0 + lw * 0.86, -100), 2.6, C.iron) + rect(x0 + lw * 0.8, -112, lw * 0.12, 5, C.iron); }
  // the shelf: books, the rag doll, THE COCONUT, a clay jug
  w += rect(-124, -178, 116, 5, C.wood, `stroke="${INK}" stroke-width="0.5"`) + grainLines(-124, -178, 116, 5, 81, C.woodS, 2, 0.4);
  for (const x of [-112, -22]) w += stroke(`M${x},-173 v18 M${x},-173 q10,2 12,14`, C.iron, 1.6);
  { let x = -120; const bc = ["#8c2f33", "#3f7486", "#c9a24a", "#4f6a4a", "#6a4a7a", "#b05c40"]; for (let i = 0; i < 6; i++) { const bw = 4.5 + 3 * hash(i + 70), bh = 19 + 9 * hash(i + 75), lean = i === 5 ? 14 : 0; w += `<g transform="translate(${n(x)},-178) rotate(${lean})">${rect(0, -bh, bw, bh, bc[i], `stroke="${INK}" stroke-width="0.4"`)}${rect(0, -bh * 0.85, bw, 1.2, "#f0d890")}${rect(0, -bh * 0.3, bw, 1.2, "#f0d890")}${rect(bw * 0.3, -bh * 0.7, bw * 0.4, bh * 0.25, "#f0d890", `opacity="0.6"`)}</g>`; x += bw + 0.4; } }
  { const dx = -66, dy = -178; w += stroke(`M${dx - 3},${dy} q-1,8 -2,13 M${dx + 3},${dy} q1,8 3,12`, "#eef0ea", 3) + stroke(`M${dx - 3.6},${dy + 4} h1.6 M${dx - 4},${dy + 8} h1.6 M${dx + 3},${dy + 4} h1.6 M${dx + 3.8},${dy + 8} h1.6`, C.thread, 1.2) + ell(dx - 5.4, dy + 14, 2.6, 1.6, "#3a2a1c") + ell(dx + 6.4, dy + 13, 2.6, 1.6, "#3a2a1c");
    w += `<path d="M${dx - 8},${dy} L${dx - 4},${dy - 14} L${dx + 4},${dy - 14} L${dx + 8},${dy} Z" fill="#3f7486" stroke="${INK}" stroke-width="0.4"/>` + stroke(`M${dx - 7},${dy - 2} h14`, "#eadcbc", 0.8, `stroke-dasharray="1 1"`) + stroke(`M${dx - 4},${dy - 12} l-6,7 M${dx + 4},${dy - 12} l6,6`, C.skin, 2.4);
    for (let i = 0; i < 9; i++) w += stroke(`M${dx + lerp(-5, 5, i / 8)},${dy - 24} q${n(lerp(-4, 4, i / 8))},3 ${n(lerp(-6, 6, i / 8))},${n(9 + 2 * hash(i))}`, "#b05c40", 1.1);
    w += circ(V(dx, dy - 19), 5.6, C.skin, `stroke="${INK}" stroke-width="0.4"`) + circ(V(dx - 2, dy - 19.6), 0.9, "#15121c") + circ(V(dx + 2, dy - 19.6), 0.9, "#15121c") + stroke(`M${dx - 1.8},${dy - 16.6} q1.8,1.2 3.6,0`, C.thread, 0.5) + stroke(`M${dx - 4},${dy - 23.6} q4,-3 8,0`, "#b05c40", 1.6); }
  w += coconut(-36, -187.8, 9.8, { turn: o.coconut ?? 0.55 });
  w += `<path d="M-19,-178 q-4,-8 0,-13 l-1,-4 h8 l-1,4 q4,5 0,13 Z" fill="#b9714a" stroke="${INK}" stroke-width="0.4"/>` + stroke("M-12,-190 q5,1 3,7", "#b9714a", 1.4) + stroke("M-19,-185 h8", "#eadcbc", 0.6);
  // crucifix with an olive sprig
  w += stroke("M34,-170 q6,-14 16,-22 M36,-172 q-2,-12 4,-22", "#5a7a4a", 0.7) + [0, 1, 2, 3, 4, 5].map((i) => ell(38 + i * 2.4, -176 - i * 3.4, 2.2, 0.9, "#6a8a56", `transform="rotate(${-50 + i * 6},${38 + i * 2.4},${-176 - i * 3.4})"`)).join("");
  w += rect(25.6, -198, 4.8, 40, C.woodS, `stroke="${INK}" stroke-width="0.4"`) + rect(15, -188, 26, 4.6, C.woodS, `stroke="${INK}" stroke-width="0.4"`) + stroke("M28,-186 v14 M22,-186 q6,3 12,0", C.brass, 1.5) + circ(V(28, -188.6), 1.6, C.brass);
  // the window: night (or dawn) outside, he may hang there, the cat on the sill; shutters; lace curtain
  w += rect(68, -217, 114, 128, "#d9d0bd", `stroke="${INK}" stroke-width="0.6"`) + rect(75, -210, 100, 115, dawn ? "url(#co-dawn)" : "url(#co-sky)");
  if (!dawn) { w += circ(V(152, -186), 22, C.moonCol, `opacity="0.3"`) + circ(V(152, -186), 9, C.moon); for (let i = 0; i < 14; i++) w += circ(V(78 + hash(i * 3) * 94, -206 + hash(i * 7) * 60), 0.5 + 0.5 * hash(i), C.star, `opacity="${op(0.5 + 0.4 * Math.sin(t * 2 + i))}"`); }
  else w += circ(V(120, -100), 46, "#fff0b8", `opacity="0.6"`) + circ(V(120, -100), 22, "#fffbe0");
  for (let i = 0; i < 5; i++) { const x = 75 + i * 22, h = 14 + 16 * hash(i + 40); w += rect(x, -95 - h, 21, h, dawn ? "#f6ead8" : "#a9bde4") + `<path d="M${x - 1},${-95 - h} l11,-6 l12,6 Z" fill="${dawn ? "#c9785a" : "#6a5886"}"/>` + rect(x + 6, -95 - h * 0.6, 3.4, 4.6, i % 2 || dawn ? "#5a6a9a" : "#ffc46b"); }
  if ((o.hang ?? 0) > 0.02 || o.cat) { const id = `co-w${UID++}`; w += `<clipPath id="${id}"><rect x="75" y="-210" width="100" height="115"/></clipPath><g clip-path="url(#${id})">`;
    if ((o.hang ?? 0) > 0.02) w += coco({ x: 124, y: -214 - (1 - o.hang) * 90, s: 60 }, { pose: "hang", turn: 0.9, glint: 1, reveal: 0.2, rim: 1, ...(o.hangSt || {}) }, t).svg;
    if (o.cat) { const cx = lerp(70, 180, o.cat.x ?? 0.5), sq = clamp(o.cat.squash ?? 0), cy = -95.5 - (o.cat.lift ?? 0), dr = o.cat.dir ?? 1;   // squash 0..1 = crouch, lift = cm off the sill; ov = svg in the cat's own units (fur tufts, a licked paw) drawn on it
      const stx = o.cat.stretch ?? 0;   // stretch 0..1 = the spring: the body lengthens along its push-off line (rot deg)
      w += `<g transform="translate(${n(cx)},${n(-95.5)}) rotate(${n((o.cat.rot ?? 0) * dr)}) scale(${(1 + 0.12 * sq - 0.2 * stx).toFixed(3)},${(1 - 0.28 * sq + 0.4 * stx).toFixed(3)}) translate(${n(-cx)},95.5)">` + cat({ x: cx, y: cy, s: 78 }, o.cat, t).svg + (o.cat.ov ? `<g transform="translate(${n(cx)},${n(cy)}) scale(${(0.78 * dr).toFixed(4)},0.78)">${o.cat.ov}</g>` : "") + "</g>"; }
    w += "</g>"; }
  w += stroke("M125,-210 v115 M75,-155 h100", C.wood, 3) + rect(75, -210, 100, 115, "none", `stroke="${C.woodS}" stroke-width="2.4"`) + rect(64, -95, 122, 6.5, "#cfc5b0", `stroke="${INK}" stroke-width="0.5"`);
  const leaf = (x0, lw, sd, free) => { const gr = 10 * shut, fx = free === "R" ? x0 + lw : x0, hx = free === "R" ? x0 : x0 + lw; let r = (gr > 0.3 ? `<path d="M${hx},-210 L${fx},-210 L${fx},${n(-210 - gr)} Z M${hx},-95 L${fx},-95 L${fx},${n(-95 + gr)} Z" fill="${C.wood}" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>` : "") + rect(x0, -210, lw, 115, C.wood, `stroke="${INK}" stroke-width="0.6"`); for (let i = 0; i < 4; i++) r += rect(x0 + lw * i / 4 + lw * 0.015, -209, lw / 4 - lw * 0.03, 113, i % 2 ? "#84593a" : "#6f4a2e") + vGrain(x0 + lw * i / 4, -209, lw / 4, 113, sd + i * 9, C.woodS, 2, 0.45) + (moon ? stroke(`M${n(x0 + lw * (i + 1) / 4)},-207 v109`, "#cfe0ff", 0.5, `opacity="${i < 3 ? 0.85 : 0}"`) : ""); return r + rect(x0, -192, lw, 6, C.woodS, `stroke="${INK}" stroke-width="0.3"`) + rect(x0, -122, lw, 6, C.woodS, `stroke="${INK}" stroke-width="0.3"`) + [0.2, 0.8].map((u) => circ(V(x0 + lw * u, -189), 0.9, C.iron) + circ(V(x0 + lw * u, -119), 0.9, C.iron)).join("") + rect(fx - 3 - (free === "R" ? 0 : 0), -160, 6, 14, C.iron, `stroke="${INK}" stroke-width="0.4"`) + circ(V(fx, -153), 1.1, "#6a7090"); };   // the latch plate rides on the free edge of ITS OWN leaf
  const lwid = 50 * (1 - 0.82 * shut), ck = (o.creak ?? 0) * Math.sin(t * 23) * 0.6;
  w += leaf(75, lwid, 100, "R") + `<g transform="translate(${n(ck)},0)">${leaf(175 - lwid, lwid, 140, "L")}</g>`;
  for (const sx of [-1, 1]) for (const hy of [-190, -122]) { const ex = sx < 0 ? 75 : 175, sl = Math.max(4, lwid * 0.72); w += rect(sx < 0 ? ex : ex - sl, hy - 1.6, sl, 4.2, C.iron, `stroke="${INK}" stroke-width="0.35"`) + circ(V(ex + sx * 0.4, hy + 0.5), 2.1, C.iron) + stroke(`M${n(ex + sx * 0.4)},${hy - 2.6} v6.2`, "#0d0d16", 0.5); }   // iron hinge straps on the outer edges: the leaves swing on them
  w += stroke("M58,-224 h134", C.brass, 2) + circ(V(58, -224), 2.6, C.brass) + circ(V(192, -224), 2.6, C.brass);
  for (const sx of [-1, 1]) { const pw = lerp(13, 62, cu), x0 = sx < 0 ? 64 : 186, sw = Math.sin(t * 1.1 + sx) * 1.6 * (o.sway ?? 1), pts = [V(x0, -224), V(x0 - sx * pw, -224)]; const m = 8; for (let i = 0; i <= m; i++) pts.push(V(x0 - sx * pw * (1 - i / m) + sw * (1 - i / m), -92 + (i % 2 ? 3 : 0)));
    w += `<path d="M${pts.map(pt).join(" L")} Z" fill="#ffffff" opacity="0.72" stroke="#9aa0b8" stroke-width="0.3"/>`;
    for (let i = 1; i < 5; i++) w += stroke(`M${n(x0 - sx * pw * i / 5)},-224 q${n(sw * 0.3)},60 ${n(sw * i / 5)},130`, "#aab0c8", 0.4, `opacity="0.7"`);
    for (let y = -216; y < -98; y += 9) for (let j = 0; j < pw / 7 - 0.5; j++) { const x = x0 - sx * (4 + j * 7) + sw * (y + 224) / 130 * 0.5; w += ((y / 9 + j) & 1) ? circ(V(x, y), 1.9, "none", `stroke="#ffffff" stroke-width="0.6"`) : stroke(`M${n(x - 1.6)},${n(y)} h3.2 M${n(x)},${n(y - 1.6)} v3.2`, "#ffffff", 0.6); }
    for (let i = 0; i < m; i++) w += circ(V(x0 - sx * pw * (1 - (i + 0.5) / m) + sw * (1 - i / m), -92), 2.6, "#ffffff", `opacity="0.85" stroke="#9aa0b8" stroke-width="0.25"`); }
  back += G(wl, w);
  // the chair by the bed: candle in a brass holder, wax drips, a glass of water
  const cp = at(R.candle.X, 0, R.candle.Z), ck2 = cp.s / 100, cand = V(cp.x + 2 * ck2, cp.y - 66 * ck2);
  { let h = stroke("M-17,0 v-46 M17,0 v-46 M-17,-22 h34", C.wood, 3.4) + stroke("M-17,-46 v-48 M-17,-88 h4", C.wood, 3.6) + rect(-19, -84, 5, 10, C.woodL, `stroke="${INK}" stroke-width="0.4"`) + rect(-19, -68, 5, 10, C.woodL, `stroke="${INK}" stroke-width="0.4"`);
    h += rect(-20, -50, 40, 6, "#d6b872", `stroke="${INK}" stroke-width="0.5" rx="2"`) + stroke("M-18,-47 h36", "#a8843c", 0.5, `stroke-dasharray="2 1"`) + stroke("M-18,-45.4 h36", "#a8843c", 0.5, `stroke-dasharray="1 2"`);
    h += ell(2, -50.5, 9, 2.2, C.brass, `stroke="${INK}" stroke-width="0.4"`) + stroke("M10,-51 q6,-1 4,-5 q-3,-2 -5,1", C.brass, 1.4) + rect(-0.6, -62, 5.2, 11.5, "#f6ecd2", `stroke="${INK}" stroke-width="0.4"`);
    h += `<path d="M-0.6,-62 q-1.6,4 -0.6,7 q1,1 1.2,-2 Z M4.6,-62 q1.4,3 0.6,9 q-1.2,1 -1.2,-3 Z M1.6,-62 q0.4,5 0,8" fill="#fbf6e6" stroke="#cfc09a" stroke-width="0.3"/>` + ell(2, -62, 2.6, 0.8, "#fbf6e6") + stroke("M2,-62 v-2.6", "#2a2030", 0.5);
    if (flame > 0.02) h += flameSvg(2, -64.4, 1.1, t, flame);
    if ((o.puff ?? 0) > 0.02) h += stroke(`M2,-65 q${n(-4 - o.puff * 6)},-8 ${n(-2 - o.puff * 10)},-16 q3,-8 ${n(-6 - o.puff * 12)},-22`, "#cfd3e0", 1.4 + o.puff, `opacity="${op(0.7 * (1 - o.puff * 0.5))}"`);
    h += rect(-14, -60, 7, 10, "#cfe6f0", `opacity="0.7" stroke="${INK}" stroke-width="0.35"`) + rect(-13.4, -56, 5.8, 5.6, "#a9d0e6", `opacity="0.8"`);
    back += ell(cp.x, cp.y, 30 * ck2, 5 * ck2, "#5a3a2a", `opacity="0.35"`) + G(cp, h); }
  // bed
  const b0 = at(R.bedX, 0, R.bedZ), kb = b0.s / 100, bedP = (x, y) => V(b0.x + x * kb, b0.y + y * kb);
  const bs = bedSvg(t, o), bed = ell(bedP(98, 2).x, bedP(98, 2).y, 104 * kb, 9 * kb, "#5a3a2a", `opacity="0.35"`) + G(b0, bs.svg);
  // light: the state's colour (multiply), then hand-cut light (screen)
  let tint = "", light = ""; const win = wp(125, -152), id = `co-g${UID++}`, sc = k5 / 4;
  if (moon) {
    tint = full("#8a9ee0", MUL) + full("#1c2c66", `opacity="0.1" ${SCR}`);
    const a = 0.1 + 0.9 * shut;
    const ss = o.spillShift ?? 0;   // the moon wedge slides along the floor toward the right-hand corner (ss in metres)
    light += poly([wp(75, -210), wp(175, -210), at(0.6 + ss * 1.5, 0, 3.3), at(-1.0 + ss * 2.2, 0, 3.3)], "#bcd2ff", `opacity="${op(0.2 * a)}" ${SCR}`) + poly([at(-0.75 + ss * 2, 0.6, 4.4), at(0.6 + ss, 0.6, 4.4), at(0.45 + ss * 1.4, 0.5, 3.6), at(-1.0 + ss * 2.2, 0.5, 3.6)], "#cfe0ff", `opacity="${op(0.16 * a)}" ${SCR}`);
    light += lightBlobs(win.x, win.y, [520 * sc, 300 * sc], C.moonCol, [0.12 * a, 0.16 * a], 31);
  } else if (dawn) {
    tint = full("#f8dfcf", MUL);
    light += poly([wp(75, -210), wp(175, -210), at(0.8, 0, 3.2), at(-1.3, 0, 3.2)], "#ffd9a0", `opacity="${op(0.3 * (1 - cu * 0.6))}" ${SCR}`) + lightBlobs(win.x, win.y, [600 * sc, 340 * sc], "#ffd08a", [0.14, 0.18], 33);
  } else {
    tint = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(cand.x)}" cy="${n(cand.y)}" r="${n(1500 * sc)}"><stop offset="0" stop-color="#fff2d6"/><stop offset="0.3" stop-color="#eecfa8"/><stop offset="0.7" stop-color="#a48cb8"/><stop offset="1" stop-color="#6f68ae"/></radialGradient><rect width="${W}" height="${H}" fill="url(#${id})" ${MUL}/>`;
    light += lightBlobs(cand.x, cand.y - 10 * sc, [620 * sc, 380 * sc, 190 * sc, 70 * sc], C.warm, [0.1 * flame, 0.13 * flame, 0.18 * flame, 0.3 * flame], 35);
  }
  if (dopen > 0.02) { const d0 = wp(-185, -100); light += poly([wp(-228, 0), wp(-142, 0), at(-0.6, 0, 3.6), at(-2.3, 0, 3.4)], C.warmHi, `opacity="${op(0.3 * dopen)}" ${SCR}`) + lightBlobs(d0.x, d0.y, [420 * sc, 240 * sc], C.warm, [0.1 * dopen, 0.14 * dopen], 37); }
  const L = o.lucia || {}, tv = L.pose === "tent" ? (L.torch ?? 1) : (L.settle != null && L.settle < 1 ? 0.9 * (1 - L.settle) : 0); if (tv > 0.02) { const q = bedP(60, -98); light += lightBlobs(q.x, q.y, [380 * sc, 250 * sc], C.warm, [0.07, 0.08].map((v) => v * tv), 39, 0.8) + G(b0, bs.glow); }
  return { back, bed, tint, light, at, bedP, wall: wp, candle: cand, spots: { corner: at(R.corner.X, 0, R.corner.Z), bedside: at(R.bedside.X, 0, R.bedside.Z), lean: at(R.lean.X, 0, R.lean.Z), window: at(R.window.X, 0, R.window.Z), pillow: bedP(34, -79), hair: bedP(26, -84), sill: wp(125, -95) } };
}

// ================================================================= (c) the window from outside, him hanging upside down
export function windowOutside(t = 0, o = {}) {
  const warm = o.warm ?? 1, sh = clamp(o.shutter ?? 1), x0 = 250, x1 = 830, y0 = 640, y1 = 1500;
  let s = full("#a9bbe4") + plaster(0, 300, W, 1600, 401, { cnt: 12, lw: 3, crack: "#6f84b8", stain: "#8ea2d2" }) + bricks(70, 1250, 130, 110, 15) + bricks(900, 520, 100, 80, 19);
  s += rect(0, 1640, W, 280, "#c79756") + rect(0, 1630, W, 14, "#7a5a4a") + plaster(0, 1650, W, 260, 407, { cnt: 6, lw: 3, crack: "#8a6a4a", stain: "#a8804a" });
  // the room inside: candle light, the lace curtain, the bedstead
  s += rect(x0 - 26, y0 - 26, x1 - x0 + 52, y1 - y0 + 52, "#dfe6f6", `stroke="${INK}" stroke-width="3"`) + rect(x0, y0, x1 - x0, y1 - y0, mix("#3a4a80", "#f2c477", warm)) + cut(540, 1180, 250, 330, 3, mix("#4a5a90", "#ffe2a0", warm), "", 12, 0.1) + cut(520, 1260, 120, 170, 5, mix("#5a6a9a", "#fff3c4", warm), "", 10, 0.1);
  s += stroke(`M${x0 + 60},${y1} v-250 q60,-70 120,0 v250 M${x0 + 90},${y1} v-230 M${x0 + 120},${y1} v-270 M${x0 + 150},${y1} v-230`, "#5a3a2a", 12) + circ(V(x0 + 60, y1 - 262), 18, "#8a5a2a") + circ(V(x0 + 180, y1 - 262), 18, "#8a5a2a");
  s += rect(600, 1330, 16, 60, "#fff6dc") + flameSvg(608, 1326, 7, t, warm);
  for (const sx of [-1, 1]) { const xe = sx < 0 ? x0 : x1, pw = 150, sw = Math.sin(t * 1.1 + sx) * 10 * (o.sway ?? 1); s += `<path d="M${xe},${y0} L${xe - sx * pw},${y0} Q${xe - sx * pw * 0.7 + sw},${(y0 + y1) / 2} ${xe - sx * pw * 0.5 + sw},${y1} L${xe},${y1} Z" fill="#ffffff" opacity="0.6"/>`; for (let y = y0 + 30; y < y1; y += 46) for (let j = 0; j < 3; j++) s += circ(V(xe - sx * (26 + j * 40) + sw * (y - y0) / 900, y + (j % 2) * 20), 10, "none", `stroke="#ffffff" stroke-width="3" opacity="0.8"`); }
  s += stroke(`M540,${y0} V${y1} M${x0},${y0 + 300} H${x1}`, C.woodS, 18) + rect(x0, y0, x1 - x0, y1 - y0, "none", `stroke="${C.woodS}" stroke-width="22"`);
  // open shutters, the sill with geraniums
  const leaf = (lx, lw, sd) => { let r = rect(lx, y0 - 10, lw, y1 - y0 + 20, C.wood, `stroke="${INK}" stroke-width="4"`); for (let i = 0; i < 3; i++) r += rect(lx + lw * i / 3 + 4, y0 - 4, lw / 3 - 8, y1 - y0 + 8, i % 2 ? "#84593a" : "#6f4a2e") + `<g transform="translate(${lx + lw * i / 3},${y0}) scale(8)">${vGrain(0, 0, lw / 24, (y1 - y0) / 8, sd + i * 5, C.woodS, 2, 0.45)}</g>`; return r + rect(lx, y0 + 90, lw, 36, C.woodS, `stroke="${INK}" stroke-width="2"`) + rect(lx, y1 - 140, lw, 36, C.woodS, `stroke="${INK}" stroke-width="2"`) + [0.2, 0.8].map((u) => circ(V(lx + lw * u, y0 + 108), 6, C.iron) + circ(V(lx + lw * u, y1 - 122), 6, C.iron)).join(""); };
  const lw = lerp(290, 190, sh); s += leaf(x0 - 26 - lw * sh, lw, 200) + leaf(x1 + 26 - lw * (1 - sh), lw, 230);
  s += rect(x0 - 60, y1 + 22, x1 - x0 + 120, 40, "#cfd8ee", `stroke="${INK}" stroke-width="3"`) + rect(x0 - 60, y1 + 62, x1 - x0 + 120, 16, "#7f93c6");
  for (let i = 0; i < 4; i++) { const x = x0 + 40 + i * 170, y = y1 + 22; s += `<path d="M${x - 44},${y - 70} L${x + 44},${y - 70} L${x + 32},${y} L${x - 32},${y} Z" fill="#b9714a" stroke="${INK}" stroke-width="3"/>` + rect(x - 50, y - 82, 100, 18, "#c9825a", `stroke="${INK}" stroke-width="2.5" rx="5"`); for (let q = 0; q < 9; q++) { const lx = x + jit(i * 9 + q, 56), ly = y - 100 - hash(i + q * 3) * 70 + Math.sin(t * 1.4 + q + i) * 3; s += cut(lx, ly, 24, 18, i * 20 + q, q % 3 ? "#4f8a5c" : "#3f744e", "", 7, 0.2); if (q % 2) s += cut(lx + 6, ly - 14, 15, 13, i * 20 + q + 5, q % 4 === 1 ? "#f06a6a" : "#e23e4e", "", 7, 0.25); } }
  // the eave above: tile lips, rafters
  s += rect(0, 0, W, 250, "#343c70");
  for (let i = 0; i < 12; i++) { const x = i * 100 - 40; s += rect(x + 30, 236, 40, 80, C.woodS, `stroke="${INK}" stroke-width="2.5"`) + rect(x + 36, 236, 9, 80, C.wood); }
  for (let r = 0; r < 2; r++) for (let i = -1; i < 10; i++) { const x = i * 124 + r * 62 - 30, y = 60 + r * 120, col = mix(mix("#7a5c7c", "#8f6470", hash(i + r * 9)), "#e58a4c", 0.25 * warm * r); s += `<path d="M${x},${y - 60} L${x + 110},${y - 60} L${x + 116},${y + 70} Q${x + 55},${y + 104} ${x - 6},${y + 70} Z" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` + `<path d="M${x + 70},${y - 56} L${x + 98},${y - 56} L${x + 102},${y + 70} L${x + 72},${y + 78} Z" fill="#c4d2f2" opacity="0.35"/>` + stroke(`M${x - 2},${y + 66} Q${x + 55},${y + 98} ${x + 112},${y + 66}`, "#d9e2f8", 3, `opacity="0.7"`); if (hash(i * 3 + r) < 0.3) s += cut(x + 40, y + 20, 26, 14, i + r, "#5f8a6c", "", 8, 0.25); }
  s += rect(0, 300, W, 26, "#1d2350", `opacity="0.45"`);
  let light = lightBlobs(540, 1080, [760, 520], C.warm, [0.08 * warm, 0.1 * warm], 71);
  if ((o.hang ?? 1) > 0.02) { const co = coco({ x: 560, y: 250 - (1 - (o.hang ?? 1)) * 700, s: 600 }, { pose: "hang", dir: 1, turn: o.turn ?? 0.75, glint: o.glint ?? 1, reveal: 0.25, sway: o.sway ?? 1, rim: 1, blink: o.blink, A: { x: 770, y: 1190, rot: 180, hand: { curl: [0.2, 0.1, 0.15, 0.3], spread: 1.6 } }, B: { x: 350, y: 560, rot: 180, hand: { curl: 0.75, thumb: 0.2 } }, ...(o.st || {}) }, t); s += co.svg + cut(co.head.x, co.head.y + 60, 260, 200, 9, C.warm, `opacity="0.1" ${SCR}`); }
  return s + light;
}

// ================================================================= close-ups (2D)
const moonTint = (a = 1) => full("#8a9ee0", `opacity="${op(a)}" ${MUL}`) + full("#1c2c66", `opacity="${op(0.25 * a)}" ${SCR}`);
// her face on the pillow, seen from above; the quilt pulled to her chin, both hands gripping its edge
function pillowFace(t, L = {}, o = {}) {
  const br = Math.sin(t * (L.fast ? 4.2 : 1.4)) * (L.breathe ?? 1) * 9, K = 37, hx = 540 + (o.dx || 0), hy = 880;
  let s = full("#f4f0e6");
  s += `<path d="${blob([V(-80, 60), V(540, -30), V(1160, 60), V(1180, 1500), V(540, 1640), V(-100, 1500)])}" fill="#fbf8f0" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 9; i++) s += stroke(`M${n(540 + Math.cos(i * 0.7 + 0.3) * 420)},${n(880 + Math.sin(i * 0.7 + 0.3) * 520)} Q${n(540 + Math.cos(i * 0.7 + 0.5) * 620)},${n(880 + Math.sin(i * 0.7 + 0.5) * 780)} ${n(540 + Math.cos(i * 0.7 + 0.4) * 800)},${n(880 + Math.sin(i * 0.7 + 0.4) * 1000)}`, C.nightS, 5, `opacity="0.7"`);
  for (let i = 0; i < 17; i++) s += circ(V(30 + i * 64, 78 - Math.sin(i / 16 * Math.PI) * 70), 26, "#fbf8f0", `stroke="${INK}" stroke-width="2.5"`) + circ(V(30 + i * 64, 78 - Math.sin(i / 16 * Math.PI) * 70), 8, C.nightS);
  for (const [fx, fy, c2] of [[130, 250, C.thread], [200, 190, "#4a7ab8"], [90, 340, "#4a7ab8"], [950, 250, C.thread], [880, 190, "#4a7ab8"], [990, 340, "#e0a04a"]]) s += `<g transform="translate(${fx},${fy}) scale(22)">${flower(0, 0, 1, c2)}</g>` + stroke(`M${fx - 10},${fy + 30} q-20,30 -50,30`, "#4f8a5c", 5);
  s += ell(hx, hy + 60, 520, 500, "#cfc6d6", `opacity="0.55"`);
  // nightdress shoulders + neck, then the head
  s += `<path d="${blob([V(hx - 360, 1560), V(hx - 300, 1330), V(hx - 120, 1240 - br), V(hx + 120, 1240 - br), V(hx + 300, 1330), V(hx + 360, 1560), V(hx, 1700)])}" fill="${C.night}" stroke="#3a2030" stroke-width="4"/>`;
  s += seg(V(hx, 1180), V(hx, 1290), 216, "#3a2030") + seg(V(hx, 1180), V(hx, 1290), 208, mix(C.skin, "#eee6e2", (L.pale || 0) * 0.75)) + stroke(`M${hx - 70},1262 q70,40 140,0`, C.skinS, 5, `opacity="0.6"`);
  s += `<path d="M${hx - 190},${1296 - br} Q${hx},${1420 - br} ${hx + 190},${1296 - br} L${hx + 150},${1262 - br} Q${hx},${1350 - br} ${hx - 150},${1262 - br} Z" fill="#fbf8f0" stroke="#3a2030" stroke-width="3"/>`;
  for (let i = 0; i < 7; i++) { const u = lerp(-0.85, 0.85, i / 6); s += `<g transform="translate(${n(hx + u * 170)},${n(1356 - br - Math.abs(u) ** 1.6 * 62)}) scale(13)">${flower(0, 0, 1, i % 2 ? C.thread : "#4a7ab8")}</g>`; }
  s += `<g transform="translate(${hx},${n(hy - (L.headDy || 0))}) rotate(${n(L.roll || 0)}) scale(${K})">${luciaHead({ turn: 1, spread: 1, lying: 1, ...((L.eyes ?? 1) < 0.1 && !L.talk ? { talk: 0.13 * Math.max(0, -Math.sin(t * 1.4)) ** 2 * (L.breathe ?? 1) > 0.1 ? 0.14 : 0 } : {}), ...L }, t)}</g>`;
  // the quilt + sheet turn-down, pulled up
  const qy = 1470 - br * 2.2 - (o.pull || 0) * 60;
  s += `<g transform="translate(0,${n(qy)})">` + `<g transform="scale(8.6)">${quiltPattern(0, 6, 126, 60, 9)}</g>` + `<path d="M0,-14 Q270,30 540,-4 Q810,30 1080,-14 L1080,58 Q810,96 540,64 Q270,96 0,58 Z" fill="${C.sheet}" stroke="${INK}" stroke-width="4"/>` + stroke(`M0,34 Q270,74 540,42 Q810,74 1080,34`, C.thread, 5, `stroke-dasharray="14 12"`) + Array.from({ length: 18 }, (_, i) => circ(V(30 + i * 60, 62 + Math.sin(i / 17 * TAU * 2 - 1.5) * 16 + 12), 14, C.sheet, `stroke="${INK}" stroke-width="2.5"`)).join("") + "</g>";
  for (const sx of [-1, 1]) s += arm({ root: { edge: "bottom", at: 0.5 + sx * 0.36 }, wrist: V(hx + sx * 215, qy + 130), s: 2.15, bare: 0.16, bend: sx * 0.1, sleeve: C.night, cuff: "lace", seed: 4 + sx, ink: "#3a2030", rot: -sx * 12, hand: { who: "lucia", side: -sx, curl: [0.75, 0.8, 0.8, 0.75].map((v) => v * (0.3 + 0.7 * (L.grip ?? 1))), bend: 1, thumb: 0.2, tcurl: 0.6 } });
  return s;
}
export function luciaClose(t = 0, o = {}) {
  const sh = clamp(o.shadow || 0);
  let s = pillowFace(t, { eyes: o.eyes ?? 0, squeeze: o.squeeze ?? 0.9, tremble: o.tremble ?? 1, brow: o.brow ?? -1, smile: -0.3, grip: 1, breathe: o.breathe ?? 1, ...(o.lucia || {}) }, { pull: o.pull || 0 }) + moonTint(o.dawn ? 0 : 1);
  if (o.shiftY > 1) {   // the camera is pulling back to the framing of the two-shot: her face rides lower, the headboard and his cloak fill the top
    const bars = full("#f4f0e6") + stroke("M-20,150 H1100 M-20,60 H1100", C.iron, 30) + [0, 1, 2, 3, 4, 5, 6].map((i) => stroke(`M${60 + i * 160},60 V330`, C.iron, 18) + circ(V(60 + i * 160, 150), 26, C.brass, `stroke="${INK}" stroke-width="4"`)).join("");
    let cl = `<path d="${blob([V(-200, -300), V(1280, -300), V(1180, 160), V(900, 330), V(560, 250), V(220, 330), V(-100, 160)])}" fill="${C.cloak1}" stroke="${INK}" stroke-width="5"/>`;
    for (let j = 0; j < 3; j++) { const pts = [V(-80, -60 + j * 70), V(1160, -60 + j * 70)]; for (let i = 0; i <= 14; i++) pts.push(V(lerp(1120, -40, i / 14), 90 + j * 86 - Math.abs(i - 7) * 10 + (i % 2 ? 50 + 50 * hash(i + j * 9) : 0))); cl += `<path d="M${pts.map(pt).join(" L")} Z" fill="${[C.cloak2, C.cloak1, C.cloak3][j]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
    s = bars + `<g transform="translate(0,${n(o.shiftY)})">${s}</g>` + moonTint(1) + `<g opacity="${op(Math.min(1, o.shiftY / 120))}">${cl}</g>`; }
  if (o.hand) { const ph = Math.sin(t * 1.5 + (o.hand.stroke ?? 0) * TAU); s += handInHair(t, V(810 + ph * 22, 330 + ph * 30), 0, ph, {}); }   // the bedside hand stays on her hair from the wide into the close-up
  s += lightBlobs(200, 500, [700, 420], C.moonCol, [0.1, 0.12], 81);
  if (sh > 0.02) s += `<g opacity="${op(0.5 * sh)}" ${MUL}><path d="${blob([V(-100, -200 + sh * 100), V(540, -400 + sh * 500), V(1180, -200 + sh * 100), V(1100, sh * 700), V(740, sh * 900), V(540, sh * 1000), V(340, sh * 900), V(-20, sh * 700)])}" fill="#2a3470" filter="url(#co-soft2)"/></g>`;
  return s;
}
// THE TWIST (dawn): "Abuela" strokes her hair, but the fingers in the curls are far too long
// the ordinary soft hand in her hair (shadow, sleeve, hand, rosary): shared by the dawn close-ups. fake 0 = a short, plump, curled hand with no nails showing
function handInHair(t, w, fake, ph, o = {}) {
  const tight = clamp(o.tight ?? 0), soft = 1 - clamp(fake * 2.5), L0 = lerp(1, 0.86, soft);
  const fh = { who: "abuela", len: L0 + 1.0 * fake, thick: lerp(1.12, 0.8, fake), nail: lerp(0, 0.05, soft ? 0 : 1) + 0.6 * fake, skin: mix(C.skinA, C.bone, 0.5 * fake), shade: mix(C.skinAS, C.boneS, 0.5 * fake), spread: lerp(0.85, 1.5, fake), curl: [0.28, 0.2, 0.24, 0.36].map((v, i) => lerp(v + 0.2 * soft, v, fake) + 0.06 * ph + 0.16 * tight + 0.03 * i * tight), thumb: 0.7, tcurl: 0.3, side: -1 };
  let s = `<g opacity="0.3" ${MUL}><g transform="translate(40,50)" filter="url(#co-soft2)">${arm({ root: { edge: "top", at: 1.0 }, wrist: w, s: 2.7, w0: 300, w1: 190, bare: 0.14, sleeve: "#6a5a8a", cuff: "band", rot: -36, hand: { who: "abuela", len: L0 + fake, thick: 1 - 0.2 * fake, spread: 1 + 0.5 * fake, curl: 0.3, skin: "#6a5a8a", shade: "#6a5a8a" } })}</g></g>`;   // the hand's shadow on the pillow
  s += arm({ root: { edge: "top", at: 1.0 }, wrist: w, s: 2.7 * (1 + 0.08 * fake), w0: 300, w1: 190, bare: 0.14, bend: 0.08, sleeve: C.black, cuff: "band", seed: 9, ink: "#0e0c16", rot: -36, hand: fh });
  // the rosary hangs from her wrist on the far side of the hand, clear of the fingers until the very end
  { const pts = [], rx = lerp(190, 70, fake); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; pts.push(V(w.x + rx + Math.cos(a) * -60 + ph * 10 * Math.sin(a), w.y + 10 + Math.sin(a) * 190)); } s += stroke("M" + pts.map(pt).join(" L"), "#5a4630", 4) + pts.map((q, i) => circ(q, i % 4 === 2 ? 14 : 10, i % 4 === 2 ? "#8a2f3c" : "#3a2a1c", `stroke="#0e0c16" stroke-width="2"`)).join("") + stroke(`M${n(pts[6].x)},${n(pts[6].y)} v90 M${n(pts[6].x - 24)},${n(pts[6].y + 36)} h48`, C.brass, 11); }
  return s;
}
export function twistClose(t = 0, o = {}) {
  const fake = clamp(o.fake ?? 1), ph = Math.sin(t * 1.5 + (o.stroke ?? 0) * TAU), w = V(770 + ph * 26, 330 + ph * 34);
  let s = pillowFace(t, { eyes: o.eyes ?? 1, look: o.look ?? 0.9, lookY: o.lookY ?? 0, brow: o.brow ?? -0.7, smile: -0.2, pale: o.pale ?? 0.4, grip: 0.8, ...(o.lucia || {}) }, { dx: -40 });
  s += handInHair(t, w, fake, ph, o);
  for (let i = 0; i < 9; i++) { const x = 250 + i * 62 + jit(i, 20), y = 560 - Math.sin(i / 8 * Math.PI) * 80 + jit(i + 4, 24), r = 62 + 26 * hash(i + 2); s += circ(V(x, y), r, C.hair, `stroke="${INK}" stroke-width="5"`) + stroke(`M${n(x - r * 0.5)},${n(y - r * 0.1)} a${n(r * 0.5)},${n(r * 0.5)} 0 1 1 ${n(r * 0.6)},${n(r * 0.45)}`, C.hairL, 8); }
  s += full("#f8dccc", MUL) + poly([V(-100, 0), V(500, 0), V(1180, 1500), V(1180, 1920), V(600, 1920)], "#ffd9a0", `opacity="0.2" ${SCR}`) + lightBlobs(150, 300, [760, 440], "#ffd08a", [0.1, 0.12], 85);
  return s;
}
// THE HELD MOMENT: seen from above the pillow. His long hooded face hangs over her closed eyes, sniffing her breath; his
// two hands are planted in the pillow either side of her head. The first time the whole face shows.
export function heldMoment(t = 0, o = {}) {
  const near = clamp(o.near ?? 1), sn = clamp(o.sniff ?? 1), K2 = 20.5, dy = 300, T = V(556 + Math.sin(t * 0.7) * 8, lerp(120, 372, near) + Math.sin(t * 1.1) * 7), rot = 6 + Math.sin(t * 0.8) * 1.5;
  const toS = (x, y) => { const a = rot * D; return V(T.x + (x * Math.cos(a) - y * Math.sin(a)) * K2, T.y + (x * Math.sin(a) + y * Math.cos(a)) * K2); };
  let s = full("#f4f0e6") + stroke("M-20,150 H1100 M-20,60 H1100", C.iron, 30) + [0, 1, 2, 3, 4, 5, 6].map((i) => stroke(`M${60 + i * 160},60 V330`, C.iron, 18) + circ(V(60 + i * 160, 150), 26, C.brass, `stroke="${INK}" stroke-width="4"`)).join("");
  s += `<g transform="translate(0,${dy})">${pillowFace(t, { eyes: 0, squeeze: o.squeeze ?? 0.9, tremble: o.tremble ?? 1, brow: -1, smile: -0.35, grip: 1, breathe: o.breathe ?? 0.5 })}</g>`;
  s += moonTint(1) + poly([V(-50, 500), V(420, 380), V(1130, 1500), V(1130, 1920), V(300, 1920)], "#cfe0ff", `opacity="0.16" ${SCR}`);
  // his shadow falls on the pillow and her hair
  s += `<g opacity="0.42" ${MUL}><path d="${blob([V(-60, 300), V(540, 200), V(1140, 300), V(1000, 760), V(760, 980), V(560, 1100), V(360, 980), V(80, 760)])}" fill="#2a3470" filter="url(#co-soft2)"/></g>`;
  // his hands in the pillow (arms from the top corners, fingers on their tips)
  for (const sx of [-1, 1]) s += ell(540 + sx * 420, 1130, 150, 34, "#1d2350", `opacity="0.4"`) + `<g style="filter:drop-shadow(0 0 5px rgba(190,214,255,0.95))">` + arm({ root: { edge: "top", at: 0.5 + sx * 0.49 }, wrist: V(540 + sx * 425, 830 + Math.sin(t * 1.2 + sx) * 6), s: 2.05, w0: 330, w1: 190, bare: 0.42, bend: sx * 0.16, sleeve: sx < 0 ? "#4a5a9e" : "#40508f", cuff: "rag", seed: 11 + sx, t, ink: INK, rot: 180 - sx * 8 + (sx < 0 ? 0 : 0), hand: { who: "coco", len: 1.7, thick: 1.5, claw: 0, spread: 2.2, curl: [0.2, 0.14, 0.16, 0.24], lift: [0, 1, 2, 3].map((i) => (o.tap ?? (sx > 0 ? 0.7 : 0)) * Math.max(0, Math.sin(t * 2.4 - i * 0.9)) ** 3), thumb: 0.9, tcurl: 0.5, side: -sx } }) + `</g>`;
  // the cloak: a ragged mass coming down from the top of the frame, cowl to hood (the head never leaves it)
  s += `<path d="${blob([V(-200, -300), V(1280, -300), V(1180, 160), V(900, 330), V(560, 250), V(220, 330), V(-100, 160)])}" fill="${C.cloak1}" stroke="${INK}" stroke-width="5"/>`;
  for (let j = 0; j < 3; j++) { const pts = [V(-80, -60 + j * 70), V(1160, -60 + j * 70)]; for (let i = 0; i <= 14; i++) pts.push(V(lerp(1120, -40, i / 14), 90 + j * 86 - Math.abs(i - 7) * 10 + (i % 2 ? 50 + 50 * hash(i + j * 9) + Math.sin(t * 1.3 + i + j) * 7 : 0))); s += `<path d="M${pts.map(pt).join(" L")} Z" fill="${[C.cloak2, C.cloak1, C.cloak3][j]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
  for (let i = 0; i < 26; i++) s += stroke(`M${n(60 + hash(i * 3) * 960)},${n(hash(i * 5) * 240)} l${n(jit(i, 12))},${n(30 + 40 * hash(i + 1))}`, i % 3 ? C.cloak0 : C.cloak3, 4, `opacity="0.6"`);
  s += `<g transform="translate(250,90) rotate(-10)"><path d="M-56,-46 L60,-38 L50,50 L-52,42 Z" fill="${C.cloak3}" stroke="${C.rim}" stroke-width="3" stroke-dasharray="12 10" opacity="0.8"/></g>`;
  s += seg(V(T.x, -40), T, 560, INK) + seg(V(T.x, -40), T, 548, C.cloak1);
  s += `<g transform="translate(${pt(T)}) rotate(${n(rot)}) scale(${K2})">${hoodSvg({ turn: 0.93, reveal: 1.5, glint: o.glint ?? 1, blink: o.blink, talk: o.talk, sniff: sn, sway: 1 }, t)}</g>`;
  // fine detail over the face: hollow cheeks, creases under the eyes, brow ridge, frayed threads from the hood's rim
  for (const sx of [-1, 1]) { for (let i = 0; i < 4; i++) s += seg(toS(sx * (5.3 - i * 0.3), 7.4 + i * 1.5), toS(sx * (4.3 - i * 0.3), 8.2 + i * 1.5), 2.6, "#4d5a84", `opacity="0.5"`);
    s += stroke(`M${pt(toS(sx * 1.2, 2.4))} Q${pt(toS(sx * 2.8, 3.4))} ${pt(toS(sx * 4.4, 2.2))} M${pt(toS(sx * 1.6, 3.4))} Q${pt(toS(sx * 2.8, 4.2))} ${pt(toS(sx * 4, 3.3))}`, C.boneS, 3, `opacity="0.7"`) + stroke(`M${pt(toS(sx * 0.9, -0.6))} Q${pt(toS(sx * 2.8, -1.8))} ${pt(toS(sx * 5, 0))}`, "#2a2f58", 6, `opacity="0.8"`); }
  for (let i = 0; i < 0; i++) { const an = (15 + i * 10) * D, q = toS(Math.cos(an) * 12, 2.6 + Math.sin(an) * 14.6), L = 30 + 90 * hash(i * 3 + 1), sw = Math.sin(t * 1.4 + i) * 9; s += stroke(`M${pt(q)} q${n(sw * 0.4)},${n(L * 0.5)} ${n(sw)},${n(L)}`, i % 2 ? C.cloak1 : C.cloak3, 4 + 3 * hash(i)); }
  // her breath rises into his nostrils; moon rim on the jaw
  const nose = toS(0, 9), from = V(520, 1320 + dy - 300);
  for (let i = 0; i < 0; i++) { const u = (t * 0.45 + i / 5) % 1, p0 = lp(from, nose, u), p1 = lp(from, nose, Math.min(1, u + 0.22)); s += stroke(`M${n(p0.x + Math.sin(u * 9 + i) * 22)},${n(p0.y)} Q${n((p0.x + p1.x) / 2 + Math.cos(u * 7 + i) * 30)},${n((p0.y + p1.y) / 2)} ${n(p1.x + Math.sin(u * 9 + i + 1) * 16)},${n(p1.y)}`, "#eef3ff", 7 - u * 4, `opacity="${op(0.45 * sn * Math.sin(u * Math.PI))}"`); }
  s += stroke(`M${pt(toS(-5.6, 2))} Q${pt(toS(-5.2, 8))} ${pt(toS(-2.6, 14.5))}`, "#e6eeff", 5, `opacity="0.7"`) + lightBlobs(T.x - 90, T.y + 200, [300, 170], C.moonCol, [0.08, 0.1], 93);
  return s;
}
// shadow fingers slide over the closed shutter
export function shadowFingers(t = 0, o = {}) {
  const u = clamp(o.u ?? 0.6), ck = (o.creak ?? 0) * Math.sin(t * 23) * 4;
  let s = full(C.woodS);
  for (let i = 0; i < 5; i++) { const x = i * 216 + ck * (i > 2 ? 1 : 0); s += rect(x + 5, 0, 206, H, i % 2 ? "#84593a" : "#77502f", `stroke="${INK}" stroke-width="3"`) + `<g transform="translate(${n(x)},0) scale(10)">${vGrain(0, 0, 21.6, 192, 300 + i * 7, C.woodS, 4, 0.5)}${vGrain(0, 40, 21.6, 150, 340 + i * 7, "#9a6e46", 3, 0.3)}</g>` + stroke(`M${n(x + 2)},0 V${H}`, "#dfeaff", 5, `opacity="0.9"`); }
  for (const y of [300, 1560]) { s += rect(-10, y, W + 20, 120, "#5f3f26", `stroke="${INK}" stroke-width="3"`) + `<g transform="translate(0,${y}) scale(10)">${grainLines(0, 0, 108, 12, y, C.woodS, 4, 0.4)}</g>`; for (let i = 0; i < 5; i++) s += circ(V(108 + i * 216, y + 60), 16, C.iron, `stroke="${INK}" stroke-width="2"`) + circ(V(103 + i * 216, y + 55), 5, "#6a7090"); }
  const tw = clamp(o.twitch ?? 0);   // the latch bar jolts on every knock
  s += `<g transform="rotate(${n(-4 * tw)},580,922) translate(${n(6 * tw)},${n(-4 * tw)})">` + rect(430, 900, 300, 44, C.iron, `rx="10" stroke="${INK}" stroke-width="3"`) + rect(540, 860, 40, 130, C.iron, `rx="8" stroke="${INK}" stroke-width="3"`) + circ(V(700, 922), 20, "#4a4e6a") + "</g>";
  s += `<path d="M0,0 H170 Q${n(120 + Math.sin(t) * 12)},960 ${n(150 + Math.sin(t * 1.1) * 20)},${H} H0 Z" fill="#ffffff" opacity="0.7"/>`; for (let y = 40; y < H; y += 74) for (let j = 0; j < 2; j++) s += circ(V(40 + j * 64, y + j * 36), 17, "none", `stroke="#ffffff" stroke-width="5"`);
  s += moonTint(1) + `<g filter="url(#co-soft2)"><rect x="470" y="0" width="140" height="${H}" fill="#cfe6ff" opacity="0.2" ${SCR}/></g><rect x="526" y="0" width="28" height="${H}" fill="#cfe6ff" opacity="0.5" ${SCR}/>`;
  const rc = clamp(o.recoil ?? 0), wx = lerp(1260, 560, u) + 70 * rc, hd = { who: "coco", len: 2.1, thick: 1.3, spread: 1.7, curl: (o.curl ?? 0.12) + 0.05 * Math.sin(t * 2), lift: [0, 1, 2, 3].map((i) => 0.6 * Math.max(0, Math.sin(t * 3 - i * 0.9)) ** 2), thumb: 0.9, side: 1 };
  s += `<g opacity="0.62" ${MUL}><g style="filter:brightness(0) blur(${n(2 + 8 * rc)}px)">${arm({ root: { edge: "right", at: 0.3 }, wrist: V(wx, 1000 + Math.sin(u * 5) * 30 - 40 * rc), s: 3.1 - 0.25 * rc, w0: 420, w1: 260, bare: 0.3, bend: 0.1, sleeve: "#000000", cuff: "rag", t, rot: -8, hand: hd })}</g></g>`;
  return s;
}
// tap on the roof: dust falls from between the beams
export function dustFall(t = 0, o = {}) {
  const tap = clamp(o.tap ?? 0.6), u = clamp(o.u ?? 0.5), tp = V(560, 640);
  let s = full("#f1ebde") + plaster(0, 0, W, H, 501, { cnt: 12, lw: 3, crack: "#b3a690", stain: "#d6cab2" });
  for (const [x0, x1, wd] of [[-140, 180, 210], [330, 520, 190], [800, 880, 200]]) { s += poly([V(x0, H), V(x0 + wd, H), V(x1 + wd * 0.62, -20), V(x1, -20)], C.wood, `stroke="${INK}" stroke-width="4"`) + poly([V(x0 + wd, H), V(x0 + wd + 50, H), V(x1 + wd * 0.62 + 30, -20), V(x1 + wd * 0.62, -20)], C.woodS); for (let i = 0; i < 6; i++) { const a = V(lerp(x0, x1, 0.02) + wd * (0.15 + i * 0.13), H), b = V(x1 + wd * 0.62 * (0.15 + i * 0.13), -20); s += stroke(`M${pt(a)} Q${n((a.x + b.x) / 2 + jit(i + x0, 30))},960 ${pt(b)}`, i % 2 ? C.woodS : C.woodL, 4, `opacity="0.6"`); } s += ell(lerp(x0, x1, 0.4) + wd * 0.4, 1100 + x0 * 0.3, 16, 34, C.woodS); }
  s += `<g><path d="M452,1022 L846,1046 L846,1074 L452,1050 Z" fill="${C.wood}" stroke="${INK}" stroke-width="4"/><path d="M458,1030 L840,1053" stroke="${C.woodL}" stroke-width="4" opacity="0.6"/>${rect(436, 1012, 34, 50, C.iron, `stroke="${INK}" stroke-width="3"`)}${rect(832, 1034, 34, 50, C.iron, `stroke="${INK}" stroke-width="3"`)}</g>` + stroke("M690,1049 v100", "#8a7a5a", 7) + circ(V(690, 1049), 10, "#5a4a32", `stroke="${INK}" stroke-width="2"`) + circ(V(690, 1149), 9, "#5a4a32") + [0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(690,1180) rotate(${n(Math.sin(t * 2 + i * 0.3) * (2 + tap * 5))})"><path d="M${-34 + (i % 2) * 40},${40 + i * 44} q-30,60 6,120 q40,-50 24,-120 Z" fill="${i % 2 ? "#c23a2e" : "#a82a26"}" stroke="${INK}" stroke-width="3"/><path d="M${-22 + (i % 2) * 40},${40 + i * 44} q8,-14 2,-24" stroke="#5a7a4a" stroke-width="6" fill="none"/></g>`).join("");   // a string of dried peppers
  for (let i = 0; i < 9; i++) s += stroke(`M1080,0 L${n(1080 - Math.cos(i * 0.19) * 330)},${n(Math.sin(i * 0.19) * 330)}`, "#ffffff", 1.6, `opacity="0.8"`); for (let r = 80; r < 330; r += 50) s += stroke(`M${1080 - r},6 Q${n(1080 - r * 0.62)},${n(r * 0.62)} 1076,${r}`, "#ffffff", 1.6, `opacity="0.8"`);
  s += stroke(`M${tp.x - 70},${tp.y - 20} l50,14 l30,-22 l40,30 l56,-8 M${tp.x},${tp.y} l-14,60 l20,40`, "#8a7a6a", 5) + moonTint(1) + poly([V(300, -20), V(760, -20), V(1000, H), V(380, H)], "#cfe0ff", `opacity="0.16" ${SCR}`);
  // two separate small puffs of matte wood dust, one per tap, each from its own seam, each with a quick sprinkle
  const taps = o.taps || [], seams = [V(500, 700), V(640, 690)];
  taps.forEach((t0, q) => { const a = t - t0; if (a < 0 || a > 2.2) return; const sm = seams[q % 2], ex = clamp(a / 0.5);
    s += cut(sm.x, sm.y + 18 + 60 * ex * ex, 22 + 30 * ex, 12 + 22 * ex, 7 + q, "#cdbf9f", `opacity="${op(0.5 * Math.exp(-a * 2.1))}" filter="url(#co-soft)"`, 12, 0.2);
    for (let i = 0; i < 26; i++) { const h = hash(i * 2.3 + q * 11), x = sm.x + jit(i * 3.1 + q, 56) * (0.4 + ex) + Math.sin(a * 3 + i) * 5, y = sm.y + 10 + (a * 70 + a * a * 420) * (0.45 + 0.7 * hash(i + 5 + q)), r = 1.6 + 3.2 * hash(i + 9); s += circ(V(x, y), r, h < 0.5 ? "#cdbf9f" : "#a8946e", `opacity="${op(0.8 * Math.exp(-a * 0.9))}"`); } });
  return s;
}
const ramp01 = (v, a, b) => ease(clamp((v - a) / (b - a)));
// Lucia's POV under the quilt: the book (no readable text), the torch, her two hands
export function torchTent(t = 0, o = {}) {
  const off = clamp(o.off || 0), sk = (o.shake || 0) * Math.sin(t * 29) * 8, up = clamp(o.up ?? 0), tk = clamp(o.tuck ?? 0), ang = -38 + 24 * up, lens = V(890 + 332 * Math.sin(ang * D), 1610 - 332 * Math.cos(ang * D));
  let s = `<g transform="scale(9)">${quiltPattern(0, 0, 121, 214, 5, 0.9)}</g>`;
  for (let i = 0; i < 11; i++) s += stroke(`M${540 + (i - 5) * 30},-20 Q${n(540 + (i - 5) * 120 + Math.sin(t * 0.8 + i) * 8)},700 ${n(540 + (i - 5) * 260)},${H}`, i % 2 ? "#7a2026" : "#ffd9a0", i % 2 ? 9 : 5, `opacity="${i % 2 ? 0.35 : 0.25}"`);
  s += `<radialGradient id="co-t${UID}" gradientUnits="userSpaceOnUse" cx="560" cy="1150" r="1150"><stop offset="0.25" stop-color="#fff"/><stop offset="0.7" stop-color="#c98a9a"/><stop offset="1" stop-color="#6a4a8a"/></radialGradient><rect width="${W}" height="${H}" fill="url(#co-t${UID++})" ${MUL}/>`;
  const rise = clamp(o.rise ?? 1);
  s += `<g transform="translate(0,${n(tk * 520 + (1 - ease(rise)) * 380)})">`;
  // the open book
  const bk = [V(150, 1020), V(545, 1000 + sk), V(940, 1030), V(1000, 1560), V(545, 1530 + sk), V(90, 1550)];
  s += poly([V(80, 1560), V(545, 1545), V(1010, 1570), V(1000, 1600), V(545, 1580), V(90, 1590)], "#8c2f33", `stroke="${INK}" stroke-width="4"`) + poly([bk[0], bk[1], bk[4], bk[5]], "#f6edd6", `stroke="${INK}" stroke-width="4"`) + poly([bk[1], bk[2], bk[3], bk[4]], "#fbf3de", `stroke="${INK}" stroke-width="4"`) + poly([bk[1], V(585, 1010), V(590, 1530), bk[4]], "#d6c8a8", `opacity="0.7"`);
  // left page: a painted picture (a house under a sun, hills, a tree) and three little pictures below: no writing anywhere
  s += poly([V(200, 1070), V(510, 1056), V(510, 1400), V(196, 1412)], "#a9c8e6", `stroke="${INK}" stroke-width="3"`) + circ(V(430, 1140), 34, "#f6d27a", `stroke="${INK}" stroke-width="2"`) + `<path d="M198,1340 Q300,1250 400,1318 T510,1296 L510,1400 L196,1412 Z" fill="#6f9a6c" stroke="${INK}" stroke-width="2"/>` + poly([V(262, 1286), V(344, 1282), V(346, 1352), V(264, 1356)], "#f6edd6", `stroke="${INK}" stroke-width="2"`) + poly([V(250, 1290), V(304, 1232), V(358, 1284)], "#b05c40", `stroke="${INK}" stroke-width="2"`) + rect(294, 1316, 24, 40, "#8a5a3a") + circ(V(440, 1290), 30, "#4f8a5c", `stroke="${INK}" stroke-width="2"`) + rect(436, 1300, 8, 54, "#6a4a2e");
  for (let i = 0; i < 3; i++) { const cx = 250 + i * 110, cy = 1478; s += circ(V(cx, cy), 34, "#fbf3de", `stroke="${INK}" stroke-width="3"`) + (i === 0 ? circ(V(cx, cy), 18, "#f0c24a") : i === 1 ? `<path d="M${cx},${cy - 22} L${cx + 7},${cy - 6} L${cx + 23},${cy - 6} L${cx + 10},${cy + 4} L${cx + 15},${cy + 20} L${cx},${cy + 10} L${cx - 15},${cy + 20} L${cx - 10},${cy + 4} L${cx - 23},${cy - 6} L${cx - 7},${cy - 6} Z" fill="#c8475c"/>` : flower(cx, cy, 11, "#c8475c")); }
  // right page: a little picture (a roof, a moon, a hooded shape) + three lines
  s += poly([V(630, 1070), V(900, 1084), V(912, 1330), V(628, 1318)], "#9db8e2", `stroke="${INK}" stroke-width="3"`) + circ(V(840, 1130), 26, "#fbf3de") + poly([V(630, 1318), V(632, 1250), V(912, 1230), V(912, 1330)], "#b05c40") + `<path d="M700,1262 L712,1200 Q722,1148 752,1096 Q784,1148 794,1200 L806,1258 Z" fill="#10163a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M728,1190 Q752,1128 778,1190 Q778,1236 752,1244 Q728,1236 728,1190 Z" fill="#aab7d0" stroke="${INK}" stroke-width="2.5"/><path d="M714,1196 Q724,1140 752,1104" stroke="#b4ceff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>` + circ(V(742, 1184), 6.5, "#fff3c4", `stroke="${INK}" stroke-width="1.5"`) + circ(V(764, 1184), 6.5, "#fff3c4", `stroke="${INK}" stroke-width="1.5"`) + circ(V(743, 1185), 2.6, "#1a1226") + circ(V(765, 1185), 2.6, "#1a1226");
  for (let i = 0; i < 3; i++) { const cx = 686 + i * 102, cy = 1432; s += circ(V(cx, cy), 32, "#fbf3de", `stroke="${INK}" stroke-width="3"`) + (i === 0 ? circ(V(cx, cy), 17, "#f6d27a") + circ(V(cx + 8, cy - 4), 15, "#fbf3de") : i === 1 ? flower(cx, cy, 10, "#4a7ab8") : circ(V(cx, cy), 15, "#6f9a6c") + circ(V(cx, cy), 6, "#fbf3de")); }
  // the torch in her right hand, her left hand flat on the page
  s += `<g transform="translate(890,1610) rotate(${n(ang)})">${rect(-44, -250, 88, 260, "#8f98a8", `rx="14" stroke="${INK}" stroke-width="4"`)}${rect(-58, -330, 116, 92, "#b9c2d0", `rx="12" stroke="${INK}" stroke-width="4"`)}${rect(-30, -246, 18, 250, "#dfe6f0", `opacity="0.6"`)}${rect(-10, -150, 26, 50, "#c23a2e", `rx="6" stroke="${INK}" stroke-width="3"`)}${ell(0, -332, 54, 14, off ? "#6a7080" : "#fff8d8", `stroke="${INK}" stroke-width="3"`)}</g>`;
  s += arm({ root: { edge: "bottom", at: 0.97 }, wrist: V(960, 1700), s: 2.3, bare: 0.2, bend: 0.05, sleeve: C.night, cuff: "lace", seed: 3, ink: "#3a2030", rot: -50, hand: { who: "lucia", curl: [0.85, 0.9, 0.9, 0.85], bend: -1, thumb: 0.3, tcurl: 0.7, side: 1 } });
  s += arm({ root: { edge: "bottom", at: 0.1 }, wrist: V(210, 1660), s: 2.2, bare: 0.2, bend: -0.05, sleeve: C.night, cuff: "lace", seed: 6, ink: "#3a2030", rot: 14, hand: { who: "lucia", curl: [0.1, 0.06, 0.1, 0.18], lift: [0, o.turnPage ?? 0, 0, 0], spread: 1.3, thumb: 0.8, side: -1 } });
  // four fingers wrap the barrel and the thumb rests on the red switch (it goes down when she switches off: o.press 0..1)
  { const pr = clamp(o.press ?? 0), ap = clamp(o.approach ?? 1), fg = (y, w) => `<rect x="${-58}" y="${y}" width="${w}" height="30" rx="15" fill="#eab892" stroke="#3a2030" stroke-width="3.5"/>`;
    s += `<g transform="translate(890,1610) rotate(${n(ang)})">${fg(-62, 104)}${fg(-30, 106)}${fg(2, 100)}<ellipse cx="${n(lerp(70, 14, ap))}" cy="${n(lerp(-190, -126, ap) + 10 * pr)}" rx="26" ry="17" fill="#eab892" stroke="#3a2030" stroke-width="3.5" transform="rotate(${n(lerp(-30, 0, ap))},${n(lerp(70, 14, ap))},${n(lerp(-190, -126, ap))})"/><path d="M${n(lerp(56, 0, ap))},${n(lerp(-196, -132, ap) + 10 * pr)} q12,-8 24,0" stroke="#f8dccb" stroke-width="4" fill="none" stroke-linecap="round"/></g>`; }
  s += "</g>";
  if (off < 0.98) s += `<g opacity="${op(1 - off)}">` + lightBlobs(lens.x - 40, lens.y - 100, [640, 420, 250], "#ffe2a0", [0.1, 0.14, 0.2], 97, 0.75) + poly([lens, V(lens.x - 460 * Math.cos(up * 1.0 + 0.2), lens.y - 380 - 520 * up), V(lens.x + 140, lens.y - 440 - 520 * up)], "#fff3c4", `opacity="0.14" ${SCR}`) + "</g>";
  // the canopy: the quilt arches over her like a tent, folds running down into the corners; the torch spill wraps up into it
  { const id = `co-can${UID++}`, d = "M-30,-1500 L1110,-1500 L1110,420 Q1040,190 800,120 Q540,60 280,120 Q40,190 -30,420 Z";
    s += `<g transform="translate(0,${n(tk * 1100)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#7a2026" stroke="${INK}" stroke-width="4"/><g clip-path="url(#${id})"><g transform="scale(9)" opacity="0.5">${quiltPattern(0, -20, 121, 60, 5, 0.2)}</g>`
      + [0, 1, 2, 3, 4, 5].map((i) => stroke(`M${n(90 + i * 180)},-40 Q${n(110 + i * 170 + 20 * Math.sin(t * 0.9 + i))},${n(70 + 10 * (i % 2))} ${n(130 + i * 160)},${n(i < 3 ? 380 - i * 90 : 150 + (i - 3) * 100)}`, "#2a0c16", 10, `opacity="0.4"`)).join("")
      + `<ellipse cx="540" cy="150" rx="620" ry="170" fill="#ffc070" opacity="${op(0.38 * (1 - off))}" ${SCR} filter="url(#co-soft2)"/><ellipse cx="540" cy="110" rx="330" ry="80" fill="#fff0c0" opacity="${op(0.3 * (1 - off))}" ${SCR} filter="url(#co-soft)"/></g>`
      + `<path d="M-30,420 Q40,190 280,120 Q540,60 800,120 Q1040,190 1110,420" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-30,440 Q40,210 280,140 Q540,80 800,140 Q1040,210 1110,440 L1110,520 Q1040,300 800,230 Q540,170 280,230 Q40,300 -30,520 Z" fill="#1b0e20" opacity="0.3" filter="url(#co-soft2)"/></g>`; }
  // the folded edge she lowers the book and torch behind (tk 0..1): the sheet turned down over the quilt, both hands come to rest on it
  if (tk > 0.01) { const fy = lerp(2000, 1360, ease(tk));
    s += `<g><path d="M-20,${n(fy + 40)} Q270,${n(fy - 10)} 540,${n(fy + 28)} Q810,${n(fy - 10)} 1100,${n(fy + 40)} L1100,2000 L-20,2000 Z" fill="${C.quilt}" stroke="${INK}" stroke-width="4"/><g clip-path="none"><g transform="translate(0,${n(fy + 50)}) scale(8.6)" opacity="0.95">${quiltPattern(0, 4, 126, 60, 9)}</g></g><path d="M-20,${n(fy + 6)} Q270,${n(fy - 44)} 540,${n(fy - 8)} Q810,${n(fy - 44)} 1100,${n(fy + 6)} L1100,${n(fy + 86)} Q810,${n(fy + 40)} 540,${n(fy + 76)} Q270,${n(fy + 40)} -20,${n(fy + 86)} Z" fill="${C.sheet}" stroke="${INK}" stroke-width="4"/>${stroke(`M-20,${n(fy + 50)} Q270,${n(fy + 6)} 540,${n(fy + 40)} Q810,${n(fy + 6)} 1100,${n(fy + 50)}`, C.thread, 5, `stroke-dasharray="14 12"`)}</g>`;
    for (const sx of [-1, 1]) s += `<g opacity="${op(ramp01(tk, 0.45, 0.9))}">` + arm({ root: { edge: "bottom", at: 0.5 + sx * 0.36 }, wrist: V(540 + sx * 250, fy - 30), s: 2.15, bare: 0.16, bend: sx * 0.1, sleeve: C.night, cuff: "lace", seed: 4 + sx, ink: "#3a2030", rot: -sx * 12, hand: { who: "lucia", side: -sx, curl: [0.75, 0.8, 0.8, 0.75], bend: 1, thumb: 0.2, tcurl: 0.6 } }) + "</g>"; }
  if (off > 0.02) s += moonTint(off);
  return s;
}
// the coconut on the shelf at dawn (a prop now: the face may turn, it no longer has to)
export function coconutClose(t = 0, o = {}) {
  const dawn = o.dawn ?? 1;
  let s = full("#efe9dc") + plaster(0, 0, W, 1300, 601, { cnt: 9, lw: 3, crack: "#b3a690", stain: "#d6cab2" });
  s += rect(-20, 1330, W + 40, 96, C.wood, `stroke="${INK}" stroke-width="5"`) + rect(-20, 1426, W + 40, 30, C.woodS) + `<g transform="translate(0,1330) scale(10)">${grainLines(0, 0, 108, 9.6, 5, C.woodS, 5, 0.4)}</g>` + stroke("M120,1456 v230 M120,1456 q150,30 180,200", C.iron, 24);
  s += `<g transform="translate(-60,1330) rotate(-8)">${rect(0, -560, 130, 560, "#3f7486", `stroke="${INK}" stroke-width="5"`)}${rect(0, -480, 130, 22, "#f0d890")}${rect(0, -150, 130, 22, "#f0d890")}</g>` + `<g transform="translate(80,1330)">${rect(0, -640, 110, 640, "#8c2f33", `stroke="${INK}" stroke-width="5"`)}${rect(0, -540, 110, 20, "#f0d890")}${rect(30, -420, 50, 150, "#f0d890", `opacity="0.6"`)}</g>`;
  s += stroke("M930,1330 q10,120 30,200 M1010,1330 q20,110 50,180", "#eef0ea", 50) + stroke("M912,1400 h56 M920,1470 h56 M996,1400 h56 M1010,1466 h56", C.thread, 18) + `<path d="M860,1330 L920,1120 L1080,1120 L1100,1330 Z" fill="#3f7486" stroke="${INK}" stroke-width="5"/>` + stroke("M874,1300 h220", "#eadcbc", 10, `stroke-dasharray="14 14"`);
  s += ell(560, 1330, 330, 26, "#5a3a2a", `opacity="0.4"`) + coconut(560, 1030, 300, { turn: o.turn ?? 1 });
  s += full(mix("#8a9ee0", "#f8dfcf", dawn), MUL) + poly([V(-100, 300), V(500, 0), V(1180, 900), V(1180, 1500), V(300, 1920), V(-100, 1920)], "#ffd9a0", `opacity="${op(0.22 * dawn)}" ${SCR}`) + lightBlobs(330, 880, [640, 380], "#ffd08a", [0.1 * dawn, 0.14 * dawn], 99);
  for (let i = 0; i < 40; i++) s += circ(V((hash(i * 3) * 1000 + t * (6 + 10 * hash(i))) % 1080, (hash(i * 7) * 1700 + Math.sin(t * 0.7 + i) * 30)), 2 + 3 * hash(i + 1), "#fff6dc", `opacity="${op(dawn * (0.25 + 0.4 * hash(i + 2)))}"`);
  return s;
}
