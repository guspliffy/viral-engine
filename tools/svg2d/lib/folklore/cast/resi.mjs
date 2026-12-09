// Resi, traced from her model sheet (/mnt/project-files/base-folklore/sheets/resi-sheet.png) and rigged.
// Every part is the sheet's own drawing (trace/trace_vt.py -> trace/resi/<view>.json.gz): her look is the sheet's, exactly.
//   drawResi({ view, x, y, H, pose, flip, id, expr }) -> SVG group string
//     view  "tq" (3/4 to screen-right, the acting view) | "front" | "profile" | "back"  (turnaround; y = floor, x = between her feet)
//           "walk" | "sit" | "rope"  (the sheet's action keys; sit brings its stone steps)  |  "close" (head + shoulders; y = chin)
//     H     head height px (crown to chin). Full figure ~4.8 H tall.
//     pose  { bone: deg } relative to the drawing (y up, + = counter-clockwise): pelvis torso neck head, thighN shinN footN,
//           thighF shinF footF, armN foreN handN, armF foreF handF (N = near / screen-left limb), braidN braidF capeN capeF;
//           thighNS etc. = foreshorten 0..1; at: [dx, dy] H; ground: true = lowest boot point on y; over: [parts] drawn over the
//           cape (raised arms); blink 0..1; mouth 0..1 (talk)
//     expr  close-up only: "smile" | "soft" | "worried" | "surprised" (the sheet's four heads)
//     flip  -1 mirrors (faces screen-left)
//   walkPose(t) -> pose for the walk key at cycle phase t (0..1, t = 0 is the sheet drawing); WALK.stride = H per half cycle
// Limbs are logged for the limb gate (armcheck, legcheck) like every other rig.
import { pathD, loadTraced, blushSvg, faceFx } from "./traced.mjs";
import { solve } from "./rig.mjs";
import { RIG, EXPR } from "./resi-rig.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
export { EXPR };
const DIR = new URL("./trace/resi/", import.meta.url);
const view = (v) => loadTraced(DIR, v);
const f = (v) => Math.round(v * 10) / 10;
const area = (d) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of d) for (let i = 1; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); } return (x1 - x0) * (y1 - y0); };
const LINE = "#2b1716";
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const lum = (c) => { const [r, g, b] = hex(c); return 0.299 * r + 0.587 * g + 0.114 * b; };
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v * (1 - t) + hex(b)[i] * t).toString(16).padStart(2, "0")).join("");
// a rig part's traced source: its own part, an alias (profile "leg" = legN) or a clone [src, dx] (profile far limbs)
function source(T, R, name) {
  const al = R.alias?.[name], cl = R.clones?.[name];
  if (cl) return { P: T.parts[cl[0]], src: cl[0], dx: cl[1], dark: 0.16 };
  const n = al ?? name; return T.parts[n] ? { P: T.parts[n], src: n, dx: 0, dark: 0 } : null;
}
const ALIAS = { full: "tq", head: "p1" };
export function drawResi({ view: v0 = "tq", x = 0, y = 0, H = 120, pose = {}, flip = 1, id = "resi", expr = "smile" } = {}) {
  const v = v0 === "close" ? EXPR[expr] ?? "p1" : ALIAS[v0] ?? v0;
  const T = view(v), R = RIG[v];
  // key drawings give joints in their x4 crop px (read off the sheet): converted once to head units
  if (R.jointsPx && !R.joints) R.joints = Object.fromEntries(Object.entries(R.jointsPx).map(([k, [X, Y]]) => [k, [(X - T.origin[0]) / T.Hpx, (T.origin[1] - Y) / T.Hpx]]));
  // ground: shift the figure so its lowest boot point stands on y = 0 (no floating or sunken feet in any pose)
  if (pose.ground) {
    const S0 = solve(R, pose); let lo = 1e9;
    for (const b of ["bootN", "bootF"]) { const sc = source(T, R, b); if (!sc) continue; const mv = S0.parts[b];
      for (const p of sc.P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i] + sc.dx, c[i + 1]])[1]); }
    pose = { ...pose, at: [pose.at?.[0] ?? 0, (pose.at?.[1] ?? 0) - lo + (pose.ground === true ? 0 : pose.ground)] };
  }
  const S = solve(R, pose);
  // parts drawn over the cape (arms raised in front of the body): moved up the order, still under the head
  let order = R.order;
  if (pose.over?.length) { const rest = order.filter((n) => !pose.over.includes(n)), at = rest.findIndex((n) => /^(braid|hair)/.test(n)); order = [...rest.slice(0, at), ...pose.over, ...rest.slice(at)]; }
  const scr = (p) => [x + flip * p[0] * H, y - p[1] * H];
  // hidden limb tops: a tube in the limb's own colour from its highest traced row up to the joint, under everything
  const hidden = {};
  for (const [part, j, w, dy = 0.05] of R.hidden) {
    const sc = source(T, R, part); if (!sc) continue;
    const rows = T.limbs[sc.src]; if (!rows) continue;
    const J = [R.joints[j][0], R.joints[j][1] + dy], ks = Object.keys(rows).sort((a, b) => b - a);
    const up = J[1] > Number(ks[0]);   // joint above the part: tube from its top up; else from its bottom down
    const tk = (up ? ks : [...ks].reverse()).find((k) => rows[k][1] > w * 0.6) ?? ks[0], c = rows[tk], end = Number(tk) + (up ? -0.05 : 0.05);
    const fills = sc.P.paths.filter((p) => lum(p.fill) > 60);   // the outline path is the biggest; the main fill is not dark
    const main = mix((fills.length ? fills : sc.P.paths).reduce((a, p) => (area(p.d) > area(a.d) ? p : a)).fill, LINE, sc.dark);
    const cx = c[0] + sc.dx;
    const poly = [[cx - w / 2, end], [cx + w / 2, end], [J[0] + w / 2, J[1]], [J[0] - w / 2, J[1]]];
    const mv = S.parts[part];
    const q = poly.map((p) => scr(mv(p)).map(f)), sw = f(Math.max(1, 0.012 * H));
    hidden[part] = (hidden[part] ?? "") + `<path d="M${q.map((p) => p.join(",")).join("L")}Z" fill="${main}"/>` +
      `<path d="M${q[0].join(",")}L${q[3].join(",")}M${q[1].join(",")}L${q[2].join(",")}" stroke="${LINE}" stroke-width="${sw}" fill="none"/>`;
  }
  const o = [];
  for (const name of order) {
    const sc = source(T, R, name); if (!sc) continue;
    const mv = S.parts[name] ?? ((p) => p), P = (q) => scr(mv(sc.dx ? [q[0] + sc.dx, q[1]] : q));
    o.push((hidden[name] ?? "") + `<g data-part="${name}">` + sc.P.paths.map((p) => `<path d="${pathD(p.d, P)}" fill="${sc.dark ? mix(p.fill, LINE, sc.dark) : p.fill}"/>`).join("") + "</g>");
    if (name === "face") o.push(blushSvg(T, P, H, id) + faceFx(T, P, H, id, { blink: pose.blink, mouth: pose.mouth }));
  }
  logLimbs(T, R, S, scr, H, id, v, flip);
  return `<g id="${id}">${o.join("")}</g>`;
}
// arms and legs to the limb checks, in screen px (as every rig does). creature: true = lengths measured on the sheet (a
// 4.8-head child), so the adult length limits are off; bends, ratios, feet and pops are still judged
function logLimbs(T, R, S, scr, H, id, v, flip) {
  if (!R.bones.armN && !R.bones.thighN) return;
  const J = (j, b) => scr(S.joint(j, b)), side = v === "front" || v === "back" ? 0 : v === "tq" ? 0.7 : 1;
  for (const s of ["N", "F"]) {
    if (!R.bones["arm" + s]) continue;
    const wr = J("wrist" + s, "fore" + s);
    logArm({ owner: `${id}.arm${s}`, shoulder: J("shoulder" + s, "arm" + s), elbow: J("elbow" + s, "arm" + s), wrist: wr, k: 1, headH: H, headW: 0.8 * H,
      handLen: 0.45 * H, sleeveW: 0.25 * H, cuff: wr, glove: wr, midX: J("neck", "torso")[0], side: side >= 0.45, creature: true });
  }
  for (const s of ["N", "F"]) {
    if (!R.bones["thigh" + s]) continue;
    const src = R.clones?.["boot" + s]?.[0] ?? R.alias?.["boot" + s] ?? "boot" + s, row = T.limbs?.[src]?.["0.0"], dx = R.clones?.["boot" + s]?.[1] ?? 0;
    const foot = S.parts["boot" + s];
    const hj = R.joints["heel" + s], tj = R.joints["toe" + s];   // a key drawing names its sole; else the boot's lowest row
    const heel = hj ? foot(hj) : row && foot(side ? [row[0] - row[1] / 2 + dx, 0.03] : [row[0] + dx, 0.03]);
    const toe = tj ? foot(tj) : row && foot(side ? [row[0] + row[1] / 2 + dx, 0.03] : [row[0] + dx, 0.03]);
    logLeg({ owner: `${id}.leg${s}`, fig: id, hip: J("hip" + s, "thigh" + s), knee: J("knee" + s, "thigh" + s), ankle: J("ankle" + s, "shin" + s),
      heel: heel && scr(heel), toe: toe && scr(toe), k: 1, headH: H, fwd: [flip * side, 0], planted: !!heel && Math.max(heel[1], toe[1]) < 0.06,   // flat on the floor (a heel strike is not planted)
      pelvis: J("root", "pelvis"), creature: true });
  }
}
// walk cycle on the sheet's walk key: legs swap, the forward-swinging leg bends its knee, arms swing against the legs,
// braids and cape sway twice per cycle; ground keeps the lower boot on the floor (the body bobs by itself)
const cyc = (t) => Math.cos(2 * Math.PI * t), syc = (t) => Math.sin(2 * Math.PI * t);
export function walkPose(t, extra = {}) {
  const aN = -27 * cyc(t), aF = 25 * cyc(t), liftN = Math.max(0, syc(t)), liftF = Math.max(0, -syc(t));
  return { ground: true, thighN: aN + 27 + 18 * liftN, shinN: -40 * liftN, footN: 10 * liftN, thighF: aF - 25 + 18 * liftF, shinF: -40 * liftF, footF: 10 * liftF,
    armN: 14 * (1 - cyc(t)), foreN: 4 * (1 - cyc(t)), armF: -15 * (1 - cyc(t)), foreF: -10 * (1 - cyc(t)),
    braidN: -6 * syc(2 * t), braidF: -5 * syc(2 * t), capeN: -4 * syc(2 * t), capeF: -3 * syc(2 * t), torso: 1.5 * syc(2 * t), ...extra };
}
export const WALK = { stride: 1.75, cycle: 2 * 1.75 };   // feet 1.75 H apart in the key; one cycle moves her 3.5 H
