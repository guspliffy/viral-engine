// Teke Teke: THE LIVING BODIES of Mika and Hana + the feet and ankle close-ups (A2, 22 Dec 2026). Typed off crop-girls, key-I8, key-I5: long navy school coat with big buttons, thick tights, fur boots; indoors the navy pullover with the white collar, a long dark skirt, white wool socks.
// ============================== USAGE ==============================
//   import { girlBody, girlsPair, feet, ankle, runAt } from "./tt-girls.mjs";      TT.resetIds() + TT.mood() first
//   const b = girlBody("mika" | "hana", pose, st)   -> { back, front, hands, at: { headAt: { x, y, k, roll, ang }, neck (give it to scarf()), shoulderL, shoulderR, handL, handR (SCREEN sides), near, far (hand points), hip, ankleL, ankleR, soles, miss } }
//   DRAW one person: head.back, b.back, b.front, scarf.front, head.front, b.hands.      head = mikaHead({ ...b.at.headAt, yaw, pitch, expr, ... }) (headAt.roll = the body's lean, add your own)
//   st: x, y = the HEAD CENTRE at rest (take it from TP.VIEWS), k; everything else hangs from there (standing: soles at y + 4.32 k). flip: true = mirrored. t, seed, breath 0..1 (0 = holds her breath), lean deg (+ = the way she faces), sh 0..1 shoulders up, sway -1..1 cloth lag, light 1 | -1, rim { side, col, a },
//       stage (Hana's hands), wear "coat" | "knit" (default by pose), near / far = what an arm does: { pose, wrist: [x, y] | grip: [x, y] (SCREEN px), ang, side, bend, mix 0..1 (way from the pose's own arm to that point), to2 + u (hand pose blend), top: true (whole arm over scarf and head) | "fore" (forearm + hand over them, the sleeve under), hide }
//       near = the arm nearer to us (front views: the one on the LEFT of the picture; flip changes it).
//   POSES (faces right, or front; flip for the other side)
//     pair     front, whole figure, knees a little bent, stand 0..1 (1 = straight). The two together: girlsPair() below. ankle: [x, y] puts the LEFT leg's ankle (above the boot) there.
//     bust     front, cut at the waist. point 0..1: her mitten comes up out of the scarf and points past her own cheek to the right (4). collar 0..1: hand straightens somebody's collar -> use far: { grip }
//     hold     Hana 7: whole figure, both arms hold the empty loop out; pull -1..1 = she tugs at her stuck boot. scarf("loop", { neck: at.neck, l: at.handL, r: at.handR })
//     run      front three-quarter toward us, up the steps. phase in steps (2 = one cycle, ~0.62 s)
//     runSide  profile right. phase in steps; floor speed that never slides: runAt(phase) hh
//     hugSide  profile right at the sill, standing on the balls of her feet (ground: screen y of the snow; at.balls = the two contact points), arms round somebody: around: [x, y] = the middle of the other's back (screen). near arm = b.hands (over the other), far arm = b.back. kick 0..1 = the near shin swings back and up from the knee with joy. knock 0..1 = the near hand knocks on knockAt: [x, y]. toes 0..1
//     hugOut   the same from behind three-quarter (10, 14): around as in hugSide
//     hugClose shoulders big (13): around: [x, y] = the other's far shoulder blade
//     sitStep  sits on the raised floor facing right, the near lower leg stretched out bare, the white sock pushed down to the heel (sock: false = bare foot): foot: [x, y] = the heel in Grandma's hand (screen). at.ankle for the frost
//     door     turn 0 = her back to us at the bolt (bolt: [x, y] = where her right hand works it) | turn 1 = turned, back against the door, both hands flat on it; slide 0..1 sinks down
//     table    at the low table (cut under the table edge; draw the table and the quilt between b.front and b.hands). act: "rest" | "quilt" (pulls it up to her chest) | "wipe" (a tear) | "scarf" (hands follow scarf().at.hand: pass near: { grip }) | "push" (pushes back, leans away); actU 0..1
//     wall     sits on the floor against the wall, knees up, feet to us, arms round her knees (31b, 32): at.ankleL = TP.TWIN.ankle. push 0..1 = still sliding back
//   neckAt(who, pose, st) -> the neck alone (for scarf() when a hand follows the scarf: neckAt, then scarf, then girlBody with near: { grip: sc.at.hand, pose: "holdFront" })
//   girlsPair({ mika: { x, y, k, ...st }, hana: { ... } }) -> { back, front, hands, at: { mika, hana } }: both standing, arms round each other, mittens in front of each other's sleeve. Draw: heads.back, back, front, scarf("two"), heads.front, hands.
//   feet({ x, y (left heel), k, right: [x, y], twitch: [L, R] -1..1, press 0..1 (toes together), pull 0..1 (drawn back out of the picture), t }) -> { svg, at: { ankleL, ankleR (x, y, k, ang), toeL, toeR } }   UNDER (key-I5): Mika's two white wool socks, soles and toes toward us.
//   ankle("mika" | "hana", { x, y, k, ang, t, twitch }) -> { svg, at: { ankle: { x, y, k, ang }, boot, top } }   ANKLE (6): boot, fur edge, tights, coat hem above. x, y = the place of the grip above the boot; k as px per hh
// Pure functions of (t, numbers).
import * as TT from "../../legend-tt-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { limb, arm as armPart, hand, path, poly, sample, tubePts, ink, taperLine, f1, l2, lineW, skin } from "./tt-hands.mjs";
const { M, E, clamp, lerp, hash, mix } = TT, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const SK = TT.palette({ f: { room: "#4b3757", night: "#33305c", morning: "#4c4666", hall: "#37305e", under: "#58283a" }, s: { room: "#30223b", night: "#201f42", morning: "#33304e", hall: "#241f46", under: "#381826" }, l: { room: "#6b5478", hall: "#554c82", under: "#8a4448" }, but: { room: "#d08e74", night: "#a8879c", hall: "#9a7c98", under: "#f0a068" } });

// ---------- the rig: typed points in hh, 0,0 = head centre at rest -> warps -> screen
export function rig(st, warps = []) {
  const k = st.k, f = st.flip ? -1 : 1, T = (p) => { let q = [p[0], p[1]]; for (const g of warps) q = g(q); return [st.x + q[0] * k * f, st.y + q[1] * k, ...(p[2] ? [1] : [])]; };
  const R = { k, f, st, w: lineW(k), lt: st.light ?? 1, T, P: (L) => L.map(T), rot: (p) => { const a = T(p), b = T([p[0], p[1] - 0.05]); return Math.atan2(b[0] - a[0], a[1] - b[1]) / D; } };
  R.line = (L, w = 0.6, o = {}) => taperLine(R.P(L), R.w * w, o); R.flat = (L, col, op = 1, pol) => `<path d="${(pol ? poly : path)(R.P(L))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
  return R;
}
export const leanW = (py, h, deg) => { const a0 = deg * D; return a0 ? ([x, y]) => { const a = a0 * ss(0, 1, (py - y) / h), dy = y - py, c = Math.cos(a), s = Math.sin(a); return [x * c - dy * s, py + x * s + dy * c]; } : (p) => p; };
export const breathW = (st, cy = 1.1) => { const b = (st.breath ?? 1) * Math.sin(TAU * (st.t ?? 0) / 3.4 + (st.seed ?? 1) * 1.7), sh = (st.sh ?? 0) * 0.09; return ([x, y]) => { const v = Math.exp(-((y - cy) ** 2) / 0.16), v2 = Math.exp(-((y - 0.86) ** 2) / 0.05) * clamp(Math.abs(x) * 4); return [x * (1 + 0.014 * b * v), y - 0.012 * b * v - sh * v2]; }; };
export const swayW = (y0, h, st, amp = 1) => { const a = (st.sway ?? 0) * 0.13 + amp * 0.012 * Math.sin(TAU * (st.t ?? 0) / 4.3 + (st.seed ?? 1)); return ([x, y]) => [x + a * ss(0, 1, (y - y0) / h), y]; };
// a painted form: shadow tone, the light tone pushed toward the lamp, what lies on it, rim, ink
export function form(R, L, fill, shade, inside = "", o = {}) {
  const pts = o.raw ? L : R.P(L), d = (o.pol ? poly : path)(pts), id = TT.uid("b"), q = (o.sh ?? 0.055) * R.k, w = o.w ?? R.w, u = (at) => `<use href="#${id}" ${at}/>`;
  let s = `<defs><path id="${id}" d="${d}"/></defs>` + (o.ink === 0 ? "" : u(`fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"`)) + `<clipPath id="${id}c">${u("")}</clipPath><g clip-path="url(#${id}c)">${u(`fill="${shade ?? fill}"`)}${shade ? u(`x="${f1(q * R.lt)}" y="${f1(-q * 0.6)}" fill="${fill}"`) : ""}${inside}`;
  const rm = R.st.rim; if (rm && o.rim !== 0) { const dx = -(rm.side ?? 1) * Math.max(4, 0.016 * R.k); s += `<path d="${d}M-9000 -9000H9000V9000H-9000Z" fill-rule="evenodd" transform="translate(${f1(dx)} 0)" fill="${rm.col}" opacity="${rm.a ?? 0.9}"/>`; }
  return s + `</g>`;
}
const foldC = () => mix(M.coatD, E.ink, 0.4);
const button = (R, x, y, r = 0.055) => { const p = R.T([x, y]), q = r * R.k; return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(q)}" ry="${f1(q * 1.03)}" fill="${SK.but}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.8)}"/><path d="M${f1(p[0] - q * 0.45)} ${f1(p[1] - q * 0.25)}q${f1(q * 0.35)} ${f1(-q * 0.4)} ${f1(q * 0.8)} ${f1(-q * 0.1)}" fill="none" stroke="${mix(SK.but, "#ffffff", 0.45)}" stroke-width="${f1(R.w * 0.5)}" stroke-linecap="round"/>`; };
export const neck = (R, who, st, dx = 0) => { const sk = skin(who, st.stage); return form(R, [[-0.13 + dx, 0.3], [-0.135 + dx, 0.58], [-0.17 + dx, 0.72], [0, 0.77], [0.17 + dx, 0.72], [0.135 + dx, 0.58], [0.13 + dx, 0.3]], sk.f, null, R.flat([[-0.3 + dx, 0.3], [-0.3 + dx, 0.6], [0.02 + dx, 0.66], [0.3 + dx, 0.55], [0.3 + dx, 0.3]], sk.s, 0.9), { rim: 0 }); };

// ---------- arms: d = the pose's own arm (hh), o = the scene's wish (screen px)
export function armOf(R, who, name, d, o = {}, st = {}) {
  const c = { ...d, ...o }; if (c.hide) return { arm: "", under: "", over: "", at: null, miss: 0, top: false };
  const F = R.f, S = R.T(d.S), free = o.wrist || o.grip, side = (c.side ?? 1) * F, bend = (o.bend ?? d.bend ?? 1) * F, ang = o.ang !== undefined ? o.ang : d.ang !== undefined && !(free && !o.keepAng) ? (F > 0 ? d.ang : 180 - d.ang) : undefined; let g = o.grip, wr = o.wrist ?? (o.grip ? undefined : R.T(d.W));
  if (o.mix !== undefined && free) { const rest = R.T(d.W), m = clamp(o.mix); if (g) { if (m < 1) { wr = l2(rest, g, m); g = undefined; } } else wr = l2(rest, wr, m); }
  const kind = c.sleeve ?? (st.wear === "knit" ? "knit" : who === "gran" ? "jacket" : "coat");
  const r = limb({ from: S, pose: c.pose ?? "rest", ...(g ? { grip: g } : { wrist: wr }), ang, to2: c.to2, u: c.u, bend, side, k: R.k, who, l: c.l, light: R.lt, size: c.size, sleeve: kind, glove: c.glove ?? (kind === "coat" && who === "mika" ? true : kind === "coat" && who === "hana" && (st.stage ?? 1) <= 1 && !st.bare), stage: st.stage, holds: c.holds, touch: c.touch, cover: c.cover, flexMax: c.flexMax, elbow: o.elbow ?? (d.El && !free ? R.T(d.El) : undefined), fore: c.fore ?? 1, owner: `${who}.${name}`, edge: c.edge });
  // top "fore": the whole arm lies under scarf and head, only forearm and hand come over them
  const over = c.top === "fore" ? armPart({ from: S, to: r.at.wrist, elbow: r.elbow, k: R.k, who, l: c.l, light: R.lt, size: c.size, sleeve: kind, stage: st.stage, part: "fore", bend }).svg : "";
  return { ...r, over: over + r.over, top: c.top === "fore" ? false : c.top };
}
// the shoulder: cloth of the trunk runs over the top of the sleeve, so no ball joint shows; a thin seam stays
export const seam = (R, sd, o) => { const c = o.cloth ?? { f: M.coat, s: M.coatD }; return R.flat([[0.24, 0.8], [0.335, 0.755], [0.45, 0.845], [0.49, 0.95], [0.43, 1.04], [0.365, 1.17], [0.27, 1.1], [0.23, 0.95]].map(([x, y]) => [x * sd, y]), c.f) + R.line([[0.475, 0.87], [0.41, 1.0], [0.375, 1.16]].map(([x, y]) => [x * sd, y]), 0.5, { a: 0.5, b: 0.3, col: mix(c.s, E.ink, 0.5) }); };
export const KNIT = () => ({ f: mix(M.coat, M.coatL, 0.2), s: M.coatD });
export const pack = (R, bk, torso, far, near, at, o = {}) => {
  if (o.seam) { const c = o.seam === "knit" ? { cloth: KNIT() } : o.seam === true ? {} : { cloth: o.seam }; near = { ...near, arm: near.arm && near.arm + seam(R, -1, c) }; far = { ...far, arm: far.arm && far.arm + seam(R, 1, c) }; }
  const sx = (a, b) => (a && b ? (a[0] <= b[0] ? [a, b] : [b, a]) : [a ?? b, b ?? a]), [hl, hr] = sx(near.at?.palm, far.at?.palm), [sl, sr] = sx(R.T(o.S?.[0] ?? [-0.45, 0.9]), R.T(o.S?.[1] ?? [0.45, 0.9]));
  return { back: bk + (o.farBack ? far.under + far.arm + far.over : ""), front: (o.pre ?? "") + (o.farBack || far.top ? "" : o.farUnder ? far.arm : "") + torso + (o.farBack || far.top || o.farUnder ? "" : far.arm) + (near.top ? "" : near.arm) + (o.collar ?? ""), hands: (o.farBack ? "" : (far.top ? far.arm : "") + far.under + far.over) + (near.top ? near.arm : "") + near.under + near.over + (o.post ?? ""), at: { handL: hl, handR: hr, shoulderL: sl, shoulderR: sr, near: near.at, far: far.at, miss: { near: near.miss, far: far.miss }, ...at } };
};
export const baseAt = (R, st, o = {}) => { const h = R.T([0, 0]), n = R.T([0, 0.62]), r = Math.atan2(h[0] - n[0], n[1] - h[1]) / D; return { headAt: { x: h[0], y: h[1], k: R.k, roll: r }, neck: { x: n[0], y: n[1], k: R.k, ang: r, yaw: (o.yaw ?? 0) * R.f } }; };

// ---------- pieces
const HEM = 3.12, FLOOR = 4.32;
const collarPts = [[[-0.16, 0.55], [-0.33, 0.68], [-0.36, 0.84], [-0.2, 1.02, 1], [-0.02, 0.86], [-0.05, 0.72]], [[0.16, 0.55], [0.33, 0.68], [0.36, 0.84], [0.2, 1.02, 1], [0.02, 0.86], [0.05, 0.72]]];
// the long coat from the front. bx = where the buttons run, cut = below the picture (no hem)
function coatFront(R, st, o = {}) {
  const bx = o.bx ?? 0.03, cut = o.cut, b = cut ?? HEM, fl = o.flare ?? 0, W = (y) => lerp(0.5, 0.66, clamp((y - 1.7) / (HEM - 1.7))) + fl * clamp((y - 1.7) / 1.4), hemL = cut ? [] : [[-W(HEM) * 0.5, b + 0.045], [0.02, b + 0.055 + (o.hemUp ?? 0)], [W(HEM) * 0.5, b + 0.045]];
  const L = [[-0.15, 0.58], [-0.34, 0.69], [-0.485, 0.82], [-0.53, 1.0], [-0.49, 1.35], [-0.485, 1.75], ...(b > 2.3 ? [[-W(2.35), 2.35]] : []), [-W(b), b, 1], ...hemL, [W(b), b, 1], ...(b > 2.3 ? [[W(2.35), 2.35]] : []), [0.485, 1.75], [0.49, 1.35], [0.53, 1.0], [0.485, 0.82], [0.34, 0.69], [0.15, 0.58]];
  let ins = R.flat([[0.3, 0.8], [0.36, 1.4], [0.33, 2.2], [0.42, b + 0.2], [0.9, b + 0.2], [0.9, 0.7]].map(([x, y]) => [x * -R.lt * (R.f), y]), M.coatD, 0.75) + R.line([[bx + 0.17, 0.9], [bx + 0.18, 1.8], [bx + 0.21, b + 0.03]], 0.75, { a: 0, b: 0 });
  ins += R.line([[-0.36, 1.25], [-0.34, 1.75], [-0.4, 2.3], [-0.44, Math.min(b, 2.9)]], 0.5, { col: foldC(), a: 0.3, b: 0.5 }) + R.line([[0.4, 1.3], [0.385, 1.75], [0.43, 2.2]], 0.5, { col: foldC(), a: 0.3, b: 0.5 }) + R.line([[bx - 0.15, 0.95], [bx - 0.16, 1.6], [bx - 0.18, 2.3]], 0.6, { col: M.coatL, a: 0.2, b: 0.7, op: 0.7 });
  if (b > 2.2) for (const sd of [-1, 1]) ins += `<path d="${path(R.P([[sd * 0.24 + bx * 0.5, 1.86, 1], [sd * 0.4, 1.83, 1], [sd * 0.415, 2.24], [sd * 0.38, 2.3], [sd * 0.27 + bx * 0.5, 2.31], [sd * 0.245 + bx * 0.5, 2.25]]))}" fill="${M.coat}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.62)}"/>`;
  if (!cut) ins += R.line([[-0.62, HEM - 0.07], [0, HEM - 0.01], [0.62, HEM - 0.07]], 0.4, { col: M.coatL, a: 0, b: 0 }) + R.line([[-0.2, 2.5], [-0.24, 2.8], [-0.25, HEM]], 0.55, { col: foldC(), a: 0.9, b: 0 }) + R.line([[0.36, 2.55], [0.42, 2.85], [0.44, HEM]], 0.55, { col: foldC(), a: 0.9, b: 0 });
  const buttons = [1.13, 1.52, 1.91, 2.3, 2.7].filter((y) => y < b - 0.12).map((y) => button(R, bx, y)).join("");
  return form(R, L, M.coat, M.coatD, ins) + buttons;
}
const coatCollar = (R) => collarPts.map((p) => form(R, p, mix(M.coat, M.coatL, 0.3), M.coatD, "", { sh: 0.03, w: R.w * 0.9 })).join("");
function bootFront(R, a, tw = 0) {   // a = where the fur begins (middle of the leg); toes a little outward
  const T = ([x, y, c]) => [a[0] + x + tw * clamp((y - 0.25) * 2) * 0.16, a[1] + y, c];
  return form(R, [[-0.125, 0.05], [-0.13, 0.32], [-0.16, 0.48], [-0.2, 0.6], [-0.2, 0.665, 1], [0.2, 0.665, 1], [0.2, 0.6], [0.16, 0.48], [0.13, 0.32], [0.125, 0.05]].map(T), M.boot, M.bootD, R.line([[-0.2, 0.605], [0, 0.615], [0.2, 0.605]].map(T), 0.65, { a: 0, b: 0 }) + R.line([[-0.06, 0.2], [-0.075, 0.36], [-0.1, 0.47]].map(T), 0.8, { col: M.bootL, a: 0.3, b: 0.3 })) + form(R, [[-0.15, -0.06], [0, -0.075], [0.15, -0.06], [0.165, 0.03], [0.15, 0.1], [0.05, 0.12], [-0.06, 0.105], [-0.15, 0.1], [-0.165, 0.03]].map(T), M.fur, mix(M.fur, M.bootD, 0.4), [-0.09, 0.0, 0.08].map((x) => R.line([[x, 0.02], [x + 0.01, 0.085]].map(T), 0.4, { col: mix(M.fur, M.bootD, 0.6) })).join(""), { sh: 0.03 });
}
const tights = (R, C, W, o) => { const pts = tubePts(sample(C, 4), (v) => { const n = W.length - 1, i = Math.min(n - 1, Math.floor(v * n)); return lerp(W[i], W[i + 1], v * n - i); }, { tip: false }); return form(R, pts, o?.f ?? M.tights, o?.s ?? M.tightsD, "", { sh: 0.05, ...o }); };
const logL = (R, who, nm, H, K, A, toe, o = {}) => logLeg({ owner: `${who}.${nm}`, fig: who, hip: R.T(H).slice(0, 2), knee: R.T(K).slice(0, 2), ankle: R.T(A).slice(0, 2), heel: R.T([A[0] + (o.heel ?? 0), A[1] + (o.drop ?? 0.5)]).slice(0, 2), toe: R.T(toe).slice(0, 2), k: 1, headH: R.k, fwd: o.fwd ?? [0, 0], fore: o.fore ?? 0.9, planted: o.planted ?? true, pelvis: R.T(o.pel ?? [0, 2.1]).slice(0, 2), edge: o.edge });
function legFront(R, who, nm, x, o = {}) {   // a straight standing leg out of the hem. o.ax = x of the ankle, o.bend the knee, o.lift
  const ax = o.ax ?? x, ly = -(o.lift ?? 0), kx = lerp(x, ax, 0.5) + (o.bend ?? 0), K = [kx, 3.1 + ly * 0.5], A = [ax, 3.66 + ly]; logL(R, who, nm, [x * 0.8, 2.1], K, [ax, 3.9 + ly], [ax + (o.tw ?? 0) * 0.1, FLOOR + ly], { drop: 0.42 });
  return tights(R, [[x, 2.9], K, [lerp(kx, ax, 0.6), 3.4 + ly], [ax, 3.7 + ly]], [0.155, 0.145, 0.13, 0.12]) + bootFront(R, A, o.tw ?? 0);
}
// indoors: the pullover with the white collar, and the long skirt
function knitTop(R, o = {}) {
  const b = o.bot ?? 2.1, s = o.slim ?? 1, L = [[-0.15, 0.58], [-0.31, 0.69], [-0.43, 0.81], [-0.47, 0.98], [-0.41 * s, 1.35], [-0.385 * s, 1.75], [-0.41 * s, b, 1], [0, b + 0.05], [0.41 * s, b, 1], [0.385 * s, 1.75], [0.41 * s, 1.35], [0.47, 0.98], [0.43, 0.81], [0.31, 0.69], [0.15, 0.58]], f = mix(M.coat, M.coatL, 0.2), c2 = foldC();
  let ins = R.flat([[0.26, 0.8], [0.3, 1.4], [0.24, b + 0.1], [0.7, b + 0.1], [0.7, 0.7]].map(([x, y]) => [x * -R.lt * R.f, y]), M.coatD, 0.6) + R.line([[-0.42, b - 0.15], [0, b - 0.1], [0.42, b - 0.15]], 0.55, { a: 0, b: 0 }) + R.line([[-0.3, 1.2], [-0.2, 1.34], [-0.05, 1.4]], 0.5, { col: c2 }) + R.line([[0.33, 1.5], [0.2, 1.62], [0.05, 1.66]], 0.5, { col: c2 }) + R.line([[-0.36, 1.05], [-0.33, 1.4], [-0.31, 1.7]], 0.7, { col: M.coatL, op: 0.7 });
  for (let i = -4; i <= 4; i++) ins += R.line([[i * 0.09, b - 0.11], [i * 0.092, b + 0.03]], 0.4, { col: c2, a: 0, b: 0 }); return form(R, L, f, M.coatD, ins);
}
const whiteCollar = (R, dx = 0) => [[[-0.15, 0.53], [-0.29, 0.65], [-0.33, 0.78], [-0.23, 0.92, 1], [-0.07, 0.86], [0.0 + dx, 0.79, 1], [-0.06, 0.7]], [[0.15, 0.53], [0.29, 0.65], [0.33, 0.78], [0.23, 0.92, 1], [0.07 + dx, 0.86], [0.0 + dx, 0.79, 1], [0.06, 0.7]]].map((p) => form(R, p, M.sock, M.sockD, "", { sh: 0.03, w: R.w * 0.9 })).join("");
const skirtF = (R, L, folds = [], o) => form(R, L, SK.f, SK.s, folds.map((p, i) => R.line(p, 0.6, { col: i % 3 === 2 ? SK.l : mix(SK.s, E.ink, 0.45), a: 0.4, b: 0 })).join(""), o);
// a thick white sock seen from the front / above: a = the ankle, sole toward us
function sockFront(R, a, o = {}) {
  const s = o.s ?? 1, tw = o.tw ?? 0, T = ([x, y, c]) => [a[0] + (x + tw * clamp(y * 1.6) * 0.3) * s, a[1] + y * s, c];
  return form(R, [[-0.13, -0.12], [-0.14, 0.05], [-0.17, 0.2], [-0.19, 0.36], [-0.13, 0.46], [0, 0.49], [0.13, 0.46], [0.19, 0.36], [0.17, 0.2], [0.14, 0.05], [0.13, -0.12]].map(T), M.sock, M.sockD, R.flat([[-0.17, 0.36], [0, 0.3], [0.17, 0.36], [0.14, 0.5], [-0.14, 0.5]].map(T), M.sockD, 0.55) + R.line([[-0.1, 0.12], [-0.02, 0.17], [0.07, 0.14]].map(T), 0.45, { col: mix(M.sockD, E.ink, 0.3) })) + form(R, [[-0.155, -0.2], [0, -0.215], [0.155, -0.2], [0.165, -0.12], [0.15, -0.04], [0, -0.015], [-0.15, -0.04], [-0.165, -0.12]].map(T), M.sock, M.sockD, [-0.1, -0.03, 0.04, 0.11].map((x) => R.line([[x, -0.17], [x, -0.05]].map(T), 0.4, { col: mix(M.sockD, E.ink, 0.25) })).join(""), { sh: 0.03 });
}

// ---------- profile pieces (she faces right)
const L1 = 1.04, L2 = 1.0;
const ik = (H, A, l1 = L1, l2x = L2, sg = 1) => { let dx = A[0] - H[0], dy = A[1] - H[1], d = Math.hypot(dx, dy) || 1; const m = (l1 + l2x) * 0.998; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const a = Math.atan2(dy, dx) - sg * Math.acos(clamp((l1 * l1 + d * d - l2x * l2x) / (2 * l1 * d), -1, 1)); return { K: [H[0] + Math.cos(a) * l1, H[1] + Math.sin(a) * l1], A: [H[0] + dx, H[1] + dy] }; };
// a = the ankle joint; ang = the foot (0 = flat, + = toes down); sh = the shin's turn (0 = upright): shaft and fur lie on the shin, the only bend is the ankle; toe = the angle of the toes in front of the ball (0 = flat on the ground while the heel is up)
const BALL = [0.16, 0.16], turn = ([x, y], d) => { const c = Math.cos(d * D), s = Math.sin(d * D); return [x * c - y * s, x * s + y * c]; };
function bootSide(R, a, ang, sh = ang, toe = ang) {
  const B = turn(BALL, ang), at = (p, q) => [a[0] + p[0], a[1] + p[1], q], S = ([x, y, q]) => at(turn([x, y], sh), q), F = ([x, y, q]) => at(turn([x, y], ang), q), T = ([x, y, q]) => { const p = turn([x - BALL[0], y - BALL[1]], toe); return at([B[0] + p[0], B[1] + p[1]], q); };
  return form(R, [...[[-0.14, -0.4], [-0.135, -0.19]].map(S), ...[[-0.17, 0.04], [-0.165, 0.16, 1], BALL].map(F), ...[[0.34, 0.16, 1], [0.355, 0.08], [0.29, -0.01]].map(T), F([0.16, -0.065]), ...[[0.13, -0.2], [0.135, -0.4]].map(S)], M.boot, M.bootD, R.line([...[[-0.17, 0.095], [0.1, 0.105]].map(F), T([0.36, 0.095])], 0.65, { a: 0, b: 0 }) + R.line([S([0.03, -0.3]), F([0.04, -0.12]), F([0.13, 0.0])], 0.8, { col: M.bootL, a: 0.3, b: 0.3 })) + form(R, [[-0.16, -0.5], [0, -0.515], [0.155, -0.5], [0.17, -0.42], [0.155, -0.345], [0, -0.33], [-0.155, -0.345], [-0.175, -0.42]].map(S), M.fur, mix(M.fur, M.bootD, 0.4), "", { sh: 0.03 });
}
// hip H, knee K and ankle A given (legKA) or solved (legSide)
function legKA(R, who, nm, H, K, A, ang, o = {}) {
  const t = (u) => l2(K, A, u), sh = Math.atan2(A[1] - K[1], A[0] - K[0]) / D - 90, an = clamp(ang, sh - 40, sh + 55), toe = o.toe ?? an, b = turn(BALL, an), tp = turn([0.18, 0], toe), hl = turn([-0.165, 0.16], an), P = (p) => R.T([A[0] + p[0], A[1] + p[1]]).slice(0, 2);
  logLeg({ owner: `${who}.${nm}`, fig: who, hip: R.T(H).slice(0, 2), knee: R.T(K).slice(0, 2), ankle: R.T(A).slice(0, 2), heel: P(hl), toe: P([b[0] + tp[0], b[1] + tp[1]]), k: 1, headH: R.k, fwd: [R.f, 0], fore: 1, planted: o.planted ?? true, pelvis: R.T(H).slice(0, 2) });
  return { svg: tights(R, [l2(H, K, 0.25), l2(H, K, 0.7), l2(l2(H, A, 0.5), K, 0.94), t(0.35), t(0.72)], [0.21, 0.18, 0.152, 0.145, 0.118]) + bootSide(R, A, an, sh, toe), K, A };
}
function legSide(R, who, nm, H, A, ang, o = {}) { const q = ik(H, A, ...(o.l ?? [L1, L2])); return legKA(R, who, nm, H, q.K, q.A, ang, o); }
// the coat in profile; kf / kb = the front and the back thigh push the hem. rear 0..1 = seen a little from behind
function coatSide(R, st, o = {}) {
  const r = o.rear ?? 0, h = o.hem ?? HEM, hf = o.hf ?? 0.46, hb = o.hb ?? -0.52, mf = o.mf ?? 0.4, mb = o.mb ?? -0.42, L = [[-0.13 - r * 0.05, 0.56], [-0.29 - r * 0.1, 0.72], [-0.38 - r * 0.12, 0.95], [-0.375 - r * 0.11, 1.35], [-0.34 - r * 0.1, 1.72], [mb - r * 0.1, 2.3], [hb - r * 0.1, h, 1], [lerp(hb, hf, 0.5), h + 0.07 + (o.hd ?? 0)], [hf, h - 0.03, 1], [mf, 2.3], [0.34, 1.72], [0.365, 1.35], [0.35, 1.0], [0.26, 0.76], [0.13, 0.58]];
  let ins = R.flat([[-0.6, 0.6], [-0.25, 0.8], [-0.24, 1.6], [-0.27, 2.2], [lerp(hb, hf, 0.22), h + 0.2], [-1.2, h + 0.3], [-1.2, 0.7]], M.coatD, 0.75) + R.line([[0.12, 1.75], [lerp(0.1, hf, 0.45), 2.4], [lerp(0.1, hf, 0.62), h]], 0.6, { col: foldC(), a: 0.7, b: 0 }) + R.line([[-0.1, 1.8], [lerp(-0.1, hb, 0.4), 2.4], [lerp(-0.1, hb, 0.5), h]], 0.6, { col: foldC(), a: 0.7, b: 0 }) + R.line([[0.27, 1.1], [0.27, 1.5], [0.25, 1.7]], 0.7, { col: M.coatL, op: 0.7 });
  if (r > 0.3) ins += R.line([[-0.2, 0.8], [-0.17, 1.4], [-0.16, 1.7]], 0.55, { col: foldC(), a: 0.2, b: 0 }) + `<path d="${path(R.P([[-0.46, 1.68, 1], [0.0, 1.72, 1], [0.0, 1.84, 1], [-0.46, 1.8, 1]]))}" fill="${M.coat}" stroke="${E.ink}" stroke-width="${f1(R.w * 0.7)}"/>` + R.line([[-0.18, 1.85], [-0.2, 2.4], [-0.24, h]], 0.75, { a: 0.1, b: 0 });
  else ins += `<path d="${path(R.P([[0.02, 1.84, 1], [0.2, 1.9, 1], [0.23, 2.28], [0.05, 2.26]]))}" fill="none" stroke="${E.ink}" stroke-width="${f1(R.w * 0.6)}"/>`;
  return form(R, L, M.coat, M.coatD, ins) + (r > 0.3 ? button(R, -0.05, 1.78, 0.045) : button(R, 0.275, 1.2, 0.045) + button(R, 0.265, 1.6, 0.045));
}
const collarSide = (R) => form(R, [[-0.17, 0.5], [-0.3, 0.66], [-0.27, 0.86], [0, 0.94], [0.2, 0.98, 1], [0.25, 0.82], [0.16, 0.62], [0, 0.66]], mix(M.coat, M.coatL, 0.3), M.coatD, "", { sh: 0.03 });

// ---------- the run
const CYC = [[0, 0.6, 0, -14], [0.1, 0.32, 0, 0], [0.24, -0.18, 0, 4], [0.36, -0.62, 0.06, 38], [0.5, -0.88, 0.58, 84], [0.64, -0.46, 0.84, 74], [0.78, 0.34, 0.62, 28], [0.9, 0.76, 0.22, -12], [1, 0.6, 0, -14]];
const cyc = (q) => { q = ((q % 1) + 1) % 1; let i = 0; while (i < CYC.length - 2 && q > CYC[i + 1][0]) i++; const a = CYC[i], b = CYC[i + 1], p = CYC[i ? i - 1 : CYC.length - 2], n = CYC[i + 2 < CYC.length ? i + 2 : 1], u = (q - a[0]) / (b[0] - a[0]), h = b[0] - a[0], m = (A, B, dA, dB, j) => (B[j] - A[j]) / (((B[0] + dB) - (A[0] + dA)) || 1), o = []; for (let j = 1; j < 4; j++) { const m0 = m(p, b, i ? 0 : -1, 0, j) * h, m1 = m(a, n, 0, i + 2 < CYC.length ? 0 : 1, j) * h, u2 = u * u, u3 = u2 * u; o.push(i === 0 || i === 1 ? lerp(a[j], b[j], u) : (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1); } return { x: o[0], lift: Math.max(0, o[1]), ang: o[2], down: q < 0.3 }; };
export const runAt = (phase) => phase * 0.5 * (0.6 + 0.18) / 0.24;     // hh the ground moves under her after `phase` steps
const swingArm = (S, th, bendA, l = [0.7, 0.62]) => { const a = th * D, El = [S[0] + Math.sin(a) * l[0], S[1] + Math.cos(a) * l[0]], b = a + bendA * D; return { El, W: [El[0] + Math.sin(b) * l[1], El[1] + Math.cos(b) * l[1]] }; };

const P = {
  pair(who, st) {
    const R = rig(st, [breathW(st), leanW(3.0, 2.6, st.lean ?? 0), swayW(1.8, 1.4, st, 1.2)]), s0 = 1 - clamp(st.stand ?? 0.4), kn = 0.05 * s0, shk = Math.sin((st.t ?? 0) * 31 + (st.seed ?? 1)) * 0.008 * (st.shake ?? 0), R0 = rig(st); let ax = -0.25; if (st.ankle) ax = (st.ankle[0] - st.x) / st.k * R0.f;
    const legs = legFront(R0, who, "R", 0.17, { ax: 0.18, bend: -kn, tw: 0.6 }) + legFront(R0, who, "L", -0.2, { ax, bend: kn, tw: -0.6 }), torso = coatFront(R, st, { bx: 0.03 + shk, hemUp: shk * 2 }) + neck(R, who, st);
    const near = armOf(R, who, "near", { S: [-0.44, 0.96], W: [-0.6, 2.32], bend: 1, side: -1, pose: "rest" }, st.near, st), far = armOf(R, who, "far", { S: [0.44, 0.96], W: [0.6, 2.32], bend: -1, side: 1, pose: "rest" }, st.far, st);
    return pack(R, "", torso, far, near, { ...baseAt(R, st), hip: R.T([0, 2.1]), ankleL: R0.T([ax, 3.46]).slice(0, 2), ankleR: R0.T([0.18, 3.46]).slice(0, 2), soles: st.y + FLOOR * st.k }, { pre: legs, seam: true, collar: coatCollar(R) });
  },
  hold(who, st) {
    const p = st.pull ?? 0, R = rig(st, [breathW(st), leanW(3.0, 2.6, (st.lean ?? 0) + p * 5), swayW(1.8, 1.4, st, 1.5)]), R0 = rig(st), legs = legFront(R0, who, "R", 0.2, { ax: 0.34, bend: 0.05, tw: 0.8 }) + legFront(R0, who, "L", -0.2, { ax: -0.24 - p * 0.03, bend: 0.03, tw: -0.4 });
    const r = Math.sin((st.t ?? 0) * 5.2) * 0.02, d = { bend: 1, side: -1, pose: "holdEdge", l: [0.72, 0.55], fore: 0.75 }, near = armOf(R, who, "near", { ...d, S: [-0.43, 0.95], W: [-0.74, 1.46 + r], El: [-0.72, 1.62], ang: 200 }, st.near, st), far = armOf(R, who, "far", { ...d, S: [0.43, 0.95], W: [0.74, 1.46 - r], El: [0.72, 1.62], bend: -1, side: 1, ang: -20 }, st.far, st);
    return pack(R, "", coatFront(R, st) + neck(R, who, st), far, near, { ...baseAt(R, st), ankleL: R0.T([-0.24, 3.46]).slice(0, 2), ankleR: R0.T([0.34, 3.46]).slice(0, 2), soles: st.y + FLOOR * st.k }, { pre: legs, seam: true, collar: coatCollar(R) });
  },
  bust(who, st) {
    const R = rig(st, [breathW(st), leanW(2.6, 2.0, st.lean ?? 0)]), knit = st.wear === "knit", pt = ease(st.point ?? 0), torso = (knit ? knitTop(R, { bot: 2.6 }) : coatFront(R, st, { cut: 2.6 })) + neck(R, who, st); let nr = st.near;
    if (pt > 0 && !nr) { const q = (a, b, c) => l2(l2(R.T(a), R.T(b), pt), l2(R.T(b), R.T(c), pt), pt), an = lerp(72, -38, ss(0, 0.8, pt)); nr = { wrist: q([-0.52, 2.42], [-0.3, 1.5], [0.2, 0.86]), pose: "rest", to2: "point", u: ss(0.45, 0.9, pt), ang: R.f > 0 ? an : 180 - an, side: 1, bend: -1, top: "fore", elbow: l2(R.T([-0.56, 1.7]), R.T([-0.36, 1.52]), pt), flexMax: 70 }; }
    const near = armOf(R, who, "near", { S: [-0.44, 0.97], W: [-0.52, 2.45], bend: 1, side: -1, pose: "rest", edge: true }, nr, st), far = armOf(R, who, "far", { S: [0.44, 0.97], W: [0.52, 2.45], bend: -1, side: 1, pose: "rest", edge: true }, st.far, st);
    return pack(R, "", torso, far, near, baseAt(R, st), { seam: knit ? "knit" : true, collar: knit ? whiteCollar(R) : coatCollar(R) });
  },
  run(who, st) {   // toward us and down-left out of the picture: the chest leads, a knee pushes the coat on each step
    const ph = st.phase ?? 0, a = Math.sin(ph * Math.PI), bob = Math.abs(Math.cos(ph * Math.PI)) * 0.09 - 0.04, s2 = { ...st, y: st.y + bob * st.k }, R = rig(s2, [breathW(st), ([x, y]) => [x + a * 0.045 * ss(1.2, 2.6, y), y], leanW(2.8, 2.4, (st.lean ?? -7) + a * 2), swayW(1.7, 1.5, { ...st, sway: (st.sway ?? 0) + a * 0.7 }, 1)]);
    const leg = (sd) => { const u = 0.5 + 0.5 * a * sd, K = [sd * 0.22, lerp(3.0, 2.35, u)], A = [sd * lerp(0.2, 0.14, u), lerp(3.62, 3.1, u)]; logL(R, who, sd > 0 ? "R" : "L", [sd * 0.18, 2.1], K, [A[0], A[1] + 0.2], [A[0], A[1] + 0.62], { fore: 0.6, planted: false, drop: 0.45 }); return { u, svg: tights(R, [[sd * 0.2, 2.3], K, l2(K, A, 0.5), [A[0], A[1] + 0.05]], [0.19, 0.18, 0.15, 0.13]) + bootFront(R, A, sd * 0.4) }; }, l = [leg(-1), leg(1)], order = l[0].u < l[1].u ? l[0].svg + l[1].svg : l[1].svg + l[0].svg;
    const kneeX = a > 0 ? 0.22 : -0.22, kh = Math.abs(a), bump = R.line([[kneeX - 0.22, 2.55], [kneeX - 0.12, 2.27], [kneeX + 0.05, 2.21], [kneeX + 0.19, 2.32]], 0.7 * kh, { col: foldC() });
    const arm = (nm, sd) => { const u = 0.5 - 0.5 * a * sd, S = [sd * 0.44, 0.96]; return armOf(R, who, nm, { S, El: [sd * lerp(0.74, 0.68, u), lerp(1.45, 1.62, u)], W: [sd * lerp(0.66, 0.26, u), lerp(1.95, 1.22, u)], pose: "fist", side: sd < 0 ? -1 : 1, bend: -sd, ang: u > 0.5 ? (sd < 0 ? -50 : 230) : undefined, fore: 0.8, flexMax: 40, top: u > 0.6 }, st[nm], st); };
    return pack(R, "", coatFront(R, st, { flare: 0.1, hemUp: 0.06 * Math.cos(ph * TAU) }) + bump + neck(R, who, st), arm("far", 1), arm("near", -1), baseAt(R, st), { pre: order, seam: true, collar: coatCollar(R) });
  },
  runSide(who, st) {
    const ph = (st.phase ?? 0) / 2, air = Math.cos(ph * TAU * 2 - 0.9), s2 = { ...st, y: st.y - (0.045 + 0.05 * air) * st.k }, dn = 0.045 + 0.05 * air, H = [0.0, 2.12], g = (q) => { const c = cyc(q); return { ...c, y: 4.16 - c.lift + dn }; }, F1 = g(ph), F2 = g(ph + 0.5), R0 = rig(s2), lean = (st.lean ?? 0) + 11, R = rig(s2, [breathW(st), leanW(2.25, 1.7, lean)]);
    const near = legSide(R0, who, "near", [H[0] + 0.02, H[1]], [F1.x, F1.y], F1.ang, { planted: F1.down }), far = legSide(R0, who, "far", H, [F2.x, F2.y], F2.ang, { planted: F2.down }), kx = Math.max(near.K[0], far.K[0]), kn = Math.min(near.K[0], far.K[0], near.A[0] * 0.55, far.A[0] * 0.55), lag = Math.sin(ph * TAU * 2 + 0.6) * 0.07;
    const coat = coatSide(R, st, { hem: 2.92 + lag * 0.5, hf: Math.max(0.42, kx + 0.16), hb: Math.min(-0.62, kn - 0.32) - lag, mf: Math.max(0.36, kx * 0.78 + 0.2), mb: Math.min(-0.46, kn * 0.5 - 0.3), hd: 0.02 - lag * 0.4 }), sw = Math.sin((ph + 0.04) * TAU), S = [-0.02, 0.98], N = swingArm(S, -8 - 46 * sw, 88 + 12 * sw), Fa = swingArm([0.06, 0.96], -8 + 46 * sw, 88 - 12 * sw), aA = (A) => Math.atan2(A.W[1] - A.El[1], A.W[0] - A.El[0]) / D;
    const nr = armOf(R, who, "near", { S, ...N, pose: "fist", side: 1, bend: -1 }, st.near, st), fr = armOf(R, who, "far", { S: [0.06, 0.96], ...Fa, pose: "fist", side: 1, bend: -1 }, st.far, st);
    return { ...pack(R, far.svg + fr.arm + fr.under + fr.over, near.svg + coat + neck(R, who, st, 0.02) + collarSide(R), { arm: "", under: "", over: "", at: fr.at, miss: fr.miss }, nr, { ...baseAt(R, st, { yaw: 70 }), hip: R0.T(H), soles: st.y + FLOOR * st.k }), };
  },
  hugSide(who, st, rear = 0) {
    // she STANDS: the balls of both feet on the ground (st.ground: screen y of the snow under her, else 4.2 k below the head), heels up by toes 0..1; the ground stays while the body bobs. kick: the near shin swings back and up from the knee, the thigh stays
    const toe = clamp(st.toes ?? 1), lean = (st.lean ?? 0) + 6, R = rig(st, [breathW(st), leanW(2.5, 2.0, lean), swayW(2.0, 1.2, st)]), R0 = rig(st), hx = -0.18, kick = clamp(st.kick ?? 0), G = st.ground ? (st.ground - st.y) / st.k : 4.2, up = 34 * toe, bl = turn(BALL, up), L = [1.03, 0.98], on = (x) => [x - bl[0], G - bl[1]], HN = [hx, 2.08], HF = [hx + 0.04, 2.08];
    const n0 = ik(HN, on(-0.42), ...L), a0 = Math.atan2(n0.A[1] - n0.K[1], n0.A[0] - n0.K[0]) / D, a1 = lerp(a0, 157, kick), A1 = [n0.K[0] + Math.cos(a1 * D) * L[1], n0.K[1] + Math.sin(a1 * D) * L[1]], fAng = lerp(up, a1 - 90 + 16, clamp(kick * 1.6));
    const near = legKA(R0, who, "near", HN, n0.K, A1, fAng, { planted: !kick, toe: lerp(0, fAng, clamp(kick * 5)) }), far = legSide(R0, who, "far", HF, on(-0.02), up, { planted: true, l: L, toe: 0 });
    const sh = rig(st, [([x, y]) => [x - 0.18 * ss(0.6, 2.2, y), y], ...[breathW(st), leanW(2.5, 2.0, lean), swayW(2.0, 1.2, st)]]), ar = st.around ?? sh.T([1.05, 0.95]), kn = clamp(st.knock ?? 0); let nw = st.near ?? { grip: [ar[0], ar[1] + 0.06 * st.k], pose: "flat", side: 1, ang: R.f > 0 ? 24 : 156 }; if (kn > 0 && st.knockAt) nw = { grip: l2(ar, st.knockAt, ease(kn)), pose: "flat", to2: "knock", u: ease(kn), side: 1, bend: 1, ang: lerp(R.f > 0 ? 24 : 156, 90 - 80 * R.f, ease(kn)) };
    const S = [0.0 + rear * 0.02, 0.98], na = armOf(sh, who, "near", { S, W: [0.95, 0.9], bend: 1, side: 1, pose: "flat" }, { bend: 1, top: true, ...nw }, st), fa = armOf(sh, who, "far", { S: [0.14, 0.95], W: [0.95, 0.8], bend: -1, side: 1, pose: "flat" }, st.far ?? { grip: [ar[0] - 0.04 * st.k * R.f, ar[1] - 0.24 * st.k], ang: R.f > 0 ? 10 : 170, pose: "flat" }, st);
    return pack(sh, "", far.svg + near.svg + coatSide(sh, st, { rear, hem: HEM - 0.08, hf: 0.42 }) + neck(sh, who, st, rear ? -0.02 : 0.02) + collarSide(sh), fa, na, { ...baseAt(sh, st, { yaw: 80 }), hip: R0.T([hx, 2.16]), soles: R0.T([0, G])[1], balls: [R0.T([-0.42, G]).slice(0, 2), R0.T([-0.02, G]).slice(0, 2)] }, { farBack: true, S: [S, [0.14, 0.95]] });
  },
  hugOut(who, st) { return P.hugSide(who, st, 1); },
  hugClose(who, st) {
    const R = rig(st, [breathW(st), leanW(2.8, 2.2, (st.lean ?? 0) + 5)]), ar = st.around ?? R.T([1.15, 1.35]), L = [[-0.15, 0.56], [-0.33, 0.68], [-0.5, 0.82], [-0.56, 1.05], [-0.52, 1.5], [-0.54, 2.8, 1], [0.62, 2.8, 1], [0.6, 1.5], [0.56, 1.05], [0.42, 0.8], [0.15, 0.58]];
    const torso = form(R, L, M.coat, M.coatD, R.flat([[-0.9, 0.7], [-0.36, 0.85], [-0.34, 1.6], [-0.36, 2.9], [-0.9, 2.9]], M.coatD, 0.7) + R.line([[-0.28, 1.3], [-0.3, 1.8], [-0.28, 2.3]], 0.5, { col: foldC() }) + R.line([[-0.44, 0.95], [-0.42, 1.3]], 0.8, { col: M.coatL, op: 0.7 })) + neck(R, who, st, 0.03) + coatCollar(R);
    const near = armOf(R, who, "near", { S: [-0.4, 1.0], W: [0.9, 1.4], bend: 1, side: 1, pose: "flat" }, { bend: 1, top: true, ang: R.f > 0 ? -8 : 188, pose: "flat", ...(st.near ?? { grip: ar }) }, st), far = armOf(R, who, "far", { S: [0.3, 1.0], W: [1, 1.1] }, { hide: true, ...(st.far ?? {}) }, st);
    return pack(R, "", torso, far, near, baseAt(R, st, { yaw: 30 }), { seam: true });
  },
  sitStep(who, st) {
    st = { wear: "knit", ...st }; const R = rig(st, [breathW(st), leanW(2.2, 1.6, (st.lean ?? 0) - 3)]), R0 = rig(st), inv = (p) => [(p[0] - st.x) / st.k * R0.f, (p[1] - st.y) / st.k], tr = (st.flinch ?? 0) * 0.03, ft = st.foot ? inv(st.foot) : [1.22, 2.3], An = [ft[0] - 0.1, ft[1] - 0.14 - tr], K = [clamp(An[0] - 0.8, 0.32, 0.7), Math.min(1.98, An[1] - 0.24)], F0 = [0.42, 3.3];
    // the far foot stands on the step below; the near lower leg lies out to Grandma
    const dir = Math.atan2(An[1] - K[1], An[0] - K[0]), c = Math.cos(dir), s = Math.sin(dir), sk = skin(who), leg = (u, v) => { const p = l2(K, An, u); return [p[0] - s * v, p[1] + c * v]; };
    const farLeg = tights(R0, [[0.36, 2.2], [0.46, 2.7], [0.44, 3.3]], [0.16, 0.14, 0.12]) + sockFront(R0, [0.45, 3.36], { tw: 0.35, s: 0.95 });
    const FT = ([x, y, q]) => { const a = dir - 0.95, X = Math.cos(a), Y = Math.sin(a); return [An[0] + x * X - y * Y, An[1] + x * Y + y * X, q]; };   // the foot points up and out
    const foot = form(R0, [[-0.12, -0.12], [-0.05, 0.13], [0.06, 0.17], [0.24, 0.13], [0.4, 0.1], [0.45, 0.03], [0.4, -0.05], [0.22, -0.09], [0.08, -0.16]].map(FT), sk.f, sk.s, R0.line([[0.38, 0.03], [0.43, 0.02]].map(FT), 0.4, { col: sk.s }), { sh: 0.035 }), shin = form(R0, [leg(-0.1, -0.17), leg(0.35, -0.165), leg(0.75, -0.115), leg(1.02, -0.1), leg(1.06, 0.1), leg(0.75, 0.13), leg(0.35, 0.18), leg(-0.1, 0.17)], sk.f, sk.s), cuff = form(R0, [leg(0.1, -0.19), leg(0.24, -0.2), leg(0.32, -0.17), leg(0.33, 0.16), leg(0.25, 0.21), leg(0.1, 0.2)], M.tights, M.tightsD, [0.16, 0.23].map((u) => R0.line([leg(u, -0.2), leg(u + 0.03, 0), leg(u, 0.2)], 0.5, { col: mix(M.tightsD, E.ink, 0.4) })).join(""));
    const sock = st.sock === false ? "" : form(R0, [[-0.13, 0.02], [-0.06, 0.15], [0.06, 0.19], [0.24, 0.155], [0.42, 0.12], [0.48, 0.03], [0.42, -0.075], [0.24, -0.12], [0.1, -0.17], [-0.03, -0.1]].map(FT), M.sock, M.sockD, R0.line([[0.12, -0.1], [0.17, 0.0], [0.16, 0.1]].map(FT), 0.45, { col: mix(M.sockD, E.ink, 0.3) }) + R0.line([[0.26, -0.08], [0.3, 0.02]].map(FT), 0.4, { col: mix(M.sockD, E.ink, 0.3) }), { sh: 0.035 }) + [[0.05, 0.02], [0, 0]].map(([d, e]) => form(R0, [[-0.17, -0.02], [-0.13, 0.08], [-0.02, 0.09], [0.1, -0.02], [0.17, -0.15], [0.13, -0.22], [0.05, -0.2], [-0.04, -0.09], [-0.13, -0.08]].map(([x, y, q]) => [x + d, y + e, q]).map(FT), M.sock, M.sockD, "", { sh: 0.025 })).join("");
    logL(R0, who, "near", [0, 2.15], K, An, [An[0] + 0.3, An[1] - 0.3], { fore: 0.6, planted: false, drop: 0.1, heel: -0.05 });
    const skirt = skirtF(R0, [[-0.42, 2.02], [-0.5, 2.3], [-0.55, 2.62, 1], [0.0, 2.74], [0.3, 2.84, 1], [0.6, 2.66, 1], [K[0] + 0.17, K[1] + 0.52], [K[0] + 0.33, K[1] + 0.3], [K[0] + 0.36, K[1] + 0.06], [K[0] + 0.2, K[1] - 0.16], [0.36, 1.86], [0.1, 1.94]], [[[0.02, 2.2], [0.0, 2.5], [-0.05, 2.75]], [[0.3, 2.15], [0.3, 2.5], [0.26, 2.85]], [[K[0] + 0.28, K[1] + 0.32], [K[0] + 0.12, K[1] + 0.34], [K[0] - 0.02, K[1] + 0.26]], [[K[0] + 0.1, K[1] + 0.4], [0.5, 2.44], [0.5, 2.7]]]);
    const near = armOf(R, who, "near", { S: [-0.36, 0.95], W: [-0.42, 2.08], El: [-0.62, 1.55], bend: 1, side: 1, pose: "flat", ang: 70 }, st.near, st), far = armOf(R, who, "far", { S: [0.38, 0.95], W: [0.36, 1.9], El: [0.56, 1.5], bend: -1, side: 1, pose: "lay", ang: 160 }, st.far, st);
    return pack(R, farLeg, foot + shin + cuff + sock + knitTop(R, { bot: 2.12 }) + skirt + neck(R, who, st), far, near, { ...baseAt(R, st, { yaw: 30 }), ankle: { x: R0.T(l2(K, An, 0.7))[0], y: R0.T(l2(K, An, 0.7))[1], k: st.k, ang: Math.atan2(s, c * R0.f) / D }, foot: R0.T(FT([0.1, 0.05])).slice(0, 2), heel: R0.T(FT([-0.05, 0.12])).slice(0, 2) }, { seam: "knit", collar: whiteCollar(R, 0.05) });
  },
  door(who, st) {
    st = { wear: "knit", ...st }; const tn = (st.turn ?? 0) >= 0.5, sl = ease(st.slide ?? 0), s2 = { ...st, y: st.y + sl * 0.55 * st.k }, R = rig(s2, [breathW(st), leanW(2.6, 2.0, st.lean ?? 0), swayW(2.2, 1.2, st)]), R0 = rig(st), b = 2.1, wd = 0.1 * sl;
    const skirt = skirtF(R, [[-0.39, 2.0], [-0.5 - wd, 2.6], [-0.6 - wd, 3.35 - sl * 0.3, 1], [0, 3.42 - sl * 0.3], [0.6 + wd, 3.35 - sl * 0.3, 1], [0.5 + wd, 2.6], [0.39, 2.0]], [[-0.24, -0.34], [-0.08, -0.12], [0.06, 0.1], [0.22, 0.32]].map(([a, c]) => [[a, 2.15], [lerp(a, c, 0.5), 2.7], [c, 3.42 - sl * 0.3]]));
    const legs = [-1, 1].map((sd) => { const A = [sd * (0.19 + 0.05 * sl), 3.86]; logL(R0, who, sd < 0 ? "L" : "R", [sd * 0.17, 2.1 + sl * 0.55], [sd * 0.22, 3.05 + sl * 0.3], [A[0], A[1]], [A[0], 4.3], { drop: 0.3 }); return tights(R0, [[sd * 0.2, 2.9 + sl * 0.4], [sd * 0.21, 3.4], A], [0.15, 0.135, 0.115]) + (tn ? sockFront(R0, A, { tw: sd * 0.25, s: 0.95 }) : sockFront(R0, A, { s: 0.88 })); }).join("");
    if (!tn) {
      const near = armOf(R, who, "near", { S: [-0.42, 0.96], W: [-0.5, 1.55], El: [-0.72, 1.5], bend: -1, side: -1, pose: "flat", ang: -80 }, st.near, st), far = armOf(R, who, "far", { S: [0.42, 0.96], W: [0.42, 1.2], bend: -1, side: 1, pose: "pinch" }, st.far ?? { grip: st.bolt ?? R.T([0.7, 1.03]), pose: "pinch", side: -1 }, st);
      const back = form(R, [[-0.16, 0.52], [-0.3, 0.64], [-0.34, 0.86], [0, 0.98], [0.34, 0.86], [0.3, 0.64], [0.16, 0.52], [0, 0.58]], M.sock, M.sockD, "", { sh: 0.03 });
      return { ...pack(R, "", legs + skirt + knitTop(R, { bot: b }) + neck(R, who, st) + back, { ...far, arm: "", under: "", over: "", top: false }, { ...near, arm: "", under: "", over: "" }, { ...baseAt(R, st), ankleL: R0.T([-0.19, 3.72]) }), back: far.under + far.over + far.arm + near.under + near.over + near.arm, hands: "" };
    }
    const press = (sd) => ({ S: [sd * 0.42, 0.96], W: [sd * 0.62, 2.02], El: [sd * 0.74, 1.5], bend: -sd, side: sd < 0 ? -1 : 1, pose: "flat", ang: sd < 0 ? 105 : 75 }), near = armOf(R, who, "near", press(-1), st.near, st), far = armOf(R, who, "far", press(1), st.far, st);
    return pack(R, "", legs + skirt + knitTop(R, { bot: b }) + neck(R, who, st), far, near, { ...baseAt(R, st), ankleL: R0.T([-0.19, 3.72]).slice(0, 2), ankleR: R0.T([0.19, 3.72]).slice(0, 2) }, { seam: "knit", collar: whiteCollar(R) });
  },
  table(who, st) {
    st = { wear: "knit", ...st }; const act = st.act ?? "rest", u = ease(st.actU ?? (act === "rest" ? 0 : 1)), push = act === "push" ? u : 0, R = rig(st, [breathW(st), ([x, y]) => [x + 0.06 * ss(0.7, 1.4, y) * (1 - push), y], leanW(2.3, 1.7, (st.lean ?? 3) - push * 16)]);
    const nd = { S: [-0.4, 0.96], W: [-0.06, 1.38], bend: -1, side: 1, pose: "lay", ang: -4 }, fd = { S: [0.42, 0.95], W: [0.5, 1.34], bend: -1, side: -1, pose: "lay", ang: 176 }; let nr = st.near, fr = st.far;
    if (!nr && u > 0) { if (act === "quilt") nr = { wrist: l2(R.T(nd.W), R.T([-0.12, 1.1]), u), pose: "lay", to2: "fist", u, ang: undefined, bend: -1 }; if (act === "wipe") nr = { touch: { id: who }, grip: l2(R.T([0.1, 1.3]), R.T([-0.12, 0.2]), u), pose: "rest", to2: "fist", u, bend: -1, top: true, ang: R.f > 0 ? lerp(-4, -66, u) : 180 - lerp(-4, -66, u) }; if (act === "push") nr = { wrist: l2(R.T(nd.W), R.T([-0.85, 2.0]), u), pose: "lay", to2: "flat", u, bend: 1 }; }
    if (!fr && u > 0) { if (act === "quilt") fr = { wrist: l2(R.T(fd.W), R.T([0.3, 1.12]), u), pose: "lay", to2: "fist", u, bend: -1, side: -1 }; if (act === "push") fr = { wrist: l2(R.T(fd.W), R.T([0.86, 1.3]), u), pose: "lay", to2: "stop", u, bend: -1, side: -1 }; }
    const near = armOf(R, who, "near", nd, nr, st), far = armOf(R, who, "far", fd, fr, st);
    return pack(R, "", knitTop(R, { bot: 2.5 }) + neck(R, who, st), far, near, { ...baseAt(R, st, { yaw: 35 }), arms: { l: R.T(nd.S), r: R.T(fd.S), cap: seam(R, -1, { cloth: KNIT() }) + seam(R, 1, { cloth: KNIT() }) } }, { seam: "knit", collar: whiteCollar(R, 0.06) });   // at.arms: for legend-tt-table.mjs, which draws the arms itself (near, far: { hide: true })
  },
  wall(who, st) {
    st = { wear: "knit", ...st }; const pu = ease(st.push ?? 0), R = rig(st, [breathW(st), leanW(2.5, 1.9, (st.lean ?? 0) - 2)]), R0 = rig(st), tr = Math.sin((st.t ?? 0) * 23) * 0.004 * (st.shake ?? 0);
    const aL = st.ankle ? [(st.ankle[0] - st.x) / st.k * R0.f, (st.ankle[1] - st.y) / st.k] : [-0.07, 3.42], aR = [aL[0] + 0.46, aL[1] + 0.1 + pu * 0.1], kL = [-0.3 + tr, 1.76 + pu * 0.25], kR = [0.3 + tr, 1.74 + pu * 0.4];
    const leg = (K, A, nm, tw) => { logL(R0, who, nm, [K[0] * 0.5, 2.5], K, A, [A[0] + tw * 0.2, A[1] + 0.5], { fore: 0.6, drop: 0.3 }); const s = l2(K, A, 0.5); return tights(R0, [[K[0], K[1] + 0.12], [lerp(K[0], A[0], 0.25), lerp(K[1], A[1], 0.3)], s, [A[0], A[1]]], [0.215, 0.2, 0.18, 0.13]) + sockFront(R0, [A[0], A[1] + 0.26], { tw, s: 1.1 }); };
    // the skirt lies over both knees and falls between them and beside the shins
    const seat = skirtF(R0, [[-0.42, 1.95], [-0.62, 2.35], [-0.78, 2.85], [-0.74, 3.12], [0, 3.2], [0.74, 3.12], [0.78, 2.85], [0.62, 2.35], [0.42, 1.95]], [[[-0.1, 2.5], [-0.12, 2.9], [-0.1, 3.2]], [[0.1, 2.5], [0.1, 2.9], [0.12, 3.2]]]);
    const over = (K, sd) => skirtF(R0, [[K[0] - 0.24, K[1] + 0.16], [K[0] - 0.17, K[1] - 0.08], [K[0], K[1] - 0.16], [K[0] + 0.17, K[1] - 0.08], [K[0] + 0.25, K[1] + 0.16], [K[0] + 0.24 + (sd < 0 ? 0.06 : 0), K[1] + 0.52], [K[0] + 0.2 + (sd < 0 ? 0.06 : 0.02), K[1] + 0.86, 1], [K[0] + 0.03, K[1] + 0.94], [K[0] - 0.2 - (sd > 0 ? 0.04 : 0), K[1] + 0.84, 1], [K[0] - 0.26, K[1] + 0.5]], [[[K[0] - 0.08, K[1] + 0.3], [K[0] - 0.1, K[1] + 0.6], [K[0] - 0.08, K[1] + 0.92]], [[K[0] + 0.1, K[1] + 0.34], [K[0] + 0.12, K[1] + 0.65], [K[0] + 0.12, K[1] + 0.92]], [[K[0] - 0.1, K[1]], [K[0], K[1] - 0.06], [K[0] + 0.1, K[1] - 0.02]]]);
    const lap = R0.flat([[kL[0], kL[1] - 0.02], [0, kL[1] + 0.12], [kR[0], kR[1] - 0.02], [kR[0], kR[1] + 0.66], [0, kR[1] + 0.8], [kL[0], kL[1] + 0.66]], SK.s), legs = leg(kR, aR, "R", 0.5) + leg(kL, aL, "L", -0.35) + lap + over(kR, 1) + over(kL, -1), near = armOf(R, who, "near", { S: [-0.42, 0.97], W: [-0.1, 2.12], El: [-0.74, 1.8], bend: -1, side: 1, pose: "lay", ang: 14 }, st.near, st), far = armOf(R, who, "far", { S: [0.42, 0.97], W: [0.16, 2.3], El: [0.76, 1.85], bend: 1, side: -1, pose: "lay", ang: 172 }, st.far, st);
    const pk = pack(R, "", seat + knitTop(R, { bot: 2.3 }) + neck(R, who, st) + legs, far, near, { ...baseAt(R, st, { yaw: 15 }), ankleL: R0.T(aL).slice(0, 2), ankleR: R0.T(aR).slice(0, 2), ankle: { x: R0.T(aL)[0], y: R0.T(aL)[1], k: st.k, ang: Math.atan2(aL[1] - kL[1], (aL[0] - kL[0]) * R0.f) / D } }, { seam: "knit", collar: whiteCollar(R, 0.03) });
    return pk;
  },
};
// a pose's own lean moves the head: shifted back, so x, y stays the head centre at rest (dx, dy in hh, measured)
const REST = { hugSide: [0.261, 0.014], hugOut: [0.261, 0.014], hugClose: [0.244, 0.011], sitStep: [-0.115, 0.003], table: [0.12, 0.003], wall: [-0.087, 0.002], run: [-0.341, 0.039], runSide: [0.429, -0.004] };
export const homed = (d, st) => d ? { ...st, x: st.x - d[0] * st.k * (st.flip ? -1 : 1), y: st.y - d[1] * st.k } : st;
export function girlBody(who, pose, st) { if (!P[pose]) throw new Error(`tt-girls: no pose "${pose}" (have ${Object.keys(P).join(", ")})`); return P[pose](who, homed(REST[pose], { t: 0, seed: who === "hana" ? 2 : 1, ...st })); }
// where the neck is, without drawing (the scarf wants it before the hands can follow the scarf): const nk = neckAt("mika", "table", st), sc = scarf("across", { b: nk, ... }), b = girlBody("mika", "table", { ...st, near: { grip: sc.at.hand } })
export function neckAt(who, pose, st) { const g = globalThis, keep = [g.__ARMLOG, g.__HANDLOG, g.__LEGLOG]; g.__ARMLOG = g.__HANDLOG = g.__LEGLOG = undefined; try { return girlBody(who, pose, st).at.neck; } finally { [g.__ARMLOG, g.__HANDLOG, g.__LEGLOG] = keep; } }
// both standing, arms round each other: the mitten comes round the friend's far sleeve
export function girlsPair(o) {
  const m = { t: 0, ...o.mika }, h = { t: 0, ...o.hana }, left = m.x <= h.x, L = left ? ["mika", m] : ["hana", h], Rr = left ? ["hana", h] : ["mika", m];
  const A = girlBody(L[0], "pair", { lean: 2, ...L[1], x: L[1].x - Math.sin((L[1].lean ?? 2) * D) * 3 * L[1].k, far: { hide: true, ...L[1].far } }), B = girlBody(Rr[0], "pair", { lean: -2, ...Rr[1], x: Rr[1].x - Math.sin((Rr[1].lean ?? -2) * D) * 3 * Rr[1].k, near: { hide: true, ...Rr[1].near } });
  // inner arms go behind the friend's back, the mitten lies on her outer upper arm
  const reach = (who, st, T, sd) => { const k = st.k, x = T.x + sd * 0.7 * T.k, y = T.y + 1.42 * T.k, col = who === "mika" || (st.stage ?? 1) <= 1, id = TT.uid("p"), H = hand("holdFront", { x: x + sd * 0.02 * k, y, k, who, ang: sd > 0 ? 180 - 8 : 8, side: sd > 0 ? -1 : 1, glove: col, stage: st.stage, stub: { len: 0.02 * k, hw: () => 0.09 * k }, owner: `${who}.${sd > 0 ? "far" : "near"}`, cover: "behind the friend's back", arm: true }); return { at: H.at, svg: `<clipPath id="${id}"><path d="M${f1(x)} ${f1(y - k)}V${f1(y + k)}H${f1(x - sd * k)}V${f1(y - k)}Z"/></clipPath><g clip-path="url(#${id})">${H.over}</g>` + taperLine([[x, y - 0.19 * k], [x + sd * 0.012 * k, y], [x, y + 0.17 * k]], lineW(k) * 1.1, { a: 0.1, b: 0.1 }) }; };
  const a = reach(L[0], L[1], Rr[1], 1), b = reach(Rr[0], Rr[1], L[1], -1); A.at.handR = a.at.palm; B.at.handL = b.at.palm;
  return { back: A.back + B.back, front: B.front + A.front + a.svg + b.svg, hands: A.hands + B.hands, at: { [L[0]]: A.at, [Rr[0]]: B.at } };
}

// ---------- UNDER the table: two thick wool socks, soles toward us (key-I5). x, y = the LEFT foot's ankle; k px per hh of the plan (640)
export function feet(o) {
  const k = o.k ?? 640, t = o.t ?? 0, pull = ease(o.pull ?? 0), pr = ease(o.press ?? 0), tw = o.twitch ?? [0, 0], lt = o.light ?? 1, x = o.x ?? 214, y = o.y ?? 1330, rt = o.right ?? [x + 0.44 * k, y - 0.12 * k], bre = Math.sin(t * 1.7) * 0.004 * k; let svg = ""; const at = {};
  const one = (A, sd, w, nm) => {
    const st = { x: A[0] - pull * 0.55 * k, y: A[1] + pull * 0.1 * k + bre * sd, k, light: lt, rim: o.rim }, a = w * 7 * D + (sd < 0 ? pr * 5 : -pr * 9) * D, c = Math.cos(a), s = Math.sin(a), R = rig(st, [([X, Y]) => { const u = ss(-0.1, 0.25, Y), px = X * c - Y * s, py = X * s + Y * c; return [lerp(X, px, u), lerp(Y, py, u)]; }]), W = 0.92;
    const L = (pts) => pts.map(([X, Y, q]) => [X * W, Y, q]), leg = form(R, L([[-0.44, -2.6], [-0.34, -1.5], [-0.23, -0.9], [-0.155, -0.2], [-0.15, 0.1], [0.15, 0.1], [0.155, -0.2], [0.13, -0.8], [0.12, -1.5], [0.11, -2.6]]).map(([X, Y]) => [X - 0.02 + (Y < -0.2 ? (Y + 0.2) * 0.16 : 0), Y]), M.tights, M.tightsD, R.line([[0.09, -1.3], [0.1, -0.7], [0.12, -0.15]].map(([X, Y]) => [X + (Y + 0.2) * 0.16, Y]), 0.9, { col: mix(M.tights, E.rimWarm, 0.5), op: 0.8 }));
    const sock = form(R, L([[-0.16, 0.0], [-0.165, 0.16], [-0.185, 0.32], [-0.215, 0.47], [-0.2, 0.62], [-0.11, 0.715], [0.03, 0.735], [0.18, 0.7], [0.295, 0.6], [0.31, 0.47], [0.25, 0.35], [0.175, 0.2], [0.16, 0.0]]), M.sock, M.sockD, R.flat(L([[-0.12, 0.6], [0.04, 0.53], [0.2, 0.52], [0.3, 0.55], [0.34, 0.8], [-0.2, 0.8]]), M.sockD, 0.62) + R.flat(L([[0.13, 0.05], [0.14, 0.22], [0.2, 0.38], [0.3, 0.5], [0.4, 0.3], [0.3, 0]]), M.sockD, 0.35) + R.line(L([[-0.1, 0.26], [-0.02, 0.32], [0.1, 0.31]]), 0.5, { col: mix(M.sockD, E.ink, 0.25) }) + R.line(L([[-0.13, 0.17], [-0.04, 0.21], [0.05, 0.2]]), 0.42, { col: mix(M.sockD, E.ink, 0.25) }) + R.line(L([[-0.13, 0.36], [-0.155, 0.5], [-0.12, 0.6]]), 1.1, { col: M.sockL }));
    const cuff = form(R, L([[-0.185, -0.13], [-0.06, -0.165], [0.08, -0.165], [0.185, -0.12], [0.2, 0.0], [0.175, 0.075], [0.04, 0.05], [-0.08, 0.055], [-0.18, 0.09], [-0.205, -0.02]]), M.sock, M.sockD, [-0.13, -0.075, -0.02, 0.035, 0.09, 0.14].map((X) => R.line(L([[X, -0.13], [X * 1.05, 0.03]]), 0.5, { col: mix(M.sockD, E.ink, 0.15) })).join(""), { sh: 0.035 });
    svg += leg + sock + cuff; at["ankle" + nm] = { x: R.T([0, 0.17])[0], y: R.T([0, 0.17])[1], k, ang: 90 + a / D }; at["toe" + nm] = R.T([0.05, 0.68]).slice(0, 2);
  };
  one(rt, 1, tw[1] ?? 0, "R"); one([x, y], -1, tw[0] ?? 0, "L"); return { svg, at };
}
// ---------- ANKLE (6): one leg, very close: hem, tights, fur edge, boot
export function ankle(who, o) {
  const k = o.k ?? 780, st = { x: o.x, y: o.y, k, light: o.light ?? 1, rim: o.rim }, a = ((o.ang ?? 0) + (o.twitch ?? 0) * 4) * D, c = Math.cos(a), s = Math.sin(a), f = who === "hana" ? 1 : -1, R = rig(st, [([x, y]) => { const u = 1 - ss(0.35, 0.8, y); return [x + (x * c - y * s - x) * u, y + (x * s + y * c - y) * u]; }]);
  const T = (L) => L.map(([x, y, q]) => [x * f, y, q]);
  const boot = form(R, T([[-0.135, 0.2], [-0.13, 0.42], [-0.15, 0.62], [-0.165, 0.74], [-0.16, 0.86, 1], [0.34, 0.86, 1], [0.375, 0.78], [0.33, 0.66], [0.21, 0.58], [0.15, 0.46], [0.14, 0.2]]), M.boot, M.bootD, R.line(T([[-0.17, 0.79], [0.1, 0.8], [0.38, 0.785]]), 0.7, { a: 0, b: 0 }) + R.line(T([[0.04, 0.34], [0.05, 0.5], [0.13, 0.62], [0.25, 0.68]]), 1.3, { col: M.bootL, a: 0.3, b: 0.3 }) + R.line(T([[-0.11, 0.56], [-0.02, 0.6], [0.06, 0.57]]), 0.55, { col: mix(M.bootD, E.ink, 0.4) }) + R.line(T([[0.1, 0.5], [0.0, 0.53]]), 0.5, { col: mix(M.bootD, E.ink, 0.4) }) + R.flat(T([[-0.2, 0.84], [-0.1, 0.8], [0.06, 0.835], [0.2, 0.81], [0.4, 0.84], [0.4, 0.95], [-0.2, 0.95]]), M.snow, 0.95));
  const N = 11, fz = [...Array.from({ length: N }, (_, i) => { const u = i / (N - 1); return [lerp(-0.18, 0.18, u), 0.1 - 0.022 * Math.sin(Math.PI * u) - 0.018 * (i % 2) * (0.5 + hash(i * 3.1))]; }), [0.205, 0.17], ...Array.from({ length: N }, (_, i) => { const u = 1 - i / (N - 1); return [lerp(-0.18, 0.18, u), 0.275 + 0.022 * Math.sin(Math.PI * u) + 0.022 * (i % 2) * (0.5 + hash(i * 5.3))]; }), [-0.205, 0.17]];
  const fur = form(R, fz, M.fur, mix(M.fur, M.bootD, 0.4), Array.from({ length: 7 }, (_, i) => R.line([[-0.14 + i * 0.046, 0.14 + 0.02 * hash(i)], [-0.135 + i * 0.047, 0.23 + 0.03 * hash(i * 3)]], 0.55, { col: mix(M.fur, M.bootD, 0.5) })).join(""), { sh: 0.035 });
  const leg = form(R, [[-0.2, -1.6], [-0.175, -0.7], [-0.135, -0.1], [-0.125, 0.2], [0.125, 0.2], [0.135, -0.1], [0.175, -0.7], [0.2, -1.6]], M.tights, M.tightsD, Array.from({ length: 5 }, (_, i) => R.line([[-0.1 + i * 0.055, -1.5], [-0.09 + i * 0.048, -0.6], [-0.075 + i * 0.04, 0.12]], 0.4, { col: mix(M.tightsD, E.ink, 0.2), op: 0.7 })).join("") + R.line([[0.1 * R.lt, -1.2], [0.09 * R.lt, -0.5], [0.075 * R.lt, 0.05]], 1.1, { col: mix(M.tights, M.coatL, 0.5), op: 0.7 }) + R.line([[-0.13, 0.06], [-0.03, 0.09], [0.08, 0.06]], 0.5, { col: mix(M.tightsD, E.ink, 0.5) }));
  const at = (p) => R.T(p).slice(0, 2); logLeg({ owner: who + ".close", fig: who, hip: at([0, -1.9]), knee: at([0, -0.9]), ankle: at([0, 0.55]), heel: at([-0.15 * f, 0.84]), toe: at([0.35 * f, 0.84]), k: 1, headH: k, fwd: [f, 0], fore: 0.9, planted: true, pelvis: at([0, -1.9]), edge: true });
  return { svg: leg + boot + fur, at: { ankle: { x: o.x, y: o.y, k, ang: 90 + (o.ang ?? 0) }, boot: at([0, 0.45]), top: at([0, -1.5]) } };
}
