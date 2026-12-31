// The Jorōgumo, the spider bride (legend/jorogumo design/DESIGN.md sections 1, 2; Fable 11 Dec 2026): a pale woman with knee-long black hair in
// a gold-and-black banded kimono (the jorō spider's colours), whose smile holds too long. One coded creature on the stock TALL body
// (folklore/stock/tall.mjs, H 7.8): arms and mittens are the stock limb code, everything else (head, face states, hair chains, kimono,
// sleeves, obi) is drawn here. Self-contained svg strings, deterministic (seeded sines; no Math.random, no clock).
// (F2's legs, true form, shadow and leg tip live in ./jorogumo-legs.mjs and import joroFace from here.)
//
// ---------------------------------------------------------------------------------------------------------------- joroFace (head only)
//   import { joroFace } from ".../folklore/cast/jorogumo.mjs";      import { resetIds } from ".../folklore/stock/stock.mjs";
//   resetIds();                                                      // once per svg (clip ids)
//   svg += joroFace(x, y, k, "held", { rot: 180, hairDir: 90 });     // the ceiling face: chin up, hair still hangs to the frame bottom
// x, y = the HEAD CENTRE in px (crown 0.5 hh above it, chin 0.5 below, along the head's own axis); k = px per hh (the head is 1 hh high, 0.78 wide).
// state = "sweet" | "held" | "black" (or { state, held: 0..1 }):
//   sweet  closed red lips 0.20 wide, corners up 0.02; almond eyes with the lid 15 % down; blinks (o.blink)
//   held   lips 0.27 wide, sharp corners up 0.035; eyes 1.15 x open, the dark disc 0.75 x: white shows round it. o.held 0..1 blends sweet -> held
//          (joroHeld(t - t0) gives the 10 f ease); it never blinks.
//   black  the mouth of `held`; each eye is its OWN level outline filled #0b0a10 with one glint #8fa6c8, no white, no iris. A cut, never a fade.
//   The eye outline is LEVEL in every state (outer corner 0.006 hh above the inner one) and never enlarged past 1.15 x.
// o (all optional):
//   yaw 0        deg: 0 front, +90 profile facing screen right, -90 left, |yaw| > 120 = from behind (hair only)
//   rot 0        deg roll of the whole head (180 = upside down, chin up); tilt (deg) is added to it (shot 15: joroTilt(t) -> 0..10)
//   nod 0        deg: + = face down, - = face up (moves the features on the skull, +-18 at most)
//   talk 0       0..1 mouth (makeTalk mouthOf): a dark slot #2a1420, at most 0.05 hh high, no teeth, no tongue
//   blink 0      0..1 lid (sweet only; joroBlink(t) gives it)      look 0   -1..1 iris slide
//   hairDir 90   deg on screen the hair hangs to (0 right, 90 down); the side curtains shorten when the head is turned over
//   locks true   the two front locks (one each side of the face, to 3.0 hh below the crown); false = cap only
//   lockLen 2.0  hh, length of a front lock from its root at jaw height       t 0  s, for the idle sway (0.10 hh, T 3.2 s, 0.4 s phase step per lock)
//   sway 0.10    hh at the lock tip (0.20 after a head turn)      lag [0, 0]  hh on screen the lock TIPS trail by (the middle points take 1/3 and 2/3)
//   sil null     colour: head + hair as ONE flat shape of that colour, no features (the dim shape behind the falls; shadows)
//   owner null   string: logs the head for facecheck / headcheck (logHead); neck: { top: [x, y], base: [x, y] } px for that log
//   splay 0      hh the front lock tips stand OUT from the face (drawJoro uses 0.26: the locks fall over her shoulders and leave the obi free)
//   sheen true   the hair's sheen lines (#3d3560; dropped below k 40)
// After each call joroFace.last = { crown, chin, eyes: [{ side, c: [x, y], w }], mouth: [x, y], lockRoots: [[x, y], ...], lockTips: [[x, y], ...] } in px.
import { logHead } from "../../limbs.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { n, D2R, clamp, lerp, mix, uid, pathD, smoothD, P2, sgn, headFrame, headLocal, toScreen } from "../stock/draw.mjs";

export const COL = { skin: "#efe3dc", skinS: "#d3c3c6", nose: "#b9a3ac", lips: "#b3262e", lipS: "#7f1a24", iris: "#2a1c1c", white: "#fbf7f2", out: "#15111c",
  hair: "#15111c", sheen: "#3d3560", brow: "#2b2233", gold: "#e0b23c", goldS: "#b8892b", navy: "#1a2036", navyS: "#121728", web: "#6f86a8",
  obi: "#b3262e", obiS: "#7f1a24", collar: "#f1e9d8", collarS: "#d6cfbd", black: "#0b0a10", glint: "#8fa6c8", slot: "#2a1420", dim: "#232a3f" };
const HEAD = { w: 0.78, chin: 1.05, jaw: 0.42 };   // the stock woman's oval head
const F30 = 1 / 30, TAU = 2 * Math.PI;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const easeOut = (u) => { u = clamp(u); return 1 - (1 - u) * (1 - u); };
const rot2 = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const inkOf = (k) => Math.max(1.6, 0.03 * k);
// a closed filled shape with her own outline colour (stock shape() uses the stock ink)
const fillD = (d, fill, k, o = {}) => (o.ink === false ? "" : `<path d="${d}" fill="none" stroke="${o.out ?? COL.out}" stroke-width="${n(2 * (o.w ?? inkOf(k)))}" stroke-linejoin="round"/>`) + `<path d="${d}" fill="${fill}"/>`;
const stroke = (d, col, w, o = {}) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="${o.cap ?? "round"}" stroke-linejoin="round"${o.op != null ? ` opacity="${o.op}"` : ""}/>`;

// ---- timing helpers for the face
export const joroHeld = (t) => ease(t / (10 * F30));                       // sweet -> held over 10 f from t = 0, then frozen
export const joroTilt = (t, deg = 10) => deg * ease(t / (8 * F30));        // shot 15: the head roll over 8 f
export function joroBlink(t, seed = 0) {                                   // sweet only: a 5 f blink every 3.1-4.3 s
  const T = 3.7, i = Math.floor((t + seed * 1.3) / T), ph = (t + seed * 1.3) - i * T, off = 0.9 + 0.6 * Math.sin(i * 12.9898 + seed * 4.1) ** 2, f = (ph - off) / F30;
  return f < 0 || f > 5 ? 0 : f < 2 ? f / 2 : 1 - (f - 2) / 3;
}

// a hair lock: a 4-point chain from `root` (px) hanging `len` hh toward dirDeg; tip sways and lags; returns the axis points
function lockAxis(root, len, k, dirDeg, o = {}) {
  const a = dirDeg * D2R, d = [Math.cos(a), Math.sin(a)], nrm = [-d[1], d[0]], lag = o.lag ?? [0, 0], fr = [0, 0.34, 0.68, 1];
  const sw = (o.sway ?? 0.10) * Math.sin((TAU * ((o.t ?? 0) - 0.4 * (o.i ?? 0))) / 3.2), bow = o.bow ?? 0;
  return fr.map((u, j) => { const s = sw * u * u + bow * Math.sin(Math.PI * u) * 0.5 + (o.splay ?? 0) * u, lg = typeof lag === "function" ? lag(j) : [lag[0] * u, lag[1] * u];
    return [root[0] + (d[0] * len * u + nrm[0] * s + lg[0]) * k, root[1] + (d[1] * len * u + nrm[1] * s + lg[1]) * k]; });
}
// a lock's outline: the chain splined (Catmull-Rom), then a tube of the widths, as a plain polyline (its points are at most 12 px apart)
function spline(pts, m = 6) {
  const out = [], g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < m; j++) { const u = j / m, p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * u * u * u))); }
  out.push(pts[pts.length - 1]); return out;
}
const lockD = (axis, widths, m = 5) => { const A = spline(axis, m), Wd = []; for (let i = 0; i < axis.length - 1; i++) for (let j = 0; j < m; j++) Wd.push(lerp(widths[i], widths[i + 1], j / m)); Wd.push(widths[widths.length - 1]); return pathD(tubeOutline(A, Wd)); };

// the head: returns its layers (locks, skin + face, cap) so drawJoro can order them with the body
function headParts(x, y, k, state, o = {}) {
  const stt = typeof state === "object" && state ? state : { state }, name = stt.state ?? "sweet", black = name === "black";
  const held = clamp(o.held ?? stt.held ?? (name === "sweet" ? 0 : 1)), c = { ...COL, ...(o.col ?? {}) };
  const F = headFrame({ head: { x, y, yaw: o.yaw ?? 0, tilt: (o.rot ?? 0) + (o.tilt ?? 0), nod: o.nod ?? 0 } }, k, HEAD);
  const s = F.s, as = F.as, f = F.f, sil = o.sil ?? null, t = o.t ?? 0, hairDir = o.hairDir ?? 90;
  const B = clamp((0.90 - as) / 0.30), cfT = 1 - as * (0.55 - 0.20 * B), nodY = clamp(F.nod / 18, -1.2, 1.2) * 0.06;
  const hx = (xx) => F.fcx + xx * (xx * f > 0 ? cfT : F.cf);
  const Pt = (xx, yy) => { const q = F.p(xx, yy); return `${n(q[0])},${n(q[1])}`; };
  const hl = headLocal(F), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  // how far the head is turned over against the hair's fall: 0 upright .. 1 upside down
  const over = clamp((1 - Math.cos((F.tilt + 90 - hairDir) * D2R)) / 2 * 1.3 - 0.1), yEnd = lerp(0.58, 0.04, over);
  // ---- hair cap: two curtains from a centre parting (local hh; outer edge on the skull, inner edge = the face opening)
  const innerX = (yy) => { const T = [[-0.43, 0], [-0.405, 0.11], [-0.31, 0.24], [-0.15, 0.325], [0.05, 0.355], [0.30, 0.345], [0.58, 0.33]]; if (yy <= T[0][0]) return 0; for (let i = 1; i < T.length; i++) if (yy <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (yy - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  const wy = (yy) => clamp((yy + 0.53) / 0.13);   // the skull top does not slide with the yaw, the face opening does
  const capHalf = (sd) => {
    const facing = sd * f > 0 && as > 0.02, O = [[-0.03, -0.555], [0.14, -0.548], [0.30, -0.475], [0.41, -0.32], [0.455, -0.10], [0.47, 0.15], [0.465, 0.40], [0.45, 0.58]];
    const I = [[0.33, 0.58], [0.345, 0.30], [0.355, 0.05], [0.325, -0.15], [0.24, -0.31], [0.11, -0.405], [0.0, -0.43], [-0.03, -0.48]];
    const cut = (L) => L.filter((q) => q[1] <= yEnd + 0.26).map((q) => [q[0], Math.min(q[1], yEnd)]);
    const mapI = (q) => [lerp(sd * q[0], hx(sd * q[0]), wy(q[1])), q[1]];
    const mapO = (q) => { if (F.back) return [sd * q[0] * 1.02, q[1]]; if (!facing) return [sd * q[0] * (1 + 0.10 * as) + (as > 0.02 ? -f * 0.02 * as : 0), q[1]];
      const xi = innerX(q[1]), base = lerp(sd * xi, hx(sd * xi), wy(q[1])); return [base + sd * (q[0] - xi) * clamp(1 - 1.15 * as), q[1]]; };
    if (F.back) return cut(O).map(mapO).concat([[sd * 0.2, yEnd], [-sd * 0.03, yEnd]]);
    return cut(O).map(mapO).concat(cut(I).map(mapI));
  };
  const halves = [-1, 1].filter((sd) => !(sd * f > 0 && as > 0.86)).map((sd) => ({ sd, loc: capHalf(sd) }));
  const capDs = halves.map((h) => smoothD(toScreen(F, h.loc), true, 0.3));
  // ---- front locks (roots under the curtain ends, in px)
  const locks = [], lockRoots = [], lockTips = [];
  if (o.locks !== false && !F.back) for (const h of halves) {
    const sd = h.sd, facing = sd * f > 0 && as > 0.02, xo = facing ? lerp(0.39, hx(sd * 0.345) * sd + 0.035 * clamp(1 - 1.15 * as), wy(0.5)) : 0.39 * (1 + 0.06 * as), xr = facing ? sd * xo : lerp(sd * 0.39, (hx(sd * 0.34) + sd * 0.45 * (1 + 0.1 * as)) / 2, wy(0.5));
    const w0 = (facing ? 0.15 * clamp(1 - 1.0 * as, 0.3, 1) : 0.15) * k, root = F.p(xr, yEnd - 0.12), len = (o.lockLen ?? 2.0) + (0.58 - yEnd) + 0.12;
    const ax = lockAxis(root, len, k, hairDir, { t, i: sd < 0 ? 0 : 1, sway: o.sway, lag: o.lag, bow: -sd * 0.05 * (1 - over), splay: -sd * (o.splay ?? 0) * (1 - over) * (facing ? clamp(1 - 1.4 * as) : 1) });
    locks.push({ sd, facing, ax, d: lockD(ax, [w0, w0 * 0.92, w0 * 0.62, 0]) }); lockRoots.push(root); lockTips.push(ax[3]);
  }
  const crown = F.p(0, -1.05 * F.ry), chin = F.p(0.19 * s * F.rx, F.chin * F.ry), out = { F, crown, chin, eyes: [], mouth: null, lockRoots, lockTips, over, yEnd };
  if (o.owner) logHead({ owner: o.owner, head: [x, y], rot: F.tilt, headH: k, headW: 0.94 * k, jaw: P2(chin), neckTop: P2(o.neck?.top ?? F.p(0, 0.34)), neckBase: P2(o.neck?.base ?? F.p(0, 0.72)), k: 1, view: F.back ? "back" : as > 0.7 ? "side" : "front", hidden: !!sil });
  // ---- silhouette: one flat shape
  if (sil) {
    out.locks = locks.map((l) => `<path d="${l.d}" fill="${sil}"/>`).join("");
    out.skin = `<path d="${hd}" fill="${sil}" stroke="${sil}" stroke-width="${n(inkOf(k))}"/>`; out.cap = capDs.map((d) => `<path d="${d}" fill="${sil}" stroke="${sil}" stroke-width="${n(inkOf(k))}"/>`).join("");
    return out;
  }
  const sheenOn = o.sheen !== false && k >= 40, lw = Math.max(1, 0.012 * k);
  out.locks = locks.map((l) => fillD(l.d, c.hair, k) + (sheenOn ? stroke(smoothD([lerpP(l.ax[0], l.ax[1], 0.3), l.ax[1], l.ax[2], lerpP(l.ax[2], l.ax[3], 0.55)], false, 0.4), c.sheen, lw) : "")).join("");
  // ---- skin + face
  let sk = fillD(hd, c.skin, k);
  if (F.back) { out.skin = sk; out.cap = capDs.map((d) => fillD(d, c.hair, k)).join("") + fillD(smoothD(toScreen(F, headLocal(F, { grow: 1.07 })), true, 0.35), c.hair, k) + (sheenOn ? stroke(`M${Pt(0, -0.54)} L${Pt(0, 0.1)}`, c.sheen, lw) + [-1, 1].map((sd) => stroke(`M${Pt(sd * 0.05, -0.5)} Q${Pt(sd * 0.33, -0.3)} ${Pt(sd * 0.36, 0.2)}`, c.sheen, lw)).join("") : ""); return out; }
  const cid = uid("jh");
  sk += `<clipPath id="${cid}"><path d="${hd}"/></clipPath><g clip-path="url(#${cid})">`;
  // the hair's shadow on the forehead and temples
  sk += capDs.map((d) => `<path d="${d}" fill="${c.skinS}" stroke="${c.skinS}" stroke-width="${n(0.07 * k)}" stroke-linejoin="round"/>`).join("");
  // eyes
  const ey = -0.05 + nodY, W = 0.19, open = black || held > 0 ? 1 : 1 - clamp(o.blink ?? 0);
  const huFull = lerp(0.052, 0.076, held), hl0 = lerp(0.027, 0.029, held);
  for (const side of [-1, 1]) {
    const facingEye = side === f && as > 0.02;
    if (!facingEye && Math.abs(F.yaw) > 65) continue;   // the stock rule: past 65 deg only the eye on the facing side is seen
    const ws = 1 - 0.15 * as - 0.45 * as * (side === f ? B : 1 - B), cx = hx(side * 0.175), a = (W / 2) * ws;
    const inn = [cx - side * a, ey], outr = [cx + side * a, ey - 0.006];
    out.eyes.push({ side, c: F.p(cx, ey), w: W * ws * k });
    const hu = lerp(-0.6 * hl0, huFull, open), up = `C${Pt(inn[0] + side * 0.44 * a, ey - 1.32 * hu)} ${Pt(outr[0] - side * 0.62 * a, outr[1] - 1.18 * hu)} ${Pt(outr[0], outr[1])}`;
    const lashW = Math.max(1.5, 0.028 * k), flick = `l${n(rot2([side * 0.022 * ws * k, 0.002 * k], F.tilt * D2R)[0])},${n(rot2([side * 0.022 * ws * k, 0.002 * k], F.tilt * D2R)[1])}`;
    if (open < 0.18) { sk += stroke(`M${Pt(inn[0], inn[1])} C${Pt(inn[0] + side * 0.6 * a, ey + 1.2 * hl0)} ${Pt(outr[0] - side * 0.6 * a, outr[1] + 1.2 * hl0)} ${Pt(outr[0], outr[1])}`, c.out, lashW); }
    else {
      const d = `M${Pt(inn[0], inn[1])} ${up} C${Pt(outr[0] - side * 0.6 * a, outr[1] + 1.25 * hl0)} ${Pt(inn[0] + side * 0.6 * a, ey + 1.25 * hl0)} ${Pt(inn[0], inn[1])} Z`;
      if (black) {
        const g = F.p(cx + 0.026 * ws, ey - 0.4 * huFull);
        sk += `<path d="${d}" fill="${c.black}"/><circle cx="${n(g[0])}" cy="${n(g[1])}" r="${n(Math.max(0.9, 0.012 * k))}" fill="${c.glint}"/>`;
      } else {
        const id = uid("je"), r = lerp(0.044, 0.033, held), ic = F.p(cx + (o.look ?? 0) * 0.3 * a, ey - lerp(0.012, 0.020, held)), rx = r * Math.max(0.62, Math.sqrt(ws)) * k, gl = F.p(cx + (o.look ?? 0) * 0.3 * a + 0.4 * r, ey - lerp(0.012, 0.020, held) - 0.4 * r);
        sk += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.white}"/><g clip-path="url(#${id})"><ellipse cx="${n(ic[0])}" cy="${n(ic[1])}" rx="${n(rx)}" ry="${n(r * k)}" fill="${c.iris}" transform="rotate(${n(F.tilt)} ${n(ic[0])} ${n(ic[1])})"/>` +
          `<circle cx="${n(ic[0])}" cy="${n(ic[1])}" r="${n(0.5 * r * k * Math.min(1, rx / (r * k) + 0.2))}" fill="#0b0710"/>${k >= 60 ? `<circle cx="${n(gl[0])}" cy="${n(gl[1])}" r="${n(Math.max(0.8, 0.008 * k))}" fill="#fff"/>` : ""}</g>`;
        if (k >= 70) sk += stroke(`M${Pt(outr[0], outr[1])} C${Pt(outr[0] - side * 0.6 * a, outr[1] + 1.25 * hl0)} ${Pt(inn[0] + side * 0.9 * a, ey + 1.3 * hl0)} ${Pt(inn[0] + side * 0.7 * a, ey + 1.0 * hl0)}`, mix(c.skinS, c.out, 0.45), Math.max(0.8, 0.008 * k));
      }
      sk += stroke(`M${Pt(inn[0], inn[1])} ${up} ${flick}`, c.out, lashW);
    }
    // thin brow
    const by = ey - lerp(0.165, 0.180, held) - (open < 0.5 ? -0.012 : 0), b0 = [cx - side * 0.50 * a / 0.5 * 0.5, by + 0.012], b1 = [cx + side * 1.18 * a, by + 0.004];
    if (!(facingEye && as > 0.5 && Math.abs(b1[0]) > F.rx - 0.03)) sk += stroke(`M${Pt(cx - side * 0.95 * a, by + 0.014)} Q${Pt(cx + side * 0.1 * a, by - 0.03)} ${Pt(b1[0], b1[1])}`, c.brow, Math.max(1.1, 0.016 * k));
  }
  // nose: one small hook toward the facing side
  if (k >= 50 && Math.abs(F.yaw) <= 60) {
    const nx = hx(0.02 * f) + s * 0.04, w = 0.032 * (1 + 0.8 * as);
    sk += stroke(`M${Pt(nx, 0.07 + nodY)} Q${Pt(nx + f * w, 0.12 + nodY)} ${Pt(nx + f * w, 0.15 + nodY)} Q${Pt(nx + f * w, 0.172 + nodY)} ${Pt(nx - f * 0.012, 0.172 + nodY)}`, c.nose, Math.max(1, 0.016 * k));
  }
  // mouth: closed red lips; held = wider, thinner, sharp corners up; talk = a dark slot
  {
    const my = 0.295 + nodY, mcx = hx(0) + s * 0.03, msc = 1 - 0.35 * as, hw = lerp(0.10, 0.135, held) * msc, up = lerp(0.02, 0.035, held), tu = lerp(0.030, 0.022, held), tl = lerp(0.042, 0.033, held);
    const talk = clamp(o.talk ?? stt.talk ?? 0), op = 0.05 * talk, cy0 = my + lerp(0.010, 0.012, held), Lc = [mcx - hw, my - up], Rc = [mcx + hw, my - up];
    out.mouth = F.p(mcx, my);
    sk += `<path d="M${Pt(Lc[0], Lc[1])} Q${Pt(mcx - 0.55 * hw, my - tu - 0.004)} ${Pt(mcx - 0.2 * hw, my - tu)} Q${Pt(mcx - 0.07 * hw, my - tu)} ${Pt(mcx, my - tu + 0.008)} Q${Pt(mcx + 0.07 * hw, my - tu)} ${Pt(mcx + 0.2 * hw, my - tu)} Q${Pt(mcx + 0.55 * hw, my - tu - 0.004)} ${Pt(Rc[0], Rc[1])} ` +
      `C${Pt(mcx + 0.6 * hw, my + 1.3 * tl + 1.3 * op)} ${Pt(mcx - 0.6 * hw, my + 1.3 * tl + 1.3 * op)} ${Pt(Lc[0], Lc[1])} Z" fill="${c.lips}"/>`;
    if (talk > 0.03) sk += `<path d="M${Pt(mcx - 0.82 * hw, my - 0.8 * up)} Q${Pt(mcx, cy0 + 0.004)} ${Pt(mcx + 0.82 * hw, my - 0.8 * up)} Q${Pt(mcx, cy0 + 0.004 + 2 * op)} ${Pt(mcx - 0.82 * hw, my - 0.8 * up)} Z" fill="${c.slot}"/>`;
    else sk += stroke(`M${Pt(Lc[0], Lc[1])} Q${Pt(mcx, cy0 + (cy0 - my + up) * 0.9)} ${Pt(Rc[0], Rc[1])}`, c.lipS, Math.max(1, 0.013 * k));
    if (held > 0.05 && k >= 40) for (const sd of [-1, 1]) sk += stroke(`M${Pt(mcx + sd * hw * 0.96, my - up + 0.004)} L${Pt(mcx + sd * (hw + 0.024 * held * msc), my - up - 0.016 * held)}`, c.lipS, Math.max(1, 0.013 * k));
  }
  sk += `</g>`;
  out.skin = sk;
  // ---- cap over the head + parting + sheen
  let cap = capDs.map((d) => fillD(d, c.hair, k)).join("");
  if (sheenOn) for (const h of halves) {
    const sd = h.sd, facing = sd * f > 0 && as > 0.02, q = (xx, yy) => { const xi = innerX(yy), b = lerp(sd * xi, hx(sd * xi), wy(yy)); return Pt(facing ? b + sd * (xx - xi) * clamp(1 - 1.15 * as) : lerp(b, sd * 0.46 * (1 + 0.1 * as), (xx - xi) / Math.max(0.02, 0.46 - xi)), yy); };
    if (facing && as > 0.5) continue;
    cap += stroke(`M${q(0.10, -0.50)} Q${q(0.33, -0.36)} ${q(0.405, Math.min(yEnd - 0.03, 0.05))}`, c.sheen, lw) + (yEnd > 0.4 ? stroke(`M${q(0.40, 0.14)} L${q(0.405, yEnd - 0.06)}`, c.sheen, lw) : "");
  }
  out.cap = cap;
  return out;
}
const lerpP = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

export function joroFace(x, y, k, state = "sweet", o = {}) {
  const h = headParts(x, y, k, state, o);
  joroFace.last = { crown: h.crown, chin: h.chin, eyes: h.eyes, mouth: h.mouth, lockRoots: h.lockRoots, lockTips: h.lockTips };
  return h.locks + h.skin + h.cap;
}

// ================================================================================================================ the woman (drawJoro)
//   import { JORO, drawJoro, joroSpin, joroRise, joroSink, joroHand, falseGirl } from ".../folklore/cast/jorogumo.mjs";
//   resetIds();                                                            // stock.mjs, once per svg
//   const D = drawJoro({ x, y, k, yaw: 0, t, face: "sweet", hands: joroSpin(t, "pull") });
//   svg += D.back + D.body + fallsWithGap + D.front;                       // or D.svg (= back + body + front)
// UNITS: hh = one head; k = px per hh. She is H 7.8 (crown), head centre 7.3, shoulders 6.4 (1.6 wide in front), obi 6.05-5.45 (1.0 visible in front), hands hang to 3.4 (the whole mitten shows under the sleeve mouth),
//   hair (FABLE-CHECK 9, replaces DESIGN 1.9 / 2.4): 1.05 wide at the ears, 1.4 at the shoulders, 1.9 at the hip, 2.4 at the ends (2.1 up), 3 sheen lines a side; hem on the floor (1.47 wide).
//   Kimono dots: a faint field (r 0.012, 60 %) + full dots (r 0.018) in two rows along each band edge (0.10 and 0.22 hh from it).
// JORO = the person (makeStock "tall", owner "joro"; joro({ owner }) makes a second one). Stock actions work on her arms through
//   actor({ ...JORO, kind: "woman" }) (pass the clip's pose as st.pose). A prop in her hand: draw it from D.hands.<side> (grip, ang) - NOT holdProp, whose stock probe
//   does not know her foreshortened arms. She has NO walk cycle: she glides (move st.x; joroGlide gives the lag).
// st (every key optional but x, y, k):
//   x, y       px: the FLOOR point under her pelvis. With st.rise (below) y = the WATER-LINE point she stands behind.
//   k          px per hh           yaw  deg: 0 front, +90 profile facing screen right, -90 left, 180 back (proven 0, +-35, +-90, 180)
//   t          s: idle hair sway (0.10 hh, T 3.2 s), hem sway 0.04, sleeve sway
//   face       "sweet" | "held" | "black" (joroFace states)      held  0..1 blend sweet -> held (joroHeld(t - t0))      talk 0..1      blink 0..1 (joroBlink(t))
//   look       -1..1      tilt  deg head roll (joroTilt(t - t0): 10 deg over 8 f)      nod  deg (+ down)      headYaw  deg added to yaw for the head alone (+-40)
//   hands      "rest" (default: both hang) | a joroSpin(...) state | "palms" (FABLE-CHECK 10: upper arms at her sides, forearms FORWARD at the lens, both open mittens rising palm up; their contact points are D.palms.L / R, 1.1 hh apart (x cos yaw on screen, the far palm 0.34 sin yaw higher: they are the props lib's two contact points) at the obi's
//              top edge (6.05 hh up = 1.75 below the crown, 0.42 in front of her spine): JP.prop("axe", D.palms.mid[0], D.palms.mid[1], D.palms.kcm, { state: "palms", dir: 1, rot: D.palms.rot, yaw: D.palms.yaw }) drawn AFTER D.svg
//              lays the handle on both palms, head to screen right, 2.9 hh long, the mittens showing under it; proven yaw 0, +-35 (90: both palms on one point, the axe end-on)) |
//              "strap" (one hand at cheek height pinching the sandal strap: D.strap; st.strapHand "R" | "L", default the screen-left hand at yaw 0 = "R";
//              st.lift 0..1 brings it up from her side in an arc, joroLift(t) = 34 f) | { L: kitHand, R: kitHand } (a holdProp / reachTo pose's hands:
//              { at: [x, y, z] hh figure space | px: [x, y], elbow, pose: "open" | "grip" | "hold" | "pinch", short: 0.6..1, short2, elbowSide: "out" | "low" (see shortArm) }; a missing side hangs)
//   pose       a whole kit pose (an actor clip's s.pose) instead of her own stand: its arms, head and lean are used (hands is then ignored)
//   dim        0..1: 1 = ONE flat dark shape (st.dimCol, default #232a3f), no face, no pattern (frame 0 behind the falls); between = the shape laid over her at that opacity
//   lit        1 (default: light from screen left, shade band on her right side of the screen) | -1 | 0 (no shade bands)
//   threat     0..1: the hair sways wider (0.10 -> 0.22) and the eight back points spread 0.25 hh, like legs
//   lag        [x, y] hh on screen: hair tips trail by it (moves fill it)      swing  { L, R } deg the sleeves hang off plumb (+-8, moves fill it)      hem  hh hem swing
//   splay      0.26 hh the two front lock tips stand out from her face (they fall over the shoulders, clear of the obi)
//   lean       deg the torso leans back (joroSpin's pull sets 6)
//   rise       hh of her above the water line (0 = the crown at the line, 3.9 = waist deep; joroRise / joroSink give it). y is then the water line and
//              everything under it is clipped away (st.clip false = no clip; st.clip "M..." = your own clip path for all three parts)
//   person     JORO      col  { key: hex } colour overrides (COL keys: the mood grade maps them)
// o: { silent: true (no limb / head logs) }
// Returns D = { back (hair mass), body (far arm, kimono, obi, collar, neck, front locks, head), front (near arm(s), sleeves, hands, spin strands), svg,
//   head, crown, chin, mouth: [x, y] px, eyes, hands: { L, R: { wrist, tip, grip: [x, y], ang (rad), k, pose } }, out: [x, y] | null (the thread's start, spin states),
//   palms: { L, R (the two contact points, px), mid: [x, y] (the axe's origin), ang deg (the line R -> L on screen), rot 0 (the axe's st.rot: its slope in a turned view comes from st.yaw), kcm (px per cm for JP.prop: 1.1 hh = the axe's 28 cm between contacts),
//   yaw deg (the axe's st.yaw) } | null, strap: { at: [x, y] (the pinch point the strap hangs from), side: -1 | 1 (the free screen side next to her cheek), kcm (px per cm: the sandal 0.8 hh long) } | null, hem: [xLeft, xRight, y], waterY | null, box: [x0, y0, x1, y1], pose, at } (at = the stock `at` she was solved with).
// In a back view (|yaw| > 120) the hair mass is in D.front (it covers her back). Logs: arms + hands through the stock solver (owner "joro.L" / "joro.R"), one logHead.
import { makeStock } from "../stock/stock.mjs";
import { mitten, lerp2, hull, faceSvg, exprOf, INK as INK_STOCK } from "../stock/draw.mjs";
import { logHand } from "../../limbs.mjs";

const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
const quiet = (fn) => { const keep = LOGS.map((g) => globalThis[g]); LOGS.forEach((g) => { globalThis[g] = null; }); try { return fn(); } finally { LOGS.forEach((g, i) => { globalThis[g] = keep[i]; }); } };
export function joro(o = {}) {
  const p = makeStock("tall", { owner: o.owner ?? "joro", head: "oval", hair: "bob", face: "lips", garment: "dress",
    colours: { skin: COL.skin, skinS: COL.skinS, hair: COL.hair, hairS: COL.hair, top: COL.gold, topS: COL.goldS, skirt: COL.gold, skirtS: COL.goldS, mouth: COL.lips, iris: COL.iris, ...(o.colours ?? {}) } });
  p.joro = true;
  return p;
}
export const JORO = joro();
export const joroLift = (t, frames = 34) => ease(t / (frames * F30));                    // st.lift for hands "strap": from her side up to her cheek over 34 f (slow and smooth: a faster lift reads as a pop)
// a glide: x (hh) from `from` to `to` over dur s (ease in / out); returns { x, st: { lag, swing, hem } } (add st to yours; the hair and sleeves trail 4-6 f)
export function joroGlide(t, o = {}) {
  const from = o.from ?? 0, to = o.to ?? 2, dur = o.dur ?? 2, X = (tt) => lerp(from, to, ease(tt / dur)), x = X(t), v4 = X(t - 4 * F30) - x, v6 = X(t - 6 * F30) - x;
  return { x, st: { lag: [clamp(v4 * 1.6, -0.6, 0.6), 0], swing: { L: clamp(v6 * 40, -8, 8), R: clamp(v6 * 40, -8, 8) }, hem: clamp(v4 * 0.5, -0.08, 0.08) } };
}

// ---------------------------------------------------------------------------------------------------------------- the spinning hands
// joroSpin(t, mode, o) -> a hands state for st.hands. t = s. mode = "spin" | "pull" | "pause", or a sequence [[t0, mode], ...] (t0 in s, rising):
//   spin   both mittens circle hand over hand in opposite phase 1.9 hh below the crown (5.9 up), 0.5 apart, r 0.14, 16 f a turn
//   pull   r 0.22, 12 f a turn, the torso leans 6 deg back; the mittens are drawn at 0.8 x (eased with r)
//   pause  the hands stop where they are and lift 0.10 (the slack of shot 8); after 24 f the mode before it runs on (o.then names another)
//   Radius, lean and lift ease over 9 f at every switch; the phase never jumps.
// o: { reach 0.62 (hh the hands are in front of her spine), then: mode after a pause, dir 1 (-1 winds the other way) }
// Returns { spin: true, mode, L, R: [x, y, z] hh figure space (x her left +, y above the floor, z forward), out: [x, y, z] (the thread's start: 0.35 in front
//   of the hands, three strands from each hand meet there), torsoBack (deg), r, phase (rad), lift, moving }. drawJoro turns out into px: D.out. Without drawing:
//   joroOut(st) -> [x, y] px for the same st.
const SPIN = { spin: { r: 0.14, T: 16 * F30, back: 0, lift: 0, w: 1 }, pull: { r: 0.22, T: 12 * F30, back: 6, lift: 0, w: 1 }, pause: { r: null, T: 16 * F30, back: null, lift: 0.10, w: 0 } };
export function joroSpin(t, mode = "spin", o = {}) {
  const raw = Array.isArray(mode) ? mode.map(([a, m]) => [a, m]) : [[-1e3, mode]], segs = [];
  let prev = "spin";
  for (let i = 0; i < raw.length; i++) {   // a pause ends by itself after 24 f
    const [a, m] = raw[i], nextAt = raw[i + 1]?.[0] ?? Infinity;
    segs.push([a, m]);
    if (m === "pause") { if (nextAt > a + 24 * F30 + 1e-6) segs.push([a + 24 * F30, o.then ?? prev]); } else prev = m;
  }
  if (segs[0][0] > t) segs.unshift([Math.min(t, segs[0][0]) - 1, segs[0][1] === "pause" ? "spin" : segs[0][1]]);
  let phase = 0, cur = { r: SPIN.spin.r, back: 0, lift: 0 }, name = segs[0][1], moving = true;
  for (let i = 0; i < segs.length; i++) {
    const [a, m] = segs[i]; if (a > t) break;
    const S = SPIN[m] ?? SPIN.spin, end = Math.min(t, segs[i + 1]?.[0] ?? Infinity), u = ease((end - a) / (9 * F30)), tgt = { r: S.r ?? cur.r, back: S.back ?? cur.back, lift: S.lift };
    // the hands come to rest and start again over 6 f (no snap): a run after a pause ramps up, a pause lets the last run coast out
    const tau = end - Math.max(a, -100), ramp = 6 * F30, wOf = (m2) => (SPIN[m2]?.w ? TAU / SPIN[m2].T : 0), before = i > 0 ? segs[i - 1][1] : null;
    if (S.w) phase += wOf(m) * (before === "pause" ? (tau < ramp ? (tau * tau) / (2 * ramp) : tau - ramp / 2) : tau) * (o.dir ?? 1);
    else if (before && SPIN[before]?.w) phase += wOf(before) * (tau < ramp ? tau - (tau * tau) / (2 * ramp) : ramp / 2) * (o.dir ?? 1);
    cur = { r: lerp(cur.r, tgt.r, u), back: lerp(cur.back, tgt.back, u), lift: lerp(cur.lift, tgt.lift, u) }; name = m; moving = !!S.w;
  }
  const cy = 5.9 + cur.lift, z0 = o.reach ?? 0.62, hand = (sd, ph) => [sd * (0.25 - 0.35 * cur.r * Math.cos(ph)), cy + cur.r * Math.sin(ph), z0 + cur.r * Math.cos(ph)];
  return { spin: true, mode: name, L: hand(1, phase), R: hand(-1, phase + Math.PI), out: [0, cy - 0.03, z0 + 0.35], torsoBack: cur.back, r: cur.r, phase, lift: cur.lift, moving };
}

// ---------------------------------------------------------------------------------------------------------------- pose
const HANG = (sd) => ({ at: [sd * 0.90, 3.54, 0.25], elbow: [sd * 3, 4.9, -0.5], pose: "open" });
// palms (FABLE-CHECK 10): the upper arm hangs at her side (drawn at 0.62), the forearm comes FORWARD at the lens (drawn at 0.22-0.3 of its length), the open mitten rises
// from the wrist, palm up (handF 0.62: it points at the lens too); `on` = the contact point of that palm (figure hh): 0.55 either side of her spine, at the obi top
const PALM_U = 0.72;
// the palms hand's direction on screen (never the forearm's: a short forearm would swing it): straight up, leaning 12 deg in toward her spine (front, 3/4); at profile
// it eases to flat and forward, 10 deg up (the palm lies under the handle), and the contact point moves 0.45 hh further forward
const palmDir = (wr, midX, sY) => { const as = Math.abs(sY), up = -Math.PI / 2 - sgn(wr[0] - midX) * 12 * D2R, flat = sY >= 0 ? -10 * D2R : -170 * D2R; return up + (flat - up) * clamp((as - 0.6) / 0.4); };
const PALM = (sd) => ({ at: [sd * 0.60, 5.78, 0.42], on: [sd * 0.55, 6.05, 0.42], elbow: [sd * 1.6, 4.6, -0.2], pose: "open", short: 0.62, short2: 0.24, min2: 0.2, handF: 0.62, elbowSide: "out" });
const STRAP_UP = (sd, z = 0.4) => ({ at: [sd * 1.05, 6.55, z], elbow: [sd * 1.6, 4.6, 0.0], pose: "pinch", short: 0.74 });   // z: 0.4 beside her cheek (front, 3/4) .. 0.95 in front of her face (profile)
const STRAP_LOW = (sd) => ({ at: [sd * 0.92, 3.7, 0.3], elbow: [sd * 3, 4.9, -0.5], pose: "pinch", short: 0.97 });
// the strap hand's way up: an arc out past her side (the wrist stays outside the shoulder line, so the elbow never flips)
const strapAt = (sd, u, z) => { const a = STRAP_LOW(sd), b = STRAP_UP(sd, z), c = [sd * 2.4, 5.2, 0.5], q = (i) => (1 - u) * (1 - u) * a.at[i] + 2 * u * (1 - u) * c[i] + u * u * b.at[i]; return { at: [q(0), q(1), q(2)], elbow: b.elbow, pose: "pinch", short: lerp(a.short, b.short, u) }; };
const mixHand = (a, b, u) => ({ at: a.at.map((v, i) => lerp(v, b.at[i], u)), elbow: a.elbow.map((v, i) => lerp(v, b.elbow[i], u)), pose: u > 0.5 ? b.pose : a.pose, short: lerp(a.short ?? 1, b.short ?? 1, u), short2: lerp(a.short2 ?? a.short ?? 1, b.short2 ?? b.short ?? 1, u), handF: lerp(a.handF ?? 1, b.handF ?? 1, u) });
function handsOf(st) {
  const h = st.hands ?? "rest", sdOf = (S) => (S === "L" ? 1 : -1);
  if (h && typeof h === "object" && h.spin) { const one = (S) => ({ at: h[S], elbow: [sdOf(S) * 1.6, 4.6, -0.2], pose: "open", short: 0.667, short2: 0.55, elbowSide: "out", size: lerp(1, 0.8, clamp(((h.r ?? 0.14) - 0.14) / 0.08)), anchor: [sdOf(S) * 0.25, h.out[1] + 0.03, h.out[2] - 0.35] }); return { hands: { L: one("L"), R: one("R") }, back: h.torsoBack ?? 0, mode: "spin", spin: h }; }
  if (h === "palms") return { hands: { L: PALM(1), R: PALM(-1) }, back: 0, mode: "palms" };
  if (h === "strap") { const S = st.strapHand ?? "R", O = S === "L" ? "R" : "L", u = clamp(st.lift ?? 1); return { hands: { [S]: strapAt(sdOf(S), ease(u), lerp(0.4, 0.95, clamp((Math.abs(Math.sin((st.yaw ?? 0) * D2R)) - 0.62) / 0.3))), [O]: HANG(sdOf(O)) }, back: 0, mode: "strap", strapHand: S }; }
  if (h && typeof h === "object") return { hands: { L: h.L ?? HANG(1), R: h.R ?? HANG(-1) }, back: 0, mode: "custom" };
  return { hands: { L: HANG(1), R: HANG(-1) }, back: 0, mode: "rest" };
}
function poseOf(person, st, H) {
  if (st.pose) return { ...st.pose, head: { ...(st.pose.head ?? {}), ...(st.tilt != null ? { tilt: st.tilt } : {}), ...(st.nod != null ? { nod: st.nod } : {}) } };
  const P = person.fig.P, back = (st.lean ?? 0) + H.back;
  return { root: [0, P.hip - 0.06, -0.012 * back], yaw: 0, twist: 0, pitch: -back, bend: 0, side: 0, roll: 0, head: { yaw: st.headYaw ?? 0, tilt: st.tilt ?? 0, nod: st.nod ?? 0 },
    feet: { L: { ball: [0.19, 0, 0.45], pitch: 0, planted: true, yaw: 0 }, R: { ball: [-0.19, 0, 0.45], pitch: 0, planted: true, yaw: 0 } }, hands: H.hands, breath: 0, blink: 0, expr: "calm", talk: 0 };
}

// ---------------------------------------------------------------------------------------------------------------- draw
// An arm whose elbow points at the lens (hands at her chest in a front view): the stock solver lays every arm flat at full bone length, which
// throws the elbow 1.4 hh out. Like the stock fold layout and Kuchisake's shortArm, the bones are drawn at f (upper, >= 0.6) and f2 (forearm, >= 0.5) of
// their length, never shorter than the shoulder-wrist distance needs, upper / forearm <= 1.32 (a hand spec with min2 (palms: 0.2) sets the forearm's floor itself and drops that ratio); the arm + hand logs are told (fore). A hand spec asks for it with
// short: f, short2: f2 (the values up to yaw 37; they ease to 1 at profile, where the arm is side-on).
function shortArm(R, person, pose, S, f0, g0, k, silent, anchor = null, lim = {}) {
  const P = person.fig.P, sh = P2(R.P["shoulder" + S]), wr = P2(R.P["wrist" + S]), el0 = R.P["elbow" + S], tg = anchor ?? wr, dx = tg[0] - sh[0], dy = tg[1] - sh[1], D = Math.hypot(dx, dy) || 1;
  const f = clamp(Math.max(f0, (D / k + 0.12) / (P.ua + P.fa)), lim.min ?? 0.6, 1), f2 = clamp(lim.min2 != null ? Math.max(g0, (D / k + 0.06 - f * P.ua) / P.fa) : Math.max(g0, f * P.ua / (1.32 * P.fa)), lim.min2 ?? 0.5, 1); if (f > 0.995 && f2 > 0.995) return;   // f2: the forearm's own factor, upper / forearm kept under 1.32
  const L1 = P.ua * k * f, L2 = P.fa * k * f2, a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), ux = dx / D, uy = dy / D, h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const e1 = [sh[0] + ux * a - uy * h, sh[1] + uy * a + ux * h], e2 = [sh[0] + ux * a + uy * h, sh[1] + uy * a - ux * h], lower = e1[1] >= e2[1] ? e1 : e2;
  // which side the elbow takes is the hand spec's `elbowSide`, chosen so it never flips inside a move: "out" (spin, palms: the hands work near the shoulder's
  // plumb line, the elbow stays on the outer side of its shoulder, below it) | "low" (default; strap: the wrist stays outside the shoulder line all the way up,
  // the elbow is at her waist first and swings out as the hand passes it).
  const mid = R.torso.neck[0], sdS = sh[0] - mid, outer = (e1[0] - e2[0]) * sdS >= 0 ? e1 : e2, isOut = pose.hands?.[S]?.elbowSide === "out" && Math.abs(sdS) > 0.05 * k;
  let el = isOut && !anchor ? outer : lower;
  if (anchor) { const inner = outer === e1 ? e2 : e1; el = [inner[0] + 0.33 * (wr[0] - anchor[0]), inner[1] + 0.33 * (wr[1] - anchor[1])]; }
  // an outer elbow never stands over its shoulder: the arch flattens instead (no flip)
  let fS = 1;
  if (isOut && !anchor && el[1] < sh[1] + 0.04 * k && wr[1] > sh[1]) {   // both bones shrink together (the ratio stays) until the elbow is back under the shoulder line
    const at2 = (sc) => { const l1 = L1 * sc, l2 = L2 * sc, a2 = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h2 = Math.sqrt(Math.max(0, l1 * l1 - a2 * a2)), q1 = [sh[0] + ux * a2 - uy * h2, sh[1] + uy * a2 + ux * h2], q2 = [sh[0] + ux * a2 + uy * h2, sh[1] + uy * a2 - ux * h2]; return (q1[0] - q2[0]) * sdS >= 0 ? q1 : q2; };
    let lo = Math.min(1, (D + 0.02 * k) / (L1 + L2)), hi = 1; for (let i = 0; i < 14; i++) { const m2 = (lo + hi) / 2; if (at2(m2)[1] >= sh[1] + 0.04 * k) lo = m2; else hi = m2; }
    fS = lo; el = at2(lo);
  }
  R.P["elbow" + S] = [el[0], el[1], el0[2]];
  if (silent) return;
  const own = `${person.owner}.${S}`, L = globalThis.__ARMLOG, Hl = globalThis.__HANDLOG, hp = pose.hands?.[S]?.pose ?? "open", m = mitten(el, wr, P.hand * k, hp === "hold" || hp === "pinch" ? "grip" : hp);
  if (Array.isArray(L)) for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === own) { Object.assign(L[i], { elbow: el, fore: +(f * fS).toFixed(3), ...(anchor ? { under: true } : {}) }); break; }
  if (Array.isArray(Hl)) for (let i = Hl.length - 1; i >= 0; i--) if (Hl[i].owner === own) { Object.assign(Hl[i], { tip: m.tip, grip: m.grip }); break; }
}
const KROWS = [[6.60, 0.14, 0.14], [6.53, 0.36, 0.22], [6.38, 0.58, 0.27], [6.05, 0.50, 0.30], [5.45, 0.47, 0.30], [4.05, 0.52, 0.36], [2.2, 0.56, 0.42], [0.9, 0.61, 0.48], [0.0, 0.735, 0.58]];
const SKIRT_BANDS = [[0, 0.9], [1.9, 2.5], [3.3, 3.7]], SLEEVE_BANDS = [[0, 0.45], [0.8, 1.1]];
const TIP_H = [2.1, 2.34, 2.16, 2.42, 2.38, 2.14, 2.3, 2.1], LOCK_D = [0.9, 0.2, 0.6, 0.0, 0.35, 0.75, 0.1, 1.0];
function drawOnce(st, c, sil, o) {
  const person = st.person ?? JORO, P = person.fig.P, k = st.k ?? 100, yaw = st.yaw ?? 0, t = st.t ?? 0, x0 = st.x ?? 0, rising = st.rise != null;
  const floorY = rising ? (st.y ?? 0) + (P.H - st.rise) * k : (st.y ?? 0), at = { x: x0, y: floorY, k, yaw }, H = handsOf(st), pose = poseOf(person, st, H);
  // the arms: stock solve, then the foreshortened layout (shortArm) for the hands that ask for it
  const layArms = (silent) => { const R = silent ? quiet(() => person.fig.solve(pose, at)) : person.fig.solve(pose, at), Y = (R.Y ?? yaw) * D2R, as = Math.abs(Math.sin(Y)), split = {}, eV = clamp((as - 0.6) / 0.4);
    for (const S of ["L", "R"]) { const hs = pose.hands?.[S]; if (!hs || (hs.short ?? 1) >= 0.995) continue;
      // spin, the far arm of a 3/4 view: its hand circles right under its own shoulder on screen, where a two-bone layout swings wildly. Its elbow is laid out once
      // from the circle's CENTRE (hs.anchor), on the body side, and follows the wrist by a third; the wing is drawn behind her body (split).
      const farArm = as >= 0.3 && as < 0.8 && S === (Math.sin(Y) > 0 ? "L" : "R"), anchor = hs.anchor && farArm ? [x0 + (hs.anchor[0] * Math.cos(Y) + hs.anchor[2] * Math.sin(Y)) * k, floorY - hs.anchor[1] * k] : null;
      if (anchor) split[S] = true;
      shortArm(R, person, pose, S, lerp(hs.short, 1, eV), lerp(anchor ? hs.short : hs.short2 ?? hs.short, 1, eV), k, silent, anchor, hs); }
    return { R, split }; };
  // palms: each hand's CONTACT point (PALM_U along the mitten, where the axe handle rests) is put exactly on its target hs.on (two quiet passes move the wrist)
  if (H.mode === "palms" && !st.pose) for (let it = 0; it < 2; it++) { const q = layArms(true), Yq = (q.R.Y ?? yaw) * D2R, cq = Math.cos(Yq), sq = Math.sin(Yq);
    for (const S of ["L", "R"]) { const hs = pose.hands[S], el = q.R.P["elbow" + S], wr = q.R.P["wrist" + S], Lh = P.hand * k * lerp(hs.handF ?? 1, 1, clamp((Math.abs(sq) - 0.6) / 0.4)) * 0.88, a = palmDir(wr, q.R.torso.neck[0], sq), zOn = hs.on[2] + 0.45 * clamp((Math.abs(sq) - 0.6) / 0.4);
      const c = [wr[0] + Math.cos(a) * PALM_U * Lh, wr[1] + Math.sin(a) * PALM_U * Lh], dx = (x0 + (hs.on[0] * cq + zOn * sq) * k - c[0]) / k, dy = (floorY - (hs.on[1] + hs.on[0] * 0.62 * sq) * k - c[1]) / k;   // + ...: the axe is seen from a little above (props pitch 0.62): the far palm stands higher on screen
      hs.at = [hs.at[0] + dx * cq, hs.at[1] - dy, hs.at[2] + dx * sq]; } }
  const { R, split } = layArms(!!o.silent);
  const Y = (R.Y ?? yaw) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), as = Math.abs(sY);
  const ac = Math.abs(cY), isBack = cY < -0.5, lit = st.lit ?? 1, threat = clamp(st.threat ?? 0);
  const proj = (q) => [x0 + (q[0] * cY + q[2] * sY) * k, floorY - q[1] * k], ink = inkOf(k), thin = Math.max(1, 0.012 * k);
  const pelvis = P2(R.torso.pelvis), neck = P2(R.torso.neck), Lt = P.neck - P.hip, la = Math.atan2(neck[0] - pelvis[0], pelvis[1] - neck[1]), perp = [Math.cos(la), Math.sin(la)];
  const hemSway = 0.04 * Math.sin((TAU * t) / 4.1) + (st.hem ?? 0);
  const T = (h, off) => h >= P.hip ? [pelvis[0] + (neck[0] - pelvis[0]) * (h - P.hip) / Lt + perp[0] * off * k, pelvis[1] + (neck[1] - pelvis[1]) * (h - P.hip) / Lt + perp[1] * off * k]
    : [pelvis[0] + (off + hemSway * (1 - h / P.hip) ** 2) * k, floorY - h * k];
  const wid = (W, D) => Math.hypot(W * cY, D * sY), cOff = (D) => (cY > -0.2 ? sY * D : 0);
  const dots = k >= 30 && !sil, webs = k >= 45 && !sil, shadeSide = lit >= 0 ? 1 : -1;
  const defs = [];
  let dotId = null;
  if (dots) { dotId = uid("jd"); const g = 0.16 * k, r = Math.max(0.6, 0.012 * k); defs.push(`<pattern id="${dotId}" x="${n(x0)}" y="${n(floorY)}" width="${n(g)}" height="${n(2 * g)}" patternUnits="userSpaceOnUse"><g fill="${c.navy}" fill-opacity="0.6"><circle cx="${n(g / 2)}" cy="${n(g / 2)}" r="${n(r)}"/><circle cx="0" cy="${n(1.5 * g)}" r="${n(r)}"/><circle cx="${n(g)}" cy="${n(1.5 * g)}" r="${n(r)}"/></g></pattern>`); }
  // the dot field is faint (r 0.012 at 60 %); full-strength dots (r 0.018) stand only in two rows along each band edge, 0.10 and 0.22 hh from it (FABLE-CHECK 9)
  const rDot = Math.max(0.9, 0.018 * k), dotRow = (pts) => pts.map((q) => `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rDot)}" fill="${c.navy}"/>`).join("");
  // ---- kimono: one silhouette, pattern clipped inside
  const rowsR = KROWS.map(([h, W, D]) => T(h, wid(W, D))), rowsL = KROWS.map(([h, W, D]) => T(h, -wid(W, D))).reverse();
  const hemW = wid(0.735, 0.58), hemPts = [T(-0.045, hemW * 0.55), T(-0.06, 0), T(-0.045, -hemW * 0.55)];
  const kPts = rowsR.concat(hemPts, rowsL), kD = smoothD(kPts, true, 0.22), kid = uid("jk");
  const xs = kPts.map((q) => q[0]), bx0 = Math.min(...xs), bx1 = Math.max(...xs), shadeX = shadeSide > 0 ? bx1 - (bx1 - bx0) * 0.28 : bx0, shadeW = (bx1 - bx0) * 0.28;
  const topY = T(6.7, 0)[1] - 0.2 * k, shadeRect = (fill) => (lit === 0 || sil ? "" : `<rect x="${n(shadeX)}" y="${n(topY)}" width="${n(shadeW)}" height="${n(floorY - topY + 0.2 * k)}" fill="${fill}"/>`);
  let kim = `<clipPath id="${kid}"><path d="${kD}"/></clipPath>` + fillD(kD, c.gold, k, { out: c.out }) + `<g clip-path="url(#${kid})">` + shadeRect(c.goldS) + (dots ? `<rect x="${n(bx0 - 2)}" y="${n(topY)}" width="${n(bx1 - bx0 + 4)}" height="${n(floorY - topY + 0.2 * k)}" fill="url(#${dotId})"/>` : "");
  const cxB = cOff(0.45);
  for (const [h0, h1] of SKIRT_BANDS) {
    const sag = 0.12, wB = 1.05, top = `M${pp(T(h1, -wB))} Q${pp(T(h1 - 2 * sag, cxB))} ${pp(T(h1, wB))}`, bot = `L${pp(T(h0 - (h0 <= 0 ? 0.3 : 0), wB))} Q${pp(T(h0 - 2 * sag - (h0 <= 0 ? 0.3 : 0), cxB))} ${pp(T(h0 - (h0 <= 0 ? 0.3 : 0), -wB))} Z`;
    const bid = uid("jb");
    kim += `<clipPath id="${bid}"><path d="${top} ${bot}"/></clipPath><path d="${top} ${bot}" fill="${c.navy}"/><g clip-path="url(#${bid})">` + shadeRect(c.navyS);
    if (webs) {   // web lines: a fan + two scalloped rings
      const hh = h1 - h0, fan = [], NF = 7;
      for (let i = -NF; i <= NF; i++) { const a = T(h1 + 0.05, cxB + i * 0.105), b = T(h0 - 0.3, cxB + i * 0.17); fan.push([a, b]); kim += stroke(`M${pp(a)} L${pp(b)}`, c.web, thin, { op: 0.9 }); }
      for (const fr of hh > 0.5 ? [0.38, 0.72] : [0.5]) {
        let d = "";
        for (let i = 0; i < fan.length - 1; i++) { const sagAt = (j) => { const u = (j - NF) / NF; return 2 * sag * (1 - u * u) * 0.5 * k; }, p = lerpP(fan[i][0], fan[i][1], fr * hh / (hh + 0.35) + 0.04), q = lerpP(fan[i + 1][0], fan[i + 1][1], fr * hh / (hh + 0.35) + 0.04);
          const p2 = [p[0], p[1] + sagAt(i)], q2 = [q[0], q[1] + sagAt(i + 1)]; d += `${i ? "" : `M${pp(p2)}`} Q${n((p2[0] + q2[0]) / 2)},${n((p2[1] + q2[1]) / 2 + 0.07 * k)} ${pp(q2)}`; }
        kim += stroke(d, c.web, thin, { op: 0.9 });
      }
    }
    kim += `</g>` + stroke(top, c.web, Math.max(1, 0.02 * k)) + (h0 > 0 ? stroke(`M${pp(T(h0, wB))} Q${pp(T(h0 - 2 * sag, cxB))} ${pp(T(h0, -wB))}`, c.web, Math.max(1, 0.02 * k)) : "");
  }
  if (dots) for (const [h0, h1] of SKIRT_BANDS) for (const [hE, dir] of [[h1, 1], ...(h0 > 0 ? [[h0, -1]] : [])]) for (const [off, st2] of [[0.10, 0], [0.22, 0.5]]) {
    const h = hE + dir * off, a = T(h, -1.05), b = T(h, 1.05), m = T(h - 0.24, cxB), N = 13, row = [];
    for (let i = 0; i < N; i++) { const u = (i + 0.5 * (1 - st2) + st2) / N - 0.5 / N + (st2 ? -0.5 / N : 0), v = clamp(u + (st2 ? 0.5 / N : 0)); row.push([(1 - v) * (1 - v) * a[0] + 2 * v * (1 - v) * m[0] + v * v * b[0], (1 - v) * (1 - v) * a[1] + 2 * v * (1 - v) * m[1] + v * v * b[1]]); }
    kim += dotRow(row); }
  // the front panel's edge (left over right: the line runs down her right leg, the viewer's left)
  if (!sil && cY > 0.1 && k >= 40) kim += stroke(`M${pp(T(5.45, cOff(0.3) - 0.10 * ac))} Q${pp(T(2.6, cOff(0.42) - 0.16 * ac))} ${pp(T(-0.05, cOff(0.5) - 0.2 * ac))}`, c.goldS, Math.max(1, 0.016 * k));
  kim += `</g>`;
  // ---- neck, collar wedges (a "y" from the viewer), obi
  const F0 = R.head, hx = F0.x, hy = F0.y, tl = (F0.tilt ?? 0) * D2R, skullBase = [hx + rot2([0, 0.3 * k], tl)[0], hy + rot2([0, 0.3 * k], tl)[1]], nw = (P.neckW ?? 0.2) * k;
  const nkB = T(6.5, cOff(0.05));
  let chest = `<path d="${smoothD(tubeOutline([nkB, skullBase], [nw * 1.1, nw]), true, 0.2)}" fill="${c.skinS}" stroke="${c.out}" stroke-width="${n(ink)}"/>`;
  if (!isBack) {
    const cc = cOff(0.24), wS = Math.max(ac, 0.3), cl = `<g clip-path="url(#${kid})">`;
    const wedge = (hw, hTop, hV, dx, fill) => { const d = `M${pp(T(hTop, cc - hw * wS))} L${pp(T(hV, cc + dx * wS))} L${pp(T(hTop, cc + hw * wS))} L${pp(T(hTop + 0.12, cc + hw * wS))} L${pp(T(hTop + 0.12, cc - hw * wS))} Z`; return `<path d="${d}" fill="${fill}" stroke="${c.out}" stroke-width="${n(thin * 1.2)}" stroke-linejoin="round"/>`; };
    chest += cl + wedge(0.36, 6.60, 6.03, -0.05, c.goldS) + wedge(0.26, 6.62, 6.20, -0.03, c.collar) + wedge(0.16, 6.64, 6.36, 0, c.skin) +
      (sil ? "" : stroke(`M${pp(T(6.36, cc))} L${pp(T(6.27, cc - 0.07 * wS))}`, c.collarS, thin * 1.2) + stroke(`M${pp(T(6.20, cc - 0.03 * wS))} L${pp(T(6.03, cc - 0.14 * wS))}`, c.out, thin * 1.2)) + `</g>`;
    chest += `<path d="${smoothD(tubeOutline([T(6.56, cOff(0.05)), skullBase], [nw * 1.0, nw]), true, 0.2)}" fill="${c.skinS}"/>`;   // the neck over the collar's top edge
  }
  const ow = wid(0.50, 0.30) + 0.025, ow2 = wid(0.47, 0.30) + 0.025, obiPts = [T(6.07, -ow), T(6.07, ow), T(5.43, ow2), T(5.43, -ow2)], obiD = pathD(obiPts), oid = uid("jo");
  let obi = `<clipPath id="${oid}"><path d="${obiD}"/></clipPath>` + fillD(obiD, c.obi, k, { out: c.out }) + `<g clip-path="url(#${oid})">` + (lit === 0 || sil ? "" : `<rect x="${n(shadeX)}" y="${n(obiPts[0][1] - 0.2 * k)}" width="${n(shadeW)}" height="${n(1.1 * k)}" fill="${c.obiS}"/>`) + `</g>`;
  if (!sil) { obi += stroke(`M${pp(T(5.75, -ow))} L${pp(T(5.75, ow))}`, c.gold, Math.max(1.2, 0.05 * k), { cap: "butt" }); if (cY > 0.1) { const kn = T(5.75, cOff(0.3)); obi += `<circle cx="${n(kn[0])}" cy="${n(kn[1])}" r="${n(0.07 * k)}" fill="${c.gold}" stroke="${c.out}" stroke-width="${n(thin * 1.2)}"/>`; } }
  // ---- arms: stock joints; own sleeve (tube + hanging bag), stock mitten shape in her skin
  const hands = {}, front = as < 0.3, armPart = (S) => R.parts.find((q) => q.name === "arm" + S);
  // a far arm goes behind the body, unless its hand works in front of her chest in a front or 3/4 view (spin, palms): then it is drawn over the body, under the near arm
  // a SPLIT arm (spin in a 3/4 view, the far one): its wing stays behind the body, its hand, cuff and bag are drawn again over the body
  const isFar = (S) => (front ? false : R.far(armPart(S)) && !split[S] && !((pose.hands?.[S]?.at?.[2] ?? 0) > 0.4 && as < 0.8));
  const armSvg = (S, part = "full") => {
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k, hp = pose.hands?.[S]?.pose ?? "open", grip = hp === "grip" || hp === "hold" || hp === "pinch";
    // handF < 1: the hand points at the lens with its forearm (palms): drawn that much shorter, and the hand log is told
    const hF = lerp(pose.hands?.[S]?.handF ?? 1, 1, clamp((as - 0.6) / 0.4)) * (pose.hands?.[S]?.size ?? 1), ts = (S === "L" ? 1 : -1) * (cY >= 0 ? 1 : -1), pDir = H.mode === "palms" && !st.pose ? palmDir(wr, neck[0], sY) : null, m = mitten(el, wr, P.hand * k * hF, grip ? "grip" : hp, ts, pDir), ang = pDir ?? Math.atan2(wr[1] - el[1], wr[0] - el[0]), Lh = P.hand * k * hF * (grip ? 0.74 : 0.88);
    if (!o.silent && hF < 0.995) { const Hl = globalThis.__HANDLOG, own = `${person.owner}.${S}`; if (Array.isArray(Hl)) for (let i = Hl.length - 1; i >= 0; i--) if (Hl[i].owner === own) { Object.assign(Hl[i], { tip: m.tip, grip: m.grip }); break; } }
    hands[S] = { wrist: wr, ang, k, pose: hp, grip: [wr[0] + Math.cos(ang) * 0.5 * Lh, wr[1] + Math.sin(ang) * 0.5 * Lh], tip: [wr[0] + Math.cos(ang) * Lh, wr[1] + Math.sin(ang) * Lh], contact: [wr[0] + Math.cos(ang) * PALM_U * Lh, wr[1] + Math.sin(ang) * PALM_U * Lh], lobes: [m.tip, m.pts[6], m.pts[2]] };
    const hw = Math.max(1.5, 0.02 * k), handD = smoothD(m.pts, true, 0.35), fore = smoothD(tubeOutline([lerp2(el, wr, 0.55), wr], [aw * 0.8, aw * 0.62]), true, 0.2);
    let s = `<path d="${handD}" fill="none" stroke="${c.out}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/><path d="${fore}" fill="${c.skin}" stroke="${c.out}" stroke-width="${n(hw)}"/><path d="${handD}" fill="${c.skin}"/>` + (sil ? "" : stroke(pathD(m.crease, false), c.skinS, Math.max(1, 0.018 * k)));
    // sleeve: a wide tube shoulder -> cuff, and the bag hanging 2.6 hh from the last 0.5 hh of the forearm
    const fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, u = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl], cuff = lerp2(el, wr, 0.86);
    const sw = ((st.swing?.[S] ?? 0) + 1.6 * Math.sin((TAU * (t - (S === "L" ? 0 : 0.7))) / 3.6)) * D2R, g = [-Math.sin(sw), Math.cos(sw)], hz = [g[1], -g[0]];
    // the sleeve is CLOTH, not a tube: the hull of shoulder, elbow and cuff, so a bent arm shows one hanging wing and never a zigzag
    const ring = (q, r, m = 8) => Array.from({ length: m }, (_, i) => [q[0] + r * Math.cos((TAU * i) / m), q[1] + r * Math.sin((TAU * i) / m)]), cpv = [-u[1], u[0]];
    const shO = sgn(sh[0] - neck[0]) * 0.13 * ac * (Math.abs(sh[0] - neck[0]) > 0.05 * k ? 1 : 0) * k, tube = smoothD(hull(ring(sh, 0.15 * k).concat(ring([sh[0] + shO, sh[1] + 0.07 * k], 0.13 * k), ring(el, 0.165 * k), [[cuff[0] + cpv[0] * 0.21 * k, cuff[1] + cpv[1] * 0.21 * k], [cuff[0] - cpv[0] * 0.21 * k, cuff[1] - cpv[1] * 0.21 * k]])), true, 0.25);
    const A = [cuff[0] + u[0] * 0.03 * k, cuff[1] + u[1] * 0.03 * k], along = Math.min(0.5 * k, fl * 0.8);
    let Bq = [A[0] - u[0] * along, A[1] - u[1] * along];
    // a hanging forearm (within 35 deg of plumb): the bag lies toward her body (front views) or her back (side views); else it falls under the forearm
    const wperp = (Bq[0] - A[0]) * hz[0] + (Bq[1] - A[1]) * hz[1], hanging = u[0] * g[0] + u[1] * g[1] > 0.82, offX = (A[0] - pelvis[0]) / k;
    const outS = hanging ? (Math.abs(offX) > 0.3 ? -sgn(offX) : as > 0.3 ? -sgn(sY) : (S === "L" ? -1 : 1) * sgn(cY || 1)) : sgn(wperp || 1);
    if (hanging || Math.abs(wperp) < 0.5 * k) { const add = outS * 0.5 * k - wperp; Bq = [Bq[0] + hz[0] * add, Bq[1] + hz[1] * add]; }
    // the top corners sit a sleeve half-width under the arm's axis, on the side the cloth falls to
    const drop = 2.6 * k, dB = drop - ((Bq[0] - A[0]) * g[0] + (Bq[1] - A[1]) * g[1]), A2 = [A[0] + g[0] * drop, A[1] + g[1] * drop], B2 = [Bq[0] + g[0] * dB, Bq[1] + g[1] * dB];
    const e2 = [(B2[0] - A2[0]), (B2[1] - A2[1])], bagPts = [Bq, A, lerpP(A, A2, 0.5), [A2[0] - g[0] * 0.16 * k, A2[1] - g[1] * 0.16 * k], [A2[0] + e2[0] * 0.14, A2[1] + e2[1] * 0.14], [A2[0] + e2[0] * 0.5, A2[1] + e2[1] * 0.5 + 0.03 * k], [B2[0] - e2[0] * 0.1, B2[1] - e2[1] * 0.1], [B2[0] - g[0] * 0.12 * k, B2[1] - g[1] * 0.12 * k], lerpP(Bq, B2, 0.5)];
    const bagD = smoothD(bagPts, true, 0.25), gid = uid("js");
    const ul = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, uu = [(el[0] - sh[0]) / ul, (el[1] - sh[1]) / ul], vv = [-uu[1], uu[0]], Lc = 20 * k, p0 = [sh[0] - uu[0] * 0.04 * k, sh[1] - uu[1] * 0.04 * k], tid = uid("jt");
    const tg = `<clipPath id="${tid}"><path d="${pathD([[p0[0] + vv[0] * Lc, p0[1] + vv[1] * Lc], [p0[0] - vv[0] * Lc, p0[1] - vv[1] * Lc], [p0[0] - vv[0] * Lc + uu[0] * Lc, p0[1] - vv[1] * Lc + uu[1] * Lc], [p0[0] + vv[0] * Lc + uu[0] * Lc, p0[1] + vv[1] * Lc + uu[1] * Lc]])}"/></clipPath>`;
    const mid2 = uid("jm"), big2 = 4 * k, mq = (al, w) => [cuff[0] + u[0] * al + cpv[0] * w, cuff[1] + u[1] * al + cpv[1] * w];
    const handS = `<clipPath id="${mid2}"><path d="${pathD([mq(0, big2), mq(0, -big2), mq(big2, -big2), mq(big2, big2)])}"/></clipPath><g clip-path="url(#${mid2})">${s}</g>`, bagInk = `<path d="${bagD}" fill="none" stroke="${c.out}" stroke-width="${n(2 * ink)}" stroke-linejoin="round"/>`, tubeInk = tg + `<path d="${tube}" fill="none" stroke="${c.out}" stroke-width="${n(2 * ink)}" stroke-linejoin="round" clip-path="url(#${tid})"/>`;
    s = `<path d="${bagD}" fill="${c.gold}"/>`;
    if (!sil) {
      s += `<clipPath id="${gid}"><path d="${bagD}"/></clipPath><g clip-path="url(#${gid})">` + (dots ? `<path d="${bagD}" fill="url(#${dotId})"/>` : "");
      const big = 3 * k, ln = (d) => { const m0 = [A2[0] - g[0] * d * k, A2[1] - g[1] * d * k]; return [[m0[0] - hz[0] * big, m0[1] - hz[1] * big], [m0[0] + hz[0] * big, m0[1] + hz[1] * big]]; };
      for (const [d0, d1] of SLEEVE_BANDS) {
        const a = ln(d1), b = ln(d0 - (d0 <= 0 ? 0.3 : 0));
        s += `<path d="${pathD([a[0], a[1], b[1], b[0]])}" fill="${c.navy}"/>` + stroke(pathD(a, false), c.web, Math.max(1, 0.02 * k)) + (d0 > 0 ? stroke(pathD(ln(d0), false), c.web, Math.max(1, 0.02 * k)) : "");
        if (webs) { const mid = lerpP(A2, B2, 0.5), c0 = [mid[0] - g[0] * (d1 + 0.5) * k, mid[1] - g[1] * (d1 + 0.5) * k]; for (const dx of [-0.42, -0.2, 0, 0.2, 0.42]) { const far = [mid[0] + hz[0] * dx * 1.6 * k - g[0] * (d0 - 0.4) * k, mid[1] + hz[1] * dx * 1.6 * k - g[1] * (d0 - 0.4) * k]; s += stroke(`M${pp(c0)} L${pp(far)}`, c.web, thin, { op: 0.9 }); }
          const mm = (d1 + Math.max(0, d0)) / 2, q0 = ln(mm); s += stroke(`M${pp(lerpP(q0[0], q0[1], 0.4))} Q${pp([mid[0] - g[0] * (mm - 0.1) * k, mid[1] - g[1] * (mm - 0.1) * k])} ${pp(lerpP(q0[0], q0[1], 0.6))}`, c.web, thin, { op: 0.9 }); }
      }
      if (dots) for (const [d, st2] of [[0.55, 0], [0.70, 0.5], [1.20, 0], [1.32, 0.5]]) { const m0 = [A2[0] - g[0] * d * k, A2[1] - g[1] * d * k], row = []; for (let j = -5; j <= 5; j++) row.push([m0[0] + hz[0] * (j + st2) * 0.16 * k, m0[1] + hz[1] * (j + st2) * 0.16 * k]); s += dotRow(row); }
      s += `</g>`;
    }
    const bagFill = s; s = "";
    { const hid2 = uid("ju"), xsT = [sh, el, cuff].map((q) => q[0]), tx0 = Math.min(...xsT) - 0.2 * k, tx1 = Math.max(...xsT) + 0.2 * k, bw = (tx1 - tx0) * 0.26;
      s += `<clipPath id="${hid2}"><path d="${tube}"/></clipPath><g clip-path="url(#${tid})"><path d="${tube}" fill="${c.gold}"/>${lit === 0 || sil ? "" : `<rect x="${n(shadeSide > 0 ? tx1 - bw : tx0)}" y="${n(Math.min(sh[1], el[1], cuff[1]) - k)}" width="${n(bw)}" height="${n(Math.abs(Math.max(sh[1], el[1], cuff[1]) - Math.min(sh[1], el[1], cuff[1])) + 2 * k)}" fill="${c.goldS}" clip-path="url(#${hid2})"/>`}${dots ? `<path d="${tube}" fill="url(#${dotId})"/>` : ""}</g>`; }
    const tubeFill = s; s = "";
    if (!sil && k >= 40) { const cp = [-u[1], u[0]], q = 0.21 * k; s += stroke(`M${n(cuff[0] + cp[0] * q)},${n(cuff[1] + cp[1] * q)} L${n(cuff[0] - cp[0] * q)},${n(cuff[1] - cp[1] * q)}`, c.goldS, Math.max(1.2, 0.03 * k), { cap: "butt" }); }
    // part "behind" = the sleeve's wing alone (a far arm behind her body), "front" = its hand, cuff and hanging bag (drawn over the body), default = the whole arm
    // the hand comes OUT of the sleeve mouth, over the hanging bag (0.25 hh of mitten or more shows in every view)
    return part === "behind" ? tubeInk + tubeFill : part === "front" ? bagInk + bagFill + handS + s : bagInk + tubeInk + bagFill + tubeFill + handS + s;
  };
  // ---- hair: eight back locks (the mass), front locks come with the head
  const headS = [hx, hy], restHeadX = x0, dxHead = (hx - restHeadX) / k, lag = st.lag ?? [0, 0], swayA = (st.sway ?? 0.10) * (1 + 1.2 * threat), wSc = lerp(1, 0.78, as);
  let mass = "", massSheen = "";
  const tips = [];
  for (let i = 0; i < 8; i++) {
    const u = (i - 3.5) / 3.5, d = 0.22 * LOCK_D[i], sw = swayA * Math.sin((TAU * (t - 0.4 * i)) / 3.2), w = [0, 0.03, 0.10, 0.4, 0.75, 1];
    const pr = (lat, dep, h) => [x0 + (lat * cY + dep * sY) * k, floorY - h * k];
    const root = [headS[0] + (u * 0.34 * cY - 0.16 * sY) * k, headS[1] - 0.10 * k], sp = threat * 0.25;
    const axis = [root, pr(u * 0.40, -0.24 - 0.5 * d, 6.92), pr(u * 0.56, -0.30 - d, 6.35), pr(u * 0.79, -0.34 - d, 4.05), pr(u * (1.02 + 0.4 * sp), -0.36 - d, 3.0), pr(u * (1.20 + sp), -0.36 - d, TIP_H[i] + 0.5 * sp * Math.abs(u))]
      .map((q, j) => (j === 0 ? q : [q[0] + (dxHead * (1 - w[j]) * 0.7 + sw * w[j] * w[j] + lag[0] * w[j]) * k, q[1] + lag[1] * w[j] * k]));
    const ws = [0.22, 0.25, 0.29, 0.33, 0.33, 0].map((v) => v * wSc * k), dd = lockD(axis, ws);
    mass += `<path d="${dd}" fill="${c.hair}" stroke="${c.hair}" stroke-width="${n(ink)}" stroke-linejoin="round"/>`; tips.push(axis[5]);
    if (!sil && k >= 40 && i !== 3 && i !== 4) massSheen += stroke(smoothD([lerpP(axis[2], axis[3], 0.15), axis[3], axis[4], lerpP(axis[4], axis[5], 0.5)], false, 0.4), c.sheen, thin);
  }
  mass += massSheen;
  // ---- head
  const face = st.face ?? "sweet", hd = headParts(hx, hy, k, face, { yaw: F0.yaw ?? yaw, rot: F0.tilt ?? 0, nod: F0.nod ?? 0, held: st.held, talk: st.talk, blink: st.blink, look: st.look, t, sway: swayA, lag, sil, col: c, splay: st.splay ?? 0.26,
    owner: o.silent ? null : person.owner, neck: { top: skullBase, base: nkB } });
  // ---- layers
  const farS = ["L", "R"].filter(isFar), nearS = ["L", "R"].filter((S) => !isFar(S)).sort((a, b) => (armPart(a)?.depth ?? 0) - (armPart(b)?.depth ?? 0));
  const splitS = ["L", "R"].filter((S) => split[S]);
  let body = farS.map((S) => armSvg(S)).join("") + splitS.map((S) => armSvg(S, "behind")).join("") + kim + obi + chest + hd.locks + hd.skin + hd.cap, frontSvg = splitS.map((S) => armSvg(S, "front")).join("") + nearS.filter((S) => !split[S]).map((S) => armSvg(S)).join(""), backSvg = mass;
  if (isBack) { backSvg = ""; frontSvg += mass; }
  // spin: the thread's start and three strands from each hand (k 60+)
  let outPx = null;
  if (H.spin) { outPx = proj(H.spin.out); if (k >= 60 && !sil) for (const S of ["L", "R"]) for (const q of hands[S].lobes) frontSvg += stroke(`M${pp(q)} L${pp(outPx)}`, c.thread ?? "#e9eef6", Math.max(1, 0.008 * k), { op: 0.95 }); }
  const out = { back: (defs.length ? `<defs>${defs.join("")}</defs>` : "") + backSvg, body, front: frontSvg, head: headS, crown: hd.crown, chin: hd.chin, mouth: hd.mouth, eyes: hd.eyes, hands, out: outPx, palms: null, strap: null,
    hem: [T(0, -hemW)[0], T(0, hemW)[0], floorY], waterY: rising ? st.y : null, pose, at, tips, R };
  if (H.mode === "palms") { const L = hands.L.contact, Rr = hands.R.contact; out.palms = { L, R: Rr, mid: [(L[0] + Rr[0]) / 2, (L[1] + Rr[1]) / 2], ang: Math.atan2(L[1] - Rr[1], L[0] - Rr[0]) / D2R, rot: 0, kcm: 1.1 * k / 28, yaw: -Math.asin(clamp(sY, -1, 1)) / D2R * (cY < 0 ? -1 : 1) }; }
  if (H.mode === "strap") { const h = hands[H.strapHand]; out.strap = { at: h.tip, hand: H.strapHand, side: sgn(hx - h.tip[0]) || 1, kcm: 0.8 * k / 24 }; }
  const bxs = kPts.concat(tips, [hd.crown], ["L", "R"].map((S) => hands[S].tip)); out.box = [Math.min(...bxs.map((q) => q[0])) - 0.6 * k, Math.min(...bxs.map((q) => q[1])) - 0.1 * k, Math.max(...bxs.map((q) => q[0])) + 0.6 * k, floorY + 0.1 * k];
  return out;
}
const pp = (q) => `${n(q[0])},${n(q[1])}`;

export function drawJoro(st = {}, o = {}) {
  const dim = clamp(st.dim ?? 0), cBase = { ...COL, ...(st.col ?? {}) }, dimCol = st.dimCol ?? cBase.dim, cSil = Object.fromEntries(Object.keys(cBase).map((key) => [key, dimCol]));
  let D;
  if (dim >= 0.999) D = drawOnce(st, cSil, dimCol, o);
  else { D = drawOnce(st, cBase, null, o); if (dim > 0.001) { const S = drawOnce(st, cSil, dimCol, { ...o, silent: true }); for (const key of ["back", "body", "front"]) if (S[key]) D[key] += `<g opacity="${n(dim * 100) / 100}">${S[key]}</g>`; } }
  // the water line (rise / sink) or the caller's clip
  const clipD = typeof st.clip === "string" ? st.clip : st.rise != null && st.clip !== false ? `M-20000,-20000 H40000 V${n(st.y)} H-20000 Z` : null;
  if (clipD) { const id = uid("jw"); D.back = `<clipPath id="${id}"><path d="${clipD}"/></clipPath><g clip-path="url(#${id})">${D.back}</g>`; for (const key of ["body", "front"]) D[key] = `<g clip-path="url(#${id})">${D[key]}</g>`; }
  D.svg = D.back + D.body + D.front;
  delete D.R;
  return D;
}
// the thread's start in px for a spin st, without drawing (same numbers as drawJoro(st).out)
export function joroOut(st = {}) { return quiet(() => drawOnce(st, COL, COL.dim, { silent: true }).out); }

// ---------------------------------------------------------------------------------------------------------------- rise, sink (shots 14, 17)
// joroRise(t, o) -> { st, rise, bulge, done, dur }. t = s from the moment her crown breaks the water (t < 0: only the bulge). She comes up `o.up` (3.9) hh behind the
//   water line in 26 f, ease out, the axe on both palms. Spread st into drawJoro with y = the WATER LINE: drawJoro({ x, y: waterY, k, yaw, t, face, ...r.st }).
//   bulge 0..1 = the swell for the falls helper's water line at her x: 0 -> 1 over the 8 f BEFORE t = 0, back to 0 by f 10 as the water runs off round her.
//   st = { rise (hh of her above the line), hands "palms", lag, swing, sway, dry: true }: she is DRY (no wet edge, no drops, no dark cloth); the hair hangs straight
//   through the line and is cut by it, it never spreads on the water. o: { up 3.9, frames 26, hands "palms" }
// joroSink(t, o) -> the same shape. From `o.from` (3.9) hh she goes down in 20 f (ease in), the black crown of her hair last, no splash: rise ends at -0.25.
//   The hair lifts a little as she drops (the tips trail up to 12 f). o: { from 3.9, frames 20, hands (kept as given, default "rest") }. bulge is 0 (no swell, no splash).
export function joroRise(t, o = {}) {
  const up = o.up ?? 3.9, dur = (o.frames ?? 26) * F30, R = (tt) => up * easeOut(tt / dur), rise = t <= 0 ? 0 : R(t), v12 = R(Math.max(0, t)) - R(Math.max(0, t - 12 * F30)), v6 = R(Math.max(0, t)) - R(Math.max(0, t - 6 * F30));
  const f = t / F30, bulge = f < -8 ? 0 : f < 0 ? ease((f + 8) / 8) : 1 - ease(f / 10), settle = t > dur ? Math.exp(-(t - dur) / 0.35) : 1;
  return { st: { rise: t <= 0 ? -0.3 : rise, hands: o.hands ?? "palms", lag: [0, clamp(v12 * 0.12, 0, 0.3)], sway: 0.10 + 0.08 * clamp(v12) * settle, swing: { L: 5 * clamp(v6) * Math.sin(t * 9), R: -5 * clamp(v6) * Math.sin(t * 9 + 1) }, dry: true }, rise, bulge, done: t >= dur, dur };
}
export function joroSink(t, o = {}) {
  const from = o.from ?? 3.9, dur = (o.frames ?? 20) * F30, R = (tt) => { const u = clamp(tt / dur); return from - (from + 0.25) * u * u; }, rise = R(Math.max(0, t)), v12 = R(Math.max(0, t - 12 * F30)) - rise, v6 = R(Math.max(0, t - 6 * F30)) - rise;
  return { st: { rise, ...(o.hands ? { hands: o.hands } : {}), lag: [0, -clamp(v12 * 0.3, 0, 0.9)], sway: 0.10, swing: { L: 6 * clamp(v6), R: -6 * clamp(v6) }, dry: true }, rise, bulge: 0, done: t >= dur, dur };
}

// ---------------------------------------------------------------------------------------------------------------- the pale hand (shot 12)
// joroHand(t, o) -> { svg, grip: [x, y] px, closed 0..1, up (hh the wrist is above the water), done, dur }. A pale mitten on 0.6 hh of sleeve end comes up out of the
//   water beside the floating sandal (8 f), closes on it over 20 f (FABLE-CHECK 10; was 4), and goes down with it in 20 f. Stage it at k 120 or more (the mitten is 0.63 hh: 76 px at k 120). Everything under the water line is clipped away.
//   o.at   [x, y] px: the point it closes on (the floating sandal's middle, on the water line)        o.k  px per hh (her scale)
//   o.waterY  px (default o.at[1])      o.dir  1 | -1: the screen side the hand comes up on (default 1 = right of the sandal, leaning left over it)
//   o.rise 8, o.close 20, o.down 20 (frames)      o.owner "joro" (logs the hand as "<owner>.hand")      o.clip false = no water clip      o.col colours
//   grip = where the sandal is: o.at until the hand has closed, then it goes down with the hand (draw the sandal at grip, under this svg, with the same water clip).
export function joroHand(t, o = {}) {
  const k = o.k ?? 100, at = o.at ?? [0, 0], wy = o.waterY ?? at[1], dir = o.dir ?? 1, c = { ...COL, ...(o.col ?? {}) }, fr = t / F30, fR = o.rise ?? 8, fC = o.close ?? 20, fD = o.down ?? 20, dur = (fR + fC + fD) * F30;
  const uR = easeOut(fr / fR), closed = ease((fr - fR) / fC), uD = fr <= fR + fC ? 0 : ((fr - fR - fC) / fD) ** 2, L = JORO.fig.P.hand * k * lerp(0.88, 0.74, closed);
  // the hand leans over the sandal: 20 deg off plumb when it comes up, 55 when closed
  const lean = lerp(20, 55, closed) * D2R, a = -Math.PI / 2 - dir * lean, d = [Math.cos(a), Math.sin(a)], sinkY = (uD * 1.9 + (1 - uR) * 1.3) * k;
  const grip0 = [at[0], at[1] - 0.04 * k], gripP = [grip0[0], grip0[1] + sinkY], wr = [gripP[0] - d[0] * 0.5 * L, gripP[1] - d[1] * 0.5 * L], el = [wr[0] - d[0] * k, wr[1] - d[1] * k];
  const m = mitten(el, wr, JORO.fig.P.hand * k, closed > 0.5 ? "grip" : "open", -dir), hw = Math.max(1.5, 0.02 * k), handD = smoothD(m.pts, true, 0.35), aw = JORO.fig.P.armW * k;
  const cpv = [-d[1], d[0]], q = (al, w) => [wr[0] - d[0] * al * k + cpv[0] * w * k, wr[1] - d[1] * al * k + cpv[1] * w * k], slv = [q(0.10, 0.2), q(0.10, -0.2), q(0.7, -0.24), q(0.7, 0.24)], sd = pathD(slv), sid = uid("jq"), wid2 = uid("jv");
  let s = `<path d="${handD}" fill="none" stroke="${c.out}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/><path d="${smoothD(tubeOutline([q(0.35, 0), wr], [aw * 0.8, aw * 0.62]), true, 0.2)}" fill="${c.skin}" stroke="${c.out}" stroke-width="${n(hw)}"/><path d="${handD}" fill="${c.skin}"/>` + stroke(pathD(m.crease, false), c.skinS, Math.max(1, 0.018 * k));
  s += `<clipPath id="${sid}"><path d="${sd}"/></clipPath>` + fillD(sd, c.gold, k, { out: c.out }) + `<g clip-path="url(#${sid})"><path d="${pathD([q(0.42, 0.3), q(0.42, -0.3), q(0.8, -0.3), q(0.8, 0.3)])}" fill="${c.navy}"/>` + stroke(pathD([q(0.42, 0.3), q(0.42, -0.3)], false), c.web, Math.max(1, 0.02 * k)) + `</g>` + stroke(pathD([q(0.10, 0.2), q(0.10, -0.2)], false), c.goldS, Math.max(1.2, 0.03 * k), { cap: "butt" });
  if (o.clip !== false) s = `<clipPath id="${wid2}"><path d="M-20000,-20000 H40000 V${n(wy)} H-20000 Z"/></clipPath><g clip-path="url(#${wid2})">${s}</g>`;
  const tip = [wr[0] + d[0] * L, wr[1] + d[1] * L], gone = wr[1] - L > wy + 2;
  if (!o.silent && fr >= 0 && !gone) logHand({ owner: (o.owner ?? "joro") + ".hand", wrist: P2(wr), tip: P2(tip), grip: P2(gripP), pose: closed > 0.5 ? "grip" : "open", headH: k, holds: closed > 0.5 ? "sandal" : undefined, cover: "the pool: only the hand and its sleeve end are above the water line" });
  return { svg: fr < 0 || gone ? "" : s, grip: closed < 1 ? [at[0], at[1]] : [at[0], at[1] + uD * 1.9 * k], closed, up: (wy - wr[1]) / k, done: t >= dur, dur, wrist: wr, tip };
}

// ---------------------------------------------------------------------------------------------------------------- the false girl (shots 37-39)
// falseGirl(person, o) -> a layer for the SAME stock girl (makeStock child / preset; her face stays her own until 37):
//   const fg = falseGirl(girl, { eyes: t >= cut37 ? 1 : 0, smile: joroSmile(t - t38), faceUp: ease01 });
//   const p2 = fg.pose(pose);                       // her pose with the blink frozen, the mouth calm and the head turned up (faceUp)
//   svg += drawLayered(girl, p2, at) + fg.draw(p2, at);
// o.eyes   0 | 1 (anything > 0 is ON: the black eyes are a CUT, never a fade): pose() closes her own stock eyes (blink 1: draw the girl with fg.pose(pose)), draw() paints that lid arc out in her skin colour and lays each black eye on her
//          IRIS centre: a LEVEL almond 0.21 hh wide x 0.12 high (smaller than her own 0.24 x 0.20 eye; 0.15 hh of skin between the two at yaw 0; narrower with the yaw
//          like her own), flat #0b0a10, lid line 0.025 on its upper edge, no flick, one glint #8fa6c8 r 0.02 (FABLE-CHECK 6). Nothing is drawn above her own upper lid
//          (her fringe stays over it).
// o.smile  0..1: closed mouth 1 -> 1.33 x her calm mouth width, corners up 0 -> 0.03 hh (joroSmile(t) = the 12 f grow, then frozen). No teeth.
// o.faceUp 0..1: the head nods up to the camera, 0 -> -18 deg (shot 39); eyes and smile ride with it.
// With eyes or smile on her expression is held calm and the lids never move (pose() does it; with eyes on her own lids stay shut under the black eyes). draw() returns "" while both are 0 and in back views.
// fg.pts(pose, at) -> { eyes: [{ c: [x, y], w }], mouth: [x, y] } px (for a light or a close-up crop). Head logs are the stock girl's own.
const FG_EYE = { w: 0.21, h: 0.12, lid: 0.025, glint: 0.02 };   // hh of the girl; her own eye is 0.24 x 0.20, eye centres 0.36 apart: 0.15 hh of skin between the two black eyes
export const joroSmile = (t) => ease(t / (12 * F30));
export function falseGirl(person, o = {}) {
  const eyes = (o.eyes ?? 0) > 0, smile = clamp(o.smile ?? 0), faceUp = clamp(o.faceUp ?? 0), on = eyes || smile > 0;
  const pose = (p = {}) => ({ ...p, ...(on ? { blink: eyes ? 1 : 0, talk: 0, expr: { state: "calm", blink: eyes ? 1 : 0, talk: 0, look: typeof p.expr === "object" && p.expr ? p.expr.look ?? 0 : 0 } } : {}), head: { ...(p.head ?? {}), nod: lerp(p.head?.nod ?? 0, -18, faceUp) } });
  const geo = (p, at) => {
    const def = person.def, k = at.k ?? 100, at2 = { ...at, k }, p2 = def.pose ? def.pose(p, at2) : p, R = quiet(() => person.fig.solve(p2, at2)), F = headFrame(R, k, def.heads[person.id.head]), sp = def.faceSpec(person.id);
    return { F, sp, k, fb: faceSvg(F, sp, { brow: "#000", mouth: "#000" }, exprOf(p2)), c: person.colours };
  };
  const draw = (p, at) => {
    if (!on) return "";
    const { F, sp, k, fb, c } = geo(p, at); if (F.back) return "";
    const as = F.as, lw = Math.max(1.5, 0.04 * k), skin = c.skin, hid = uid("fg");
    let s = `<clipPath id="${hid}"><path d="${smoothD(toScreen(F, headLocal(F)), true, 0.35)}"/></clipPath><g clip-path="url(#${hid})">`;
    if (eyes) for (const e of fb.eyes) {
      // her own stock almond (eyeSvg, open 1) is painted out in skin (outline + flick), then the black eye is laid on her IRIS centre: level, smaller than her own eye
      const W = e.w * k, Hh = sp.eye[1] * k, a = W / 2, dir = e.side, cx = e.c[0], cy = e.c[1], Wr = sp.eye[0] * (1 - 0.15 * as) * k, lw0 = Math.max(1.5, 0.04 * k);
      const inner = [cx - dir * a, cy], outer0 = [cx + dir * a, cy - 0.03 * k], bot = cy + 0.9 * Hh;
      const lid = (yL) => 2 * (yL - lw0 / 2) - (inner[1] + outer0[1]) / 2, yB0 = cy + 0.45 * Hh - 0.0075 * k, V0 = Math.max(0.3 * Hh, Hh - lw0 / 2), ry0 = clamp(0.60 * V0, 0.19 * Wr, 0.30 * Wr), Vc = Math.min(V0, 1.70 * ry0), tq = lid(yB0 - Vc);
      // pose() has CLOSED her own eyes (blink 1: one lid arc, no white, no flick, nothing under her side locks): that arc is painted out in skin, on its own footprint
      // (the outer end of the turned-away eye lies under her side lock at 3/4: no round cap there, or a skin knob shows on the hair)
      const capR = 0.625 * lw0, hairSide = dir !== F.f && as > 0.15;
      s += `<path d="M${pp(inner)} Q${n(cx)},${n(cy + 0.25 * Hh)} ${pp(outer0)}" fill="none" stroke="${skin}" stroke-width="${n(1.25 * lw0)}" stroke-linecap="butt"/><circle cx="${n(inner[0])}" cy="${n(inner[1])}" r="${n(capR)}" fill="${skin}"/>` + (hairSide ? "" : `<circle cx="${n(outer0[0])}" cy="${n(outer0[1])}" r="${n(capR)}" fill="${skin}"/>`);
      const ws = e.w / sp.eye[0], hw = 0.5 * FG_EYE.w * ws * k, ix = cx + (typeof p.expr === "object" && p.expr ? p.expr.look ?? 0 : 0) * 0.30 * a, iy = yB0 - 0.92 * ry0, hU = 0.58 * FG_EYE.h * k, hL = 0.42 * FG_EYE.h * k;
      const A = [ix - dir * hw, iy], B = [ix + dir * hw, iy], top = `Q${n(ix)},${n(iy - 2 * hU)} ${pp(B)}`;
      s += `<path d="M${pp(A)} ${top} Q${n(ix)},${n(iy + 2 * hL)} ${pp(A)} Z" fill="${COL.black}"/><circle cx="${n(ix + 0.30 * hw)}" cy="${n(iy - 0.42 * hU)}" r="${n(Math.max(1.2, FG_EYE.glint * k))}" fill="${COL.glint}"/>` +
        `<path d="M${pp(A)} ${top}" fill="none" stroke="${INK_STOCK}" stroke-width="${n(Math.max(1.2, FG_EYE.lid * k))}" stroke-linecap="butt"/>`;
    }
    if (smile > 0) {
      const mc = fb.mouth, mw0 = 0.08 * (1 - 0.35 * as) * k, mw = mw0 * lerp(1, 1.33, smile), up = 0.03 * k * smile, mwS = Math.max(1.5, (sp.mouthW ?? 0.022) * k);
      s += `<ellipse cx="${n(mc[0])}" cy="${n(mc[1] + 0.008 * k)}" rx="${n(mw0 + 0.03 * k)}" ry="${n(0.04 * k)}" fill="${skin}"/>` +
        `<path d="M${n(mc[0] - mw)},${n(mc[1] - 0.005 * k - up)} Q${n(mc[0])},${n(mc[1] + 0.025 * k + 1.3 * up)} ${n(mc[0] + mw)},${n(mc[1] - 0.008 * k - up)}" fill="none" stroke="${c.mouth ?? "#6a2a38"}" stroke-width="${n(mwS)}" stroke-linecap="round"/>`;
    }
    return s + `</g>`;
  };
  const pts = (p, at) => { const g = geo(p, at); return { eyes: g.fb.eyes.map((e) => ({ c: e.c, w: e.w * g.k })), mouth: g.fb.mouth }; };
  return { pose, draw, pts, eyes, smile, faceUp };
}
