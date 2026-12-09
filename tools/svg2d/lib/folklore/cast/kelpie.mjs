// The Kelpie, traced from its turnaround sheet K1-f (trace/kelpie-seeds.json -> trace/kelpie/<view>.json.gz) and rigged.
//   drawKelpie({ view, x, y, H, pose, flip, id, palette }) -> SVG group string
//     view     "stand" (side, neck HIGH) | "bowl" (side kneel, neck LOW) | "half" (side half-kneel) | "tq" (3/4 front stand)
//              | "tqhalf" (3/4 front half-kneel) | "front"   (origin: x = the crop's middle, y = the lowest hoof's sole)
//     H        head height px (the cast's one H; KH = 2 H, withers 5.6 H in the stand drawings)
//     pose     { bone: deg } (y up, + = counter-clockwise): fore barrel hind neck head earN earF, upper/lower/hoof + FN FF HN HF;
//              t = seconds (mane + tail drift, 3 s, 8 % of the blade length, phases offset); ground: true; at: [dx, dy] H
//     palette  "film" (default; DESIGN colours) | "sheet" (the sheet's own lifted colours). The kelpie never takes the night tint.
// Parts: head earN earF neck fore barrel hind legFN legFF legHN legHF (one outline each, skinned over upper+lower bone), bootXX (hoof),
// weedXX (fetlock tuft), mane1.. (blades), tail1.. . N = near / F = far. Limbs: see kelpie-rig.mjs.
import { loadTraced, pathD } from "./traced.mjs";
import { solve } from "./rig.mjs";
import { logLeg } from "../../limbs.mjs";
import { VIEWS, BONES, BIND, neckLow } from "./kelpie-rig.mjs";
const DIR = new URL("./trace/kelpie/", import.meta.url);
const f = (v) => Math.round(v * 10) / 10;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hx = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
// sheet -> film (DESIGN "Colours"); greens and anything unknown are scaled by the nearest listed colour's ratio
const MAP = [["#3d4563", "#1c2030"], ["#2a304a", "#10121b"], ["#232840", "#0c0e15"], ["#8fb0cf", "#5f80a3"], ["#4d5674", "#2c3245"], ["#2f6a58", "#234a40"], ["#1f4a44", "#142e2c"], ["#8cc4a6", "#6fa58c"]];
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
function film(c) {
  const a = hex(c), lum = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2];
  if (lum < 28) return "#06070b";   // the outline
  const isGreen = a[1] > a[2] + 14 && a[0] > a[2] + 14;
  if (isGreen) return hx(a.map((v) => v * 0.62));   // olive weed: darker, kept in its own hue
  let best = MAP[0], d = 1e9; for (const m of MAP) { const e = dist(a, hex(m[0])); if (e < d) { d = e; best = m; } }
  const fb = hex(best[1]), sb = hex(best[0]); return hx(a.map((v, i) => fb[i] * (v / Math.max(1, sb[i])) ** 0.6));
}
// trace leftovers dropped at draw time (the seeds / trace files are another builder's): (1) paper-tan specks and streaks in the mane / tail / legs
// (antialiasing halo of the ink: fill r > b + 25, lum > 120; the head keeps its amber eye), (2) a tiny path (< 0.1 H) lying > 0.3 H outside the
// bbox of its part's main paths (stand neck: a black speck at (4.91, 3.66) H, 3 H from the body)
const ext = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); } return [a, b, c, d]; };
const MAINBOX = new WeakMap();
function stray(P, p, name) {
  const e = ext(p), c = hex(p.fill);
  if (name !== "head" && c[0] > c[2] + 25 && c[1] > c[2] && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 120) return true;
  if (Math.max(e[2] - e[0], e[3] - e[1]) >= 0.1) return false;
  let m = MAINBOX.get(P); if (!m) { m = [1e9, 1e9, -1e9, -1e9]; for (const q of P.paths) { const f = ext(q); if (Math.max(f[2] - f[0], f[3] - f[1]) >= 0.3) { m = [Math.min(m[0], f[0]), Math.min(m[1], f[1]), Math.max(m[2], f[2]), Math.max(m[3], f[3])]; } } MAINBOX.set(P, m); }
  return e[0] > m[2] + 0.3 || e[2] < m[0] - 0.3 || e[1] > m[3] + 0.3 || e[3] < m[1] - 0.3;
}
const joints = (V) => V.joints;   // measured in H units, y up, origin = the traced origin (trace/kelpie-prep.py joints)
// mane / tail blades drift (3 s, 8 % of the blade length at its tip, phase offset 0.12 of a cycle per blade so neighbours never cross) and BEND along
// their length (Fable fix 2, 3): a point at s (0 root .. 1 tip along the root->tip chord) moves sideways by 0.08 L s^2.5 (sin phase(s,t) - sin phase(s,0)),
// phase(s,t) = 2 pi ((t - 0.4 s) / 3 + 0.12 n): the root never moves, the tip lags the root by 0.4 s, t = 0 is the sheet's drawing. The blade rides on its
// parent bone (mane: neck, tail: hind): mv = parent(bend(p)).
// the upright-neck views (stand / 3/4 / front) turn the neck as ONE BENDING HOSE (Fable fix 4): along the neck axis (neckBase -> poll, s 0..1) the
// angle grows 0 -> pose.neck by a smoothstep (no kink, no hump at the withers), the axis is stretched by pose.neckLen (the low reach is 2.6 H), the head,
// ears and the mane roots ride the end / local frame; the mane blades keep their own world direction (up-back, as drawn) while their root rides the neck
const NECKV = ["stand", "tq", "front"], rad = (d) => d * Math.PI / 180, rotv = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
function neckFrame(J, pose) {
  const nb = J.neckBase, pl = J.poll, Ln = Math.hypot(pl[0] - nb[0], pl[1] - nb[1]), a = [(pl[0] - nb[0]) / Ln, (pl[1] - nb[1]) / Ln], tot = rad(pose.neck ?? 0), k = pose.neckLen ?? 1;
  const BS = pose.neckBend ?? 0.45, th = (s) => { const u = Math.max(0, Math.min(1, s / BS)); return tot * u * u * (3 - 2 * u); };   // the bend sits in the neck's lower half (BS)
  const C = (s) => { const n = 48, m = Math.max(0, Math.min(1, s)); let x = 0, y = 0; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * m, v = rotv(a, th(u)); x += v[0] * m / n; y += v[1] * m / n; } return [nb[0] + k * Ln * x, nb[1] + k * Ln * y]; };
  const along = (q) => ((q[0] - nb[0]) * a[0] + (q[1] - nb[1]) * a[1]) / Ln;
  const neck = (q) => {   // the neck outline, bending
    const sr = along(q); if (sr <= 0) return q;
    const sc = Math.min(sr, 1), c0 = [nb[0] + a[0] * Ln * sc, nb[1] + a[1] * Ln * sc];
    let d = [q[0] - c0[0], q[1] - c0[1]]; const c = C(sc);
    // part 5 (throat): on the INNER side of the bend a point further from the axis than the radius of curvature folds over itself (the step + notch where the neck front meets the chest);
    // its offset is capped softly at the radius, R tanh(dp / R): the front line slides inward smoothly instead
    const dth = Math.abs(tot) * 6 * Math.min(1, sc / BS) * (1 - Math.min(1, sc / BS)) / BS, R = dth > 1e-6 ? RK * k * Ln / dth : 1e9, dp = d[0] * -a[1] + d[1] * a[0];
    if (dp * tot > 0 && sc < BS && R < 1e8) { const cp = Math.sign(dp) * R * Math.tanh(Math.abs(dp) / R); d = [d[0] + (cp - dp) * -a[1], d[1] + (cp - dp) * a[0]]; }
    const r = rotv(d, th(sc));
    return [c[0] + r[0], c[1] + r[1]];   // beyond the poll: the end frame, rigid (C and th are clamped at 1)
  };
  const end = (q) => { const c = C(1), r = rotv([q[0] - pl[0], q[1] - pl[1]], tot); return [c[0] + r[0], c[1] + r[1]]; };   // head / ears: rigid on the end frame
  // the mane as ONE position-only field (no blade is moved on its own, so neighbours never tear apart): within ROOTZ[0] H of the neck axis it is the bending neck's own map,
  // beyond ROOTZ[1] every blade point moves the same rigid way (the axis point MS along the neck goes where the neck takes it, turned by maneRot: the blades keep their drawn shape), smoothstep between
  const P0 = [nb[0] + a[0] * Ln * MS, nb[1] + a[1] * Ln * MS], P1 = neck(P0), mr = rad(pose.maneRot ?? 0);   // maneRot: the far mane turns about P0 (the low pose lifts it up-back, the sheet's 30-45 deg)
  const far = (q) => { const v = rotv([q[0] - P0[0], q[1] - P0[1]], mr); return [P1[0] + v[0], P1[1] + v[1]]; };
  const mane = (q) => {
    const sg = Math.max(0, Math.min(1, along(q))), c0 = [nb[0] + a[0] * Ln * sg, nb[1] + a[1] * Ln * sg], d = Math.hypot(q[0] - c0[0], q[1] - c0[1]);
    const u = Math.max(0, Math.min(1, (d - ROOTZ[0]) / (ROOTZ[1] - ROOTZ[0]))), w = 1 - u * u * (3 - 2 * u), n = neck(q);
    const f = far(q); return [w * n[0] + (1 - w) * f[0], w * n[1] + (1 - w) * f[1]];
  };
  return { neck, end, mane, root: (q) => neck(q) };
}
const LOWDROP = [11], RK = 4;   // RK: the throat fold cap radius = RK x the bend's radius of curvature (3 = smooth under-neck curve, tried 1.5..3)
const ROOTZ = [0.7, 1.8], MS = 0.6, WELD = 0.6, STEP = 0.12, LAG = 0.4, AMP = 0.08, PERIOD = 3;
function blades(T, R, view) {
  const bones = { ...R.bones }, bind = { ...R.bind }, fx = {};
  for (const name of T.order) {
    const m = /^(mane|tail)(\d+)$/.exec(name); if (!m) continue;
    const mane = m[1] === "mane", rj = R.joints[mane ? "neckBase" : "croup"], pts = [];
    for (const p of T.parts[name].paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) pts.push([c[i], c[i + 1]]);
    // the root = the blade end nearest the neck's outline (mane; the upper blades start at the poll, their tip is the end nearest the neck base) / the croup (tail)
    const NP = []; if (mane) for (const p of T.parts.neck?.paths ?? []) for (const c of p.d) for (let i = 1; i < c.length; i += 6) NP.push([c[i], c[i + 1]]);
    const d = mane && NP.length ? (q) => { let m = 1e9; for (const n of NP) m = Math.min(m, (q[0] - n[0]) ** 2 + (q[1] - n[1]) ** 2); return m; } : (q) => Math.hypot(q[0] - rj[0], q[1] - rj[1]); let r = pts[0], tp = pts[0];
    for (const q of pts) { if (d(q) < d(r)) r = q; if (d(q) > d(tp)) tp = q; }
    const L = Math.hypot(tp[0] - r[0], tp[1] - r[1]) || 1;
    fx[name] = { parent: mane ? "neck" : "hind", r, u: [(tp[0] - r[0]) / L, (tp[1] - r[1]) / L], L, ph: Number(m[2]) * STEP };
  }
  for (const org of ["mane", "tail"]) { const ks = Object.keys(fx).filter((k) => k.startsWith(org)); if (!ks.length) continue;
    const Lm = ks.reduce((a, k) => a + fx[k].L, 0) / ks.length, um = [ks.reduce((a, k) => a + fx[k].u[0], 0) / ks.length, ks.reduce((a, k) => a + fx[k].u[1], 0) / ks.length];
    for (const k of ks) { fx[k].Lm = Lm; fx[k].um = um; } }
  return { bones, bind, fx };
}
const bend = (b, p, t) => {   // the blade's own sideways bend at time t (H units, before the parent bone moves it)
  const s = Math.max(0, Math.min(1, ((p[0] - b.r[0]) * b.u[0] + (p[1] - b.r[1]) * b.u[1]) / b.L)), r = Math.min(1, s / WELD), e = r * r * (3 - 2 * r);   // WELD: neighbours swing as one near the root (no pale slit between blades), each on its own phase and length towards the tip
  const ph = (tt) => Math.sin(2 * Math.PI * ((tt - LAG * s) / PERIOD + b.ph * e)), Le = b.Lm + (b.L - b.Lm) * e, k = AMP * Le * s ** 2.5 * (ph(t) - ph(0));
  const ux = b.um[0] + (b.u[0] - b.um[0]) * e, uy = b.um[1] + (b.u[1] - b.um[1]) * e, ul = Math.hypot(ux, uy) || 1;
  return [p[0] - uy / ul * k, p[1] + ux / ul * k];
};
export function drawKelpie({ view = "stand", x = 0, y = 0, H = 120, pose = {}, flip = 1, id = "kelpie", palette = "film" } = {}) {
  const V = VIEWS[view]; if (!V) throw new Error("no kelpie view " + view);
  const T = loadTraced(DIR, view), R = { joints: joints(V), bones: BONES, bind: BIND() }, BL = blades(T, R, view); R.bones = BL.bones; R.bind = BL.bind;
  const NF = NECKV.includes(view) ? neckFrame(R.joints, pose) : null;
  const drift = (p) => NF ? { ...p, neck: 0, head: 0, earN: 0, earF: 0 } : p;   // (blades bend in bend() below, not through bones; the hose neck is NF)
  const col = palette === "sheet" ? (c) => c : film;
  const line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  // ground: the lowest hoof point on y = 0
  let at = pose.at ?? [0, 0];
  if (pose.ground) {
    const S0 = solve(R, drift(pose)); let lo = 1e9;
    for (const l of ["FN", "FF", "HN", "HF"]) { const mv = S0.parts["boot" + l], P = T.parts["boot" + l]; if (!P) continue;
      for (const p of P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i], c[i + 1]])[1]); }
    at = [at[0], at[1] - lo];
  }
  const S = solve(R, { ...drift(pose), at });
  const t = pose.t ?? 0, scr = (p) => [x + flip * p[0] * H, y - p[1] * H];
  if (globalThis.__LEGLOG) {   // the leg gate (tools/svg2d/legcheck.mjs / limbgate.mjs): each of the four legs, hip -> knee -> ankle + the hoof's sole
    const face = view === "front" ? 0 : view === "tq" || view === "tqhalf" ? 0.7 : 1, fx = flip * face;
    for (const L of ["FN", "FF", "HN", "HF"]) {
      const fore = L[0] === "F", J = (j, b) => scr(S.joint(j, b)), A = J("fet" + L, "hoof" + L), mvb = S.parts["boot" + L], P = T.parts["boot" + L]; if (!P) continue;
      const bp = []; for (const p of P.paths) for (const c of p.d) if (c.length > 2) bp.push(scr(mvb([c[c.length - 2], c[c.length - 1]])));
      const cx = bp.reduce((a, q) => a + q[0], 0) / bp.length, cy = bp.reduce((a, q) => a + q[1], 0) / bp.length, d = [cx - A[0], cy - A[1]], dl = Math.hypot(...d) || 1;
      const al = bp.map((q) => ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / dl), hi = Math.max(...al), lo = Math.min(...al);
      const sole = bp.filter((q, i) => al[i] >= hi - 0.25 * (hi - lo)).sort((a, b) => a[0] - b[0]);
      const heel = flip > 0 ? sole[0] : sole[sole.length - 1], toe = flip > 0 ? sole[sole.length - 1] : sole[0];
      logLeg({ owner: `${id}.leg${L}`, fig: id, hip: J((fore ? "sh" : "hip") + L, "upper" + L), knee: J((fore ? "knee" : "hock") + L, "lower" + L), ankle: A, heel, toe, k: 1, headH: H,
        fwd: [fore ? fx : -fx, 0], toeFwd: [fx, 0], planted: Math.min(heel[1], toe[1]) > y - 0.1 * H && pose.ground === true, pelvis: J("root", "body"), creature: true,
        restRatio: Math.hypot(...R.joints[(fore ? "sh" : "hip") + L].map((v, i) => v - R.joints[(fore ? "knee" : "hock") + L][i])) / Math.hypot(...R.joints[(fore ? "knee" : "hock") + L].map((v, i) => v - R.joints["fet" + L][i])),   // the drawing's own thigh / shin (for a creature ratio check)
        drawnFold: { bowl: ["FN", "FF"], half: ["FN"], tqhalf: ["FN"] }[view]?.includes(L) === true });   // folded fore leg = the drawing (FOOT_UP is the fold)
    }
  }
  const o = [];
  for (const name of T.order) {
    const P0 = T.parts[name]; if (!P0) continue;
    const lowNeck = NF && (pose.neck ?? 0) < -20 && view === "stand";   // part 5: the low neck turns the neck front's hooked shade lobe (neck path 11) into a dark notch: recoloured to the neck's body tone there (the lobe is a hole in the body fill, plugged dark in the stand drawing)
    const P = { ...P0, paths: P0.paths.filter((p) => !stray(P0, p, name)).map((p, i) => lowNeck && name === "neck" && LOWDROP.includes(i) ? { ...p, fill: P0.paths[6].fill, ss: 0.012 } : p) };
    if (lowNeck && name === "neck") P.paths.unshift({ ...P0.paths[6], ss: 0.03 });   // under everything: the body fill grown 0.015 H closes the 1 px paper specks at the throatlatch
    const bl = BL.fx[name], F = S.bone.fore;
    const hp = R.joints.poll, er = R.joints.earRoot, ph = rad(pose.head ?? 0), pe = rad(name === "earN" ? pose.earN ?? 0 : pose.earF ?? 0);
    const rp = (q, c, a) => { const v = rotv([q[0] - c[0], q[1] - c[1]], a); return [c[0] + v[0], c[1] + v[1]]; };
    const mv = bl ? (NF && bl.parent === "neck" ? (q) => F(NF.mane(bend(bl, q, t))) : (q) => S.bone[bl.parent](bend(bl, q, t)))
      : NF && name === "neck" ? (q) => F(NF.neck(q)) : NF && name === "head" ? (q) => F(NF.end(rp(q, hp, ph)))
      : NF && (name === "earN" || name === "earF") ? (q) => F(NF.end(rp(rp(q, er, pe), hp, ph))) : S.parts[name] ?? ((p) => p);
    if (false && name === "neck") {   // underlay: the neck as drawn (riding on the fore), its lowest 0.6 H above the base, fills only, for turns up to 20 deg (a bigger turn shows it as a ghost); a turned neck opens slivers along its cut edge, this fills them
      const mf = S.parts.fore ?? ((p) => p), nb = R.joints.neckBase, c = [[-9, nb[1] + 0.6], [9, nb[1] + 0.6], [9, nb[1] - 9], [-9, nb[1] - 9]].map((q) => scr(mf(q)).map(f).join(",")).join(" ");
      o.push(`<clipPath id="${id}-nu"><polygon points="${c}"/></clipPath><g data-part="neckUnder" clip-path="url(#${id}-nu)">` +
        P.paths.filter((p) => p.fill !== T.line).map((p) => `<path d="${pathD(p.d, (q) => scr(mf(q)))}" fill="${col(p.fill)}"/>`).join("") + "</g>");
    }
    const ol = (BIND()[name] && /^(leg|boot|weed)F/.test(name)) ? 0.16 : 0;   // far limbs: a flat darker tone
    const fill = (c) => { const k = col(c); return ol ? hx(hex(k).map((v) => v * (1 - ol))) : k; };
    const P2 = (q) => scr(mv(q));
    o.push(`<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, P2)}" fill="${p.fill === T.line ? line : fill(p.fill)}"${p.eo ? ' fill-rule="evenodd"' : ""}${p.ss ? ` stroke="${fill(p.fill)}" stroke-width="${f(p.ss * H)}"` : ""}${p.sk ? ` stroke="${line}" stroke-width="${f(p.sk * H)}" stroke-linejoin="round"` : ""}/>`).join("") + "</g>");
  }
  return `<g id="${id}">${o.join("")}</g>`;
}
// the pose each shot needs (POSES.md): stand side, neck LOW lowering, stand -> half-kneel -> kneel, front stand, 3/4 stand -> half-kneel
export const SHOT = { stand: { view: "stand", pose: { ground: true } }, lowering: (u) => ({ view: "stand", pose: { ground: true, ...neckLow(u) } }) };
// a dissolve between two drawn views (Fable fix 7: stand -> half -> bowl, tq -> tqhalf, shots 12 and 41): the mane / tail blade counts differ per drawing (7 / 6 / 5), so
// the blades are cross-faded, never morphed: `from` drawn opaque, `to` over it at opacity u (u 0 = from, 1 = to), both on the ground and aligned on the hind croup.
//   blendKelpie({ from: "stand", to: "half", u: 0.5, x, y, H, flip, id, palette, poseFrom, poseTo })
// Part 5: the `from` horse fades too (opacity 1 until u = 0.5, then linearly to 0 at u = 1; `to` opacity = u). Mid-blend still shows two horses: use it as a dissolve of <= 4 frames (0.13 s) or hide the swap in a cut.
export function blendKelpie({ from, to, u = 0.5, x = 0, y = 0, H = 120, flip = 1, id = "kelpie", palette = "film", poseFrom = {}, poseTo = {} } = {}) {
  const dx = VIEWS[from].joints.croup[0] - VIEWS[to].joints.croup[0], at = poseTo.at ?? [0, 0];
  const a = drawKelpie({ view: from, x, y, H, flip, id: id + "-a", palette, pose: { ground: true, ...poseFrom } });
  const b = drawKelpie({ view: to, x, y, H, flip, id: id + "-b", palette, pose: { ground: true, ...poseTo, at: [at[0] + dx, at[1]] } });
  const ua = u <= 0.5 ? 1 : Math.max(0, 2 * (1 - u));
  return `<g id="${id}"><g opacity="${f(ua * 100) / 100}">${a}</g><g opacity="${f(u * 100) / 100}">${b}</g></g>`;
}
