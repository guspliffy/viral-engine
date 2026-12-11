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
  return fr.map((u, j) => { const s = sw * u * u + bow * Math.sin(Math.PI * u) * 0.5, lg = typeof lag === "function" ? lag(j) : [lag[0] * u, lag[1] * u];
    return [root[0] + (d[0] * len * u + nrm[0] * s + lg[0]) * k, root[1] + (d[1] * len * u + nrm[1] * s + lg[1]) * k]; });
}
const lockD = (axis, widths) => smoothD(tubeOutline(axis, widths), true, 0.3);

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
    const ax = lockAxis(root, len, k, hairDir, { t, i: sd < 0 ? 0 : 1, sway: o.sway, lag: o.lag, bow: -sd * 0.05 * (1 - over) });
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
  const ey = -0.05 + nodY, W = 0.172, open = black || held > 0 ? 1 : 1 - clamp(o.blink ?? 0);
  const huFull = lerp(0.047, 0.069, held), hl0 = lerp(0.024, 0.026, held);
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
        const id = uid("je"), r = lerp(0.040, 0.030, held), ic = F.p(cx + (o.look ?? 0) * 0.3 * a, ey - lerp(0.012, 0.020, held)), rx = r * Math.max(0.62, Math.sqrt(ws)) * k, gl = F.p(cx + (o.look ?? 0) * 0.3 * a + 0.4 * r, ey - lerp(0.012, 0.020, held) - 0.4 * r);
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
