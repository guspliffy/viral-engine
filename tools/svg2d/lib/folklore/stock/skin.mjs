// Folklore stock PROP: an EMPTY SKIN as cloth (Painted Skin DESIGN.md section 2 "Empty"; Fable 5.2, 11 Dec 2026). Any stock person (makeStock /
// preset) drawn as a flat paper doll of itself: its own colours 12 % toward cream, eyes = REAL holes (what is behind shows through), the inner
// side cream silk. Cloth only: no red, no wet, no flesh, no bones. A later video can empty any stock person with it.
//   import { skinCloth, skinLast } from "./folklore/stock/skin.mjs";
//   resetIds();                                                     // stock.mjs, once per frame (clip ids)
//   svg += skinCloth(person, state, u, { at: { x, y, k } });        // k = px per head height (hh), the person's own scale
// state / u / where `at` is:
//   THE CLOTH IS EMPTY in every state: a robe (trunk, wrap collar, sash, skirt ending in its band) with a hood (the person's head, hair and
//   all). No legs, feet, shoes or hands: each sleeve ends in a flat empty cuff 0.40 wide (cloud band 0.12, the opening a cream ellipse 0.10).
//   "flat"   lying on a table, head toward o.dir (1 = screen right), the skirt's last o.over hh (default 1.2) hanging over the near edge.
//            Laid out 1.25 x wider than worn, sleeves spread 35 deg with one elbow fold, 4 fold lines on the skirt, head 3/4 face up, hair
//            fanned 0.8 round it (o.widen, o.armL / o.armR, o.fold, o.headYaw, o.fan override).
//            at = the point on the table's near edge where the skin bends. u = s since the lip painting began: the mouth is blank, stroke 1
//            (upper lip) is painted 0.3-0.9 s, stroke 2 (lower lip) 0.9-1.5 s (u >= 1.5: lips done; u < 0: blank; o.lips: colour, default
//            #b8334a). skinLast().mouth = the mouth's screen point, skinLast().tip = where the brush tip is now (hand target).
//   "held"   hanging from two shoulder grips 1.3 hh apart; at = the floor point under it, o.lift (hh, default 0.25) = hem above the floor, or
//            o.gripH (hh) = how high the two grips are held (Painted Skin: 5.6). The empty sleeves hang 10 deg from the trunk.
//            u = s (clock); o.shake 0..1 = shake strength (default 0): a wave +-0.12 hh at the shoulders to +-0.3 at the hem, o.hz (3) Hz,
//            3 f delay per hh down, the sleeves flap +-25 deg (lag 4 f), the head flops (lag 6 f) to o.flop (1 = screen right, default; -1 left).
//            skinLast().L / .R = the two grips (px): put the holder's hands there every frame (hold.mjs reachTo).
//   "slide"  u 0..1: falling off a wearer like a coat off the shoulders: the top folds down over the rest, cream lining out, the heap grows.
//            at = the floor point under it. (PS.slideOff in legend-pskin-creature.mjs stages it behind the demon.)
//   "pile"   the heap on the floor, 1.6 x 0.35 hh, 5 folds, ONE connected slack shape: 55 % the garment, 15 % its second cloth (apron / top),
//            30 % cream lining. No head volume: the face is a flat oval 0.6 x 0.45 with 2 real eye holes and one crease, half under a fold; the
//            bun lies flat. at = the floor point under its middle; u 0..1 = settling (0 = just landed, 1 = still); o.dir 1 | -1 = the hood's end.
//            skinLast().face = the oval's centre (px).
//   "roll"   rolled up as a scroll 0.5 x 2.2 hh, the lining person's side out (o.lining, or its own): cloud border 0.15, top band 0.7 with the
//            face 0.45 wide (hair and loops with it), sash, skirt band 0.9, hem band, cloud border 0.15. at = the scroll's centre, o.rot deg
//            (0 = lying level, -80 = standing like the sheet). u 0..1 = the rolling (30 f): the face crosses the cylinder twice (x = r sin a),
//            the loose end shrinks; u = 1: closed, a cream 3-turn spiral on the end, no ribbon.
// o (all optional): at, dir, lining: a second stock person whose FACE is painted on the cream inner side (one skin, two sides: the old
//   woman outside, the girl on the lining); side: "out" (default) | "in" (flat / held: show the lining side); draw: (person, pose, at) => svg
//   (default drawLayered when the person has layers, else drawStock); tone: 0.12 (how far the colours go toward cream).
// Sizes (hh): the skin is the person's own height; eye holes 0.19 x 0.075 dark almonds (L2, o.eyes "holes", default; "painted" = the worn face, eyes
//   open, no holes; held adds o.loose 1 = 2 loose hair locks a side; the shut stock lids go under a skin patch, so the cut is clean);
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
const D2 = Math.PI / 180;
// the stock person front-on at the origin (0, 0 = floor point), eyes shut: only its HEAD is used (the cloth below the neck is robeSvg)
function doll(person, k, o = {}) {
  const P = person.fig.P, len = (P.ua + P.fa) * 0.97, yaw = o.headYaw ?? 0;
  const bl = o.eyes === "painted" ? 0 : 1;   // L2: "painted" = the worn face, its own open drawn eyes; else the lids shut under the hole patch
  const pose = { root: [0, P.hip * 0.99, 0], yaw: 0, pitch: 0, side: 0, roll: 0, head: { yaw: 0, tilt: 0, nod: 0 }, blink: bl, expr: { state: "calm", blink: bl }, breath: 0,
    feet: { L: { ball: [0.17, 0.1, 0.1], planted: false, pitch: 62, yaw: 6 }, R: { ball: [-0.17, 0.1, 0.1], planted: false, pitch: 62, yaw: -6 } },
    hands: { L: { at: [P.sw + 0.2, P.shoulder - len, 0], pose: "open" }, R: { at: [-P.sw - 0.2, P.shoulder - len, 0], pose: "open" } }, cloth: { run: 0, kneel: 0, sit: 0 } };
  const p2 = toned(person, o.tone ?? 0.12), at = { x: 0, y: 0, k, yaw };
  const svg = quiet(() => (o.draw ?? (person.layers?.length ? drawLayered : drawStock))(p2, pose, at));
  const hy = -P.head * k, hw = person.def?.heads?.[person.id?.head]?.w ?? 0.8, gf = 0.3 * Math.sin(yaw * D2) * hw * k, cf = 1 - 0.55 * Math.abs(Math.sin(yaw * D2));
  return { svg, pose, P, hy, top: -(P.head + 0.62) * k, H: P.head + 0.62, eyes: [[gf - 0.18 * cf * k, hy - 0.06 * k], [gf + 0.18 * cf * k, hy - 0.06 * k]], cf, mouth: [gf, hy + 0.3 * k], sh: P.shoulder, sw: P.sw, skin: p2.colours.skin, skinS: p2.colours.skinS ?? mix(p2.colours.skin, "#1a1040", 0.2), c: p2.colours };
}
const liningOf = (svg) => svg.replace(/fill="(#[0-9a-fA-F]{3,8})"/g, `fill="${CREAM}"`).replace(/stroke="(#[0-9a-fA-F]{3,8})"/g, `stroke="${CREAM_S}"`).replace(/ opacity="[^"]*"/g, "");
// one cloud scroll (a curl with a tail), r px
function scroll(cx, cy, r, col, w, flip = 1) {
  const p = []; for (let i = 0; i <= 14; i++) { const q = i / 14, a = q * 2.5 * Math.PI, rr = r * (1 - 0.8 * q); p.push([cx + flip * rr * Math.cos(a), cy - rr * Math.sin(a)]); }
  return `<path d="M${n(cx + flip * 2.1 * r)},${n(cy + 0.45 * r)} Q${n(cx + flip * 1.5 * r)},${n(cy + 0.5 * r)} ${n(p[0][0])},${n(p[0][1])}${smoothD(p, false, 0.5).replace(/^M[^ ]+/, "")}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
}
const garmentCols = (c) => { const top = c.blouse ?? c.top ?? c.main ?? "#888888", sk = c.main ?? c.top ?? top; return { top, topS: c.blouseS ?? c.topS ?? mix(top, "#1a1040", 0.25), sk, skS: c.mainS ?? c.topS ?? mix(sk, "#1a1040", 0.28),
  band: c.skirtBand ?? null, mark: c.bandMark ?? c.mainS ?? c.topS ?? mix(sk, "#1a1040", 0.28), cuff: c.cuff ?? CREAM, collar: c.collar ?? CREAM, sash: c.sash ?? null, sashS: c.sashS ?? null, apron: c.apron ?? null, apronS: c.apronS ?? null }; };
// THE EMPTY ROBE (cloth only): trunk panel, wrap collar, sash, skirt ending in its band, and two sleeves that end in FLAT EMPTY CUFFS 0.40 wide
// (the opening: a cream ellipse 0.40 x 0.10). No legs, feet, shoes or hands. Local px: x right, y down, (0, 0) = the floor point; h = hh above it.
// o: armL / armR (deg the sleeve hangs out from the trunk), fold 0..1 (one elbow fold: the forearm part turns back 55 deg), widen (1.25 = laid out flat).
function robeSvg(person, k, c, o = {}) {
  const P = person.fig.P, lin = o.side === "in", G = garmentCols(c), W = o.widen ?? 1, sh = P.shoulder, sw = P.sw * W, hem = hemOf(person), waist = P.waistH ?? P.hip + 0.7, wh = 0.36 * W, hw = (P.hw + 0.1) * W, hemW = 1.5 * P.hw * W, nk = P.neck ?? sh + 0.16;
  const ink = Math.max(1.5, 0.03 * k), lw = Math.max(1, 0.016 * k), pt = (x, h) => [x * k, -h * k], F = (col) => (lin ? CREAM : col), Ls = lin ? CREAM_S : null;
  const pg = (pts, fill, st = INK, w = ink, sm = 0) => `<path d="${sm ? smoothD(pts, true, sm) : pathD(pts)}" fill="${fill}" stroke="${st}" stroke-width="${n(w)}" stroke-linejoin="round"/>`;
  const ln = (pts, col, w = lw) => `<path d="${smoothD(pts, false, 0.4)}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round"/>`;
  let s = "";
  // sleeves (behind the trunk)
  for (const [sd, deg] of [[-1, o.armR ?? 10], [1, o.armL ?? 10]]) {
    const a = deg * D2, a2 = a - (o.fold ?? 0) * 55 * D2, d1 = [sd * Math.sin(a), -Math.cos(a)], d2 = [sd * Math.sin(a2), -Math.cos(a2)], n1 = [sd * Math.cos(a), Math.sin(a)], n2 = [sd * Math.cos(a2), Math.sin(a2)], am = (a + a2) / 2, nE = [sd * Math.cos(am), Math.sin(am)];
    const S = [sd * sw * 0.9, sh - 0.14], E = [S[0] + d1[0] * P.ua, S[1] + d1[1] * P.ua], C = [E[0] + d2[0] * P.fa, E[1] + d2[1] * P.fa], B = [C[0] - d2[0] * 0.12, C[1] - d2[1] * 0.12];
    const q = (p, nn, w) => pt(p[0] + nn[0] * w, p[1] + nn[1] * w), col = F(G.top), colS = Ls ?? G.topS;
    s += pg([q(S, n1, 0.2), q(E, nE, 0.2), q(C, n2, 0.2), q(C, n2, -0.2), q(E, nE, -0.19), q(S, n1, -0.16)], col);
    s += `<path d="${pathD([q(lerp2h(S, E, 0.1), n1, -0.16), q(E, nE, -0.19), q(C, n2, -0.2), q(C, n2, -0.07), q(E, nE, -0.06), q(lerp2h(S, E, 0.1), n1, -0.04)])}" fill="${colS}"/>`;   // the under side: one shade strip
    if (k >= 40) s += ln([q(lerp2h(S, E, 0.25), n1, 0.06), q(E, nE, 0.02), q(lerp2h(E, C, 0.7), n2, 0.07)], colS) + ((o.fold ?? 0) > 0.2 ? ln([q(E, nE, 0.2), q(E, nE, -0.19)], colS, lw * 1.6) : "");
    // the cuff: a cloud band 0.12, then the flat empty opening
    s += pg([q(B, n2, 0.2), q(C, n2, 0.2), q(C, n2, -0.2), q(B, n2, -0.2)], F(G.cuff), INK, ink * 0.8);
    if (!lin && k >= 40) { const m = pt(lerp2h(B, C, 0.5)[0], lerp2h(B, C, 0.5)[1]); for (const e of [-0.09, 0.09]) s += scroll(m[0] + n2[0] * e * k, m[1] - n2[1] * e * k, 0.03 * k, G.mark, lw); }
    const cc = pt(C[0], C[1]);
    s += `<ellipse cx="${n(cc[0])}" cy="${n(cc[1])}" rx="${n(0.2 * k)}" ry="${n(0.05 * k)}" fill="${CREAM}" stroke="${INK}" stroke-width="${n(ink * 0.8)}" transform="rotate(${n(Math.atan2(-n2[1], n2[0]) / D2)} ${n(cc[0])} ${n(cc[1])})"/>`
      + `<ellipse cx="${n(cc[0] - d2[0] * 0.012 * k)}" cy="${n(cc[1] + d2[1] * 0.012 * k)}" rx="${n(0.13 * k)}" ry="${n(0.022 * k)}" fill="${CREAM_S}" transform="rotate(${n(Math.atan2(-n2[1], n2[0]) / D2)} ${n(cc[0])} ${n(cc[1])})"/>`;
  }
  // skirt: waist -> hips -> hem 1.5 x the hip width; it ENDS in its band (0.28 high, 5 cloud scrolls)
  const bh = 0.28, wAt = (h) => (h >= P.hip ? lerp(hw, wh, (h - P.hip) / (waist - P.hip)) : lerp(hemW, hw, (h - hem) / (P.hip - hem)));
  s += pg([pt(-wh, waist), pt(-hw, P.hip), pt(-hemW, hem), pt(hemW, hem), pt(hw, P.hip), pt(wh, waist)], F(G.sk));
  s += `<path d="${pathD([pt(wh * 0.45, waist), pt(hw * 0.5, P.hip), pt(hemW * 0.55, hem), pt(hemW, hem), pt(hw, P.hip), pt(wh, waist)])}" fill="${Ls ?? G.skS}" opacity="0.55"/>`;
  if (G.apron && !lin) s += pg([pt(-0.27 * W, waist - 0.02), pt(-0.33 * W, hem + 0.55), pt(0.33 * W, hem + 0.55), pt(0.27 * W, waist - 0.02)], G.apron, INK, ink * 0.7) + ln([pt(0.12 * W, waist - 0.1), pt(0.16 * W, hem + 0.65)], G.apronS ?? CREAM_S);
  if (k >= 40) for (const [x0, x1] of [[-0.24, -0.62], [-0.08, -0.2], [0.1, 0.26], [0.26, 0.66]]) s += ln([pt(x0 * wh / 0.36, waist - 0.12), pt(lerp(x0, x1, 0.5) * W, (waist + hem) / 2), pt(x1 * hemW / 0.54, hem + bh + 0.04)], Ls ?? G.skS, lw * 1.2);   // 4 fold lines
  s += pg([pt(-wAt(hem + bh), hem + bh), pt(-hemW, hem), pt(hemW, hem), pt(wAt(hem + bh), hem + bh)], F(G.band ?? G.skS), INK, ink * 0.8);
  if (!lin && k >= 40) for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.36 * hemW; s += scroll(x * k, -(hem + bh * 0.5) * k, 0.075 * k, G.band ? G.mark : G.sk, lw * 1.2, i % 2 ? -1 : 1); }
  // trunk: the top with its wrap V (the neck opening is empty: the hood hangs from the collar)
  const V = pt(0.02, sh - 0.34), nL = pt(-0.17, nk - 0.03), nR = pt(0.17, nk - 0.03);
  s += pg([nL, pt(-sw, sh + 0.02), pt(-sw + 0.05, sh - 0.45), pt(-wh, waist), pt(wh, waist), pt(sw - 0.05, sh - 0.45), pt(sw, sh + 0.02), nR, V], F(G.top));
  s += `<path d="${pathD([pt(sw * 0.5, sh - 0.2), pt(wh * 0.5, waist), pt(wh, waist), pt(sw - 0.05, sh - 0.45), pt(sw, sh + 0.02)])}" fill="${Ls ?? G.topS}" opacity="0.6"/>`;
  s += `<path d="${pathD([nR, V, pt(-wh * 0.6, waist + 0.04)], false)}" fill="none" stroke="${INK}" stroke-width="${n(0.07 * k + ink)}" stroke-linecap="round"/><path d="${pathD([nL, V], false)}" fill="none" stroke="${INK}" stroke-width="${n(0.07 * k + ink)}" stroke-linecap="round"/>`
    + `<path d="${pathD([nL, V], false)}" fill="none" stroke="${F(G.collar)}" stroke-width="${n(0.07 * k)}" stroke-linecap="round"/><path d="${pathD([nR, V, pt(-wh * 0.6, waist + 0.04)], false)}" fill="none" stroke="${F(G.collar)}" stroke-width="${n(0.07 * k)}" stroke-linecap="round"/>`;
  // sash at the waist + 2 tails
  if (G.sash || lin) { const sc = F(G.sash), ss = Ls ?? G.sashS ?? mix(G.sash, "#1a1040", 0.25);
    for (const [dx, len] of [[-0.05, 0.62], [0.07, 0.5]]) s += pg([pt(dx - 0.045, waist - 0.05), pt(dx + 0.045, waist - 0.05), pt(dx + 0.06 + dx * 0.5, waist - len), pt(dx - 0.05 + dx * 0.5, waist - len + 0.05)], sc, INK, ink * 0.7);
    s += pg([pt(-wh - 0.01, waist + 0.08), pt(wh + 0.01, waist + 0.08), pt(wh + 0.01, waist - 0.07), pt(-wh - 0.01, waist - 0.07)], sc, INK, ink * 0.8) + ln([pt(-wh, waist - 0.02), pt(wh, waist - 0.02)], ss); }
  return s;
}
const lerp2h = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// defs: the empty skin (robe + hood = the person's head with REAL eye holes 0.16 x 0.07), ready for <use>; side "in" = the cream inner side
// (optionally with a second person's face painted on it); o.fan (hh) = the hair fanned out round the head (lying on a table)
function defsOf(person, k, o) {
  const D = doll(person, k, o), id = uid("sk"), mid = uid("skm"), hc = uid("skn"), B = 12 * k, er = [(o.eyes === "painted" ? 0.08 : 0.095) * k * D.cf, (o.eyes === "painted" ? 0.035 : 0.0375) * k], P = D.P, nk = P.neck ?? D.sh + 0.16;
  // L2 (Sol r1 item 1, 11 Dec 2026): o.eyes "holes" (default, the EMPTY skin): each eye is a dark almond hole (the eye shape 0.19 x 0.075 filled
  // #1a1216, a soft lighter rim 0.01 round it, no ink line, no iris / pupil / lash / shine; brows kept); "painted" = the worn face (doll eyes open, no hole)
  const holeMode = o.eyes !== "painted", almond = (e, gx, gy) => { const x = e[0], y = e[1] + 0.012 * k, rx = er[0] + gx, ry = er[1] + gy;
    return `M${n(x - rx)},${n(y + 0.15 * ry)} Q${n(x - 0.2 * rx)},${n(y - 2 * ry)} ${n(x + rx)},${n(y - 0.1 * ry)} Q${n(x + 0.1 * rx)},${n(y + 1.75 * ry)} ${n(x - rx)},${n(y + 0.15 * ry)}Z`; };
  const holes = "";
  const rims = holeMode ? D.eyes.map((e) => `<path d="${almond(e, 0.011 * k, 0.009 * k)}" fill="${mix(o.side === "in" ? CREAM : D.skin, "#ffffff", 0.22)}" opacity="0.8"/>`
    + `<path d="${almond(e, 0, 0)}" fill="#1a1216"/><path d="${almond(e, -0.012 * k, -0.01 * k)}" fill="none" stroke="#2c2228" stroke-width="${n(Math.max(0.8, 0.012 * k))}" opacity="0.6"/>`).join("") : "";
  // the lid arcs of the shut stock eyes go under a skin patch, so each hole is a clean cut
  const patch = holeMode ? D.eyes.map((e) => `<ellipse cx="${n(e[0])}" cy="${n(e[1] + 0.02 * k)}" rx="${n(er[0] + 0.075 * k)}" ry="${n(er[1] + 0.055 * k)}" fill="${o.side === "in" ? CREAM : D.skin}"/>`).join("") : "";
  const headClip = `<clipPath id="${hc}"><rect x="${n(-1.6 * k)}" y="${n(-(D.H + 1.2) * k)}" width="${n(3.2 * k)}" height="${n((D.H + 1.2 - nk + 0.3) * k)}"/></clipPath>`;
  let head = `<g clip-path="url(#${hc})">${o.side === "in" ? liningOf(D.svg) : D.svg}</g>${patch}`, face = "", fan = "";
  if (o.lining && o.side === "in") {   // the second face, painted on the lining: that person's head, clipped to the face
    const G = doll(o.lining, k, { ...o, tone: 0.3 }), cid = uid("skf");
    face = `<clipPath id="${cid}"><ellipse cx="0" cy="${n(G.hy + 0.02 * k)}" rx="${n(0.36 * k)}" ry="${n(0.5 * k)}"/></clipPath><g clip-path="url(#${cid})" transform="translate(0 ${n(D.hy - G.hy)})">${G.svg}</g>`;
  }
  if (o.fan) {   // hair fanned on the table: a torn fan round the head, o.fan hh from the head centre
    const pts = [], NF = 13; for (let i = 0; i <= NF; i++) { const a = (-205 + (230 * i) / NF) * D2, r = o.fan * (0.82 + 0.18 * hash(i, 5)) * k; pts.push([Math.cos(a) * r, D.hy + Math.sin(a) * r]); if (i < NF) { const a2 = (-205 + (230 * (i + 0.5)) / NF) * D2; pts.push([Math.cos(a2) * r * 0.72, D.hy + Math.sin(a2) * r * 0.72]); } }
    const hc2 = o.side === "in" ? CREAM : D.c.hair ?? "#15111c";
    fan = `<path d="${pathD(pts)}" fill="${hc2}" stroke="${INK}" stroke-width="${n(Math.max(1.2, 0.02 * k))}" stroke-linejoin="round"/>`;
    for (const i of [2, 5, 8, 11]) { const a = (-205 + (230 * i) / NF) * D2; fan += `<path d="M${n(Math.cos(a) * 0.45 * k)},${n(D.hy + Math.sin(a) * 0.45 * k)} L${n(Math.cos(a) * o.fan * 0.74 * k)},${n(D.hy + Math.sin(a) * o.fan * 0.74 * k)}" stroke="${D.c.sheen ?? "#3d3350"}" stroke-width="${n(Math.max(1, 0.014 * k))}" fill="none"/>`; }
  }
  // the neck opening: the hood's skin runs down into the V
  const neck = `<path d="${pathD([[-0.17 * k, -(nk - 0.03) * k], [0.02 * k, -(D.sh - 0.34) * k], [0.17 * k, -(nk - 0.03) * k], [0.12 * k, -(nk + 0.12) * k], [-0.12 * k, -(nk + 0.12) * k]])}" fill="${o.side === "in" ? CREAM : D.skinS}"/>`;
  // L2 (Sol r1 item 1): o.loose (held: default 1) = loose hair falling from the hood past the shoulders, 2 tapered locks a side (0.07 wide, 1.0-1.3 long)
  let loose = "";
  if (o.loose) { const hw = (person.def?.heads?.[person.id?.head]?.w ?? 0.8) / 2, hc = o.side === "in" ? CREAM : D.c.hair ?? "#15111c";
    for (const sd of [-1, 1]) for (const j of [0, 1]) { const L = (1.0 + 0.3 * hash(j + (sd > 0 ? 2 : 0), 3)) * o.loose, x0 = sd * (hw - 0.02 + 0.05 * j), y0 = -0.16 + 0.1 * j, w0 = 0.075 - 0.015 * j, NS = 6, a = [], b = [];
      for (let i = 0; i <= NS; i++) { const v = i / NS, x = x0 + sd * (0.1 * v + 0.035 * Math.sin(v * 5 + j * 2)), y = y0 + L * v, w = w0 * (1 - 0.8 * v); a.push([(x - w / 2) * k, D.hy + y * k]); b.unshift([(x + w / 2) * k, D.hy + y * k]); }
      loose += `<path d="${smoothD([...a, ...b], true, 0.3)}" fill="${hc}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.014 * k))}" stroke-linejoin="round"/>`; } }
  const body = fan + neck + head + face + robeSvg(person, k, D.c, o) + loose;
  // 2 soft fold lines across (the skin was folded away)
  let folds = "";
  if (k >= 40) { const col = o.side === "in" ? CREAM_S : mix(D.c.main ?? D.c.top ?? D.skinS, "#2a1f3a", 0.35), w = Math.max(1, 0.014 * k);
    for (const h of [0.62, 0.34]) folds += `M${n(-0.6 * k)},${n(-h * D.H * k)} q${n(0.3 * k)},${n(0.04 * k)} ${n(0.6 * k)},0 t${n(0.6 * k)},0`;
    folds = `<path d="${folds}" fill="none" stroke="${col}" stroke-width="${n(w)}" opacity="0.5" stroke-linecap="round"/>`; }
  const defs = `<defs>${headClip}<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(1.5 * B)}"><rect x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(1.5 * B)}" fill="#fff"/>${holes}</mask>`
    + `<g id="${id}"><g mask="url(#${mid})">${body}</g>${rims}</g><g id="${id}f">${folds}</g></defs>`;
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
    const t = u, hz = o.hz ?? 3, A = clamp(o.shake ?? 0), w = 2 * Math.PI * hz, flap = 25 * A * Math.sin(w * (t - 4 * F30));
    // the empty sleeves hang 10 deg from the trunk and flap +-25 deg (lag 4 f); o.gripH (hh) = how high the two grips are held (else o.lift)
    const D = defsOf(person, k, { loose: 1, ...o, armL: 10 + flap, armR: 10 - flap }), sh = D.sh, st = 0.65 / D.sw, lift = o.gripH != null ? o.gripH - sh : o.lift ?? 0.25;   // grips 1.3 apart: the shoulders are pulled wide
    const wave = (h) => { const d = Math.max(0, sh - h), amp = lerp(0.12, 0.3, clamp(d / sh)); return A * amp * Math.sin(w * (t - 3 * F30 * d)); };
    const map = (h) => { const above = Math.max(0, h - sh), flop = above > 0 ? A * 0.3 * Math.sin(w * (t - 6 * F30)) * (above / 1.3) + (o.flop ?? 1) * (0.16 + 0.03 * Math.sin(1.3 * t)) * above * above : 0;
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
  // laid out: 1.25 x wider than worn, the sleeves spread 35 deg with one elbow fold, the head 3/4 face up, the hair fanned 0.8 round it
  const D = defsOf(person, k, { widen: 1.25, armL: 35, armR: 35, fold: 1, headYaw: 35 * dir, fan: 0.8, ...o }), over = o.over ?? 1.2, hem = hemOf(person), hE = hem + over, sq = o.squash ?? 0.5, cidA = uid("ska"), cidB = uid("skl"), BW = 8 * k;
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

// the heap (item 8): 1.6 x 0.35 hh, ONE connected slack shape with 5 folds: 55 % the garment, 15 % its second cloth (apron / top), 30 % cream
// lining. No head volume: the face is a FLAT oval 0.6 x 0.45 with 2 real eye holes and one crease across, half under a fold; the bun lies flat.
function pile(person, u, at, k, dir, o) {
  const c = toned(person, o.tone ?? 0.12).colours, G = garmentCols(c), W = 1.6, e = ease(u), Hh = 0.35 * lerp(1.3, 1, e), x = (v) => at.x + dir * v * W * k * lerp(0.9, 1, e), y = (h) => at.y - h * Hh * k;
  const main = G.sk, mainS = G.skS, sec = G.apron ?? G.top, secS = G.apronS ?? G.topS, ink = Math.max(1.5, 0.028 * k);
  const sh = (pts, f, w = ink) => `<path d="${smoothD(pts, true, 0.4)}" fill="${f}" stroke="${INK}" stroke-width="${n(w)}" stroke-linejoin="round"/>`;
  const fl = (a, b, col) => `<path d="M${n(a[0])},${n(a[1])} Q${n((a[0] + b[0]) / 2)},${n(Math.min(a[1], b[1]) - 0.05 * k)} ${n(b[0])},${n(b[1])}" fill="none" stroke="${col}" stroke-width="${n(Math.max(1, 0.02 * k))}" stroke-linecap="round"/>`;
  let s = `<ellipse cx="${n(at.x)}" cy="${n(at.y)}" rx="${n(0.9 * k)}" ry="${n(0.07 * k)}" fill="#0b0710" opacity="0.22"/>`;
  // the garment: one wide slack lump end to end (55 %)
  s += sh([[x(-0.5), y(0)], [x(-0.49), y(0.4)], [x(-0.36), y(0.82)], [x(-0.2), y(0.66)], [x(-0.04), y(1.0)], [x(0.14), y(0.78)], [x(0.3), y(0.9)], [x(0.44), y(0.5)], [x(0.5), y(0)]], main);
  // the flat face on the hood end: a skin oval lying on the heap; what is under it shows in the 2 eye holes
  const fx = x(0.27), fy = y(0) - 0.25 * k, rot = dir * -14, mid = uid("skp"), B = 2 * k, hair = c.hair ?? "#15111c";
  const eh = [-1, 1].map((sd) => `<ellipse cx="${n(sd * 0.13 * k)}" cy="${n(-0.05 * k)}" rx="${n(0.07 * k)}" ry="${n(0.032 * k)}"`);
  s += `<g transform="translate(${n(fx)} ${n(fy)}) rotate(${n(rot)})"><ellipse cx="0" cy="${n(-0.02 * k)}" rx="${n(0.2 * k)}" ry="${n(0.12 * k)}" fill="${mainS}"/>`
    + `<ellipse cx="${n(-dir * 0.02 * k)}" cy="${n(-0.25 * k)}" rx="${n(0.17 * k)}" ry="${n(0.05 * k)}" fill="${hair}" stroke="${INK}" stroke-width="${n(ink * 0.7)}"/>`   // the bun, flat
    + `<mask id="${mid}" maskUnits="userSpaceOnUse" x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(2 * B)}"><rect x="${n(-B)}" y="${n(-B)}" width="${n(2 * B)}" height="${n(2 * B)}" fill="#fff"/>${eh.map((q) => q + ` fill="#000"/>`).join("")}</mask>`
    + `<g mask="url(#${mid})"><ellipse cx="0" cy="0" rx="${n(0.3 * k)}" ry="${n(0.225 * k)}" fill="${c.skin}" stroke="${INK}" stroke-width="${n(ink * 0.8)}"/>`
    + `<path d="M${n(-0.29 * k)},${n(-0.08 * k)} Q0,${n(-0.3 * k)} ${n(0.29 * k)},${n(-0.08 * k)} Q0,${n(-0.2 * k)} ${n(-0.29 * k)},${n(-0.08 * k)}Z" fill="${hair}"/></g>`   // the hairline, flat
    + eh.map((q) => q + ` fill="none" stroke="${INK}" stroke-width="${n(Math.max(1, 0.016 * k))}"/>`).join("")
    + `<path d="M${n(-0.27 * k)},${n(0.04 * k)} Q${n(-0.05 * k)},${n(0.0 * k)} ${n(0.28 * k)},${n(0.07 * k)}" fill="none" stroke="${c.skinS ?? mix(c.skin, "#1a1040", 0.2)}" stroke-width="${n(Math.max(1, 0.02 * k))}" stroke-linecap="round"/></g>`;   // the crease across
  // the second cloth (15 %) and the cream lining (30 %): a fold of each lies over the lower half of the face
  s += sh([[x(0.02), y(0)], [x(0.06), y(0.42)], [x(0.2), y(0.5)], [x(0.34), y(0.3)], [x(0.47), y(0.36)], [x(0.5), y(0)]], sec, ink * 0.8);
  s += sh([[x(-0.5), y(0)], [x(-0.52), y(0.26)], [x(-0.4), y(0.5)], [x(-0.24), y(0.3)], [x(-0.1), y(0.56)], [x(0.04), y(0.34)], [x(0.1), y(0)]], CREAM, ink * 0.8);
  s += sh([[x(0.3), y(0)], [x(0.33), y(0.2)], [x(0.42), y(0.26)], [x(0.52), y(0.14)], [x(0.53), y(0)]], CREAM, ink * 0.7);
  // 5 folds
  s += fl([x(-0.42), y(0.6)], [x(-0.3), y(0.4)], mainS) + fl([x(-0.12), y(0.84)], [x(0.0), y(0.5)], mainS) + fl([x(0.1), y(0.3)], [x(0.3), y(0.14)], secS) + fl([x(-0.44), y(0.18)], [x(-0.28), y(0.12)], CREAM_S) + fl([x(-0.2), y(0.2)], [x(-0.02), y(0.16)], CREAM_S);
  LAST = { w: W * k, h: Hh * k, face: [fx, fy] };
  return s;
}

// the scroll: local X = along the axis (2.2), local Y = across (0.5). The lining person's side is out: cloud border 0.15, top band 0.7 (pink) with
// the face 0.45 wide (hair and loops with it), sash, skirt band 0.9 (lilac), hem band, cloud border 0.15; a cream 3-turn spiral on the end.
function roll(person, u, at, k, o) {
  const face = o.lining ?? person, G = doll(face, k, { ...o, tone: 0.2 }), C = garmentCols(G.c), L = 2.2 * k, r = lerp(0.16, 0.25, ease(u)) * k, rot = o.rot ?? 0, a = 4 * Math.PI * clamp(u), cA = Math.cos(a), sA = Math.sin(a);
  const main = doll(person, k, o).c, pm = garmentCols(main).sk, cid = uid("skr"), fc = uid("skq"), ink = Math.max(1.5, 0.03 * k), lw = Math.max(1, 0.016 * k);
  let s = `<g transform="translate(${n(at.x)} ${n(at.y)}) rotate(${n(rot)})">`;
  // the loose end still lying flat (the outer person's cloth up), shrinking as it is rolled in
  const loose = (1 - ease(u)) * 0.55 * k;
  if (loose > 2) s += `<path d="M${n(-L / 2)},${n(r * 0.6)} L${n(L / 2)},${n(r * 0.6)} L${n(L / 2 + 0.16 * k)},${n(r + loose)} Q${n(0)},${n(r + loose * 1.25)} ${n(-L / 2 - 0.16 * k)},${n(r + loose)} Z" fill="${pm}" stroke="${INK}" stroke-width="${n(ink)}" stroke-linejoin="round"/>`
    + `<path d="M${n(-L / 2)},${n(r + loose * 0.5)} L${n(L / 2)},${n(r + loose * 0.55)}" fill="none" stroke="${garmentCols(main).skS}" stroke-width="${n(lw)}"/>`;
  // the cylinder in bands (hh from the head end): border | top | sash | skirt | hem band | border
  const X = (h) => L / 2 - h * k, bands = [[0, 0.15, CREAM, 1], [0.15, 0.85, C.top, 0], [0.85, 0.95, C.sash ?? C.topS, 0], [0.95, 1.85, C.sk, 0], [1.85, 2.05, C.band ?? C.skS, 2], [2.05, 2.2, CREAM, 1]];
  s += `<rect x="${n(-L / 2)}" y="${n(-r)}" width="${n(L)}" height="${n(2 * r)}" rx="${n(r * 0.3)}" fill="${CREAM}" stroke="${INK}" stroke-width="${n(ink)}"/>`;
  s += `<clipPath id="${cid}"><rect x="${n(-L / 2)}" y="${n(-r)}" width="${n(L)}" height="${n(2 * r)}" rx="${n(r * 0.3)}"/></clipPath><g clip-path="url(#${cid})">`;
  for (const [h0, h1, col, kind] of bands) { s += `<rect x="${n(X(h1))}" y="${n(-r)}" width="${n((h1 - h0) * k)}" height="${n(2 * r)}" fill="${col}"/>`;
    if (kind && k >= 40) { const nS = kind === 1 ? 1 : 2; for (let i = 0; i < 3; i++) { const b = a + (i * 2 * Math.PI) / 3; if (Math.cos(b) > 0.15) for (let j = 0; j < nS; j++) s += scroll(X(h0 + (h1 - h0) * (j + 0.5) / nS), r * Math.sin(b), 0.045 * k * Math.cos(b), C.mark, lw * 1.2, i % 2 ? -1 : 1); } }
    if (h0 > 0) s += `<path d="M${n(X(h0))},${n(-r)} V${n(r)}" stroke="${INK}" stroke-width="${n(lw)}" fill="none"/>`; }
  // the face: 0.45 wide, crosses the cylinder twice in the 30 f (y = r sin a), squeezed by cos a, hidden on the far side
  if (cA > 0.06) { const sc = 0.5625, fx = X(0.5);
    s += `<clipPath id="${fc}"><rect x="${n(-0.75 * k)}" y="${n(G.hy - 1.3 * k)}" width="${n(1.5 * k)}" height="${n(1.82 * k)}"/></clipPath>`
      + `<g transform="translate(${n(fx)} ${n(r * sA)}) rotate(90) scale(${n4(sc * cA)} ${n4(sc)}) translate(0 ${n(-G.hy)})"><g clip-path="url(#${fc})">${G.svg}</g></g>`; }
  // the round of the cylinder: one shade band underneath
  s += `<rect x="${n(-L / 2)}" y="${n(r * 0.5)}" width="${n(L)}" height="${n(r)}" fill="#2a1f3a" opacity="0.22"/></g>`;
  s += `<rect x="${n(-L / 2)}" y="${n(-r)}" width="${n(L)}" height="${n(2 * r)}" rx="${n(r * 0.3)}" fill="none" stroke="${INK}" stroke-width="${n(ink)}"/>`;
  // the end: a 3-turn cream spiral
  const ex = -L / 2, sp = []; for (let i = 0; i <= 48; i++) { const q = i / 48, ang = q * 6 * Math.PI, rr = r * (1 - 0.86 * q); sp.push([ex + 0.36 * rr * Math.cos(ang), rr * Math.sin(ang)]); }
  s += `<ellipse cx="${n(ex)}" cy="0" rx="${n(0.36 * r)}" ry="${n(r)}" fill="${CREAM}" stroke="${INK}" stroke-width="${n(Math.max(1.5, 0.028 * k))}"/><path d="${pathD(sp, false)}" fill="none" stroke="${CREAM_S}" stroke-width="${n(Math.max(1, 0.02 * k))}"/>`;
  LAST = { len: L, r };
  return s + "</g>";
}
