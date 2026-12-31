// The Kelpie's walk, traced from sheet K4-b (trace/kelpie-walk-seeds.json -> trace/kelpie-walk/<view>.json.gz, joints trace/kelpie-walk-joints.json).
//   drawKelpieWalk(dir, phase, x, y, H, { flip = 1, id = "kelpieWalk", t = 0, palette = "film" }) -> SVG group string
//     dir    "side" (drawings 1-4, the horse faces right, flip -1 faces left) | "front" (drawing 6: phase 0 = as drawn, lifted fore on screen-right; phase 1 = the same drawing squashed 3 % (a bob; no mirror),
//            no mirror, 9 Dec. Drawing 5 has 3 legs and is NOT traced.)
//     phase  side: 0..3 = walk 1..4 (walk 1 FF up early, 2 HN up back, 3 FF up late, 4 HN up forward); any integer is taken mod 4. front: 0 | 1 (mod 2).
//     x, y   x = the body's middle (the "root" joint is put on x, so the drawings do not slide), y = the planted hoof's sole (the lowest hoof sits on y).
//     H      head height px, the cast's one H (the drawing is scaled to K1's leg length: side Hpx 132, front Hpx 219 in the sheets' own px).
//     t      seconds: mane + tail drift (as drawKelpie).
// Parts and colours as drawKelpie (palette "film" = DESIGN colours; the kelpie never takes the night tint). Legs: kelpie.mjs's four-leg log (logLeg) per leg.
// WALK: timing for the director: a side cycle shows the four drawings in order; the body travels stride px per cycle (H units).
import { loadTraced, pathD } from "./traced.mjs";
import { solve } from "./rig.mjs";
import { logLeg } from "../../limbs.mjs";
import { BONES, BIND } from "./kelpie-rig.mjs";
import { readFileSync } from "node:fs";
const DIR = new URL("./trace/kelpie-walk/", import.meta.url);
const JJ = JSON.parse(readFileSync(new URL("./trace/kelpie-walk-joints.json", import.meta.url), "utf8"));
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
const VIEWS = {}; for (const [v, j] of Object.entries(JJ)) { const { _headC, ...joints } = j; VIEWS[v] = { joints }; }
export const SIDE = ["w1", "w2", "w3", "w4"], LIFTED = { w1: "FF", w2: "HN", w3: "FF", w4: "HN", f6: "FF" };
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
const BIGPTS = new WeakMap();
// a tiny path (< 0.06 H) with no bigger path of its part within 0.06 H is an isolated speck (the K4-b traces leave some beside the tail and mane)
function isolated(P, p) {
  const e = ext(p); if (Math.max(e[2] - e[0], e[3] - e[1]) >= 0.06) return false;
  let pts = BIGPTS.get(P); if (!pts) { pts = []; for (const q of P.paths) { const g = ext(q); if (Math.max(g[2] - g[0], g[3] - g[1]) >= 0.06) for (const s of q.d) for (let i = 1; i < s.length; i += 2) pts.push([s[i], s[i + 1]]); } BIGPTS.set(P, pts); }
  const cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2; for (const q of pts) if (Math.hypot(q[0] - cx, q[1] - cy) < 0.06) return false;
  return true;
}
// paper-tan paths (antialiasing halo of the ink: fill r > b + 25, lum > 120; the head keeps its amber eye) are repainted in the part's main colour: DROPPING them left
// paper-coloured holes (cutout trace) that read as pale streaks and specks along the mane / tail blades
const isTan = (p, name) => { if (name === "head") return false; const c = hex(p.fill); return c[0] > c[2] + 25 && c[1] > c[2] && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 120; };
const mainFill = (P, name) => P.paths.filter((p) => !isTan(p, name)).map((p) => { const e = ext(p); return [p, (e[2] - e[0]) * (e[3] - e[1])]; }).sort((a, b) => b[1] - a[1])[0]?.[0].fill;
const joints = (V) => V.joints;   // measured in H units, y up, origin = the traced origin (trace/kelpie-prep.py joints)
// mane / tail blades drift (3 s, phase per blade, 4.6 deg = 8 % of the blade length at its tip) as DANGLE chains of rig.mjs: one bone per
// blade (mane: child of the neck, tail: child of the hind, pivot = its root joint), the blade's weight runs 0 at its root end to 1 at its tip by y
function blades(T, R, view) {
  const bones = { ...R.bones }, bind = { ...R.bind }, ph = {};
  // (the K1 neck blend is not needed: the walk's neck is never turned, only the drawing is swapped)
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
export function drawKelpieWalk(dir, phase, x, y, H, { flip = 1, id = "kelpieWalk", t = 0, palette = "film" } = {}) {
  const side = dir === "side", n = side ? 4 : 2, ph = ((Math.round(phase) % n) + n) % n, view = side ? SIDE[ph] : "f6";
  // front phase 1 = drawing 6 again, squashed 3 % about the ground (a step's bob), NOT a mirror: a full mirror jumped mane and tail to the other side, and mirroring only the legs
  // (all four, or the fore pair about the head axis) tears the interleaved legs apart (9 Dec: tried both, left out). The lifted-fore swap needs the K1 front drawing (open).
  const kY = !side && ph === 1 ? 0.97 : 1;
  const V = VIEWS[view], T = loadTraced(DIR, view), R = { joints: V.joints, bones: BONES, bind: BIND() }, BL = blades(T, R, view); R.bones = BL.bones; R.bind = BL.bind;
  const drift = (p) => { const o = { ...p }; for (const [bn, p2] of Object.entries(BL.ph)) o[bn] = (o[bn] ?? 0) + 4.6 * Math.sin(2 * Math.PI * ((p.t ?? 0) / 3 + p2)); return o; };
  const col = palette === "sheet" ? (c) => c : film, line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  const rx = V.joints.root[0], pose = { t, ground: true };
  const S0 = solve(R, drift(pose)); let lo = 1e9;
  for (const l of ["FN", "FF", "HN", "HF"]) { const mv = S0.parts["boot" + l], P = T.parts["boot" + l]; if (!P) continue;
    for (const p of P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i], c[i + 1]])[1]); }
  const S = solve(R, { ...drift(pose), at: [0, -lo] }), scr = (p) => [x + flip * (p[0] - rx) * H, y - p[1] * H * kY];
  if (globalThis.__LEGLOG) {
    const fx = side ? flip : 0;   // (front: no fore-aft direction)
    for (const L of ["FN", "FF", "HN", "HF"]) {
      const fore = L[0] === "F", J = (j, b) => scr(S.joint(j, b)), A = J("fet" + L, "hoof" + L), mvb = S.parts["boot" + L], P = T.parts["boot" + L]; if (!P) continue;
      const bp = []; for (const p of P.paths) for (const c of p.d) if (c.length > 2) bp.push(scr(mvb([c[c.length - 2], c[c.length - 1]])));
      const cx = bp.reduce((a, q) => a + q[0], 0) / bp.length, cy = bp.reduce((a, q) => a + q[1], 0) / bp.length, d = [cx - A[0], cy - A[1]], dl = Math.hypot(...d) || 1;
      const al = bp.map((q) => ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / dl), hi = Math.max(...al), lw = Math.min(...al);
      const sole = bp.filter((q, i) => al[i] >= hi - 0.25 * (hi - lw)).sort((a, b) => a[0] - b[0]);
      const heel = flip > 0 ? sole[0] : sole[sole.length - 1], toe = flip > 0 ? sole[sole.length - 1] : sole[0], jj = V.joints, dist = (a, b) => Math.hypot(...jj[a].map((v, i) => v - jj[b][i]));
      logLeg({ owner: `${id}.leg${L}`, fig: id, hip: J((fore ? "sh" : "hip") + L, "upper" + L), knee: J((fore ? "knee" : "hock") + L, "lower" + L), ankle: A, heel, toe, k: 1, headH: H,
        fwd: [fore ? fx : -fx, 0], toeFwd: [fx, 0], planted: Math.min(heel[1], toe[1]) > y - 0.1 * H, pelvis: J("root", "body"), creature: true,
        restRatio: dist((fore ? "sh" : "hip") + L, (fore ? "knee" : "hock") + L) / dist((fore ? "knee" : "hock") + L, "fet" + L), drawnFold: LIFTED[view] === L });
    }
  }
  const o = [];
  for (const name of T.order) {
    const P0 = T.parts[name]; if (!P0) continue;
    const P = { ...P0, paths: P0.paths.filter((p) => !isolated(P0, p)) }, mfill = mainFill(P, name), mv = S.parts[name] ?? ((p) => p);
    const ol = (BIND()[name] && /^(leg|boot|weed)F/.test(name)) ? 0.16 : 0;   // far limbs: a flat darker tone
    const fill = (c) => { const k = col(c); return ol ? hx(hex(k).map((v) => v * (1 - ol))) : k; };
    o.push(`<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}" fill="${p.fill === T.line ? line : fill(isTan(p, name) && mfill ? mfill : p.fill)}"${p.eo ? ' fill-rule="evenodd"' : ""}${p.sk ? ` stroke="${fill(p.fill)}" stroke-width="${f(p.sk * H)}" stroke-linejoin="round"` : ""}/>`).join("") + "</g>");
  }
  return `<g id="${id}">${o.join("")}</g>`;
}
// timing (director to confirm in the clip): drawn feet travel; see the proof's slide table. A side step = one drawing for 0.25 s, so a cycle = 1.0 s.
export const WALK = { phases: 4, cycle: 1.0, stride: 0 };
export const walkPhase = (t, cycle = WALK.cycle, dir = "side") => Math.floor((((t / cycle) % 1) + 1) % 1 * (dir === "side" ? 4 : 2) + 1e-6);
