// Folklore stock cast (Fable DESIGN.md 9 Dec 2026, builder 2a): four coded bodies (child, woman, man, elder) on folkFigure, each with
// identity slots (head, hair, face, garment, palette) so a video makes a new person by picking slots, never by redrawing.
//   const ana = makeStock("woman", { owner: "ana", hair: "scarf", palette: "plum" });   // SLOTS.woman lists the choices, first = default
//   resetIds();                                                     // once per sheet / frame, never between figures (clip ids)
//   svg += drawStock(ana, pose, { x, y, k, yaw, on }, { under, over, map });           // pose = kit pose (folkFigure.solve) + expr / fold
// pose extras: expr = "calm" | "talk" | "fear" | "scream" | "lookUp" | "stern" or { state, look (-1..1), up (0..1), talk (0..1), blink };
//   pose.cloth = { run, kneel, sit } weights 0..1 (hem lift / pooling, skirtPts); pose.sway (elder: hem + trunk / head lean, hh);
//   outfit() may also return elbowTicks: true (elbow fold ticks; off by default) and a person file may export pose(pose, at) -> pose
//   (run before the solve). pose.blink 0..1; pose.fold = { L: true | { dx, dy }, R: ... } = the fold layout (DESIGN 3.3: hand on the jaw corner, upper arm drawn
//   >= 0.7 ua toward the camera, forearm 0.97 fa; its logArm / logHand entries are patched and the hand logs touch: { id: owner }).
// at = { x, y (floor point under the pelvis), k (px per head height), yaw (+90 faces screen right), on (floor surface id) }.
// o.map = { key: hex } for palette keys that are not hex; o.under = svg between the far limbs and the body, o.over on top.
// Layers far to near (DESIGN 1): far arm, legs (far first), under, back hair, skirt / robe, neck, torso, head (skin, ear, fringe shade,
// face, face slot, hair), shawl caps, near arm, over. Every top ends 0.3-0.5 hh below the hip joints or a skirt covers them.
import { folkFigure } from "../../folklimbs.mjs";
import { logHead } from "../../limbs.mjs";
import { lapSvg, seatOf, INK, n, D2R, clamp, lerp2, P2, sgn, mix, shadeOf, uid, resetIds, smoothD, pathD, shape, poly, tubeShade, mitten, line, ellipse,
  inkW, lineW, FINE, headFrame, headLocal, toScreen, faceSvg, earSvg, exprOf, bodyFrame } from "./draw.mjs";
import { tubeOutline } from "../../folklimbs.mjs";
import { fineOf, armFine, legFine, soleFine, headFine, hairFine, faceFine } from "./fine.mjs";
import CHILD from "./child.mjs";
import WOMAN from "./woman.mjs";
import MAN from "./man.mjs";
import ELDER from "./elder.mjs";
import TALL from "./tall.mjs";
export { resetIds };

const KINDS = { child: CHILD, woman: WOMAN, man: MAN, elder: ELDER, tall: TALL };   // tall: the woman stretched to H 7.8 (tall.mjs)
const SLOT_NAMES = ["head", "hair", "face", "garment", "palette"];
export const SLOTS = Object.fromEntries(Object.entries(KINDS).map(([k, d]) => [k, d.slots]));
export const STOCK = Object.fromEntries(Object.entries(KINDS).map(([k, d]) => [k, { prop: d.prop, colours: { ...d.colours, ...d.palettes[d.slots.palette[0]] },
  identity: Object.fromEntries(SLOT_NAMES.map((s) => [s, d.slots[s][0]])), palettes: d.palettes }]));

// a person: { kind, owner, fig, id (resolved slots), colours, def }. identity: { owner, head, hair, face, garment, palette, colours: {} }
export function makeStock(kind, identity = {}) {
  const def = KINDS[kind];
  if (!def) throw new Error(`stock: unknown kind ${kind} (child | woman | man | elder)`);
  const id = {};
  for (const s of SLOT_NAMES) {
    const v = identity[s] ?? def.slots[s][0];
    if (!def.slots[s].includes(v)) throw new Error(`stock: ${kind}.${s} = ${v}; choose one of ${def.slots[s].join(" | ")}`);
    id[s] = v;
  }
  const owner = identity.owner ?? kind;
  return { kind, owner, def, id, colours: { ...def.colours, ...def.palettes[id.palette], ...(def.faceCol?.[id.face] ?? {}), ...(identity.colours ?? {}) },
    fig: folkFigure({ owner, prop: { ...def.prop } }), ...(identity.headScale ? { headScale: identity.headScale } : {}) };   // headScale (Black-Eyed K1, opt-in): the head drawn at that x of the stock head (June 0.96 = 5.2 heads, Sam 1.087 = 4.6 heads); absent = 1, every older person unchanged
}

const lastOf = (L, owner) => { if (!Array.isArray(L)) return null; for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === owner) return L[i]; return null; };

// a folded hand points up, but never more than 70 deg off its forearm (handcheck WRIST_BEND 80: a broad man's elbow lands wide)
const foldAng = (el, wr) => { const af = Math.atan2(wr[1] - el[1], wr[0] - el[0]), d = Math.atan2(Math.sin(-Math.PI / 2 - af), Math.cos(-Math.PI / 2 - af)), lim = 70 * Math.PI / 180; return Math.abs(d) <= lim ? -Math.PI / 2 : af + Math.sign(d) * lim; };
// a fold blending in (w < 1) turns its hand from along the forearm to the fold angle
const foldHand = (el, wr, w = 1) => { const fa = foldAng(el, wr); if (w >= 1) return fa; const af = Math.atan2(wr[1] - el[1], wr[0] - el[0]); return af + Math.atan2(Math.sin(fa - af), Math.cos(fa - af)) * w; };
// the fold layout (DESIGN 3.3, decision 2): wrist on the jaw corner, forearm 0.97 fa, upper arm drawn 0.7..1 ua (toward the camera)
function foldArm(ctx, S, spec) {
  const { R, k, P, F } = ctx, sh = R.P["shoulder" + S], sd = sgn(sh[0] - R.torso.neck[0]) || (S === "L" ? 1 : -1);
  const o = typeof spec === "object" ? spec : {}, side = F.as > 0.55 ? F.f * (sd === F.f ? 1 : 0.6) : sd;
  const Wat = (dy0) => F.p(F.fcx + sd * 0.2 * F.cf + (o.dx ?? 0) * sd, F.chin * F.ry + dy0), W = Wat(o.dy ?? 0);
  const Lf = 0.97 * P.fa * k, dx = W[0] - sh[0], dy = W[1] - sh[1], D = Math.hypot(dx, dy) || 1;
  // the two circle points (c[0] on the +normal side of the shoulder-wrist line, c[1] on the other); upper arm 0.7..1 ua
  const circ = (Q) => {
    const qx = Q[0] - sh[0], qy = Q[1] - sh[1], Dq = Math.hypot(qx, qy) || 1;
    const L = Math.min(P.ua * k, Math.max(0.7 * P.ua * k, Dq - 0.8 * Lf));   // continuous in the reach (was the first of 0.7, 0.73 .. 1 ua that reached: h jumped)
    if (Dq > L + Lf || Dq < Math.abs(L - Lf)) return null;
    const a = (L * L - Lf * Lf + Dq * Dq) / (2 * Dq), h = Math.sqrt(Math.max(0, L * L - a * a)), ux = qx / Dq, uy = qy / Dq;
    return { Lu: L, c: [[sh[0] + ux * a - uy * h, sh[1] + uy * a + ux * h], [sh[0] + ux * a + uy * h, sh[1] + uy * a - ux * h]] };
  };
  // the elbow is solved once, at the full fold (wrist on the jaw): the low circle point, then the screen side. A fold that is lower (dy,
  // the rise, the peek) keeps that elbow and swings the forearm toward its target (round 5a: solved per frame, the elbow flipped 90-140
  // px as the far wrist passed its shoulder, and the px / hh score mix chose elbows 60-76 px over the shoulder)
  const score = (c) => 0.3 * (c[0] - sh[0]) * side + (c[1] - sh[1]), full = circ(Wat(-0.06));
  let el = null, Lu = 0.7 * P.ua * k;
  if (full) { Lu = full.Lu; el = full.c[score(full.c[0]) >= score(full.c[1]) ? 0 : 1]; }
  if (!el) { const u = [dx / D, dy / D]; el = [sh[0] + u[0] * Lu, sh[1] + u[1] * Lu]; }
  let wr = [el[0] + (W[0] - el[0]) / Math.hypot(W[0] - el[0], W[1] - el[1]) * Lf, el[1] + (W[1] - el[1]) / Math.hypot(W[0] - el[0], W[1] - el[1]) * Lf];
  // spec.w (0..1, default 1): the layout blends in from the arm the pose solved (elbow and wrist on screen), so the fold starts where the
  // hands are (round 5a: the switch at t 0.45 popped the elbows 140-185 px)
  const w = o.w ?? 1;
  if (w < 1) { el = lerp2(P2(R.P["elbow" + S]), el, w); wr = lerp2(P2(R.P["wrist" + S]), wr, w); Lu = Math.hypot(el[0] - sh[0], el[1] - sh[1]); }
  R.P["elbow" + S] = [el[0], el[1], 1]; R.P["wrist" + S] = [wr[0], wr[1], 1];
  const m = mitten(el, wr, P.hand * k, "open", 1, foldHand(el, wr, w)), own = `${ctx.owner}.${S}`;
  const a = lastOf(globalThis.__ARMLOG, own);
  if (a) Object.assign(a, { shoulder: P2(sh), elbow: el, wrist: wr, cuff: wr, glove: wr, fore: +(Lu / (P.ua * k)).toFixed(3), under: false });
  const hd = lastOf(globalThis.__HANDLOG, own);
  if (hd) Object.assign(hd, { wrist: wr, tip: m.tip, grip: m.grip, pose: "open", touch: { id: ctx.owner } });
  return { el, wr };
}

// one arm: sleeve (cloth, constant width x1.12, to 85 % of the forearm, cuff 0.07 in shade), skin forearm end, mitten; ink first
function armSvg(ctx, S, fit) {
  // opt-in: person.id.handSkin or pose.handSkin = { L | R: "#hex" } = another skin colour for that hand and forearm only (Black-Eyed: June's frozen left hand)
  const hsk = ctx.pose.handSkin?.[S] ?? ctx.id?.handSkin?.[S];
  if (hsk) ctx = { ...ctx, c: { ...ctx.c, skin: hsk, skinS: shadeOf(hsk) } };
  const { R, k, P, c, pose } = ctx, sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k;
  const folded = !!ctx.fold[S], hp = folded ? "open" : pose.hands?.[S]?.pose ?? "open";
  const ts = (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1);
  // hands[S].aim = the way the fingers point (figure space): palms on a wall, praying hands, a finger on the lips
  let aim = null, hs = P.hand * k;
  if (!folded && pose.hands?.[S]?.aim) { const v = pose.hands[S].aim, Y = R.Y * D2R, q = [v[0] * Math.cos(Y) + v[2] * Math.sin(Y), -v[1]], l = Math.hypot(...v) || 1, m2 = Math.hypot(q[0], q[1]) / l; aim = Math.atan2(q[1], q[0]); hs *= 0.62 + 0.38 * Math.min(1, m2 * 1.15); if (m2 < 0.12) aim = null; }
  const m = mitten(el, wr, hs, hp === "hold" || hp === "pinch" ? "grip" : hp, folded ? (sgn(wr[0] - R.torso.neck[0])) : ts, folded ? foldHand(el, wr, ctx.fold[S]?.w ?? 1) : aim);
  if (FINE.on) {
    const arm = armFine(ctx, S, fit, ctx.farArm === S, { m, pose: hp, thumb: folded ? sgn(wr[0] - R.torso.neck[0]) || 1 : ts, dir: folded ? foldHand(el, wr, ctx.fold[S]?.w ?? 1) : aim, size: hs, none: ctx.noHand === S, cap: ctx.capArm === S, deep: pose.hands?.[S]?.deep === true,
    near: !folded && pose.hands?.[S]?.deep === true && R.P["wrist" + S][2] > R.P["elbow" + S][2] && Math.hypot(wr[0] - el[0], wr[1] - el[1]) < 0.62 * P.fa * k }) + (ctx.noHand === S ? "" : ctx.cuffs?.[S] ?? "");
    const dz = fit.sleeve?.deco; if (!dz) return arm;
    // Black-Eyed K1 (opt-in sleeve.deco): the sleeve's pattern drawn over the fine arm, clipped to the sleeve axis (the shoulder moved like armFine moves it), a little inside its outline
    const nk = P2(R.torso.neck), pv = P2(R.torso.pelvis), as0 = Math.abs(Math.sin((R.Y ?? 0) * D2R)), av = [pv[0] - nk[0], pv[1] - nk[1]], al = Math.hypot(av[0], av[1]) || 1;
    const shF = [sh[0] + (nk[0] - sh[0]) * 0.13 * (1 - as0) + av[0] / al * 0.09 * k, sh[1] + av[1] / al * 0.09 * k], seF = lerp2(el, wr, fit.sleeve.to ?? 0.85);
    return arm + dz({ S, sh: shF, el, se: seF, wr, aw, k, c, d: smoothD(tubeOutline([shF, el, seF], [aw * 1.3, aw * 1.3, aw * 1.1]), true, 0.2), ctx, far: ctx.farArm === S });
  }
  const sl = fit.sleeve, to = sl?.to ?? 0.85, se = lerp2(el, wr, to);
  const sleeve = sl ? { axis: [sh, el, se], widths: [aw * 1.15, aw * 1.12, aw * 1.1], fill: c[sl.fill], shade: c[sl.shade] } : null;
  // soft sleeve (Hand of Glory Fable check 8; ONLY the light nightshirt palettes linen (man) and cream (child), or fit.sleeve.soft): the top is capped
  // at the same cut with its corners rounded r 0.08 hh (the square corners stood above the shoulder like a sandwich board), and the sleeve ends in a
  // straight cuff edge with a band 0.06 hh in the garment shade, exactly as wide as the sleeve (the round tube end + cuff tube read as a ball).
  // Every other outfit takes the old path below, unchanged.
  const soft = !!sl && (sl.soft ?? (ctx.id?.palette === "linen" || ctx.id?.palette === "cream"));
  const fore = { axis: sl ? [lerp2(el, wr, to - 0.2), wr] : [sh, el, wr], widths: sl ? [aw * 0.8, aw * 0.62] : [aw, aw * 0.8, aw * 0.62], fill: c.skin, shade: c.skinS };
  const od = (t) => smoothD(tubeOutline(t.axis, t.widths), true, 0.2), hw = Math.max(1.5, 0.02 * k);
  const handD = smoothD(m.pts, true, 0.35), idxD = m.index ? smoothD(m.index, true, 0.3) : null;
  let s = "";
  if (idxD) s += `<path d="${idxD}" fill="none" stroke="${INK}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/>`;
  s += `<path d="${handD}" fill="none" stroke="${INK}" stroke-width="${n(2 * hw)}" stroke-linejoin="round"/>`;
  // the sleeve top is cut flat 0.15 aw past the shoulder joint, across the arm (round 4: its round cap rose above the torso's shoulder
  // line as a bump); the torso outline draws the shoulder. cg / ce wrap the sleeve's ink and fill in that clip.
  let cg = "", ce = "";
  if (sleeve) {
    const ul = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1, u = [(el[0] - sh[0]) / ul, (el[1] - sh[1]) / ul], v = [-u[1], u[0]], L = 20 * k, p0 = [sh[0] - u[0] * 0.15 * aw, sh[1] - u[1] * 0.15 * aw];
    const cid = uid("sl"), q = [[p0[0] + v[0] * L, p0[1] + v[1] * L], [p0[0] - v[0] * L, p0[1] - v[1] * L], [p0[0] - v[0] * L + u[0] * L, p0[1] - v[1] * L + u[1] * L], [p0[0] + v[0] * L + u[0] * L, p0[1] + v[1] * L + u[1] * L]];
    let qd = pathD(q);
    if (soft) {   // the cut follows the shoulder slope (lower on the side away from the neck: wS -1..1, 0 in profile), both corners rounded r 0.08 hh
      const nk = P2(R.torso.neck), wS = Math.max(-1, Math.min(1, ((sh[0] - nk[0]) * v[0] + (sh[1] - nk[1]) * v[1]) / (0.5 * k))), hc = 0.575 * aw + inkW(k), rc = Math.min(0.08 * k, hc), aT = (b) => 0.065 * k * Math.abs(wS) + 0.5 * wS * b;
      const pc = (a, b) => `${n(p0[0] + u[0] * a + v[0] * b)},${n(p0[1] + u[1] * a + v[1] * b)}`;
      qd = `M${pc(aT(-hc) + rc, -L)} L${pc(aT(-hc) + rc, -hc)} Q${pc(aT(-hc), -hc)} ${pc(aT(-hc + rc), -hc + rc)} L${pc(aT(hc - rc), hc - rc)} Q${pc(aT(hc), hc)} ${pc(aT(hc) + rc, hc)} L${pc(aT(hc) + rc, L)} L${pc(L, L)} L${pc(L, -L)} Z`;
    }
    s += `<clipPath id="${cid}"><path d="${qd}"/></clipPath>`; cg = `<g clip-path="url(#${cid})">`; ce = "</g>";
  }
  let eg = "", ee = "", band = "";
  if (soft) {   // the sleeve's own clip: everything but a box past the sleeve end se (it cuts the tube's round end off)
    const fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, fu = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl], B2 = 30 * k, hh = 0.66 * aw, eid = uid("se"), bid = uid("sb");
    const pq = (a, b) => [se[0] + fu[0] * a - fu[1] * b, se[1] + fu[1] * a + fu[0] * b];
    s += `<clipPath id="${eid}"><path clip-rule="evenodd" d="${pathD([pq(-B2, -B2), pq(B2, -B2), pq(B2, B2), pq(-B2, B2)])} ${pathD([pq(0, -hh), pq(0.75 * aw, -hh), pq(0.75 * aw, hh), pq(0, hh)])}"/></clipPath><clipPath id="${bid}"><path d="${od(sleeve)}"/></clipPath>`;
    eg = `<g clip-path="url(#${eid})">`; ee = "</g>";
    band = `<path d="${pathD([pq(-0.06 * k, -hh), pq(0, -hh), pq(0, hh), pq(-0.06 * k, hh)])}" fill="${c[sl.shade]}" clip-path="url(#${bid})"/>`;
    s += cg + `<path d="${od(fore)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>` + eg + `<path d="${od(sleeve)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>` + ee;
    s += `<path d="${pathD([pq(0, -0.55 * aw), pq(0, 0.55 * aw)], false)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}"/>` + ce;
  } else {
  s += cg;
  for (const t of [fore, sleeve]) if (t) s += `<path d="${od(t)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
  s += ce;
  }
  if (idxD) s += `<path d="${idxD}" fill="${c.skin}"/>`;
  s += shape(handD, m.pts, c.skin, c.skinS, k, { ink: false, band: 0.35 }) + line(m.crease, c.skinS, lineW(k));
  s += cg;
  for (const t of [fore, sleeve]) if (t) s += (t === sleeve ? eg : "") + `<path d="${od(t)}" fill="${t.fill}"/>` + tubeShade(t.axis, t.widths, t.shade) + (t === sleeve ? (sl.deco ? sl.deco({ S, sh, el, se, wr, aw, k, c, d: od(sleeve), ctx }) : "") + band + ee : "");   // sl.deco (Black-Eyed K1, opt-in): pattern drawn in the sleeve, clipped by the caller to d
  if (sleeve) {
    const cu = lerp2(el, wr, to - 0.07 / P.fa);
    if (!soft) s += `<path d="${smoothD(tubeOutline([cu, se], [aw * 1.1, aw * 1.1]), true, 0.2)}" fill="${c[sl.shade]}"/>`;
    if (!folded) s += ellipse(sh, 0.55 * aw, 0.55 * aw, c[sl.fill]);
    s += ce;
    if (fit.elbowTicks && k >= 70) s += tick(sh, el, wr, aw * 1.1, c[sl.shade], k);   // elbow fold only when the outfit asks (knees: fit.ticks)
  }
  return s;
}
// one fold tick at a joint (elbow / knee), inner line in the shade tone
function tick(a, b, c2, w, col, k) {
  const u = [c2[0] - a[0], c2[1] - a[1]], m = Math.hypot(u[0], u[1]) || 1, nx = -u[1] / m, ny = u[0] / m;
  return line([[b[0] + nx * 0.1 * w, b[1] + ny * 0.1 * w], [b[0] + nx * 0.4 * w, b[1] + ny * 0.4 * w + 0.03 * k]], col, lineW(k));
}
// one leg: trouser (x1.15, ends 0.1 above the ankle) or bare / stocking leg, boots, then the 3D foot in shoe colour + sole line
function legSvg(ctx, S, fit, foot) {
  const { R, k, P, c } = ctx, hp = P2(R.P["hip" + S]), kn = P2(R.P["knee" + S]), an = P2(R.P["ankle" + S]), lw = P.legW * k;
  let s = "";
  if (fit.legs !== "none" && FINE.on) s += legFine(ctx, S, fit, ctx.farLeg === S);
  else if (fit.legs !== "none") {
    const up = [kn[0] - an[0], kn[1] - an[1]], ul = Math.hypot(up[0], up[1]) || 1, te = [an[0] + up[0] / ul * 0.1 * k, an[1] + up[1] / ul * 0.1 * k];
    const tr = fit.legs === "trousers";
    const list = [{ axis: [lerp2(kn, an, 0.5), an], widths: [lw * 0.55, lw * 0.48], fill: c.skin, shade: c.skinS }];
    list.push(tr ? { axis: [hp, kn, te], widths: [lw * 1.32, lw * 0.83, lw * 0.62], fill: c[fit.legFill ?? "bot"], shade: c[fit.legShade ?? "botS"] }
      : { axis: [hp, kn, an], widths: [lw * 1.15, lw * 0.72, lw * 0.5], fill: c.skin, shade: c.skinS });
    if (fit.boots) list.push({ axis: [lerp2(kn, an, 1 - fit.boots), an], widths: [lw * 0.72, lw * 0.6], fill: c.shoe, shade: c.shoeS });
    for (const t of list) s += `<path d="${smoothD(tubeOutline(t.axis, t.widths), true, 0.2)}" fill="none" stroke="${INK}" stroke-width="${n(2 * inkW(k))}" stroke-linejoin="round"/>`;
    for (const t of list) s += `<path d="${smoothD(tubeOutline(t.axis, t.widths), true, 0.2)}" fill="${t.fill}"/>` + tubeShade(t.axis, t.widths, t.shade);
    if (fit.boots) { const bt = lerp2(kn, an, 1 - fit.boots), d = [an[0] - kn[0], an[1] - kn[1]], m = Math.hypot(d[0], d[1]) || 1; s += line([[bt[0] - d[1] / m * lw * 0.34, bt[1] + d[0] / m * lw * 0.34], [bt[0] + d[1] / m * lw * 0.34, bt[1] - d[0] / m * lw * 0.34]], c.shoeS, lineW(k) * 1.4); }
    if (fit.ticks && tr && k >= 70) s += tick(hp, kn, an, lw * 0.83, c[fit.legShade ?? "botS"], k);
  }
  if (fit.legDeco) s += fit.legDeco(S, { hp, kn, an, lw, k, c, ctx });   // Black-Eyed K1 (opt-in): the outfit's own leg detail (jeans seam + cuff + socks, pyjama legs); absent = nothing
  if (foot) {
    s += shape(smoothD(foot.outline, true, 0.3), foot.outline, c.shoe, c.shoeS, k, { band: 0.35 });
    const he = R.P["heel" + S], to = R.P["toe" + S], ba = R.P["ball" + S];
    const under = FINE.on ? soleFine(ctx, S, foot.outline) : ''; s += under;
    if (he && to && ba && !under) s += line([[he[0], he[1] - 0.035 * k], [ba[0], ba[1] - 0.035 * k], [to[0], to[1] - 0.03 * k]], c.sole ?? mix(c.shoe, "#ffffff", 0.3), lineW(k) * 1.2, { smooth: true });
  }
  return s;
}

// Several people on one svg: call resetIds() ONCE per sheet / frame before the first drawStock (clip ids are counted per sheet; a reset
// between figures makes ids collide and irises / hair crescents vanish). drawStock itself never resets.
// person.headScale (Black-Eyed K1, opt-in; absent = 1): the head drawn at that x of the stock head, the CHIN staying where it was (the head grows upward, the neck keeps its length).
// Returns [R, k] for headFrame: R with the head centre moved along its own axis, k the head's own px per head height.
export function headScaled(person, R, k) {
  const hs = person.headScale ?? 1; if (hs === 1) return [R, k];
  const sh = person.def.heads[person.id.head], c = sh.chin / (1.05 + sh.chin), tl = (R.head.tilt ?? 0) * D2R, d = (hs - 1) * c * k;
  return [{ ...R, head: { ...R.head, x: R.head.x + d * Math.sin(tl), y: R.head.y - d * Math.cos(tl) } }, k * hs];
}
export function drawStock(person, pose0 = {}, at = {}, o = {}) {
  const keep = FINE.on;
  if (person.fine != null) FINE.on = fineOf(person.fine);   // the fine finish (fine.mjs) for this figure; false switches it off inside fineArt
  if (FINE.on) FINE.on = { ...FINE.on, cloth: person.cloth ?? null };
  try { return drawStock0(person, pose0, at, o); } finally { FINE.on = keep; }
}
function drawStock0(person, pose0, at, o) {
  const def = person.def, k = at.k ?? 100, at2 = FINE.on ? { ...at, k, soft: true } : { ...at, k }, pose = def.pose ? def.pose(pose0, at2) : pose0, R = person.fig.solve(pose, at2), P = person.fig.P, id = person.id;
  const C = (v) => (v == null ? null : v[0] === "#" ? v : o.map?.[v] ?? v), c = Object.fromEntries(Object.entries(person.colours).map(([a, v]) => [a, C(v)]));
  for (const [a, v] of Object.entries(c)) if (/^[a-z]+$/i.test(a) && !a.endsWith("S") && c[a + "S"] == null && v?.[0] === "#") c[a + "S"] = shadeOf(v);
  const sp = def.faceSpec(id), F = headFrame(...headScaled(person, R, k), def.heads[id.head]), B = bodyFrame(seatOf(R, pose, at), k, P), e = exprOf(pose), fold = pose.fold ?? {};
  const ctx = { R, k, P, F, B, c, id, pose, e, fold, owner: person.owner, at: at2, sp, fineKind: FINE.on ? person.kind : null };
  for (const S of ["L", "R"]) if (fold[S]) foldArm(ctx, S, fold[S]);
  // cuffs of a deep arm travel with that arm (an outfit puts them in ctx.cuffs), so a sleeve end never lies on the back of a runner seen from behind
  ctx.deepArm = {}; ctx.cuffs = {}; if (FINE.on) for (const S of ["L", "R"]) ctx.deepArm[S] = fold[S] ? 0 : +(pose.hands?.[S]?.deep ?? 0);
  const fit = def.outfit(ctx), hair = def.hair(F, c, ctx);
  const front = Math.abs(Math.sin(R.Y * D2R)) < 0.3;
  const arm = (S) => R.parts.find((p) => p.name === "arm" + S), farOf = (S) => !fold[S] && !front && R.far(arm(S));
  // deep arms (pose.hands[S].deep, drawn as they project): the upper arm and the forearm each go in front of or behind the trunk by their own depth
  const PLAN = {}, axisZ = (y) => { const a = R.torso.chest, b = R.torso.pelvis, u = (y - a[1]) / ((b[1] - a[1]) || 1); return a[2] + (b[2] - a[2]) * clamp(u, 0, 1); };
  for (const S of ["L", "R"]) {
    const h = pose.hands?.[S] ?? {}, e = R.P["elbow" + S], w = R.P["wrist" + S];
    if (fold[S] || !(h.deep > 0.5 || h.deep === true)) { PLAN[S] = farOf(S) ? "bb" : "ff"; continue; }
    const U = front ? (e[2] - axisZ(e[1]) > -0.14 ? "f" : "b") : farOf(S) ? "b" : "f", z = 0.3 * e[2] + 0.7 * w[2] - axisZ(0.3 * e[1] + 0.7 * w[1]), Fo = z > (h.edge ?? 0) ? "f" : "b";
    PLAN[S] = h.layer === "front" ? "ff" : h.layer === "back" ? "bb" : front && U === "b" && Fo === "b" ? "bb" : U + Fo;
  }
  const isFar = (S) => PLAN[S] === "bb";
  // the forearm of an arm that changes sides: the whole arm is drawn in both layers, the front copy cut at the elbow
  const cutArm = (S, fore, cap = false) => {   // cap: the upper arm is hidden behind someone: the elbow gets a round end of its own
    const sh = P2(R.P["shoulder" + S]), el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), un = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const a = un(sh, el), b = un(el, wr); let d = [a[0] + b[0], a[1] + b[1]], m = Math.hypot(d[0], d[1]); if (m < 0.2) { d = b; m = 1; } d = [d[0] / m, d[1] / m]; if (!fore) d = [-d[0], -d[1]];
    const q = [-d[1], d[0]], B = 9 * k, o0 = [el[0] - d[0] * 0.04 * k, el[1] - d[1] * 0.04 * k], id = uid("ca"), pt = (u, v) => [o0[0] + d[0] * u + q[0] * v, o0[1] + d[1] * u + q[1] * v];
    if (cap) {   // only the forearm: the arm is drawn from just behind the elbow, over a round elbow of its own
      const keep = R.P["shoulder" + S]; R.P["shoulder" + S] = [el[0] - b[0] * 0.03 * k, el[1] - b[1] * 0.03 * k, keep[2]];
      ctx.capArm = S; const g = armSvg(ctx, S, fit); ctx.capArm = null; R.P["shoulder" + S] = keep;
      return g;
    }
    return `<clipPath id="${id}"><path d="${pathD([pt(0, -B), pt(B, -B), pt(B, B), pt(0, B)])}"/>${fore ? `<circle cx="${n(el[0])}" cy="${n(el[1])}" r="${n(0.8 * P.armW * k)}"/>` : ""}</clipPath><g clip-path="url(#${id})">${(ctx.noHand = fore ? null : S, armSvg(ctx, S, fit))}</g>${(ctx.noHand = null, "")}`;
  };
  const legs = R.parts.filter((p) => p.name.startsWith("leg")).map((p) => p.side);
  const footOf = (S) => R.parts.find((p) => p.name === "foot" + S);
  if (FINE.on) { ctx.farArm = ["L", "R"].find(isFar) ?? null; ctx.farLeg = front ? null : legs[0] ?? null; }
  let svg = "";
  // o.split = { arms: ["L", "R"] }: those arms are left out and handed back in o.split.out[S] = { up, fore, z: [up, fore] } (+ out.z = the trunk's depth), so that
  // two people in one another's arms can be painted by depth, piece by piece (pairs.mjs drawPair)
  const cut = (S) => o.split?.arms?.includes(S);
  if (o.split) {
    const zt = (R.torso.chest[2] + R.torso.pelvis[2]) / 2; o.split.out = { z: zt };
    for (const S of ["L", "R"].filter(cut)) { const s0 = R.P["shoulder" + S], e = R.P["elbow" + S], w = R.P["wrist" + S]; o.split.out[S] = { up: cutArm(S, false), fore: cutArm(S, true), capped: cutArm(S, true, true), z: [0.75 * s0[2] + 0.25 * e[2], 0.3 * e[2] + 0.7 * w[2]], plan: PLAN[S] }; }
  }
  for (const S of ["L", "R"].filter(isFar).sort((a, b) => arm(a).depth - arm(b).depth)) if (!cut(S)) svg += armSvg(ctx, S, fit);
  for (const S of ["L", "R"]) if (!cut(S)) if (PLAN[S] === "bf" || PLAN[S] === "fb") svg += armSvg(ctx, S, fit);
  const lap = FINE.on && (pose.cloth?.tent ?? 0) > 0.5 && Math.cos((R.Y ?? 0) * D2R) > 0.1, bare = lap && !B.lap;   // knees up before the belly: the lap is drawn over the trunk
  if (!bare) for (const S of legs) svg += legSvg(ctx, S, fit, footOf(S));
  svg += (o.under ?? "") + (hair.back ?? "") + (fit.skirt ?? "");
  // neck: whole neck in skin shade, from 0.08 under the collar to 0.08 into the skull base (0.4 below the head centre)
  const nk = P2(R.torso.neck), sb = F.p(0, 0.32), nw = 0.5 * (P.neckW ?? 0.24) * k;
  svg += poly([[nk[0] - nw * 1.08, nk[1] + 0.08 * k], [sb[0] - nw, sb[1]], [sb[0] + nw, sb[1]], [nk[0] + nw * 1.08, nk[1] + 0.08 * k]], c.skinS, null, k, { smooth: false });
  svg += (fit.top ?? "") + (fit.capsFar ?? "");
  if (bare) for (const S of legs) svg += legSvg(ctx, S, fit, footOf(S)); else if (lap) svg += lapSvg(R, k, B, P);
  // head
  const hl = headLocal(F), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  logHead({ owner: person.owner, head: [F.x, F.y], rot: F.tilt, headH: F.k, headW: def.heads[id.head].w * F.k, jaw: F.p(0, F.chin * F.ry), neckTop: sb, neckBase: nk, k: 1, view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  svg += shape(hd, hs, c.skin, null, k) + (FINE.on ? headFine(F, hd, hs, c) : "") + earSvg(F, c, sp.earFrom ?? 0.3);
  if (hair.cap && !F.back) { const cid = uid("h"); svg += `<clipPath id="${cid}"><path d="${hd}"/></clipPath><path d="${smoothD(toScreen(F, hair.cap), true, 0.3)}" transform="translate(0,${n(0.06 * k)})" fill="${c.skinS}" clip-path="url(#${cid})"/>`; }
  if (!F.back) { const fb = (FINE.on ? faceFine : faceSvg)(F, sp, { brow: c.brow ?? c.hair, mouth: c.mouth, nose: c.nose, blush: c.blush }, e, ctx); svg += fb.svg + (def.face(F, c, fb, ctx) ?? ""); }
  if (hair.cap && FINE.on) svg += hairFine(F, hair.cap, c[hair.fill ?? "hair"], c[hair.shade ?? "hairS"], hair.fill && hair.fill !== "hair" ? null : c.sheen, k);
  else if (hair.cap) { const sc = toScreen(F, hair.cap); svg += shape(smoothD(sc, true, 0.3), sc, c[hair.fill ?? "hair"], c[hair.shade ?? "hairS"], k, { band: 0.3 }); }
  svg += hair.front ?? "";
  svg += fit.capsMid ?? "";
  const order = ["L", "R"].filter((S) => !isFar(S) && !cut(S)).sort((a, b) => (pose.hands?.[a]?.over ?? 0) - (pose.hands?.[b]?.over ?? 0));
  for (const S of order) svg += PLAN[S] === "ff" ? armSvg(ctx, S, fit) : cutArm(S, PLAN[S] === "bf");
  svg += fit.over ?? "";
  return svg + (o.over ?? "");
}
// helpers the person files may share through the context (kept here so they stay one copy)
export const _internal = { armSvg, legSvg, foldArm };
