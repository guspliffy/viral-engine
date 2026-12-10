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
// look = the identity layer on a traced body (a new villager from a finished body, in all of its poses and keys):
//   colors: { partPrefix: "#rrggbb" }  recolour, shading kept ("sleeve" = sleeveN/sleeveF/sleeve; "skin" = face, ear*, neck, hand*)
//   body:   { w, h, hands? }  body width / height 0.85..1.15 (the head keeps its size and rides on the scaled neck; hands scale
//           uniformly about the wrist by `hands`, default sqrt(w h))
//   head:   another actor (e.g. drawResi), or { actor, views: { walk: "profile", ... } }: that character's traced head
//           (every part bound to its head bone) on this body's neck; views maps a view this body has to the donor's
//           ({ ..., flip: true } mirrors it; it is mirrored by itself when the donor view and this view have opposite rig `facing`)
export function makeActor({ dir, RIG, EXPR = {}, name = "actor", look = {} }) {
  const fn = (opts = {}) => drawActor(dir, RIG, EXPR, { id: name, ...opts, look: { ...look, ...(opts.look ?? {}) } });
  return Object.assign(fn, { dir, RIG, EXPR });
}
function prep(dir, RIG, v) {
  const T = loadTraced(dir, v), R = RIG[v];
  if (!R) throw new Error(`no rig for view ${v}`);
  // key drawings give joints in their x4 crop px (read off the sheet): converted once to head units
  if (R.jointsPx && !R.joints) R.joints = Object.fromEntries(Object.entries(R.jointsPx).map(([k, [X, Y]]) => [k, [(X - T.origin[0]) / T.Hpx, (T.origin[1] - Y) / T.Hpx]]));
  return { T, R };
}
// parts that ride on the head bone (rigid, or hanging from it: braids)
const headParts = (R) => R.order.filter((n) => R.bind[n] === "head" || R.bind[n]?.dangle?.[0] === "head");
const toHsl = (c) => { const [r, g, b] = hex(c).map((u) => u / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, s, l]; };
const fromHsl = ([h, s, l]) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2, k = Math.floor(h / 60) % 6;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k]; return "#" + [r, g, b].map((u) => Math.round(Math.min(1, Math.max(0, u + m)) * 255).toString(16).padStart(2, "0")).join(""); };
const SKIN = /^(face|ear|neck|hand)/;
// recolour one part: its main fill goes to the target, every other fill keeps its offset from the main (shading, trims
// in the part's own hue); the outline and near-black ink stay
// groups (rig colorGroups): one look colour for a garment traced as several parts (Papa's coat + its sleeves)
function recolorer(T, colors, groups = {}) {
  if (colors) { colors = { ...colors }; for (const [k, ms] of Object.entries(groups)) if (colors[k]) for (const m of ms) colors[m] ??= colors[k]; }
  const keys = Object.keys(colors ?? {}); if (!keys.length) return (n, c) => c;
  const cache = {};
  return (n, c) => {
    const key = keys.find((k) => (k === "skin" ? SKIN.test(n) : n.startsWith(k))); if (!key || lum(c) < 45) return c;
    if (!(n in cache)) { const P = T.parts[n]?.paths ?? [], fills = P.filter((p) => lum(p.fill) > 60);
      cache[n] = fills.length ? toHsl(fills.reduce((a, p) => (area(p.d) > area(a.d) ? p : a)).fill) : null; }
    const m = cache[n]; if (!m) return c;
    const t = toHsl(colors[key]), q = toHsl(c);
    if (Math.abs(((q[0] - m[0] + 540) % 360) - 180) > 40 && q[1] > 0.25) return c;   // a trim in another colour (orange hem band) stays
    if (q[2] - m[2] > 0.3 || q[1] - m[1] > 0.3) return c;   // so does another material: a cream cuff, bright brass buttons
    return fromHsl([(t[0] + q[0] - m[0] + 360) % 360, Math.min(1, Math.max(0, m[1] ? q[1] * t[1] / m[1] : t[1])), Math.min(1, Math.max(0, q[2] + t[2] - m[2]))]);
  };
}
function drawActor(dir, RIG, EXPR, { view: v0 = "tq", x = 0, y = 0, H = 120, pose = {}, flip = 1, id, expr = "smile", look = {} } = {}) {
  // pose.view: a pose may name the drawing to use (limited-animation cycles: Papa's walk picks one of its drawn poses per phase)
  const v = pose.view && RIG[pose.view] ? pose.view : v0 === "close" ? EXPR[expr] ?? Object.values(EXPR)[0] : ALIAS[v0] ?? v0;
  const { T, R } = prep(dir, RIG, v);
  LINE = T.line ?? "#1e1512";
  const recol = recolorer(T, look.colors, R.colorGroups);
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
  const bw = look.body?.w ?? 1, bh = look.body?.h ?? 1;
  const scr = (p) => [x + flip * p[0] * bw * H, y - p[1] * bh * H];
  const HP = headParts(R), hj = R.bones.head ? S.joint(R.bones.head[1], "head") : null;
  const scrHead = hj && (bw !== 1 || bh !== 1) ? (p) => { const a = scr(hj); return [a[0] + flip * (p[0] - hj[0]) * H, a[1] - (p[1] - hj[1]) * H]; } : scr;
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
    const main = mix(recol(sc.src, (fills.length ? fills : sc.P.paths).reduce((a, p) => (area(p.d) > area(a.d) ? p : a)).fill), LINE, sc.dark);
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
  // tubesUnder: these limbs' hidden tubes go under the whole body (after the backing), not just under their own part;
  // a front sleeve drawn after the vest would otherwise show its tube as a sliver over the vest's armhole
  const o = [], under = (R.tubesUnder ?? []).map((p) => { const t = hidden[p] ?? ""; delete hidden[p]; return t; }).join("");
  if (under && !order.includes("backing")) o.push(under);
  const donor = look.head ? (look.head.actor ?? look.head) : null;
  let donorDone = false;
  for (const name of order) {
    if (donor && HP.includes(name)) { if (!donorDone) { o.push(donorHead(donor, look.head.views?.[v] ?? v, R, S, scrHead, H, id, pose, look)); donorDone = true; } continue; }
    const sc = source(T, R, name); if (!sc) continue;
    const S2 = HP.includes(name) ? scrHead : scr;
    const mv = S.parts[name] ?? ((p) => p), P0 = (q) => mv(sc.dx ? [q[0] + sc.dx, q[1]] : q);
    // hands under look.body: scaled UNIFORMLY about the wrist by look.body.hands (default sqrt(w h)), not stretched with the body axes
    const hs = /^hand[NF]?$/.test(name) && (bw !== 1 || bh !== 1) && R.bones["fore" + name.slice(4)] ? (look.body?.hands ?? Math.sqrt(bw * bh)) : 0;
    const wr = hs ? S.joint("wrist" + name.slice(4), "fore" + name.slice(4)) : null, ws = wr && scr(wr);
    const P = hs ? (q) => { const m = P0(q); return [ws[0] + flip * (m[0] - wr[0]) * hs * H, ws[1] - (m[1] - wr[1]) * hs * H]; } : (q) => S2(P0(q));
    // outline: a part traced behind another lost its edge line to it (the far arm behind the skirt); a stroked copy under
    // its fills gives it back wherever it comes out from behind
    const ol = R.outline?.includes(name) ? `<g fill="${LINE}" stroke="${LINE}" stroke-width="${f(Math.max(1, 0.022 * H))}" stroke-linejoin="round">` + sc.P.paths.map((p) => `<path d="${pathD(p.d, P)}"/>`).join("") + "</g>" : "";
    o.push((hidden[name] ?? "") + ol + `<g data-part="${name}">` + sc.P.paths.map((p) => { const c = recol(sc.src, p.fill); return `<path d="${pathD(p.d, P)}" fill="${sc.dark ? mix(c, LINE, sc.dark) : c}"/>`; }).join("") + "</g>" + (hiddenOver[name] ?? ""));
    if (name === "backing" && under) o.push(under);
    if (name === "face") o.push(blushSvg(T, P, H, id) + faceFx(T, P, H, id, { blink: pose.blink, mouth: R.mouthOn ? 0 : pose.mouth }));
    // mouthOn: the mouth sits under another part (Papa's mustache): talk opens it over that part and the face
    if (name === R.mouthOn && T.parts.face) o.push(faceFx(T, P, H, id, { mouth: pose.mouth, over: [...T.parts.face.paths, ...sc.P.paths] }));
  }
  logLimbs(T, R, S, scr, H, id, v, flip);
  return `<g id="${id}">${o.join("")}</g>`;
}
// another character's traced head on this body: its head parts, moved from its own head pivot to this body's, turned
// with this body's head bone; its blink / talk / blush come along (they belong to its face)
function donorHead(D, dv, R, S, scr, H, id, pose, look) {
  const views = Object.keys(D.RIG); const w = D.RIG[dv] ? dv : views.includes("tq") ? "tq" : views[0];
  const { T: T2, R: R2 } = prep(D.dir, D.RIG, w);
  const pv2 = R2.joints[R2.bones.head[1]], pv = R.joints[R.bones.head[1]], hb = S.bone.head;
  const recol = recolorer(T2, look.colors, R2.colorGroups);
  // mirrored donor: when the donor view faces the other way than this view (rig `facing`), or look.head.flip is true
  const mir = ((R.facing ?? 1) * (R2.facing ?? 1) < 0) !== !!look.head?.flip;
  const P = (q) => scr(hb([(mir ? pv2[0] - q[0] : q[0] - pv2[0]) + pv[0], q[1] - pv2[1] + pv[1]]));
  let o = "";
  for (const n of headParts(R2)) {
    const part = T2.parts[n]; if (!part) continue;
    o += `<g data-part="${n}">` + part.paths.map((p) => `<path d="${pathD(p.d, P)}" fill="${recol(n, p.fill)}"/>`).join("") + "</g>";
    if (n === "face") o += blushSvg(T2, P, H, id + "d") + faceFx(T2, P, H, id + "d", { blink: pose.blink, mouth: pose.mouth });
  }
  return o;
}
// arms and legs to the limb checks, in screen px (as every rig does). creature: true = lengths measured on the sheet (a
// 4.8-head child), so the adult length limits are off; bends, ratios, feet and pops are still judged
// R.facing: -1 when a side-view drawing faces screen-left (legcheck reads "forward" from it); default 1 = screen-right.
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
      heel: heel && scr(heel), toe: toe && scr(toe), k: 1, headH: H, fwd: [flip * side * (R.facing ?? 1), 0], planted: !!heel && Math.max(heel[1], toe[1]) < 0.06,   // flat on the floor (a heel strike is not planted)
      pelvis: J("root", "pelvis"), creature: true });
  }
}
