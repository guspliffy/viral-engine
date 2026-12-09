// A character traced from its model sheet and rigged (shared by every traced cast member: resi.mjs, ...).
// drawActor = the draw call documented in resi.mjs; the character file only names its trace folder, rig and expressions.
import { pathD, loadTraced, blushSvg, faceFx } from "./traced.mjs";
import { solve } from "./rig.mjs";
import { logArm, logLeg } from "../../limbs.mjs";
const f = (v) => Math.round(v * 10) / 10;
const area = (d) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of d) for (let i = 1; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); } return (x1 - x0) * (y1 - y0); };
let LINE = "#1e1512";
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
// one character traced from its sheet: dir = its trace folder (URL), RIG = its rig per view, EXPR = expression -> close-up view
export function makeActor({ dir, RIG, EXPR = {}, name = "actor" }) {
  return (opts = {}) => drawActor(dir, RIG, EXPR, { id: name, ...opts });
}
function drawActor(dir, RIG, EXPR, { view: v0 = "tq", x = 0, y = 0, H = 120, pose = {}, flip = 1, id, expr = "smile" } = {}) {
  const v = v0 === "close" ? EXPR[expr] ?? Object.values(EXPR)[0] : ALIAS[v0] ?? v0;
  const T = loadTraced(dir, v), R = RIG[v];
  LINE = T.line ?? "#1e1512";
  if (!R) throw new Error(`no rig for view ${v}`);
  // key drawings give joints in their x4 crop px (read off the sheet): converted once to head units
  if (R.jointsPx && !R.joints) R.joints = Object.fromEntries(Object.entries(R.jointsPx).map(([k, [X, Y]]) => [k, [(X - T.origin[0]) / T.Hpx, (T.origin[1] - Y) / T.Hpx]]));
  // follow: a far limb the sheet hides behind the near one (profile) moves with it unless the pose names it
  if (R.follow) { pose = { ...pose }; for (const [f, n] of Object.entries(R.follow)) if (pose[f] === undefined && pose[n] !== undefined) pose[f] = pose[n]; }
  // ground: shift the figure so its lowest boot point stands on y = 0 (no floating or sunken feet in any pose)
  if (pose.ground) {
    const S0 = solve(R, pose); let lo = 1e9;
    for (const b of ["bootN", "bootF"]) { const sc = source(T, R, b); if (!sc) continue; const mv = S0.parts[b];
      for (const p of sc.P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) lo = Math.min(lo, mv([c[i] + sc.dx, c[i + 1]])[1]); }
    pose = { ...pose, at: [pose.at?.[0] ?? 0, (pose.at?.[1] ?? 0) - lo + (pose.ground === true ? 0 : pose.ground)] };
  }
  const S = solve(R, pose);
  // over: parts drawn over the cape (arms raised in front), still under the head; under: parts moved behind the tunic
  // (underOf) - the far arm swinging back behind the body
  let order = R.order;
  if (pose.under?.length) { const rest = order.filter((n) => !pose.under.includes(n)), at = rest.indexOf(pose.underOf ?? "tunic"); if (at >= 0) order = [...rest.slice(0, at), ...pose.under, ...rest.slice(at)]; }
  if (pose.over?.length) { const rest = order.filter((n) => !pose.over.includes(n)), at = rest.findIndex((n) => /^(braid|hair)/.test(n)); order = [...rest.slice(0, at), ...pose.over, ...rest.slice(at)]; }
  const scr = (p) => [x + flip * p[0] * H, y - p[1] * H];
  // hidden limb tops: a tube in the limb's own colour from its highest traced row up to the joint, under everything
  const hidden = {};
  const hiddenOver = {};
  for (const [part, j, w, dy = 0.05, cover = 0] of R.hidden) {
    const sc = source(T, R, part); if (!sc) continue;
    const rows = T.limbs[sc.src]; if (!rows) continue;
    const J = [R.joints[j][0], R.joints[j][1] + dy], ks = Object.keys(rows).sort((a, b) => b - a);
    const up = J[1] > Number(ks[0]);   // joint above the part: tube from its top up; else from its bottom down
    if (!up && J[1] > Number(ks[ks.length - 1])) continue;   // joint inside the part's own rows (a sleeve drawn up to the shoulder): nothing hidden to fill
    const tk = (up ? ks : [...ks].reverse()).find((k) => rows[k][1] > w * 0.6) ?? ks[0];
    // cover > 0: the tube reaches that far into the part and is drawn over it (hides a ragged traced top under a hem)
    const end = Number(tk) + (up ? -0.05 - cover : 0.05), ek = ks.reduce((a, k) => (Math.abs(k - end) < Math.abs(a - end) ? k : a), tk);
    const c = rows[cover ? ek : tk], we = cover ? c[1] : w;
    const fills = sc.P.paths.filter((p) => lum(p.fill) > 60);   // the outline path is the biggest; the main fill is not dark
    const main = mix((fills.length ? fills : sc.P.paths).reduce((a, p) => (area(p.d) > area(a.d) ? p : a)).fill, LINE, sc.dark);
    const cx = c[0] + sc.dx;
    const wj = up ? 0.6 * w : w;   // tapers toward a shoulder / hip so its corners stay inside the cape or tunic
    // a covering tube follows the part's own traced edges up to its top row, then tapers to the joint: its side lines
    // lie on the part's outline, so no second line shows where the tube meets the leg below the hem
    const lo = Math.min(Number(ek), Number(tk)), hi = Math.max(Number(ek), Number(tk));
    const seg = cover ? ks.filter((k) => Number(k) >= lo && Number(k) <= hi).sort((a, b) => (up ? a - b : b - a)) : [];
    const L = seg.length > 1 ? seg.map((k) => [rows[k][0] + sc.dx - rows[k][1] / 2, Number(k)]) : [[cx - we / 2, end]];
    const Rr = seg.length > 1 ? seg.map((k) => [rows[k][0] + sc.dx + rows[k][1] / 2, Number(k)]) : [[cx + we / 2, end]];
    const wt = seg.length > 1 ? Math.min(w, rows[seg[seg.length - 1]][1]) : wj;   // straight on from the top row: no kink below the hem
    L.push([J[0] - wt / 2, J[1]]); Rr.push([J[0] + wt / 2, J[1]]);
    const mv = S.parts[part], pt = (p) => scr(mv(p)).map(f), sw = f(Math.max(1, 0.016 * H));
    const qL = L.map(pt), qR = Rr.map(pt), line = (a) => "M" + a.map((p) => p.join(",")).join("L");
    const svg = `<path d="${line([...qL, ...qR.reverse()])}Z" fill="${main}"/>` +
      `<path d="${line(qL)}${line(qR)}" stroke="${LINE}" stroke-width="${sw}" fill="none"/>`;
    if (cover) hiddenOver[part] = (hiddenOver[part] ?? "") + svg; else hidden[part] = (hidden[part] ?? "") + svg;
  }
  const o = [];
  for (const name of order) {
    const sc = source(T, R, name); if (!sc) continue;
    const mv = S.parts[name] ?? ((p) => p), P = (q) => scr(mv(sc.dx ? [q[0] + sc.dx, q[1]] : q));
    o.push((hidden[name] ?? "") + `<g data-part="${name}">` + sc.P.paths.map((p) => `<path d="${pathD(p.d, P)}" fill="${sc.dark ? mix(p.fill, LINE, sc.dark) : p.fill}"/>`).join("") + "</g>" + (hiddenOver[name] ?? ""));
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
