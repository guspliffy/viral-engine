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
import { VIEWS, BONES, BIND } from "./kelpie-rig.mjs";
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
function joints(V, T) {
  const [x0, y0] = V.box, o = {};
  for (const [k, [X, Y]] of Object.entries(V.joints)) {
    const [px, py] = V.unit === "sheet" ? [(X - x0) * 4, (Y - y0) * 4] : [X * 4 / V.s, Y * 4 / V.s];
    o[k] = [(px - T.origin[0]) / T.Hpx, (T.origin[1] - py) / T.Hpx];
  }
  return o;
}
export function drawKelpie({ view = "stand", x = 0, y = 0, H = 120, pose = {}, flip = 1, id = "kelpie", palette = "film" } = {}) {
  const V = VIEWS[view]; if (!V) throw new Error("no kelpie view " + view);
  const T = loadTraced(DIR, view), R = { joints: joints(V, T), bones: BONES, bind: BIND() };
  const col = palette === "sheet" ? (c) => c : film;
  const line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  // ground: the lowest hoof point on y = 0
  let at = pose.at ?? [0, 0];
  if (pose.ground) {
    const S0 = solve(R, pose); let lo = 1e9;
    for (const l of ["FN", "FF", "HN", "HF"]) { const mv = S0.parts["boot" + l], P = T.parts["boot" + l]; if (!P) continue;
      for (const p of P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i], c[i + 1]])[1]); }
    at = [at[0], at[1] - lo];
  }
  const S = solve(R, { ...pose, at });
  const t = pose.t ?? 0, scr = (p) => [x + flip * p[0] * H, y - p[1] * H];
  const rootJ = (n) => R.joints[n.startsWith("mane") ? "neckBase" : "croup"];
  const o = [];
  for (const name of T.order) {
    const P = T.parts[name]; if (!P) continue;
    let mv = S.parts[name] ?? ((p) => p);
    const m = /^(mane|tail)(\d+)$/.exec(name);
    if (m) {   // a blade drifts up and back: the far end sways 8 % of its length from the root, 3 s, phase per blade
      const base = name.startsWith("mane") ? S.bone.neck : S.bone.hind, rj = rootJ(name), ph = Number(m[2]) * 0.37;
      mv = (p) => { const q = base(p), d = Math.hypot(p[0] - rj[0], p[1] - rj[1]), s = Math.min(1, d / 3);
        return [q[0] + 0.03 * d * s * Math.sin(2 * Math.PI * (t / 3 + ph) + d), q[1] + 0.08 * d * s * Math.sin(2 * Math.PI * (t / 3 + ph))]; };
    }
    const ol = (BIND()[name] && /^(leg|boot|weed)F/.test(name)) ? 0.16 : 0;   // far limbs: a flat darker tone
    const fill = (c) => { const k = col(c); return ol ? hx(hex(k).map((v) => v * (1 - ol))) : k; };
    const P2 = (q) => scr(mv(q));
    o.push(`<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, P2)}" fill="${p.fill === T.line ? line : fill(p.fill)}"/>`).join("") + "</g>");
  }
  return `<g id="${id}">${o.join("")}</g>`;
}
// the pose each shot needs (POSES.md): stand side, neck LOW lowering, stand -> half-kneel -> kneel, front stand, 3/4 stand -> half-kneel
export const SHOT = { stand: { view: "stand", pose: { ground: true } }, lowering: (u) => ({ view: "stand", pose: { ground: true, neck: -30 * u, head: -10 * u, fore: -2 * u } }) };
