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
// mane / tail blades drift (3 s, phase per blade, 4.6 deg = 8 % of the blade length at its tip) as DANGLE chains of rig.mjs: one bone per
// blade (mane: child of the neck, tail: child of the hind, pivot = its root joint), the blade's weight runs 0 at its root end to 1 at its tip by y
function blades(T, R, view) {
  const bones = { ...R.bones }, bind = { ...R.bind }, ph = {};
  // the neck outline is cut where it joins the fore: skinned stiff, a turn opens a paper-coloured sliver along that cut. Its lowest 2.4 H blend from
  // the fore and blends into the neck bone (weights by y, the neck is upright in the stand / 3/4 / front drawings; the low-neck views are never turned)
  const nb = R.joints.neckBase; if (T.parts.neck && ["stand", "tq", "front"].includes(view)) bind.neck = { dangle: ["fore", "neck", nb[1] - 1, nb[1] + 1.4], y0: nb[1] - 1, y1: nb[1] + 1.4 };
  for (const name of T.order) {
    const m = /^(mane|tail)(\d+)$/.exec(name); if (!m) continue;
    const mane = m[1] === "mane", rj = R.joints[mane ? "neckBase" : "croup"], pts = [];
    for (const p of T.parts[name].paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) pts.push([c[i], c[i + 1]]);
    pts.sort((u, v) => Math.hypot(u[0] - rj[0], u[1] - rj[1]) - Math.hypot(v[0] - rj[0], v[1] - rj[1]));
    const y0 = pts[0][1]; let y1 = pts[pts.length - 1][1]; if (Math.abs(y1 - y0) < 0.5) y1 = y0 + (y1 >= y0 ? 0.5 : -0.5);
    const bn = "w" + name; bones[bn] = [mane ? "neck" : "hind", mane ? "neckBase" : "croup"];
    bind[name] = { dangle: [mane ? "neck" : "hind", bn, y0, y1], y0, y1 }; ph[bn] = Number(m[2]) * 0.37;
  }
  return { bones, bind, ph };
}
export function drawKelpie({ view = "stand", x = 0, y = 0, H = 120, pose = {}, flip = 1, id = "kelpie", palette = "film" } = {}) {
  const V = VIEWS[view]; if (!V) throw new Error("no kelpie view " + view);
  const T = loadTraced(DIR, view), R = { joints: joints(V), bones: BONES, bind: BIND() }, BL = blades(T, R, view); R.bones = BL.bones; R.bind = BL.bind;
  const drift = (p) => { const o = { ...p }; for (const [bn, ph] of Object.entries(BL.ph)) o[bn] = (o[bn] ?? 0) + 4.6 * (Math.sin(2 * Math.PI * ((p.t ?? 0) / 3 + ph)) - Math.sin(2 * Math.PI * ph)); return o; };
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
    const P = { ...P0, paths: P0.paths.filter((p) => !stray(P0, p, name)) };
    const mv = S.parts[name] ?? ((p) => p);
    if (name === "neck" && R.bind.neck?.dangle && Math.abs(pose.neck ?? 0) <= 20) {   // underlay: the neck as drawn (riding on the fore), its lowest 0.6 H above the base, fills only, for turns up to 20 deg (a bigger turn shows it as a ghost); a turned neck opens slivers along its cut edge, this fills them
      const mf = S.parts.fore ?? ((p) => p), nb = R.joints.neckBase, c = [[-9, nb[1] + 0.6], [9, nb[1] + 0.6], [9, nb[1] - 9], [-9, nb[1] - 9]].map((q) => scr(mf(q)).map(f).join(",")).join(" ");
      o.push(`<clipPath id="${id}-nu"><polygon points="${c}"/></clipPath><g data-part="neckUnder" clip-path="url(#${id}-nu)">` +
        P.paths.filter((p) => p.fill !== T.line).map((p) => `<path d="${pathD(p.d, (q) => scr(mf(q)))}" fill="${col(p.fill)}"/>`).join("") + "</g>");
    }
    const ol = (BIND()[name] && /^(leg|boot|weed)F/.test(name)) ? 0.16 : 0;   // far limbs: a flat darker tone
    const fill = (c) => { const k = col(c); return ol ? hx(hex(k).map((v) => v * (1 - ol))) : k; };
    const P2 = (q) => scr(mv(q));
    o.push(`<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, P2)}" fill="${p.fill === T.line ? line : fill(p.fill)}"/>`).join("") + "</g>");
  }
  return `<g id="${id}">${o.join("")}</g>`;
}
// the pose each shot needs (POSES.md): stand side, neck LOW lowering, stand -> half-kneel -> kneel, front stand, 3/4 stand -> half-kneel
export const SHOT = { stand: { view: "stand", pose: { ground: true } }, lowering: (u) => ({ view: "stand", pose: { ground: true, ...neckLow(u) } }) };
