// The Kelpie with the LONG back, traced from the sheet K3-d (trace/kelpie-long-seeds.json -> trace/kelpie-long/<view>.json.gz) and rigged
// like drawKelpie (same bones / skin: kelpie-rig.mjs BONES + BIND). Body + legs are K3-d's; the HEAD is always K1's (K3-d's 3/4 heads are mule-like).
//   drawKelpieLong(view, x, y, H, { stretch, pose, flip, id, t, palette }) -> SVG group string   (also accepts one object: {view, x, y, H, ...})
//     view     "stand" (side, neck HIGH) | "kneel" (side kneel, neck LOW) | "tqkneel" (3/4 front kneel, rump high) | "tq" (3/4 front stand)
//     x, y     origin: x = the CHEST joint (the fore mass centre, which never moves when the back stretches); y = the lowest hoof's sole (pose.ground)
//     H        head height px (the cast's one H; KH = 2 H). Withers 5.6 H in the stand, as drawKelpie.
//     stretch  the visible barrel tube in KH (1.0 = the K1 rest barrel, 4.0 = nine children); default = the drawing as traced (STRETCH0[view]).
//              The tube = the barrel part's bbox width / 2 KH. Only the barrel's middle stretches (x map between 0.5 H inside each end), the hind
//              group (hind, hind legs, hooves, tufts, tail) slides back by the difference, fore, neck, head, mane, fore legs stay: every leg,
//              the neck and the rump keep their traced shape, and the barrel's horizontal things (top / belly outline, sheen bands + streaks) just
//              lengthen, so no seam and no change of line weight along the barrel (its HEIGHT does not change: a kneel back gets flatter as it grows).
//              Never below 2.5 KH (MIN_STRETCH): a smaller value is raised to 2.5 unless o.allowShort = true (the 1.75 / 2.0 KH backs crumple).
//     pose     { bone: deg } as drawKelpie (fore barrel hind neck head earN earF, upper/lower/hoof + FN FF HN HF); t = seconds (mane + tail drift);
//              ground: true; at: [dx, dy] H.   palette "film" (default) | "sheet".
// Parts as drawKelpie. HEAD: K1's head, earN, earF of the matching K1 view (stand -> stand, kneel -> bowl, tqkneel -> tqhalf, tq -> tq), moved onto the
// K3 neck by the poll joint (scale 1, turned to the K3 head's direction, scale clamped 0.95..1.1). Limbs are logged to the leg gate like drawKelpie.
// Hind legs ride with the hind: in the kneel views the hooves stay on the ground at any stretch (the slide is horizontal).
import { readFileSync } from "node:fs";
import { loadTraced, pathD } from "./traced.mjs";
import { solve } from "./rig.mjs";
import { logLeg } from "../../limbs.mjs";
import { BONES, BIND } from "./kelpie-rig.mjs";
const DIR = new URL("./trace/kelpie-long/", import.meta.url), DIR1 = new URL("./trace/kelpie/", import.meta.url);
const JJ = JSON.parse(readFileSync(new URL("./trace/kelpie-long-joints.json", import.meta.url), "utf8"));
const J1 = JSON.parse(readFileSync(new URL("./trace/kelpie-joints.json", import.meta.url), "utf8"));
const DIRH = new URL("./trace/kelpie-heads/", import.meta.url);
const K2HEAD = { tqkneel: { name: "low", sc: 1.1, dx: 4.38, dy: 1.44 }, tq: { own: true } };   // tq: the K3 head itself (it looks at the viewer, both eyes + blaze: Fable fix 2)   // scale / shift in H, measured: K2 low ear tops + muzzle onto the K3 tqkneel head's
const HEADTURN = { kneel: -15 };   // deg added to the K1 head turn (y-up, so negative = nose down): Fable fix 4, the kneel head is flatter than the sheet
// paper holes the trace leaves where the barrel's belly shade meets the fore chest (Fable fix 1): a dark hide patch in traced coords (the fore never moves with the stretch), drawn under the parts
const BELLYHOLE = { stand: [[5.24, 3.97], [5.28, 3.83], [5.34, 3.84], [5.46, 3.9], [5.66, 4.06], [5.66, 4.18], [5.58, 4.16]] };
const HINDRISE = { tq: true };   // perspective views whose hind hooves are drawn HIGH (far): the rise shrinks with the stretch (a short back = a near rump = hooves on the ground; Fable fix 5)
const ZBOFF = { stand: 0.6, tq: 0.3 };   // where the stretched middle ends, relative to the fore chest's left edge (H): the traced withers rise (and the neck outline that meets the barrel's top line) stays untouched
export const MIN_STRETCH = 2.5;   // KH: the default shortest stretch drawKelpieLong draws (o.allowShort lifts it)
export const K1VIEW = { stand: "stand", kneel: "bowl", tqkneel: "tqhalf", tq: "tq" };
export const VIEWS = {};
for (const [v, j] of Object.entries(JJ)) { const { _headC, ...joints } = j; VIEWS[v] = { joints, headC: _headC }; }
const f = (v) => Math.round(v * 10) / 10;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hx = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
// sheet -> film colours (a local copy of kelpie.mjs film(); gap: kelpie.mjs does not export it)
const MAP = [["#3d4563", "#1c2030"], ["#2a304a", "#10121b"], ["#232840", "#0c0e15"], ["#8fb0cf", "#5f80a3"], ["#4d5674", "#2c3245"], ["#2f6a58", "#234a40"], ["#1f4a44", "#142e2c"], ["#8cc4a6", "#6fa58c"]];
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
function film(c) {
  const a = hex(c), lum = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2];
  if (lum < 28) return "#06070b";
  if (a[1] > a[2] + 14 && a[0] > a[2] + 14) return hx(a.map((v) => v * 0.62));
  let best = MAP[0], d = 1e9; for (const m of MAP) { const e = dist(a, hex(m[0])); if (e < d) { d = e; best = m; } }
  const fb = hex(best[1]), sb = hex(best[0]); return hx(a.map((v, i) => fb[i] * (v / Math.max(1, sb[i])) ** 0.6));
}
const ext = (p) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of p.d) for (let i = 1; i < s.length; i += 2) { a = Math.min(a, s[i]); c = Math.max(c, s[i]); b = Math.min(b, s[i + 1]); d = Math.max(d, s[i + 1]); } return [a, b, c, d]; };
const MAINBOX = new WeakMap();
function stray(P, p, name) {   // as kelpie.mjs: paper-tan ink halo specks and tiny paths far from their part
  const e = ext(p), c = hex(p.fill);
  if (name !== "head" && c[0] > c[2] + 25 && c[1] > c[2] && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 120) return true;
  if (Math.max(e[2] - e[0], e[3] - e[1]) >= 0.1) return false;
  let m = MAINBOX.get(P); if (!m) { m = [1e9, 1e9, -1e9, -1e9]; for (const q of P.paths) { const g = ext(q); if (Math.max(g[2] - g[0], g[3] - g[1]) >= 0.3) m = [Math.min(m[0], g[0]), Math.min(m[1], g[1]), Math.max(m[2], g[2]), Math.max(m[3], g[3])]; } MAINBOX.set(P, m); }
  return e[0] > m[2] + 0.3 || e[2] < m[0] - 0.3 || e[1] > m[3] + 0.3 || e[3] < m[1] - 0.3;
}
// cubic / quad segments -> short lines (the barrel's x map is piecewise linear: a long Bezier that spans a knot of the map bends out of shape and steps off the withers: Fable fix 6)
function flatten(cmds, step = 0.12) {
  const out = []; let cx = 0, cy = 0, sx = 0, sy = 0;
  for (const c of cmds) {
    if (c[0] === "M") { cx = sx = c[1]; cy = sy = c[2]; out.push(c); }
    else if (c[0] === "L") { out.push(c); cx = c[1]; cy = c[2]; }
    else if (c[0] === "C" || c[0] === "Q") {
      const q = c.slice(1), n = q.length / 2, ex = q[q.length - 2], ey = q[q.length - 1], pts = [[cx, cy]]; for (let i = 0; i < n; i++) pts.push([q[2 * i], q[2 * i + 1]]);
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const N = Math.max(1, Math.ceil(len / step));
      for (let k = 1; k <= N; k++) { const t = k / N, u = 1 - t;
        const b = n === 3 ? [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] : [u * u, 2 * u * t, t * t];
        out.push(["L", pts.reduce((a, p, i) => a + p[0] * b[i], 0), pts.reduce((a, p, i) => a + p[1] * b[i], 0)]); }
      cx = ex; cy = ey;
    } else { out.push(c); if (c[0] === "Z") { cx = sx; cy = sy; } }
  }
  return out;
}
// ---- per view data: the barrel tube, the K1 head moved onto the K3 neck
const CACHE = {};
const HINDGROUP = /^(hind|legH|bootH|weedH|tail)/;
function prep(view) {
  if (CACHE[view]) return CACHE[view];
  const V = VIEWS[view]; if (!V) throw new Error("no long-kelpie view " + view + " (stand, kneel, tqkneel, tq)");
  const T3 = loadTraced(DIR, view), T1 = loadTraced(DIR1, K1VIEW[view]), j1 = J1[K1VIEW[view]];
  // barrel tube
  let bx0 = 1e9, bx1 = -1e9; for (const p of T3.parts.barrel.paths) { const e = ext(p); if (p.fill === T3.line && e[2] - e[0] < 1) continue; bx0 = Math.min(bx0, e[0]); bx1 = Math.max(bx1, e[2]); }
  let fl = 1e9; for (const p of T3.parts.fore.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) fl = Math.min(fl, c[i]);
  const CAP = 0.5, W0 = bx1 - bx0, za = bx0 + CAP, zb = Math.min(bx1 - CAP, fl + (ZBOFF[view] ?? -0.1));   // the stretched middle ends where the fore chest starts: the withers / neck outline meets the barrel's top line at its traced place (Fable fix 6)
  // K1 head -> K3 neck: poll to poll, turned to the K3 head direction
  const vK3 = [V.headC[0] - V.joints.poll[0], V.headC[1] - V.joints.poll[1]], vK1 = [j1._headC[0] - j1.poll[0], j1._headC[1] - j1.poll[1]];
  const rot = Math.atan2(vK3[1], vK3[0]) - Math.atan2(vK1[1], vK1[0]) + (HEADTURN[view] ?? 0) * Math.PI / 180, sc = Math.max(0.95, Math.min(1.1, Math.hypot(...vK3) / Math.hypot(...vK1)));
  const c = Math.cos(rot) * sc, s = Math.sin(rot) * sc, pl1 = j1.poll, pl3 = V.joints.poll;
  const mvh = ([x, y]) => [pl3[0] + (x - pl1[0]) * c - (y - pl1[1]) * s, pl3[1] + (x - pl1[0]) * s + (y - pl1[1]) * c];
  const parts = { ...T3.parts };
  parts.barrel = { ...T3.parts.barrel, paths: T3.parts.barrel.paths.map((p) => ({ ...p, d: flatten(p.d) })) };
  if (K2HEAD[view]?.own) { /* keep the K3 head, earN, earF as traced */ }
  else if (K2HEAD[view]) {   // the K3 3/4 head looks at the viewer: the K2 "low" head (3/4, lowered, soft: POSES "K3 + K2") fitted to the K3 head's ear tops and muzzle
    const T2 = loadTraced(DIRH, K2HEAD[view].name), { sc: k2, dx, dy } = K2HEAD[view], mv2 = ([x, y]) => [x * k2 + dx, y * k2 + dy];
    for (const n of ["head", "earN", "earF"]) if (T2.parts[n]) parts[n] = { ...T2.parts[n], paths: T2.parts[n].paths.map((p) => ({ ...p, d: p.d.map((q) => { const o = [q[0]]; for (let i = 1; i < q.length; i += 2) o.push(...mv2([q[i], q[i + 1]])); return o; }) })) };
  } else
  for (const n of ["head", "earN", "earF"]) if (T1.parts[n]) parts[n] = { ...T1.parts[n], paths: T1.parts[n].paths.map((p) => ({ ...p, d: p.d.map((q) => { const o = [q[0]]; for (let i = 1; i < q.length; i += 2) o.push(...mvh([q[i], q[i + 1]])); return o; }) })) };
  const plug = T3.parts.head && !K2HEAD[view] ? T3.parts.head.paths.filter((p) => p.fill !== T3.line && hex(p.fill)[2] >= hex(p.fill)[0]) : [];   // blue hide fills only (no tan halo specks, no ink)
  //   // K3's own head hide: plugs the hole the K3 head leaves in the neck (the K1 head does not cover it)
  const order = T3.order.includes("head") ? T3.order : [...T3.order, "head", "earF", "earN"];
  let hy = 1e9; for (const n of ["bootHN", "bootHF"]) for (const p of T3.parts[n]?.paths ?? []) for (const c of p.d) for (let i = 2; i < c.length; i += 2) hy = Math.min(hy, c[i]);
  return (CACHE[view] = { plug, hy: hy < 1e8 ? hy : 0, T: { ...T3, parts, order, line: T3.line ?? T1.line }, bx0, bx1, W0, za, zb, s0: W0 / 2, headRot: rot * 180 / Math.PI, headScale: sc });
}
export const STRETCH0 = () => Object.fromEntries(Object.keys(VIEWS).map((v) => [v, Math.round(prep(v).s0 * 100) / 100]));
// mane / tail blades drift: as kelpie.mjs blades() (neck dangle blend for the upright-neck views)
function blades(T, R, view) {
  const bones = { ...R.bones }, bind = { ...R.bind }, ph = {};
  const nb = R.joints.neckBase; if (T.parts.neck && ["stand", "tq"].includes(view)) bind.neck = { dangle: ["fore", "neck", nb[1] - 1, nb[1] + 1.4], y0: nb[1] - 1, y1: nb[1] + 1.4 };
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
export function drawKelpieLong(view, x, y, H, o = {}) {
  if (typeof view === "object") { ({ view, x, y, H, ...o } = view); }
  const { pose = {}, flip = 1, id = "kelpieL", palette = "film" } = o, t = o.t ?? pose.t ?? 0;
  // part 5: no long-back pose below MIN_STRETCH (2.5 KH): the compressed barrel crumples (stand V-dip + belly lump) and the tq back turns Z-shaped. A shorter back only when asked: o.allowShort = true.
  const stretch = o.stretch != null && o.stretch < MIN_STRETCH && !o.allowShort ? MIN_STRETCH : o.stretch;
  x ??= 0; y ??= 0; H ??= 120;
  const PV = prep(view), T = PV.T, V = VIEWS[view];
  const R = { joints: V.joints, bones: BONES, bind: BIND() }, BL = blades(T, R, view); R.bones = BL.bones; R.bind = BL.bind;
  const drift = (p) => { const q = { ...p }; for (const [bn, ph] of Object.entries(BL.ph)) q[bn] = (q[bn] ?? 0) + 4.6 * Math.sin(2 * Math.PI * (t / 3 + ph)); return q; };
  const D = stretch == null ? 0 : 2 * stretch - PV.W0;   // H the back grows by (the hind group slides back by D)
  const { za, zb } = PV, RR = Math.min(0.5, (zb - za) / 3), I = zb - za - RR, k1 = D / I;   // k1 = the extra stretch density; the map eases in / out over RR H on each side (no kink where the withers line meets the barrel: Fable fix 6)
  if (!(k1 > -0.97)) throw new Error(`stretch ${stretch} KH too short for the ${view} drawing (tube must stay > ${f(0.03 * I + RR)} H)`);
  const S1 = (x) => { const t = x - za; if (t <= 0) return 0; if (t <= RR) { const a = t / RR; return RR * (a ** 3 - a ** 4 / 2); } if (x <= zb - RR) return RR / 2 + t - RR;
    const bb = x - (zb - RR); if (bb >= RR) return I; const c = bb / RR; return zb - za - 1.5 * RR + bb - RR * (c ** 3 - c ** 4 / 2); };
  const bmap = ([px, py]) => [px - D + k1 * S1(px), py];   // the barrel's x map (x < za: slides back with the hind; x > zb: the traced place)
  const ax = V.joints.chest[0], col = palette === "sheet" ? (c) => c : film, line = palette === "sheet" ? T.line ?? "#1e1512" : "#06070b";
  const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const drop = HINDRISE[view] && stretch != null ? PV.hy * (1 - Math.max(0, Math.min(1, (stretch - 1) / (STRETCH0()[view] - 1)))) : 0;   // H the hind group is lowered (rise 0 at 1 KH, as traced at the drawing's own stretch)
  const place = (name, mv) => (q) => { const p = mv(name === "barrel" ? bmap(q) : q); return HINDGROUP.test(name) ? [p[0] - D, p[1] - drop] : name === "barrel" ? [p[0], p[1] - drop * sm((zb - q[0]) / (zb - za))] : p; };
  let at = pose.at ?? [0, 0];
  if (pose.ground) {
    const S0 = solve(R, drift(pose)); let lo = 1e9;
    for (const l of ["FN", "FF", "HN", "HF"]) { const mv = S0.parts["boot" + l], P = T.parts["boot" + l]; if (!P) continue;
      for (const p of P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i], c[i + 1]])[1]); }
    at = [at[0], at[1] - lo];
  }
  const S = solve(R, { ...drift(pose), at });
  const scr = (p) => [x + flip * (p[0] - ax) * H, y - p[1] * H];
  if (globalThis.__LEGLOG) {   // the leg gate, as kelpie.mjs
    const face = view === "kneel" || view === "stand" ? 1 : 0.7, fx = flip * face;
    for (const L of ["FN", "FF", "HN", "HF"]) {
      const fore = L[0] === "F", dx = fore ? 0 : -D, dy = fore ? 0 : -drop, J = (j, b) => { const p = S.joint(j, b); return scr([p[0] + dx, p[1] + dy]); }, A = J("fet" + L, "hoof" + L), mvb = S.parts["boot" + L], P = T.parts["boot" + L]; if (!P) continue;
      const bp = []; for (const p of P.paths) for (const c of p.d) if (c.length > 2) { const q = mvb([c[c.length - 2], c[c.length - 1]]); bp.push(scr([q[0] + dx, q[1] + dy])); }
      const cx = bp.reduce((a, q) => a + q[0], 0) / bp.length, cy = bp.reduce((a, q) => a + q[1], 0) / bp.length, d = [cx - A[0], cy - A[1]], dl = Math.hypot(...d) || 1;
      const al = bp.map((q) => ((q[0] - A[0]) * d[0] + (q[1] - A[1]) * d[1]) / dl), hi = Math.max(...al), lo = Math.min(...al);
      const sole = bp.filter((q, i) => al[i] >= hi - 0.25 * (hi - lo)).sort((a, b) => a[0] - b[0]);
      const heel = flip > 0 ? sole[0] : sole[sole.length - 1], toe = flip > 0 ? sole[sole.length - 1] : sole[0];
      const rj = (a, b) => Math.hypot(...V.joints[a].map((v, i) => v - V.joints[b][i]));
      logLeg({ owner: `${id}.leg${L}`, fig: id, hip: J((fore ? "sh" : "hip") + L, "upper" + L), knee: J((fore ? "knee" : "hock") + L, "lower" + L), ankle: A, heel, toe, k: 1, headH: H,
        fwd: [fore ? fx : -fx, 0], toeFwd: [fx, 0], planted: Math.min(heel[1], toe[1]) > y - 0.1 * H && pose.ground === true, pelvis: J("root", "body"), creature: true,
        restRatio: rj((fore ? "sh" : "hip") + L, (fore ? "knee" : "hock") + L) / rj((fore ? "knee" : "hock") + L, "fet" + L),
        drawnFold: ["kneel", "tqkneel"].includes(view) && fore });
    }
  }
  const out = [], firstBody = T.order.find((n) => /^(hind|barrel|neck|fore)$/.test(n));
  for (const name of T.order) {
    const P0 = T.parts[name]; if (!P0) continue;
    if (name === "head" && o.noHead) continue;
    const P = { ...P0, paths: P0.paths.filter((p) => !stray(P0, p, name)) };
    if (name === firstBody) {   // hide underlay: every body part's hide fills in one dark tone, stroked 1.2 px, closes the paper slivers where parts meet (dropped tan specks)
      const ps = ["hind", "barrel", "neck", "fore"].filter((n) => T.parts[n]);
      out.push(`<g data-part="bodyUnder" fill="${col("#3d4563")}" stroke="${col("#3d4563")}" stroke-width="1.2" stroke-linejoin="round">` + ps.map((n) => { const m = place(n, S.parts[n] ?? ((q) => q));
        return T.parts[n].paths.filter((p) => p.fill !== T.line && !stray(T.parts[n], p, n) && hex(p.fill)[2] >= hex(p.fill)[0] - 6).map((p) => `<path d="${pathD(p.d, (q) => scr(m(q)))}"/>`).join(""); }).join("") + "</g>");
      if (BELLYHOLE[view]) { const mf = S.parts.fore ?? ((q) => q); out.push(`<path data-part="bellyPatch" d="M${BELLYHOLE[view].map((q) => scr(mf(q)).map(f).join(",")).join("L")}Z" fill="${col("#2a304a")}" stroke="${col("#2a304a")}" stroke-width="1" stroke-linejoin="round"/>`); }
    }
    if (/^(mane|tail)\d/.test(name)) {   // the sheet's weed blades are ONE flat olive: the trace's camouflage blotches collapse into the part's biggest tone
      const ar = {}; for (const p of P.paths) if (p.fill !== T.line && !(hex(p.fill)[0] < 20)) { const e = ext(p); ar[p.fill] = (ar[p.fill] ?? 0) + (e[2] - e[0]) * (e[3] - e[1]); }
      const top = Object.keys(ar).sort((a, b) => ar[b] - ar[a])[0];
      if (top) P.paths = P.paths.map((p) => (p.fill !== T.line && !(hex(p.fill)[0] < 20) ? { ...p, fill: top, seam: 1 } : p));
    }
    const mv = place(name, S.parts[name] ?? ((p) => p));
    if (name === "neck" && R.bind.neck?.dangle && Math.abs(pose.neck ?? 0) <= 20) {   // underlay of the neck as drawn, as kelpie.mjs
      const mf = S.parts.fore ?? ((p) => p), nb = R.joints.neckBase, c = [[-9, nb[1] + 0.6], [9, nb[1] + 0.6], [9, nb[1] - 9], [-9, nb[1] - 9]].map((q) => scr(mf(q)).map(f).join(",")).join(" ");
      out.push(`<clipPath id="${id}-nu"><polygon points="${c}"/></clipPath><g data-part="neckUnder" clip-path="url(#${id}-nu)">` +
        P.paths.filter((p) => p.fill !== T.line).map((p) => `<path d="${pathD(p.d, (q) => scr(mf(q)))}" fill="${col(p.fill)}"/>`).join("") + "</g>");
    }
    if (name === "head" && PV.plug.length) {
      const pj = V.joints.poll, pc = scr(mv(pj)), pr = f(1.1 * H);
      out.push(`<clipPath id="${id}-pl"><circle cx="${f(pc[0])}" cy="${f(pc[1])}" r="${pr}"/></clipPath><g data-part="headPlug" clip-path="url(#${id}-pl)">` +
        PV.plug.map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}" fill="${col(p.fill)}"/>`).join("") + "</g>");
    }
    let legUnder = "";
    if (/^(leg|boot)[FH][NF]$/.test(name)) {   // limbs: ONE dominant hide tone under the part (stroked) closes the pale specks / gaps the trace leaves between its fills (Fable fix 7)
      const ar = {}; for (const p of P.paths) if (p.fill !== T.line && !(hex(p.fill)[0] < 12)) { const e = ext(p); ar[p.fill] = (ar[p.fill] ?? 0) + (e[2] - e[0]) * (e[3] - e[1]); }
      const top = Object.keys(ar).sort((a, b) => ar[b] - ar[a])[0], ol0 = /F$/.test(name.slice(-2)) ? 0.16 : 0;
      if (top) legUnder = `<g data-part="${name}Under" fill="${hx(hex(col(top)).map((v) => v * (1 - ol0)))}" stroke="${hx(hex(col(top)).map((v) => v * (1 - ol0)))}" stroke-width="${f(Math.max(0.8, 0.012 * H))}" stroke-linejoin="round">` + P.paths.filter((p) => p.fill !== T.line && !(hex(p.fill)[0] < 12)).map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}"/>`).join("") + "</g>";
    }
    const ol = (/^(leg|boot|weed)F/.test(name)) ? 0.16 : 0;   // far limbs: a flat darker tone
    const fill = (c) => { const q = col(c); return ol ? hx(hex(q).map((v) => v * (1 - ol))) : q; };
    const under = /^(mane|tail)\d/.test(name) ? `<g data-part="${name}Under" fill="${line}" stroke="${line}" stroke-width="${f(0.012 * H)}" stroke-linejoin="round">` + P.paths.filter((p) => p.seam).map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}"/>`).join("") + "</g>" : "";   // an ink underlay closes the gaps the trace leaves in a blade's outline
    out.push(legUnder + under + `<g data-part="${name}">` + P.paths.map((p) => `<path d="${pathD(p.d, (q) => scr(mv(q)))}" fill="${p.fill === T.line ? line : fill(p.fill)}"${p.seam ? ` stroke="${fill(p.fill)}" stroke-width="0.7" stroke-linejoin="round"` : ""}/>`).join("") + "</g>");
  }
  return `<g id="${id}">${out.join("")}</g>`;
}
