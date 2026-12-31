// The Adze: the three people (boy, little sister, mother), PORTED from the Erlking rig (legend-erlking-people.mjs, EP): the same projected 3D skeleton (figure space,
// yaw / pitch / twist / bend / side, arms solved by 2D IK to targets, legs FK), painted shapes (flat fill + ONE hand-cut shade crescent + tone patches + swelling ink + a
// painted rim light), almond-eye faces, simple mitten hands, cloth folds. Prefix AP. New cast, new clothes: Spec storyboards/series/legend/adze/DESIGN-PEOPLE.md; faces,
// hair puffs, shirt / dress / wrap from Sol's refs (ref/adze-look-3 / -4 / -5). Colours: LK.M only (legend-adze-look.mjs) after LK.mood(threat), set by the board.
// Deterministic: hash() seeds only (time comes in as t). Horse / riding / father code of the Erlking lib is not ported.
//
// USAGE
//   import * as AP from "./legend-adze-people.mjs";        AP.resetIds() once per frame (after LK.mood(...));
//   const bo = AP.boy({ light, t });  const si = AP.sister({ light, t, skinCool: 0..1, mark: 0|1 });  const mo = AP.mother({ light, t });   // ch = { name, prop, o }
//   svg = AP.drawFigure(ch, pose, at)       at = { x, y, u, k, yaw, rot, owner, on }: x, y = the origin in px (standing: the ground point under the figure; lying poses: the
//        soles, the body lies on the horizontal line through y), u = px per u (1 u = 1 cm; boy 135 u, sister 106, mother 165) OR k = px per head height, yaw deg (0 = faces the
//        camera, +90 = faces screen-right, 180 = back), rot = deg the whole figure turns on screen (lying: rot -90 = head to the left, face to camera; +90 head right), owner =
//        log name, on = floor surface id for the feet log.   pose = AP.pose(who, name, t, o) | AP.stand(t, o) | your own table (see EP header: root [X,Y,Z] u, pitch, bend, side,
//        twist, head { yaw, tilt, nod }, legs { L|R: { hip, knee, splay, foot } } deg, hands { L|R: { at [X,Y,Z] u figure space: where the GRIP lands | px [x,y] screen target
//        (aim at another figure's joint: AP.joints(...).Jp.shoulderL etc.) | pose "open"|"palm"|"grip"|"hold"|"point"|"pinch", ang, elbow 1|-1, holds, hide } }, expr, blink, talk, breath, t,
//        at: { yaw, rot } the staging hint the named pose carries (your `at` wins)).
//   o (factory): light "NIGHT"|"LAMP"|"TORCH"|"FIRE"|"GLOW"|"TRUE"|"FEED"|"DAWN"|"YARD"|"DOOR" (rim + tint colour of the state; the board sets LK.mood(LK.STATE[light]) itself),
//        lampSide +1|-1 (light on screen-right | left), skinCool 0..1 (skin greys toward M.ashT, lips lose warmth; sister 12 / 16 = 0.7), mark 0|1 (sister: the ONE red mark on the
//        neck), slip 0|1 (sister: the dress strap off the shoulder, default 1), t.
//   EXPR (pose.expr): { open 0..1 (lids), brow (-1 anger .. +1 fear/worry, inner ends up), smile, look, lookY, talk 0..1, part (mouth open 0..2), shut (lids closed, asleep), scream,
//        glint 0..1, tear } ; boy default brow .3 (he worries), sister default brow .1.
// POSES (AP.POSE_NAMES; AP.pose(who, name, t, o) -> pose; always alive: breath from t, blinks from t unless o.noBlink; o.expr merges into the expression)
//   boy: stand, lying_asleep, lying_eyes (eyes open lying), kneel_slam (kneeling, right hand flat on the jar's lid; AP.held kind "jar"), jar_up (standing, jar at eye level in both hands),
//        drag (behind her, forearms under her armpits: hands px = the sister's shoulders), wrists (sits back holding her wrists, sliding), brace (one foot braced, pulling), smash_wind /
//        smash (o.k 0..1 blends: the lamp raised behind, then smashed downward; AP.held kind "lamp"), sit_hold (sits on his heels holding her in his arms: hands px).
//   sister: stand, lying_asleep (on her side, a hand under the cheek), lying_finger (on her back, one finger straight up: hand "point"), lying_cool (head rolled back, mouth open; use
//        skinCool + mark), limp (reclined, being dragged), lying_back (flat on her back, wrists over her head), reach (eyes half open, hand flat out to his face: hands.R.px).
//   mother: stand, burst (in the doorway, torch high in the right hand: AP.held kind "torch", left hand on the jamb), wrap (kneeling, both arms round the children: hands px),
//        sweep (o.k 0 pull .. 1 lift: short broom in the right hand, basket on the left hip), door (3/4 back, basket on the left hip, right hand on the door edge), freeze (front, lit, mouth
//        parted, the held breath; the basket tips 5 deg).
// PROPS (placeholder boxes at DESIGN-SETS section 2 sizes, hung from the hand grip by contacts.mjs heldProp, logged): AP.held(ch, pose, at, { kind: "jar"|"lamp"|"broom"|"basket"|"torch",
//   hand: "R"|"L", flame 0..1, tip deg }) -> svg;  AP.prop(kind, x, y, k, o) draws one at its grip point (k px per u).  jar 13x20 (lid 15), lamp bowl 18x6 on a 6 u foot, broom 55, basket
//   30x14, torch 70 (flame 35). Grip rule: gripTarget is built in (hands.at puts the GRIP exactly on the point); heldProp hangs the prop from A.grip.
// ANCHORS: AP.joints(ch, pose, at) -> { J, Jp, R } (px joints: pelvis head neck chest waist shoulderL/R elbowL/R wristL/R gripL/R kneeL/R ankleL/R hipL/R), AP.anchors, AP.project, AP.faceAt(ch, pose, at)
//   -> { cheek, hair, top } px (where a hand on the face / head lands).
// LOGS: every arm logArm, every hand logHand, every head logHead (limbs.mjs), standing feet logFoot, held props logProp (contacts.mjs): armcheck / handcheck / contactcheck see them.
import * as LK from "./legend-adze-look.mjs";
import { headPath, talkMouth, resetIds as resetLegend } from "./legend.mjs";
import { logArm, logHand, logHead } from "./limbs.mjs";
import { heldProp, logFoot } from "./contacts.mjs";

const { M, INK, hash, mix, lerp } = LK;
const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, cl = (v, a, b) => Math.min(b, Math.max(a, v));
let UID = 0, IS = 1, CUR = { who: 'boy' };   // IS: ink scale of the figure being drawn (bodies 1.0 u, faces 0.8 u), pinned to 2.2 px (far) .. 8 px (close-up) on screen
const inkScale = (ku) => Math.min(4.5, Math.max(2.5, 0.4 * ku)) / ku;   // body outline = 0.4 u x px/u, clamped 2.5-4.5 px (Fable check 1 item 17); face lines are 60 % of it (FW)
const FW = () => 0.7 * IS;
const uid = (p) => `ap${p}${UID++}`;
export function resetIds() { UID = 0; resetLegend(); }
export const hashSeed = hash;
export { hash };
const eyeW = () => mix(M.netFold, M.blouse, 0.5);
const mouthIn = () => mix(M.skinBL, M.scarfT, 0.5);

// ---- figures (u = cm; Y up from the ground; torso levels [Y, half width, half depth, forward shift in profile])
const FIG = {
  boy: { hh: 27, rx: 10.8, ry: 13.5, chin: 1.0, ear: 2.7, headY: 119, shY: 101.5, shX: 14, hipY: 61, hipX: 5.5, thigh: 29, shin: 27, ankle: 5, foot: 21, ua: 25, fa: 23, hand: 16.1,
    torso: [[104, 14, 8, 0], [91, 14.8, 8.8, 1], [77, 13.6, 8.2, 0.5], [63, 13.4, 8, -0.5]], armW: [7.6, 6.4, 5], legW: [8.2, 6.6, 5.4], neckW: 6 },
  sister: { hh: 24, rx: 11, ry: 12, chin: 0.94, ear: 2.1, headY: 91.5, shY: 76.5, shX: 12, hipY: 44.5, hipX: 5, thigh: 21, shin: 19, ankle: 4.5, foot: 15.5, ua: 17, fa: 15, hand: 11.5,
    torso: [[79, 12, 7.5, 0], [68, 12.6, 8.4, 1], [56, 12.4, 8.4, 0.5], [47, 12.8, 8, -0.5]], armW: [6.4, 5.6, 4.6], legW: [6.8, 5.6, 4.6], neckW: 5.4 },
  mother: { hh: 25.8, rx: 10.2, ry: 12.9, chin: 1.05, ear: 2.2, headY: 152, shY: 132, shX: 14, hipY: 85, hipX: 8, thigh: 39, shin: 39, ankle: 7, foot: 22, ua: 29, fa: 25, hand: 18.4,
    torso: [[134, 15, 8.5, 0], [119, 15, 10, 1.5], [103, 11.5, 8.5, 0.5], [87, 16.5, 10.5, -1]], armW: [8, 6.8, 5.4], legW: [11, 9, 7], neckW: 7.2 },
};
export const SETS = Object.fromEntries(Object.entries(FIG).map(([k, v]) => [k, { ...v, head: v.headY / v.hh, H: { boy: 135, sister: 106, mother: 165 }[k] }]));
const UHH = { boy: 27, sister: 24, mother: 25.8 };
const SKIN = { boy: ["skinB", "skinBT"], sister: ["skinS", "skinST"], mother: ["skinM", "skinMT"] };

// ---- small 2D geometry (local u, y down)
// ---- small 2D geometry (local u, y down)
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, s) => [a[0] * s, a[1] * s], len = (a) => Math.hypot(a[0], a[1]);
const unit = (a) => { const m = len(a) || 1; return [a[0] / m, a[1] / m]; }, perp = (a) => [-a[1], a[0]], lp = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rot2 = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
const P = (p) => `${f(p[0] ?? p.x)},${f(p[1] ?? p.y)}`;
// closed Catmull-Rom -> cubic path through the points (organic, hand-cut)
function smooth(pts, closed = true, tk = 0.5) {
  const n = pts.length, g = (i) => { const q = pts[closed ? (i + n) % n : cl(i, 0, n - 1)]; return [q[0] ?? q.x, q[1] ?? q.y]; };
  let d = `M${P(g(0))}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); const c1 = add(p1, mul(sub(p2, p0), tk / 3)), c2 = sub(p2, mul(sub(p3, p1), tk / 3)); d += ` C${P(c1)} ${P(c2)} ${P(p2)}`; }
  return d + (closed ? " Z" : "");
}
const bbox = (pts) => { const xs = pts.map((p) => p[0] ?? p.x), ys = pts.map((p) => p[1] ?? p.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const wobP = (pts, seed, amp = 0.35, per = 7) => LK.wob(pts.map((p) => ({ x: p[0], y: p[1] })), seed, amp, per).map((p) => [p.x, p.y]);
const inkD = (d, w, seed, k = 0.22) => LK.ink(d, w, seed, k);
const line = (a, b, w, col, op = 1, cap = "round") => `<path d="M${P(a)} L${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="${cap}" fill="none" opacity="${op}"/>`;
const qline = (a, c, b, w, col, op = 1) => `<path d="M${P(a)} Q${P(c)} ${P(b)}" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" fill="none" opacity="${op}"/>`;

// THE PAINTED SHAPE: flat fill, one hand-cut shade crescent on the moon side (shape minus a copy shifted toward the lamp), tone patches, dabs,
// warm lamp light on the lamp side, a moon rim, swelling ink. L = light ctx { side: +1 lamp on screen-right, warm 0..1, rim 0..1 }.
function paint(pts, col, colS, L, o = {}) {
  const seed = o.seed ?? 1, w = o.wob === false ? pts : wobP(pts, seed, o.amp ?? 0.35, o.per ?? 7), d = smooth(w), b = bbox(w), bw = b[2] - b[0], bh = b[3] - b[1], id = uid("c");
  const sx = (o.shX ?? 0.2) * bw * L.side, sy = (o.shY ?? -0.07) * bh;
  let s = `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${colS}"/><g clip-path="url(#${id})">`;
  s += `<path d="${d}" fill="${col}" transform="translate(${f(sx)},${f(sy)})"/>`;
  if (o.tones !== false) s += LK.patches(b, o.tones ?? [mix(col, M.rimAmber, 0.18), mix(col, colS, 0.55), mix(col, M.backEdge, 0.16)], seed * 3 + 1, 3, o.pa ?? 0.28);
  if (o.dabs) s += LK.dabs(b, o.dabs, seed * 7 + 2, o.dabCols ?? [mix(col, colS, 0.6), mix(col, M.rimAmber, 0.25)], o.dabLen ?? Math.max(2, bw * 0.12), o.dabW ?? 0.9, 0.45);
  if (o.extra) s += o.extra;
  if (o.rim !== false) s += rimSvg(d, b, L, o);
  s += `</g>` + (o.ink === false ? "" : inkD(d, (o.inkW ?? 1) * IS, seed));
  return s;
}

// RIM LIGHT as flat strips on the light-facing edge (Fable check 1 item 1). GLOW / TRUE: lime strip 1.3-1.7 u (cloth alpha .6). FEED: red .5 on the sister's neck, jaw, near shoulder only (o.rimBox / o.feedOK),
// a 1 u red rim on the others. FIRE / TORCH / LAMP: 0.45 u amber rim on the lit edge, #3E3A70 on the back edge. Other states: the old moon rim on the far edge.
function rimSvg(d, b, L, o = {}) {
  const st = L.state, bw = b[2] - b[0], bh = b[3] - b[1], sd = L.side, skin = !!o.skin, k = skin ? 1 : 0.6;
  const edge = (col, w, a, frac, lit) => {
    const right = lit ? sd > 0 : sd < 0, x0 = right ? b[2] - bw * frac : b[0] - 2, rid = uid("r");
    let g = `<clipPath id="${rid}"><rect x="${f(x0)}" y="${f(b[1] - 2)}" width="${f(bw * frac + 2)}" height="${f(bh + 4)}"/></clipPath><g clip-path="url(#${rid})"><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(2 * w)}" opacity="${f(a)}"/></g>`;
    if (o.rimBox) { const bx = o.rimBox, cid = uid("rb"); g = `<clipPath id="${cid}"><rect x="${f(bx[0])}" y="${f(bx[1])}" width="${f(bx[2] - bx[0])}" height="${f(bx[3] - bx[1])}"/></clipPath><g clip-path="url(#${cid})">${g}</g>`; }
    return g;
  };
  if (st === "GLOW" || st === "TRUE") return edge(M.lime, o.face ? 1.7 : 1.3, k, 0.4, true);
  if (st === "FEED") { if (CUR.who === "sister") return o.rimBox || o.feedOK ? edge(M.feed, 1.4, 0.5, 0.5, true) : ""; return edge(M.feed, 1, k, 0.4, true); }
  if (st === "FIRE" || st === "TORCH" || st === "LAMP") return edge(M.rimAmber, 0.45, k, 0.4, true) + edge(M.backEdge, 0.45, 0.9 * k, 0.35, false);
  return L.rim > 0 ? edge(L.rimCol ?? M.backEdge, 1, 0.9 * L.rim, 0.38, false) : "";
}
// a tapered round-capped tube a -> b (limb segment), points for paint()
function tube(a, b, wa, wb) {
  const u = unit(sub(b, a)), nn = perp(u), pts = [], ang0 = Math.atan2(nn[1], nn[0]);
  for (let i = 0; i <= 6; i++) { const t = ang0 - Math.PI * i / 6; pts.push(add(b, [Math.cos(t) * wb / 2, Math.sin(t) * wb / 2])); }
  for (let i = 0; i <= 6; i++) { const t = ang0 + Math.PI - Math.PI * i / 6; pts.push(add(a, [Math.cos(t) * wa / 2, Math.sin(t) * wa / 2])); }
  return pts;
}
// one continuous tapered limb along a polyline (shoulder -> elbow -> wrist): both sides offset, a capped miter at each bend, round ends
function limbPts(pts, ws) {
  const n = pts.length, L = [], Rr = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], u = unit(sub(b, a)), nn = perp(u);
    let m = 1; if (i > 0 && i < n - 1) { const u1 = unit(sub(pts[i], pts[i - 1])), u2 = unit(sub(pts[i + 1], pts[i])); m = Math.min(1.35, 1 / Math.max(0.3, Math.sqrt((1 + u1[0] * u2[0] + u1[1] * u2[1]) / 2))); }
    L.push(add(pts[i], mul(nn, ws[i] / 2 * m))); Rr.push(add(pts[i], mul(nn, -ws[i] / 2 * m)));
  }
  const cap = (c, u, w, from) => { const out = [], a0 = Math.atan2(u[1], u[0]); for (let k = 1; k < 4; k++) { const t = a0 + from + Math.PI * k / 4; out.push(add(c, [Math.cos(t) * w / 2, Math.sin(t) * w / 2])); } return out; };
  const uE = unit(sub(pts[n - 1], pts[n - 2])), uS = unit(sub(pts[1], pts[0]));
  return [...L, ...cap(pts[n - 1], uE, ws[n - 1], Math.PI / 2 * -1 + Math.PI), ...Rr.reverse(), ...cap(pts[0], uS, ws[0], Math.PI / 2)].map((p, i, arr) => p);
}
// 2D two-bone IK: shoulder S, target W, lengths a, b -> { E, W, reach }; pick chooses between the two elbows
function ik(S, T, a, b, pick) {
  let v = sub(T, S), d = len(v); if (d < 1e-6) { v = [0, 1]; d = 1; }
  const u = mul(v, 1 / d), dd = cl(d, Math.abs(a - b) + 0.01, a + b - 0.02), x = (a * a - b * b + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, a * a - x * x));
  const base = add(S, mul(u, x)), e1 = add(base, mul(perp(u), h)), e2 = sub(base, mul(perp(u), h)), W = add(S, mul(u, dd));
  return { E: pick(e1, W) >= pick(e2, W) ? e1 : e2, W, reach: d <= a + b - 0.02 };
}

// ---- light per state: lamp side on screen (+1 right), warm amount, rim amount
const lightOf = (o) => {   // light state -> { side (+1 light on screen-right), warm (tint alpha), rim, rimCol, tint, amber (skin pulled toward the lamp skin) }; M is the board's LK.mood
  const S = { NIGHT: [0, 0.7, M.backEdge, null, 0], LAMP: [0.8, 0.8, M.rimAmber, M.rimAmber, 1], TORCH: [0.8, 0.9, M.rimAmber, M.rimAmber, 1], FIRE: [0.8, 0.9, M.rimAmber, M.fire, 1], GLOW: [0.7, 1, M.lime, M.glow, 0], TRUE: [0.6, 1, M.lime, M.chest, 0], FEED: [0.7, 1, M.feed, M.feed, 0], DAWN: [0, 0.6, M.dawn, null, 0], YARD: [0.35, 0.8, M.flyYard, M.flyYard, 0], DOOR: [0.2, 0.7, M.lime, M.lime, 0] }[o.light ?? "NIGHT"] ?? [0, 0.7, M.backEdge, null, 0];
  return { state: o.light ?? "NIGHT", side: o.lampSide ?? 1, warm: S[0], rim: S[1], rimCol: S[2], tint: S[3] ?? M.rimAmber, amber: S[4], ...(o.lit ?? {}) };
};

// =====================================================================================================================================================
// THE RIG: skeleton in figure space, projected; arms solved in 2D (local u, y down) to their targets; legs FK
const proj = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), -p[1], p[2] * Math.cos(th) - p[0] * Math.sin(th)];
function rig(ch, pose, at) {
  const F = FIG[ch.name], th = (at.yaw ?? 0) * D2R, tw = th + (pose.twist ?? 0) * D2R, ku = at.u ?? (at.k ?? F.hh * 3) / F.hh, t = pose.t ?? ch.o?.t ?? 0;
  const face = Math.abs(Math.sin(th)) < 0.25 ? 0 : Math.sign(Math.sin(th)), back = Math.cos(th) < -0.25;
  const pitch = (pose.pitch ?? 0) * D2R, bend = (pose.bend ?? 0) * D2R, side = (pose.side ?? 0) * D2R, Ls = F.shY - F.hipY, br = (pose.breath ?? 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 3.2)) * 0.8;
  const root = pose.root ?? [0, F.hipY, 0];
  // spine integration (2 u steps)
  const spine = (h) => { let p = [root[0], root[1], root[2]]; const st = 2, nS = Math.ceil(Math.abs(h) / st); for (let i = 0; i < nS; i++) { const hh = (i + 0.5) * st * Math.sign(h), a = pitch * (hh < 15 ? 0.55 + 0.45 * hh / 15 : 1) + bend * cl((hh - 15) / (Ls - 15), 0, 1), sd = side * cl(hh / Ls, 0, 1), dl = Math.min(st, Math.abs(h) - i * st) * Math.sign(h); p = [p[0] - Math.sin(sd) * dl, p[1] + Math.cos(a) * Math.cos(sd) * dl, p[2] + Math.sin(a) * Math.cos(sd) * dl]; } return p; };
  const yawAt = (h) => lerp(th, tw, cl((h - 10) / (Ls - 10), 0, 1));
  const pj = (p3, h = 0) => proj(p3, yawAt(h));
  const levels = F.torso.map(([Y, Wd, Dp, fw], i) => {
    const h = Y - F.hipY, c3 = spine(h), y = yawAt(h), c = proj(c3, y), c2 = proj(spine(h + 2), y), u = unit(sub(c2, c)), w = Math.hypot(Wd * Math.cos(y), Dp * Math.sin(y)) * (i === 1 ? 1 + br * 0.02 : 1);
    return { c: add(c, [fw * Math.sin(y), 0]), u, w, h };
  });
  const lat = (h, x) => { const p = spine(h), y = yawAt(h); return [p[0] + x * Math.cos(y - th) * 0 + x, p[1], p[2]]; };
  const neck3 = spine(Ls + 1.5 + br * 0.4), a_h = (pitch + bend) * 0.35, nod = (pose.head?.nod ?? 0);
  const headC3 = [neck3[0], neck3[1] + Math.cos(a_h) * (F.headY - F.shY - 1.5), neck3[2] + Math.sin(a_h) * (F.headY - F.shY - 1.5)];
  const headC = proj(headC3, tw), neckB = proj(neck3, tw);
  const fy = tw + (pose.head?.yaw ?? 0) * D2R, fyc = fy;
  const fx = cl(Math.sin(fyc), -0.82, 0.82), hback = Math.cos(fyc) < -0.3, fsg = Math.sign(Math.sin(fyc)) || 0;
  let nod2 = nod;   // pose.lookAt = [px, py]: the head pitches (nod) so the face points at that screen point (clamped +-55 deg)
  if (pose.lookAt) { const a = -(at.rot ?? 0) * D2R, c = Math.cos(a), s2 = Math.sin(a), kk = ku, qx = ((pose.lookAt[0] - (at.x ?? 0)) / kk * c - (pose.lookAt[1] - (at.y ?? 0)) / kk * s2), qy = ((pose.lookAt[0] - (at.x ?? 0)) / kk * s2 + (pose.lookAt[1] - (at.y ?? 0)) / kk * c); nod2 = cl(Math.atan2(qy - headC[1], Math.max(6, Math.abs(qx - headC[0]))) / D2R, -55, 55) + (pitch + bend) / D2R * 0.25; }
  const tilt = (pose.head?.tilt ?? 0) + (nod2 - (pitch + bend) / D2R * 0.25) * fsg * Math.min(1, Math.abs(Math.sin(fyc)) * 1.3) + (pose.side ?? 0) * 0.6;
  const sh = (sd) => { const p = spine(Ls), x = sd === "L" ? F.shX : -F.shX; const q = proj([p[0] + x, p[1] - 0.5, p[2] - 0.8], tw); return [q[0], q[1] - (pose.shUp ?? 0), q[2]]; };   // pose.shUp u: shoulders raised
  const hip = (sd) => { const x = sd === "L" ? F.hipX : -F.hipX; return [root[0] + x, root[1], root[2]]; };
  const legs = {};
  for (const S of ["L", "R"]) {
    const g = pose.legs?.[S] ?? {}, hp = (g.hip ?? 0) * D2R, kn = (g.knee ?? 0) * D2R, sp = (g.splay ?? 0) * D2R * (S === "L" ? 1 : -1), H3 = hip(S);
    const K3 = [H3[0] + Math.sin(sp) * F.thigh, H3[1] - Math.cos(hp) * Math.cos(sp) * F.thigh, H3[2] + Math.sin(hp) * Math.cos(sp) * F.thigh];
    const sa = hp - kn, A3 = [K3[0] + Math.sin(sp) * 0.4 * F.shin, K3[1] - Math.cos(sa) * F.shin, K3[2] + Math.sin(sa) * F.shin];
    const fp = (g.foot ?? 0) * D2R, fr = (dz, dy) => [A3[0], A3[1] + dy * Math.cos(fp) + dz * Math.sin(fp), A3[2] + dz * Math.cos(fp) - dy * Math.sin(fp)];
    const heel3 = fr(-0.22 * F.foot, -F.ankle), toe3 = fr(0.74 * F.foot, -F.ankle + 1.2), ball3 = fr(0.5 * F.foot, -F.ankle);
    legs[S] = { H: proj(H3, th), K: proj(K3, th), A: proj(A3, th), heel: proj(heel3, th), toe: proj(toe3, th), ball: proj(ball3, th), sole3: [lerp(heel3[0], ball3[0], 0.5), heel3[1], lerp(heel3[2], ball3[2], 0.5)] };
  }
  const R = { ch, F, pose, at, ku, th, tw, face, back, levels, neckB, headC, fx, hback, tilt, fsg, t, legs, shL: sh("L"), shR: sh("R"), hipL: legs.L.H, hipR: legs.R.H, spine, pj, yawAt, arms: {} };
  R.mid = levels[1].c; R.chest3 = spine(Ls - 12); R.pelvis = proj(root, th);
  R.px = (p) => { const a = (at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a); return [(at.x ?? 0) + (p[0] * c - p[1] * s) * ku, (at.y ?? 0) + (p[0] * s + p[1] * c) * ku]; };
  R.loc = (q) => { const a = -(at.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), x = (q[0] - (at.x ?? 0)) / ku, y = (q[1] - (at.y ?? 0)) / ku; return [x * c - y * s, x * s + y * c]; };
  R.depthOf = (S) => (S === "L" ? -1 : 1) * Math.sin(tw);   // > 0: that side is nearer the camera
  return R;
}
// hand geometry per pose (units of the open hand length L): tip, grip distance from the wrist
const HP = { open: { tip: 1, grip: 0.5 }, palm: { tip: 1, grip: 0.45 }, grip: { tip: 0.8, grip: 0.42 }, hold: { tip: 0.8, grip: 0.42 }, point: { tip: 1.05, grip: 0.42 }, pinch: { tip: 0.85, grip: 0.7 } };
// solve one arm: target T (local u) is where the GRIP lands (h.wrist: T is the wrist). Elbows hang low and toward the back.
function solveArm(R, S, T, h = {}) {
  const F = R.F, Sh = S === "L" ? R.shL : R.shR, pose = h.pose ?? "open", Lh = F.hand * (HP[pose]?.grip ?? 0.5), bendH = (h.ang ?? 0);
  const outw = Math.sign(Sh[0] - R.mid[0]) || 0;
  const pick = h.elbow ? (e, W) => h.elbow * ((e[0] - Sh[0]) * (W[1] - Sh[1]) - (e[1] - Sh[1]) * (W[0] - Sh[0])) : (e) => e[1] - R.face * e[0] * 0.8 + outw * e[0] * (R.face ? 0.15 : 0.6);
  let W = T, sol = null;
  for (let i = 0; i < (h.wrist ? 1 : 6); i++) { sol = ik(Sh, W, F.ua, F.fa, pick); if (h.wrist) break; const dir = rot2(unit(sub(sol.W, sol.E)), bendH); W = sub(T, mul(dir, Lh)); }
  sol = ik(Sh, W, F.ua, F.fa, pick);
  const dir = rot2(unit(sub(sol.W, sol.E)), bendH), ang = Math.atan2(dir[0], -dir[1]) / D2R;
  return { S: Sh, E: sol.E, W: sol.W, dir, ang, pose, grip: add(sol.W, mul(dir, Lh)), tip: add(sol.W, mul(dir, F.hand * (HP[pose]?.tip ?? 1))), reach: sol.reach, h, side: S };
}
// default targets and figure-space targets -> local
function armTarget(R, S, h) {
  if (h.px) return R.loc(h.px);
  if (h.at) return R.pj(h.at, 40);
  const Sh = S === "L" ? R.shL : R.shR, F = R.F;   // hanging, a little forward
  return add(Sh, [R.face * 3 + (Sh[0] - R.mid[0]) * 0.15, (F.ua + F.fa) * 0.93 + F.hand * 0.5]);
}
function arms(R) {
  for (const S of ["L", "R"]) { const h = R.pose.hands?.[S] ?? {}; if (h.hide) continue; R.arms[S] = solveArm(R, S, armTarget(R, S, h), h); }
  return R.arms;
}

// ---- logs (screen px)
function logArmHand(R, A, o = {}) {
  const F = R.F, owner = `${R.at.owner ?? R.ch.name}.${A.side}`, k = R.ku, hh = F.hh * k, px = R.px;
  const e = logArm({ owner, shoulder: px(A.S), elbow: px(A.E), wrist: px(A.W), k: 1, headH: hh, headW: F.rx * 2 * k, handLen: F.hand * k, sleeveW: F.armW[0] * k, cuff: px(A.W), glove: px(A.W), midX: px(R.mid)[0], side: Math.abs(Math.sin(R.tw)) > 0.8, holding: o.holding ?? A.h.holds });
  if (e && o.under) e.under = true;
  logHand({ owner, wrist: px(A.W), tip: px(A.tip), grip: px(A.grip), pose: A.pose, k: 1, headH: hh, holds: A.h.holds, touch: A.h.touch ? { id: A.h.touch, at: px(A.grip) } : undefined });
}
function logHeadOf(R) {
  const k = R.ku, px = R.px, F = R.F, jaw = add(R.headC, rot2([0, F.ry * 0.8], R.tilt));
  logHead({ owner: R.at.owner ?? R.ch.name, head: px(R.headC), rot: (R.at.rot ?? 0) + R.tilt, headH: F.hh * k, headW: F.rx * 2 * k, jaw: px(jaw), neckTop: px(jaw), neckBase: px(R.neckB), k: 1, view: R.hback ? "back" : Math.abs(R.fx) > 0.6 ? "side" : "front", hidden: false });
}
// =====================================================================================================================================================
// HANDS: simple mitten shapes in hand space (wrist 0,0, fingers to -y), L = open length; th = thumb side (+1 / -1)
function handSvg(A, L, col, colS, Lt, o = {}) {
  const pose = A.pose, th = o.thumb ?? 1, X = (q) => add(A.W, rot2([q[0] * L * th, q[1] * L], A.ang)), seed = o.seed ?? 3;
  const pp = { seed, amp: 0.12, per: 3, tones: false, inkW: 1, shX: 0.16, skin: true, feedOK: true };
  let s = "";
  const fist = pose === "grip" || pose === "hold" || pose === "point" || pose === "pinch";
  if (!fist) {
    // open hand (Fable check 1 item 18): length L = 0.62 head heights, width .55 L, far edge cut into 3 round lobes by 2 notches .25 L deep, thumb lobe at 45 deg; A.h.spread = lobes fan out (deg)
    const sp = (A.h.spread ?? 0) * D2R, lb = (a, b, w) => tube(a, b, w, w * 0.9).map(X);
    s += paint(lb([th * 0.2 * 0, -0.2], [th * 0.5, -0.53], 0.21).map((q) => q), col, colS, Lt, { ...pp, seed: seed + 1, wob: false });
    for (const i of [-1, 0, 1]) { const a = i * sp * th; s += paint(lb([0.185 * i, -0.7], [0.185 * i + Math.sin(a) * 0.3, -0.7 - Math.cos(a) * 0.3 + (i === 0 ? 0 : 0.03)], 0.175), col, colS, Lt, { ...pp, seed: seed + 2 + i, wob: false }); }
    s += paint([[-0.19, 0], [-0.26, -0.3], [-0.28, -0.55], [-0.275, -0.78], [0.275, -0.78], [0.28, -0.55], [0.26, -0.3], [0.19, 0]].map(X), col, colS, Lt, pp);
  } else {
    s += paint([[-0.24, 0], [-0.28, -0.38], [-0.26, -0.66], [-0.1, -0.76], [0.12, -0.76], [0.27, -0.66], [0.29, -0.36], [0.24, 0]].map(X), col, colS, Lt, pp);
    if (pose === "point") s += paint([[0.1, -0.62], [0.12, -1.04], [0.24, -1.06], [0.27, -0.64]].map(X), col, colS, Lt, pp);
    if (!o.mitten) [[-0.18, -0.6], [-0.03, -0.62], [0.12, -0.6]].forEach((q) => { s += qline(X(q), X([q[0] + 0.07, q[1] - 0.12]), X([q[0] + 0.15, q[1]]), 0.45, mix(colS, INK, 0.5), 0.85); });
    s += paint([[0.24, -0.16], [0.3, -0.36], [0.12, -0.5], [-0.06, -0.48], [0.02, -0.38], [0.2, -0.3]].map(X), col, colS, Lt, { ...pp, seed: seed + 5 });   // the thumb across the front
  }
  return s;
}
// =====================================================================================================================================================
// FACES (head space: head centre 0,0, y down, u). Built like legend.mjs: headPath, the almond eye (eye() copied, with glint / pupil / lookY added),
// a brow stroke, a nose stroke, blush, talkMouth. fx = turn (-0.82 .. 0.82), side = lamp side on screen.
function eyeE(x, y, w, h, look, lookY, open, dir, iris, o = {}) {
  h *= Math.max(0.08, open);
  const id = uid("e"), shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  if (o.shut) return `<path d="M${f(x - w * dir)},${f(y - 0.2)} Q${f(x)},${f(y + 1.6)} ${f(x + w * dir)},${f(y - 0.6)}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${o.noTick ? "" : `<path d="M${f(x + w * dir)},${f(y - 0.8)} l${f(1.4 * dir)},-0.9 M${f(x + w * dir)},${f(y + 0.2)} l${f(1.4 * dir)},0.7" stroke="${INK}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`}`;
  if (open < 0.25) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 1)} ${f(x + w * dir)},${f(y - 0.3)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  const ir = o.irisR ?? Math.min(w * (o.irisK ?? 0.5), 3.4), ix = x + look * w * 0.42, iy = y - h * 0.12 + lookY * h * 0.25, g = o.glint ?? 1;
  let s = `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${eyeW()}"/><g clip-path="url(#${id})"><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="${iris}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * (o.pupil ?? 0.45))}" fill="#0b0710"/>`;
  if (g > 0.01) s += `<circle cx="${f(ix + ir * 0.35)}" cy="${f(iy - ir * 0.38)}" r="${f(ir * 0.3)}" fill="${o.glintCol ?? "#ffffff"}" opacity="${f(g)}"/>`;
  if ((o.glint2 ?? 0) > 0.01) s += `<circle cx="${f(ix - ir * 0.32)}" cy="${f(iy + ir * 0.34)}" r="${f(ir * 0.15)}" fill="#ffffff" opacity="${f(o.glint2)}"/>`;
  s += `</g>`;
  s += `<path d="M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(x + w * dir)},${f(y - h * 0.25)}${o.flick === false ? "" : ` l${f(1.0 * dir)},-0.8`}" stroke="${INK}" stroke-width="${f(0.8 * IS)}" fill="none" stroke-linecap="round"/>`;
  if (o.lower) s += `<path d="M${f(x - w * 0.8 * dir)},${f(y + h * 0.35)} Q${f(x + w * 0.1 * dir)},${f(y + h * 0.75)} ${f(x + w * 0.85 * dir)},${f(y - h * 0.1)}" stroke="${o.lower}" stroke-width="0.45" fill="none" opacity="0.9"/>`;
  for (let i = 0; i < (o.lash ?? 0); i++) { const u = (i + 0.5) / (o.lash), px = x - w * dir + 2 * w * dir * u, py = y - h * (0.6 - 0.9 * (u - 0.5) ** 2) - 0.2, ll = o.lashLen ?? 1.2; s += `<path d="M${f(px)},${f(py)} l${f((u - 0.5) * 0.8 * dir)},${f(-ll)}" stroke="${M.netFold}" stroke-width="0.4" stroke-linecap="round"/>`; }
  return s;
}
function headBase(R, sk, skS, Lt, o = {}) {
  const F = R.F, fx = R.fx, hx = fx * 2, d = headPath(hx, 0, F.rx, F.ry, fx, F.chin), id = uid("h"), sd = Lt.side;
  let s = "";
  if (Math.abs(fx) <= 0.25 && !R.hback) [-1, 1].forEach((sg) => { const ex = sg * (F.rx - 0.4), e = F.ear ?? 2.6; s += `<path d="M${f(ex)},-2.6 q${f(sg * e * 1.5)},-0.4 ${f(sg * e * 1.3)},${f(e * 1.9)} q${f(-sg * 0.2)},${f(e * 1.3)} ${f(-sg * e * 1.1)},${f(e * 1.2)} Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex + sg * e * 0.7)},-0.6 q${f(sg * 0.5)},${f(e)} ${f(-sg * 0.1)},${f(e * 1.5)}" stroke="${skS}" stroke-width="0.6" fill="none"/>`; });
  if (Math.abs(fx) > 0.25 && !R.hback) { const ex = hx - fx * F.rx * 0.93; s += `<path d="M${f(ex)},${f(-3)} q${f(-fx * 4.2)},-0.4 ${f(-fx * 3.6)},5 q${f(fx * 0.6)},3.4 ${f(fx * 3.6)},2.8 Z" fill="${sk}" stroke="${INK}" stroke-width="0.8"/><path d="M${f(ex - fx * 1.6)},-0.6 q${f(-fx * 1.2)},0.8 ${f(-fx * 0.6)},2.6" stroke="${skS}" stroke-width="0.6" fill="none"/>`; }
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${skS}"/><g clip-path="url(#${id})"><path d="${d}" fill="${sk}" transform="translate(${f(2.6 * sd)},-0.8)"/>`;
  if (!o.noRim) s += rimSvg(d, [-F.rx, -F.ry, F.rx, F.ry], Lt, { skin: true, face: true, rimBox: CUR.who === "sister" && Lt.state === "FEED" ? [-F.rx * 1.3, F.ry * 0.2, F.rx * 1.3, F.ry * 1.3] : null });
  s += `</g>`;
  return { s, d, id, hx, ex: hx + fx * 4.5 };
}
function brows(ex, y, brow, w, col, fx) {   // brow > 0 fear (inner ends up), < 0 anger (inner down)
  const bi = brow * 1.7, bo = brow < 0 ? -brow * 0.5 : 0;
  return `<path d="M${f(ex - 7.2)},${f(y + bo)} Q${f(ex - 4.6)},${f(y - 1.3)} ${f(ex - 1.9)},${f(y + 0.3 - bi)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/><path d="M${f(ex + 1.9)},${f(y + 0.3 - bi)} Q${f(ex + 4.6)},${f(y - 1.3)} ${f(ex + 7.2)},${f(y + bo)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round"/>`;
}
// one solid tapered brow per eye: thick at the inner end, thin at the outer; brow > 0 fear (inner up), < 0 anger (inner down)
function solidBrows(ex, y, brow, col) {
  const bi = brow * 1.8, bo = brow < 0 ? -brow * 0.5 : 0;
  return [-1, 1].map((sg) => { const xi = ex + sg * 1.8, xo = ex + sg * 7.4, yi = y + 0.3 - bi, yo = y + bo + 0.4, xm = ex + sg * 4.6, ym = y - 1.3;
    return `<path d="M${f(xi)},${f(yi - 1.1)} Q${f(xm)},${f(ym - 1.0)} ${f(xo)},${f(yo - 0.2)} Q${f(xm)},${f(ym + 0.6)} ${f(xi)},${f(yi + 0.9)} Z" fill="${col}" stroke="${INK}" stroke-width="0.35" stroke-linejoin="round"/>`; }).join("");
}
const nose = (ex, fx, col) => `<path d="M${f(ex + fx * 1.6)},0.4 q${f(fx * 1.6)},2.4 ${f(-fx * 0.4 + 0.3)},3.6" stroke="${col}" stroke-width="0.85" fill="none" stroke-linecap="round"/>` + (Math.abs(fx) < 0.5 ? `<path d="M${f(ex - 1.3)},4.6 q1.3,0.9 2.6,0" stroke="${col}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : "");
function mouthE(mx, my, w, E, lipCol, inCol) {
  if (E.scream) return `<path d="M${f(mx - 3.5)},${f(my - 0.6)} Q${f(mx)},${f(my - 3)} ${f(mx + 3.5)},${f(my - 0.6)} Q${f(mx + 3.4)},${f(my + 4.6)} ${f(mx)},${f(my + 5)} Q${f(mx - 3.4)},${f(my + 4.6)} ${f(mx - 3.5)},${f(my - 0.6)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.7"/><path d="M${f(mx - 2.2)},${f(my - 1.3)} Q${f(mx)},${f(my - 1.9)} ${f(mx + 2.2)},${f(my - 1.3)} L${f(mx + 1.8)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.8)} ${f(mx - 1.8)},${f(my - 0.4)} Z" fill="${M.teeth}"/>`;
  if (E.laugh) return `<path d="M${f(mx - w)},${f(my - 0.4)} Q${f(mx)},${f(my - 0.2)} ${f(mx + w)},${f(my - 0.8)} Q${f(mx)},${f(my + 4.2)} ${f(mx - w)},${f(my - 0.4)} Z" fill="${inCol}" stroke="${INK}" stroke-width="0.6"/><path d="M${f(mx - w * 0.7)},${f(my - 0.2)} L${f(mx + w * 0.7)},${f(my - 0.5)} L${f(mx + w * 0.5)},${f(my + 0.6)} L${f(mx - w * 0.5)},${f(my + 0.8)} Z" fill="${M.teeth}"/>`;
  const talk = E.talk ?? 0;
  if (talk > 0.12) return talkMouth(mx, my, w, talk, inCol) + `<path d="M${f(mx - w)},${f(my)} Q${f(mx)},${f(my - 0.6)} ${f(mx + w)},${f(my)}" stroke="${lipCol}" stroke-width="0.7" fill="none"/>`;
  const sm = E.smile ?? 0, part = E.part ?? 0;
  if (part > 0.05) return `<path d="M${f(mx - w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my - 0.5)} ${f(mx + w * 0.85)},${f(my - sm)} Q${f(mx)},${f(my + part * 1.2 + Math.max(0, sm) * 0.8)} ${f(mx - w * 0.85)},${f(my - sm)} Z" fill="${inCol}" stroke="${lipCol}" stroke-width="0.6"/>`;
  return `<path d="M${f(mx - w)},${f(my - sm * 1.2)} Q${f(mx)},${f(my + sm * 1.6 + 0.2)} ${f(mx + w)},${f(my - sm * 1.2 - 0.2)}" stroke="${lipCol}" stroke-width="0.95" fill="none" stroke-linecap="round"/>`;
}
// standard eyes pair with the expression
function eyesE(R, ex, ey, w, h, iris, E, extra = {}) {
  const fx = R.fx, open = (E.open ?? 1) * (1 - (R.pose.blink ?? 0)), look = E.look ?? fx * 0.6, lookY = E.lookY ?? 0;
  const o = { shut: E.shut, glint: E.glint ?? 1, pupil: (E.pupil ?? 0.45), lash: extra.noLash ? 0 : E.lash ?? 0, lashLen: E.lashLen, lower: extra.noLash ? undefined : E.lower, glintCol: E.glintCol, irisK: extra.irisK, irisR: extra.irisR, flick: extra.flick, noTick: extra.noLash }, ir = mix(iris, INK, 0.35), z = extra.z ?? 1.15;
  return eyeE(ex - 4.4, ey, w * z * (fx < -0.3 ? 0.82 : 1), h * z, look, lookY, open, -1, ir, o) + eyeE(ex + 4.4, ey, w * z * (fx > 0.3 ? 0.82 : 1), h * z, look, lookY, open, 1, ir, o);
}
// =====================================================================================================================================================
// SKIN, HEADS (head space: centre 0,0, y down, u)
function skinOf(R) {
  const o = R.ch.o ?? {}, K = SKIN[R.ch.name], L = R.Lt, cool = cl(o.skinCool ?? 0, 0, 1);
  let sk = M[K[0]], skS = M[K[1]];
  if (L.amber > 0) { sk = mix(sk, M.skinAmber, 0.5 * L.amber); skS = mix(skS, M.skinAmberS, 0.45 * L.amber); }
  if (cool > 0) { sk = mix(sk, M.ashT, 0.62 * cool); skS = mix(skS, M.ashL, 0.5 * cool); }
  return { sk, skS, cool, lip: mix(mix(skS, M.scarfT, 0.5), mix(sk, M.ashT, 0.3), cool * 0.75) };
}
const curl = (x, y, a, col) => `<path d="M${f(x)},${f(y)} q${f(0.9 * Math.cos(a))},${f(0.9 * Math.sin(a) - 0.9)} ${f(1.6 * Math.cos(a + 1.2))},${f(1.6 * Math.sin(a + 1.2))}" stroke="${col}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
function faceCommon(R, E, S, o) {   // eyes, brows, nose, mouth, cheek patch shared by the three
  const F = R.F, fx = R.fx, hb = o.hb, ex = hb.ex, ey = o.ey, name = R.ch.name;
  let s = "";
  if (o.blush) s += `<ellipse cx="${f(ex - 6.6)}" cy="${f(ey + 5.2)}" rx="${o.blushR ?? 2.8}" ry="1.6" fill="${M.scarf}" opacity="${f(o.blush * (1 - S.cool))}"/><ellipse cx="${f(ex + 6.6)}" cy="${f(ey + 5.2)}" rx="${o.blushR ?? 2.8}" ry="1.6" fill="${M.scarf}" opacity="${f(o.blush * (1 - S.cool))}"/>`;
  s += eyesE(R, ex, ey, o.ew, o.eh, o.iris, E, { flick: o.flick, z: o.ez ?? 1.12, irisK: o.irisK });
  s += solidBrows(ex, ey - o.browY, E.brow ?? o.brow, o.browCol);
  s += nose(ex, fx, S.skS);
  s += mouthE(ex * 0.85, o.my, o.mw, E, S.lip, mouthIn());
  return s;
}
function boyHead(R, E, Lt) {
  const F = R.F, fx = R.fx, S = R.S, hair = M.hairB, hairS = mix(hair, INK, 0.45), hx = fx * 2;
  const nape = 3.8 * Math.min(1, Math.abs(fx) / 0.8), cap = [[hx - F.rx * 1.05 - fx * 1.2, -0.5 + nape], [hx - F.rx * 1.08 - fx * 1.2, -8], [hx - 6, -F.ry * 1.08], [hx + 6, -F.ry * 1.08], [hx + F.rx * 1.06, -8], [hx + F.rx * 1.03, -1.5], [hx + F.rx * 0.84, -6.2], [hx + 4, -9.6], [hx, -9.8], [hx - 4, -9.6], [hx - F.rx * 0.84, -6.2]];
  const crown = () => { let c = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + 0.76 * (i + 0.5 * hash(5 + i)) / 9); c += curl(hx + F.rx * 1.02 * Math.cos(a) - fx * 1.2 * (1 - Math.abs(Math.cos(a))), F.ry * 1.04 * Math.sin(a) + 0.6, a, hairS); } return c; };
  if (R.hback) return paint([[-F.rx * 1.06, 3], [-F.rx * 1.08, -8], [-6, -F.ry * 1.08], [6, -F.ry * 1.08], [F.rx * 1.08, -8], [F.rx * 1.06, 3], [F.rx * 0.8, 8], [0, 10], [-F.rx * 0.8, 8]], hair, hairS, Lt, { seed: 211, tones: false, inkW: 0.8 }) + crown();
  let s = paint(cap.map((p, i) => i < 7 ? [p[0], p[1] + 1] : p), hair, hairS, Lt, { seed: 212, tones: false, inkW: 0.5, ink: false });
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  s += faceCommon(R, E, S, { hb, ey: -0.6, ew: 3.0, eh: 2.3, iris: mix(M.hairB, M.skinBL, 0.5), browY: 4.9, brow: 0.3, browCol: hair, my: 8.2, mw: 2.7, flick: false, irisK: 0.56 });
  s += paint(cap, hair, hairS, Lt, { seed: 213, amp: 0.15, per: 3, tones: [mix(hair, M.backEdge, 0.3)], pa: 0.4, inkW: 0.8, shX: 0.16 });
  const sg = Math.sign(fx), nb = Math.abs(fx) > 0.35 ? [0, 1, 2, 3, 4].map((i) => curl(hx - sg * F.rx * (1.0 - 0.04 * i), -7.5 + i * 2.7 + (i % 2) * 0.5, sg > 0 ? Math.PI : 0, hairS)).join("") : "";   // the cropped hair carried round to the back of the head in profile
  return s + crown() + nb;
}
function puffShape(cx, cy, r, seed) { return Array.from({ length: 11 }, (_, i) => { const a = Math.PI * 2 * i / 11, rr = r * (i % 2 ? 0.86 : 1.08) * (1 + 0.1 * (hash(seed + i) - 0.5)); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; }); }
function sisterHead(R, E, Lt) {
  const F = R.F, fx = R.fx, S = R.S, hair = M.puff, hairS = mix(hair, INK, 0.4), hx = fx * 2, c = Math.sqrt(1 - fx * fx), py = -F.ry - 2.2;
  let s = "";
  [-1, 1].forEach((sg, i) => { const cx = sg * 9 * c - fx * 2.2 + hx * 0.2; s += paint(puffShape(cx, py, 7.2, 230 + i), hair, hairS, Lt, { seed: 231 + i, wob: false, tones: [mix(hair, M.backEdge, 0.35)], pa: 0.4, inkW: 0.9, shX: 0.2 }); s += curl(cx - 2, py - 2, 3.6, hairS) + curl(cx + 2.4, py - 3, 4.4, hairS) + curl(cx + 0.6, py + 2.4, 1.2, hairS); });
  // Fable check 1 item 15: each tie = ONE band, 0.033 head heights thick, wrapped round the BASE of its puff where it meets the skull (perpendicular to the skull-centre -> puff-centre line, so the two tilt +-35 deg), length = the puff's base width; no ink, no glow
  const tie = (sg) => { const pcx = sg * 9 * c - fx * 2.2 + hx * 0.2, dx = pcx - hx, dy = py, dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl, rr = Math.hypot(F.rx * ux, F.ry * uy) * 0.97, cx = hx + ux * rr, cy = uy * rr, hl = 3.0 * (1 - 0.25 * Math.abs(fx)), th = F.hh * 0.033 / 2, tx = -uy, ty = ux;
    const P = (a, b) => `${f(cx + tx * a + ux * b)},${f(cy + ty * a + uy * b)}`;
    return `<path d="M${P(-hl, -th)} L${P(hl, -th)} L${P(hl, th)} L${P(-hl, th)} Z" fill="${M.puffTie}"/>`; };
  const cap = [[hx - F.rx * 1.04 - fx * 1.2, -0.5], [hx - F.rx * 1.07 - fx * 1.2, -7], [hx - 6, -F.ry * 1.06], [hx + 6, -F.ry * 1.06], [hx + F.rx * 1.05, -7], [hx + F.rx * 1.02, -1.5], [hx + F.rx * 0.8, -5.2], [hx + 4, -7.6], [hx, -8.2], [hx - 4, -7.6], [hx - F.rx * 0.8, -5.2]];
  if (R.hback) return s + paint([[-F.rx * 1.06, 3], [-F.rx * 1.08, -7], [-6, -F.ry * 1.08], [6, -F.ry * 1.08], [F.rx * 1.08, -7], [F.rx * 1.06, 3], [F.rx * 0.7, 6], [0, 8], [-F.rx * 0.7, 6]], hair, hairS, Lt, { seed: 236, tones: false, inkW: 0.8 }) + tie(-1) + tie(1);
  s += paint(cap.map((p, i) => i < 7 ? [p[0], p[1] + 1] : p), hair, hairS, Lt, { seed: 237, tones: false, ink: false });
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  s += faceCommon(R, E, S, { hb, ey: -0.2, ew: 3.0, eh: 2.4, iris: mix(M.hairB, M.skinBL, 0.5), browY: 5.6, brow: 0.1, browCol: hair, my: 7.2, mw: 1.9, blush: 0.34, blushR: 3.3, flick: false, irisK: 0.6 });
  s += paint(cap, hair, hairS, Lt, { seed: 238, amp: 0.15, per: 3, tones: false, inkW: 0.8, shX: 0.16 });
  for (let i = 0; i < 5; i++) { const x = hx - 6 + i * 3 + hash(240 + i), y = -7.6 + Math.abs(i - 2) * 0.5; s += `<path d="M${f(x)},${f(y)} l${f(0.5 - 0.5 * hash(i))},1.6" stroke="${hairS}" stroke-width="0.4" stroke-linecap="round"/>`; }
  return s + tie(-1) + tie(1);
}
function motherHead(R, E, Lt) {
  const F = R.F, fx = R.fx, S = R.S, sc = M.scarf, scS = M.scarfT, hx = fx * 2, side = fx >= 0 ? -1 : 1, kx = side * (F.rx * (1.0 - 0.5 * Math.abs(fx))) - fx * 2;
  const dots = (box, n, seed) => { let d = ""; for (let i = 0; i < n; i++) d += `<circle cx="${f(lerp(box[0], box[2], hash(seed + i * 3)))}" cy="${f(lerp(box[1], box[3], hash(seed + i * 3 + 1)))}" r="0.55" fill="${M.ochre}"/>`; return d; };
  const wrapPts = [[hx - F.rx * 1.12 - fx * 1.5, 2], [hx - F.rx * 1.2 - fx * 1.5, -8], [hx - 8, -F.ry * 1.22], [hx + 2, -F.ry * 1.34], [hx + 10, -F.ry * 1.2], [hx + F.rx * 1.14, -8], [hx + F.rx * 1.08, -1], [hx + F.rx * 0.9, -6.2], [hx + 4, -9.2], [hx - 3, -9.6], [hx - F.rx * 0.88, -6.4]];
  const fold = (seed) => { let d = ""; [0, 1, 2].forEach((i) => { const y = -F.ry * (0.62 + 0.2 * i); d += `<path d="M${f(hx - F.rx * 1.05)},${f(y + 5)} Q${f(hx)},${f(y - 2.4 - i)} ${f(hx + F.rx * 1.05)},${f(y + 3)}" stroke="${scS}" stroke-width="0.7" fill="none" opacity="0.8"/>`; }); return d; };
  const knot = () => paint(puffShape(kx, 2.5, 5.6, 250), sc, scS, Lt, { seed: 251, wob: false, tones: [mix(sc, M.ochre, 0.18)], pa: 0.3, inkW: 0.9 }) + paint([[kx - 2.4, 6], [kx + 3.4, 6.6], [kx + 4.4 + side, 16], [kx - 1 + side * 1.4, 18]], sc, scS, Lt, { seed: 252, amp: 0.2, tones: false, inkW: 0.9 }) + qline([kx - 2, 0], [kx + side * 1.4, 3], [kx + 2, 5], 0.6, scS, 0.9);
  if (R.hback) return knot() + paint([[-F.rx * 1.1, 4], [-F.rx * 1.18, -8], [-8, -F.ry * 1.24], [2, -F.ry * 1.36], [10, -F.ry * 1.22], [F.rx * 1.14, -8], [F.rx * 1.08, 4], [0, 10]], sc, scS, Lt, { seed: 253, extra: fold(1) + dots([-9, -F.ry * 1.2, 9, 4], 18, 254), tones: [mix(sc, M.ochre, 0.15)], inkW: 1 });
  let s = knot();
  const hb = headBase(R, S.sk, S.skS, Lt); s += hb.s;
  const ex = hb.ex, ey = -1.2;
  s += `<path d="M${f(ex - 8)},${f(ey + 4.5)} Q${f(ex - 5.8)},${f(ey + 9)} ${f(ex - 2.6)},${f(ey + 10.6)} Q${f(ex - 6.4)},${f(ey + 8)} ${f(ex - 8)},${f(ey + 4.5)} Z" fill="${S.skS}" opacity="0.28"/>`;   // the high cheekbone wedge
  s += faceCommon(R, E, S, { hb, ey, ew: 3.0, eh: 2.55, iris: mix(M.hairB, M.skinML, 0.4), browY: 5.2, brow: 0, browCol: mix(M.puff, INK, 0.3), my: 8.4, mw: 2.4, blush: 0.16, ez: 1.12 });
  const ring = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="0.95" fill="${M.ochre}" stroke="${INK}" stroke-width="0.35"/>`;
  s += Math.abs(fx) > 0.25 ? ring(hx - fx * F.rx * 0.93 - fx * 1.2, 6.8) : ring(-F.rx * 0.97, 6.6) + ring(F.rx * 0.97, 6.6);
  s += paint(wrapPts, sc, scS, Lt, { seed: 255, amp: 0.2, per: 4, tones: [mix(sc, M.ochre, 0.15), mix(sc, scS, 0.5)], inkW: 1, shX: 0.18, extra: fold(2) + dots([hx - 9, -F.ry * 1.3, hx + 9, -7], 20, 256) });
  return s;
}
function headSvg(R, E, Lt) {
  const inner = R.ch.name === "boy" ? boyHead(R, E, Lt) : R.ch.name === "sister" ? sisterHead(R, E, Lt) : motherHead(R, E, Lt);
  return `<g transform="translate(${P(R.headC)}) rotate(${f(R.tilt)})">${inner}</g>`;
}

// =====================================================================================================================================================
// BODY PARTS (local u)
const torsoPts = (R, from = 0, to = 99, grow = 0) => { const L = R.levels.slice(from, to + 1), r = [], l = []; L.forEach((v) => { const nn = perp(v.u), w = v.w + grow; r.push(add(v.c, mul(nn, -w))); l.push(add(v.c, mul(nn, w))); }); return { r, l, pts: [...r, ...l.reverse()] }; };
function neckSvg(R, Lt) {
  const S = R.S, jaw = add(R.headC, rot2([R.fx * 1.5, R.F.ry * 0.55], R.tilt)), w = R.F.neckW;
  let s = paint(tube(R.neckB, jaw, w * 1.15, w), S.sk, S.skS, Lt, { seed: 61, tones: false, inkW: 1, shX: 0.3, skin: true, feedOK: true });
  if (R.ch.name === "sister" && R.ch.o?.mark && !R.hback) {   // the ONE mark: a round dot 1.2 u with a 0.5 u paler ring, on the camera side of the neck
    const c = add(lp(R.neckB, jaw, 0.42), [(R.face || 1) * w * 0.2, 0]);
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="1.55" fill="${mix(M.spark2, S.skS, 0.5)}" opacity="0.7"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="0.95" fill="${M.spark2}" stroke="${mix(M.spark2, INK, 0.4)}" stroke-width="0.25"/>`;
  }
  return s;
}
function legSvg(R, S, cols, Lt, o = {}) {   // thigh (trouser / skin), shin, the foot
  const g = R.legs[S], F = R.F, w = F.legW, far = R.depthOf(S) < -0.2, dk = (c) => (far ? mix(c, INK, 0.22) : c);
  let s = paint(limbPts([lp(g.H, g.K, 0.55), g.K, g.A], [lerp(w[0], w[1], 0.55), w[1], w[2]]), dk(cols.shin), dk(cols.shinS), Lt, { seed: 73 + (S === "L" ? 0 : 5), skin: cols.shin === R.S.sk, inkW: 1, dabs: cols.shinDabs ?? 5, dabCols: [dk(cols.shinS)], shX: 0.3 });
  s += paint(limbPts([add(g.H, mul(unit(sub(g.H, g.K)), 3)), g.K, lp(g.K, g.A, cols.thighTo ?? 0.35)], [w[0], w[1], w[1] * 0.92]), dk(cols.thigh), dk(cols.thighS), Lt, { seed: 71 + (S === "L" ? 0 : 5), skin: cols.thigh === R.S.sk, inkW: 1, shX: 0.3 });
  const up = unit(sub(g.K, g.A)), fwd = unit(sub(g.toe, g.heel)), hU = mul(up, F.ankle * 0.9);
  const ft = [add(g.heel, mul(fwd, -0.5)), add(add(g.heel, hU), mul(fwd, 0.4)), add(g.A, mul(fwd, F.foot * 0.12)), add(add(g.ball, mul(up, F.ankle * 0.55)), mul(fwd, 1)), add(g.toe, mul(up, 1.2)), add(g.toe, mul(fwd, 0.6)), g.ball];
  if (Math.abs(fwd[0]) < 0.35 && !o.seated) { const c = lp(g.heel, g.toe, 0.5); s += paint([[c[0] - w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.62, g.A[1] - 1], [c[0] + w[2] * 0.78, g.heel[1] + 0.5], [c[0] - w[2] * 0.78, g.heel[1] + 0.5]], dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1 }); }
  else s += paint(ft, dk(cols.foot), dk(cols.footS), Lt, { seed: 77, tones: false, inkW: 1, shY: 0.2 });
  return s;
}
// an arm: bare skin arm, an optional sleeve over it (cols.sleeve to u = sleeveEnd along shoulder -> elbow -> wrist, 0..2), stripes, cord, the hand
function armSvg(R, A, cols, Lt, o = {}) {
  const F = R.F, w = F.armW, far = o.far, dk = (c) => (far ? mix(c, INK, 0.25) : c), sd = A.side === "L" ? 0 : 9, S = R.S;
  const sg0 = Math.sign(A.S[0] - R.mid[0]) || 0, S0 = add(A.S, [-sg0 * 2.6, 1.6]);
  let s = paint(limbPts([lp(S0, A.E, 0.0), A.E, A.W], [w[0] * 0.95, w[1] * 0.95, w[2]]), dk(S.sk), dk(S.skS), Lt, { seed: 85 + sd, tones: false, inkW: 1, shX: 0.28, skin: true, rimBox: R.ch.name === "sister" ? [A.S[0] - 7, A.S[1] - 7, A.S[0] + 7, A.S[1] + 9] : null });
  const uF = unit(sub(A.W, A.E)), nn = perp(uF);
  if (cols.sleeve) {
    const se = cols.sleeveEnd ?? 0.8, pts = se <= 1 ? [lp(S0, A.E, 0.0), lp(A.S, A.E, se)] : [lp(S0, A.E, 0.0), A.E, lp(A.E, A.W, se - 1)], ws = se <= 1 ? [w[0] * 1.12, w[0] * 1.06] : [w[0] * 1.2, w[1] * 1.18, w[2] * 1.15];
    s += paint(limbPts(pts, ws), dk(cols.sleeve), dk(cols.sleeveS), Lt, { seed: 81 + sd, inkW: 1, dabs: cols.dabs ?? 4, dabCols: [dk(cols.sleeveS)], dabLen: 2.2, dabW: 0.6, shX: 0.28 });
    const u1 = unit(sub(pts[pts.length - 1], pts[pts.length - 2])), n1 = perp(u1);
    (cols.stripes ?? []).forEach((st, i) => { const c = add(pts[pts.length - 1], mul(u1, -(2.2 + i * 3.4))); s += line(add(c, mul(n1, -ws[ws.length - 1] * 0.5)), add(c, mul(n1, ws[ws.length - 1] * 0.5)), 1.5, dk(st), 1); });
    if (se > 1) [[0.12, 0.42], [0.22, 0.3]].forEach(([u, k]) => { const c = lp(A.E, A.W, u); s += qline(add(c, mul(nn, -w[1] * k)), add(c, mul(uF, 1.4)), add(c, mul(nn, w[1] * k)), 0.8, dk(cols.sleeveS), 0.9); });
  }
  if (cols.cord && A.side === "L") { const c = lp(A.E, A.W, 0.9); s += line(add(c, mul(nn, -w[2] * 0.6)), add(c, mul(nn, w[2] * 0.6)), 1.1, dk(cols.cord), 1); }
  if (!o.noHand) s += handOf(R, A, Lt, far);
  return s;
}
function handOf(R, A, Lt, far) {
  const dk = (c) => (far ? mix(c, INK, 0.25) : c), thumb = (A.side === "R" ? 1 : -1) * (R.face || 1) * (A.h.flip ? -1 : 1);
  return handSvg(A, R.F.hand, dk(R.S.sk), dk(R.S.skS), Lt, { thumb, seed: 95 + (A.side === "L" ? 0 : 2) });
}
// skirt polygon from the waist to the two end points (knees or ankles), at least minHalf wide, hem curved
function skirtPts(R, key, drop, minHalf) {
  const lv = R.levels, wa = lv[2], hp = lv[3], E = [R.legs.L[key], R.legs.R[key]], xs = E.map((p) => p[0]), cx = (xs[0] + xs[1]) / 2, hw = Math.max(Math.abs(xs[0] - xs[1]) / 2 + 3, minHalf), y = Math.max(E[0][1], E[1][1]) + drop, yM = (E[0][1] + E[1][1]) / 2 + drop;
  return [add(wa.c, [-wa.w, 0]), add(hp.c, [-hp.w - 1, 0]), [cx - hw, y - 1], [cx - hw * 0.4, y + 1.6], [cx + hw * 0.3, y + 1.2], [cx + hw, y - 1], add(hp.c, [hp.w + 1, 0]), add(wa.c, [wa.w, 0])];
}
const fanSvg = (cx, cy, r, col, sp) => `<path d="M${f(cx - r * 0.95)},${f(cy - r * 0.38)} A${f(r)},${f(r)} 0 0 1 ${f(cx + r * 0.95)},${f(cy - r * 0.38)} L${f(cx)},${f(cy)} Z" fill="${col}"/><path d="M${f(cx)},${f(cy)} L${f(cx - r * 0.5)},${f(cy - r * 0.9)} M${f(cx)},${f(cy)} L${f(cx)},${f(cy - r)} M${f(cx)},${f(cy)} L${f(cx + r * 0.5)},${f(cy - r * 0.9)}" stroke="${sp}" stroke-width="0.4" fill="none"/>`;

// ---- THE BOY: a big faded yellow hand-me-down shirt (two green sleeve stripes, a sewn patch of the mother's wrapper), dark teal knee shorts, bare feet, a cord on his left wrist
const boyCols = () => ({ sleeve: M.shirt, sleeveS: M.shirtT, sleeveEnd: 0.82, stripes: [M.stripe, M.stripe], cord: mix(M.ochre, M.ochreT, 0.5), dabs: 5 });
function boyBody(R) {
  const Lt = R.Lt, T = torsoPts(R, 0, 3, 0.6), fs = R.face || 1, lv = R.levels, c0 = lv[0].c, c1 = lv[1].c, c3 = lv[3].c, S = R.S;
  let s = paint([...T.r, add(T.r[T.r.length - 1], [0, 5]), add(T.l[0], [0, 5]), ...T.pts.slice(T.r.length)], M.shirt, M.shirtT, Lt, { seed: 141, dabs: 18, dabCols: [M.shirtT, mix(M.shirt, M.rimAmber, 0.2)], dabLen: 5, dabW: 0.8, inkW: 1 });
  const hem = add(c3, [0, 4.2]), wv = lv[3].w + 0.6; s += qline(add(hem, [-wv, 0]), add(hem, [0, 1.6]), add(hem, [wv, 0]), 0.7, M.shirtT, 0.9);
  if (R.back) return s + qline(add(c0, [0, 2]), add(c1, [-2, 4]), add(lv[2].c, [0, 3]), 0.7, M.shirtT, 0.7) + paint([add(R.neckB, [-6, -1]), add(c0, [0, 4]), add(R.neckB, [6, -1])], M.shirtT, M.shirtL, Lt, { seed: 142, tones: false, inkW: 0.8, rim: false });
  // stretched collar: a wide ring round the neck, skin inside
  s += paint([add(R.neckB, [-8.4, 0]), add(R.neckB, [-6, 3.6]), add(R.neckB, [0, 5.4]), add(R.neckB, [6, 3.6]), add(R.neckB, [8.4, 0]), add(R.neckB, [5.6, -1.6]), add(R.neckB, [0, 1.6]), add(R.neckB, [-5.6, -1.6])], M.shirtT, M.shirtL, Lt, { seed: 143, tones: false, inkW: 0.9, rim: false });
  s += line(add(c1, [fs * 1.6, 3]), add(c3, [fs * 2, 2]), 0.7, M.shirtT, 0.7) + qline(add(c1, [-fs * 5, 5]), add(c1, [-fs * 4, 9]), add(c1, [-fs * 6, 13]), 0.6, M.shirtT, 0.6);
  // the patch (the mother's wrapper), left chest by the shoulder, hand-sewn: dashes on the edges
  const pc = add(lerp2(c0, c1, 0.5), [-fs * 5.6 * (R.face ? 1 : 0), 1]), q = (dx, dy) => add(pc, [dx, dy]);
  if (R.face) { s += paint([q(-3.2, -3.4), q(3.2, -3.1), q(3.4, 3.4), q(-3, 3.2)], M.wrapper, M.wrapperT, Lt, { seed: 144, amp: 0.15, tones: false, inkW: 0.8, rim: false }); [[-1.6, -0.8], [0.8, 1.2], [1.6, -1.4]].forEach((d) => { s += `<circle cx="${f(pc[0] + d[0])}" cy="${f(pc[1] + d[1])}" r="0.55" fill="${M.ochre}"/>`; }); s += `<path d="M${P(q(-3.2, -3.4))} L${P(q(3.2, -3.1))} L${P(q(3.4, 3.4))} L${P(q(-3, 3.2))} Z" stroke="${M.shirt}" stroke-width="0.4" stroke-dasharray="1 0.9" fill="none"/>`; }
  return s;
}
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const boyLegCols = (R) => ({ thigh: M.shorts, thighS: M.shortsT, thighTo: 0.3, shin: R.S.sk, shinS: R.S.skS, foot: R.S.sk, footS: R.S.skS });

// ---- THE LITTLE SISTER: a sleeveless sky-blue dress to the knee, hem band + one pocket of the mother's print, one strap slipping off the shoulder
function sisterBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, S = R.S, o = R.ch.o ?? {}, slip = o.slip ?? 1;
  const sk = skirtPts(R, "K", 1.5, lv[3].w + 6.5), hemY = Math.max(sk[2][1], sk[5][1]), hl = sk[2], hr = sk[5];
  let s = paint(sk, M.dress, M.dressT, Lt, { seed: 181, dabs: 12, dabCols: [M.dressT, mix(M.dress, M.net, 0.3)], dabLen: 6, dabW: 0.8, inkW: 1, per: 9 });
  // hem band (the mother's print): ochre arches on indigo, along the hem
  const bandId = uid("b"), band = [[hl[0] - 1, hl[1] - 4.4], [sk[3][0], sk[3][1] - 4.2], [sk[4][0], sk[4][1] - 4.2], [hr[0] + 1, hr[1] - 4.4], [hr[0] + 1, hr[1] + 0.4], [sk[4][0], sk[4][1] + 0.4], [sk[3][0], sk[3][1] + 0.4], [hl[0] - 1, hl[1] + 0.4]];
  s += `<clipPath id="${bandId}"><path d="${smooth(band)}"/></clipPath><path d="${smooth(band)}" fill="${M.wrapper}"/><g clip-path="url(#${bandId})">` + Array.from({ length: 9 }, (_, i) => fanSvg(hl[0] + (hr[0] - hl[0]) * (i + 0.5) / 9, lerp(hl[1], hr[1], 0.5) + 1.2, 2.4, M.ochre, M.wrapper)).join("") + `</g>` + inkD(smooth(band), 0.5 * IS, 182);
  [0.3, 0.62].forEach((u) => { s += qline(add(lv[3].c, [lerp(-lv[3].w, lv[3].w, u), 3]), [lerp(hl[0], hr[0], u), (lv[3].c[1] + hemY) / 2], [lerp(hl[0], hr[0], u), hemY - 6], 0.7, M.dressT, 0.7); });
  const top = lv[0], nn = perp(top.u), a = add(top.c, mul(nn, -top.w * 0.78)), b = add(top.c, mul(nn, top.w * 0.78));
  // bodice: squared neckline, straps; the near strap slips (the shoulder joint stays bare)
  const nearA = (R.face || 1) > 0 ? b : a, farA = nearA === a ? b : a, slipD = slip ? 4.2 : 0, B = torsoPts(R, 0, 2, 0.4);
  const bp = [add(B.r[0], [0, nearA === a ? slipD + 2 : 1]), B.r[1], B.r[2], B.l[0], B.l[1], add(B.l[2], [0, nearA === b ? slipD + 2 : 1])];
  s += paint(bp, M.dress, M.dressT, Lt, { seed: 183, dabs: 6, dabCols: [M.dressT], inkW: 1 });
  s += qline(add(R.neckB, [-5.2, 2.6]), add(R.neckB, [0, 5.4]), add(R.neckB, [5.2, 2.6]), 0.6, M.dressT, 0.8);
  const st = (p, q) => paint(tube(p, q, 1.9, 1.7), M.dress, M.dressT, Lt, { seed: 184, tones: false, inkW: 0.7, rim: false });
  s += st(add(R.neckB, [farA === a ? -3.6 : 3.6, 0.6]), add(farA, [0, 1.4]));
  if (!slip) s += st(add(R.neckB, [farA === a ? 3.6 : -3.6, 0.6]), add(nearA, [0, 1.4]));
  else s += st(add(nearA, [0, slipD + 1.6]), add(nearA, [(nearA === a ? -1 : 1) * 2.2, slipD + 2.6]));
  if (R.face) {   // the pocket: indigo + ochre arches, on the dress front, low on her right (screen side of the sleeve)
    const pc = add(lerp2(lv[3].c, [lv[3].c[0], hemY], 0.34), [-fs * 5.2, 0]), q = (dx, dy) => add(pc, [dx, dy]);
    s += paint([q(-3.6, -3.6), q(3.6, -3.6), q(3.8, 2.4), q(0, 4.6), q(-3.8, 2.4)], M.wrapper, M.wrapperT, Lt, { seed: 185, amp: 0.12, tones: false, inkW: 0.8, rim: false });
    s += fanSvg(pc[0], pc[1] + 2.4, 2.8, M.ochre, M.wrapper) + `<path d="M${P(q(-3.6, -3.6))} L${P(q(3.6, -3.6))}" stroke="${M.ochre}" stroke-width="0.7"/>`;
  }
  return s;
}

// ---- THE MOTHER: cream short-sleeved blouse, indigo wax-print wrapper (rows of ochre fan palms + white dots, the hem faded + one darn), tied at the waist
const motherCols = () => ({ sleeve: M.blouse, sleeveS: M.blouseT, sleeveEnd: 0.9, dabs: 2 });
function motherBody(R) {
  const Lt = R.Lt, lv = R.levels, fs = R.face || 1, T = torsoPts(R, 0, 3), wa = lv[2], hp = lv[3], S = R.S;
  const sk = skirtPts(R, "A", -1.5, hp.w + 8), ankY = Math.max(sk[2][1], sk[5][1]), cx = (sk[2][0] + sk[5][0]) / 2, hw = (sk[5][0] - sk[2][0]) / 2, topY = wa.c[1];
  let s = paint(sk, M.wrapper, M.wrapperT, Lt, { seed: 161, dabs: 12, dabCols: [M.wrapperT, mix(M.wrapper, M.backEdge, 0.3)], dabLen: 8, dabW: 0.9, inkW: 1, per: 10, tones: [mix(M.wrapper, M.backEdge, 0.2), M.wrapperT, mix(M.wrapper, M.rimAmber, 0.12)], pa: 0.3 });
  const cid = uid("w"), ps = [add(wa.c, [-wa.w, 0]), add(hp.c, [-hp.w - 1, 0]), sk[2], sk[3], sk[4], sk[5], add(hp.c, [hp.w + 1, 0]), add(wa.c, [wa.w, 0])];
  let pr = ""; const rows = Math.max(2, Math.floor((ankY - topY - 6) / 14));
  for (let r = 0; r < rows; r++) { const y = topY + 10 + r * 14, n = Math.ceil((hw * 2 + 8) / 12); for (let i = 0; i < n; i++) { const x = cx - hw + (i + (r % 2 ? 0.5 : 0) + 0.3) * 12, yy = y + Math.sin(x * 0.12 + r) * 1.1; pr += fanSvg(x, yy + 3, 4.4, M.ochre, M.wrapper); } for (let i = 0; i < n * 2; i++) pr += `<circle cx="${f(cx - hw + i * 6 + 2)}" cy="${f(y + 6.8 + Math.sin(i * 0.7) * 0.8)}" r="0.55" fill="${M.blouse}"/>`; pr += `<path d="M${f(cx - hw)},${f(y - 3.4)} Q${f(cx)},${f(y - 1.4)} ${f(cx + hw)},${f(y - 3.6)}" stroke="${M.blouseStrip}" stroke-width="0.5" fill="none" opacity="0.8"/>`; }
  s += `<clipPath id="${cid}"><path d="${smooth(ps)}"/></clipPath><g clip-path="url(#${cid})">${pr}<rect x="${f(cx - hw - 4)}" y="${f(ankY - 5)}" width="${f(hw * 2 + 8)}" height="9" fill="${M.ash}" opacity="0.22"/></g>`;
  [0.3, 0.7].forEach((u) => { s += qline(lp(add(hp.c, [-hp.w, 4]), add(hp.c, [hp.w, 4]), u), [lerp(cx - hw, cx + hw, u) + 1, (hp.c[1] + ankY) / 2], [lerp(cx - hw, cx + hw, u), ankY - 2], 1, M.wrapperL, 0.7); });
  s += `<path d="M${f(cx + hw * 0.3)},${f(ankY - 2.6)} l1.2,-2 m-0.4,2 l1.4,-1.2 m-0.2,1.4 l1.5,-0.4" stroke="${M.blouseStrip}" stroke-width="0.4" fill="none"/>`;
  // waist: the tied band with the knot, then the blouse
  s += paint([add(wa.c, [-wa.w - 1, -2]), add(wa.c, [wa.w + 1, -2]), add(wa.c, [wa.w + 1.4, 4.4]), add(wa.c, [-wa.w - 1.4, 4.4])], M.wrapperT, M.wrapperL, Lt, { seed: 164, tones: false, inkW: 0.9, rim: false });
  if (R.face) s += paint([add(wa.c, [fs * wa.w * 0.55 - 3, 0]), add(wa.c, [fs * wa.w * 0.55 + 4, -1]), add(wa.c, [fs * wa.w * 0.55 + 6, 12]), add(wa.c, [fs * wa.w * 0.55 - 1, 14]), add(wa.c, [fs * wa.w * 0.55 - 4, 4])], M.wrapper, M.wrapperT, Lt, { seed: 166, tones: false, inkW: 0.9, rim: false, extra: `<circle cx="${f(wa.c[0] + fs * wa.w * 0.55 + 1.2)}" cy="${f(wa.c[1] + 6)}" r="0.6" fill="${M.blouse}"/><circle cx="${f(wa.c[0] + fs * wa.w * 0.55 + 2.4)}" cy="${f(wa.c[1] + 9.4)}" r="0.6" fill="${M.blouse}"/>` });
  s += paint(torsoPts(R, 0, 2).pts, M.blouse, M.blouseT, Lt, { seed: 165, dabs: 5, dabCols: [M.blouseT], inkW: 1 });
  const top = lv[0];
  if (R.back) return s + qline(add(top.c, [0, 3]), add(lv[1].c, [0, 2]), add(wa.c, [0, -2]), 0.6, M.blouseT, 0.6);
  s += paint([add(R.neckB, [-4.6, -1]), add(R.neckB, [-4, 2]), add(R.neckB, [0, 4.2]), add(R.neckB, [4, 2]), add(R.neckB, [4.6, -1]), add(R.neckB, [0, 1.2])], M.blouseT, M.blouseL, Lt, { seed: 167, tones: false, inkW: 0.8, rim: false });
  s += qline(add(lv[1].c, [-fs * 4, 2]), add(lv[1].c, [-fs * 3, 8]), add(wa.c, [-fs * 4, -3]), 0.6, M.blouseT, 0.55);
  return s;
}

// =====================================================================================================================================================
// DRAW
const exprOf = (pose) => ({ ...(pose.expr && typeof pose.expr === "object" ? pose.expr : {}), ...(pose.talk ? { talk: pose.talk } : {}) });
function group(R, inner) { const at = R.at; return `<g transform="translate(${f(at.x ?? 0)},${f(at.y ?? 0)}) rotate(${f(at.rot ?? 0)}) scale(${f(R.ku)})">${inner}</g>`; }
function setup(ch, pose, at) {
  at = { ...(pose.at ?? {}), ...at };
  const R = rig(ch, pose, at);
  IS = inkScale(R.ku); CUR = { who: ch.name }; R.Lt = lightOf(ch.o ?? {}); R.S = skinOf(R); arms(R);
  return R;
}
function drawFigureRaw(ch, pose = {}, at = {}) {
  const R = setup(ch, pose, at), who = ch.name, at2 = R.at, E = exprOf(pose), S = R.S;
  const farSide = R.face ? (R.depthOf("L") < 0 ? "L" : "R") : null, nearSide = farSide ? (farSide === "L" ? "R" : "L") : null;
  const cols = who === "boy" ? boyCols() : who === "mother" ? motherCols() : {};
  const legCols = who === "boy" ? boyLegCols(R) : who === "mother" ? { thigh: M.wrapper, thighS: M.wrapperT, shin: M.wrapper, shinS: M.wrapperT, foot: S.sk, footS: S.skS, thighTo: 0.9, shinDabs: 0 } : { thigh: S.sk, thighS: S.skS, shin: S.sk, shinS: S.skS, foot: S.sk, footS: S.skS, thighTo: 0.02 };
  const armOut = (Sd) => { const A = R.arms[Sd]; if (!A) return ""; const far = Sd === farSide; logArmHand(R, A, { under: far && Math.abs(Math.sin(R.tw)) > 0.5 }); return armSvg(R, A, cols, R.Lt, { far: far && Math.abs(Math.sin(R.tw)) > 0.5 }); };
  const legOrder = farSide ? [farSide, nearSide] : ["L", "R"];
  const legsSvg = legOrder.map((Sd) => legSvg(R, Sd, legCols, R.Lt, { seated: pose.seated })).join("");
  if (!pose.noFeetLog && Math.abs(at2.rot ?? 0) < 20) for (const Sd of ["L", "R"]) logFoot({ owner: `${at2.owner ?? who}.${Sd}`, at: R.px(lp(R.legs[Sd].heel, R.legs[Sd].toe, 0.5)), planted: !pose.airFeet && !pose.seated, on: pose.airFeet ? undefined : at2.on });
  let s = "";
  if (at2.only) {   // partial draws for layered pairs: at.only = ["far" (the far arm), "core" (legs, body, neck, head), "near" (the near arm(s)), "armL" | "armR" (that arm alone)]
    const on = (k) => at2.only.includes(k), body = who === "boy" ? boyBody : who === "sister" ? sisterBody : motherBody;
    if (on("far") && farSide && R.arms[farSide]) s += armOut(farSide);
    if (on("core")) s += legsSvg + body(R) + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt);
    if (on("near")) s += (nearSide ? [nearSide] : ["L", "R"]).filter((Sd) => R.arms[Sd]).map(armOut).join("");
    for (const Sd of ["L", "R"]) if (on("arm" + Sd) && R.arms[Sd]) s += armOut(Sd);
    logHeadOf(R);
    return group(R, s);
  }
  if (farSide && R.arms[farSide]) s += armOut(farSide);
  s += legsSvg + (who === "boy" ? boyBody(R) : who === "sister" ? sisterBody(R) : motherBody(R));
  const near = nearSide ? [nearSide] : ["L", "R"], hiArm = (Sd) => R.arms[Sd] && R.arms[Sd].W[1] < R.headC[1] + R.F.ry;
  s += near.filter((Sd) => R.arms[Sd] && !hiArm(Sd)).map(armOut).join("") + neckSvg(R, R.Lt) + headSvg(R, E, R.Lt) + near.filter(hiArm).map(armOut).join("");
  logHeadOf(R);
  return group(R, s);
}
// every colour is a LK.M colour; pulled a little toward the set's wall so the cast sits in the room (emissive lights, the shirt / dress / scarf and the ink stay)
const hex2 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function toneSvg(svg) {
  const th = cl(LK.threat(), 0, 1), amt = 0.08 + 0.12 * th, amb = hex2(M.wall), keep = new Set([M.fire, M.fireHot, M.fireCore, M.flame, M.flameCore, M.glow, M.chest, M.feed, M.spark, M.spark2, M.lime, M.rimAmber, M.scarf, M.shirt, M.dress, INK].map((c) => c.toLowerCase())), memo = {};
  return svg.replace(/#[0-9a-fA-F]{6}\b/g, (c) => {
    const k = c.toLowerCase(); if (keep.has(k)) return c; if (memo[k]) return memo[k];
    const r = hex2(k).map((v, i) => v + (amb[i] - v) * amt); return (memo[k] = "#" + r.map((v) => Math.round(cl(v, 0, 255)).toString(16).padStart(2, "0")).join(""));
  });
}
export function drawFigure(ch, pose = {}, at = {}) { return toneSvg(drawFigureRaw(ch, pose, at)); }

// =====================================================================================================================================================
// FACTORIES, POSES
export const boy = (o = {}) => ({ name: "boy", prop: SETS.boy, o, look: "legend" });
export const sister = (o = {}) => ({ name: "sister", prop: SETS.sister, o: { slip: 1, ...o }, look: "legend" });
export const mother = (o = {}) => ({ name: "mother", prop: SETS.mother, o, look: "legend" });
export const PEOPLE_KEYS = { boy, sister, mother };
const blinkOf = (t, seed, noBlink) => { if (noBlink) return 0; const ph = (t + seed * 1.37) % 4.6; return ph < 0.16 ? Math.sin(Math.PI * ph / 0.16) : 0; };
const SEED = { boy: 0.3, sister: 1.7, mother: 2.9 };
const LEG0 = { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } };
// standing pose (kit-compatible name): t drives breath; o.blinks = [times] forces blinks instead of the automatic ones
export function stand(t = 0, o = {}, who = "boy") { const bl = (o.blinks ?? []).reduce((m, b) => Math.max(m, 1 - Math.abs(t - b - 0.06) / 0.06), 0); return { t, blink: Math.max(0, bl, o.blinks ? 0 : blinkOf(t, SEED[who], o.noBlink)), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0 }, expr: o.expr ?? {} }; }
const KNEEL = { L: { hip: 8, knee: 98, foot: 180 }, R: { hip: 8, knee: 98, foot: 180 } };   // kneeling: the shin flat behind, the instep on the floor
const HEELS = { L: { hip: 82, knee: 172, foot: 180 }, R: { hip: 82, knee: 172, foot: 180 } };   // sitting on the heels
const base = (who, t, o, p) => ({ t, blink: blinkOf(t, SEED[who], o.noBlink), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, ...p, expr: { ...(p.expr ?? {}), ...(o.expr ?? {}) }, ...(o.at ? { at: { ...(p.at ?? {}), ...o.at } } : {}) });
const sw = (a, b, k) => a + (b - a) * k;   // blend
const lyingB = { at: { yaw: 62, rot: -90 }, pitch: 8, bend: 10, legs: { L: { hip: 25, knee: 50 }, R: { hip: 30, knee: 58 } }, head: { yaw: -40, tilt: 3, nod: 0 }, hands: { R: { hide: true }, L: { at: [9, 58, 26], pose: "open", elbow: -1 } } };   // on his side, front to the camera, upper arm laid forward over the cloth
export const POSES = {
  boy: {
    stand: (t, o) => base("boy", t, o, { expr: { brow: 0.3 } }),
    lying_asleep: (t, o) => base("boy", t, o, { ...lyingB, expr: { shut: true, part: 0.6 } }),
    lying_eyes: (t, o) => base("boy", t, o, { ...lyingB, expr: { open: 1, brow: 0.55, look: 0.5, part: 0.3 } }),
    frozen: (t, o) => { const sh = (o.k ?? 1) * 1, w = 2 * Math.PI * 8 * t; return base("boy", t, o, { at: { yaw: -25, rot: -90 }, pitch: 4, bend: 8, side: -92, legs: { L: { hip: 25, knee: 50 }, R: { hip: 30, knee: 58 } }, head: { yaw: 14, tilt: 0, nod: 6 }, hands: { L: { at: [-6.6, 52, 0], pose: "palm", elbow: o.eL ?? -1 }, R: { at: [2 + sh * Math.sin(w), 66 + sh * Math.sin(w + 1.3), 0], pose: "open", elbow: o.eR ?? -1 } }, expr: { open: 1, brow: 0.9, part: 0.6, look: 0.4 } }); },   // STORY shot 11: up on his L elbow (forearm on the mat), the free R hand ~10 u off the mat in front of the belly, shaking 1 u at 8 Hz (o.k scales the shake)
    kneel_slam: (t, o) => base("boy", t, o, { at: { yaw: 45 }, root: [0, 36, 0], pitch: 64, bend: 8, legs: KNEEL, head: { yaw: 0, tilt: 0, nod: 43 }, hands: { R: { at: [-3, 22, 56], pose: "palm", holds: "jar" }, L: { at: [8, 4, 64], pose: "palm" } }, expr: { brow: -0.7, part: 0.5, lookY: 0.8 } }),   // head pitched 25 deg down, eyes on the jar; kneeling over the jar (mouth down, 32 u in front of the knees): R hand flat on the base, L hand slides the lid under at the rim
    jar_up: (t, o) => base("boy", t, o, { at: { yaw: 30 }, pitch: -6, legs: { L: { hip: 4, knee: 6 }, R: { hip: -4, knee: 4 } }, hands: { R: { at: [-1, 118, 31], pose: "palm", holds: "jar" }, L: { at: [14, 118, 31], pose: "palm", holds: "jar" } }, expr: { brow: 0.6, part: 0.4 } }),
    drag: (t, o) => base("boy", t, o, { at: { yaw: 90 }, pitch: -22, legs: { L: { hip: -18, knee: 30 }, R: { hip: 8, knee: 36 } }, hands: { L: { px: o.L, pose: "grip" }, R: { px: o.R, pose: "grip" } }, expr: { brow: 0.7, part: 0.8 } }),
    wrists: (t, o) => base("boy", t, o, { at: { yaw: 90 }, pitch: -30, root: [0, 8, 0], seated: true, legs: { L: { hip: 115, knee: 165 }, R: { hip: 110, knee: 166 } }, hands: { L: { px: o.L, pose: "grip" }, R: { px: o.R, pose: "grip" } }, expr: { brow: 0.7, part: 0.8 } }),
    brace: (t, o) => base("boy", t, o, { at: { yaw: 90 }, pitch: -24, root: [0, 49, 0], ...(o.lookAt ? { lookAt: o.lookAt } : {}), head: { yaw: o.turn ?? 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, legs: { L: { hip: 42, knee: 8, foot: -8 }, R: { hip: -14, knee: 28 } }, hands: { L: { px: o.L, pose: "grip" }, R: { px: o.R, pose: "grip" } }, expr: { brow: 0.8, part: 0.6, ...(o.lookAt ? { lookY: 0.7 } : {}) } }),   // o.lookAt = [px, py]: the head turns / pitches to look at that screen point (shot 23: the lamp by his hand); o.turn deg turns the head toward the camera
    smash_wind: (t, o) => base("boy", t, o, { at: { yaw: 70 }, pitch: -8, twist: -26, legs: { L: { hip: 4, knee: 6 }, R: { hip: -16, knee: 14 } }, hands: { R: { at: [-6, 156, -14], pose: "hold", holds: "lamp" }, L: { at: [14, 106, 14], pose: "open" } }, expr: { brow: -0.8, part: 0.3 } }),
    smash: (t, o) => base("boy", t, o, { at: { yaw: 70 }, pitch: 30, twist: 10, legs: { L: { hip: 28, knee: 40 }, R: { hip: -10, knee: 18 } }, hands: { R: { at: [-6, 40, 42], pose: "hold", holds: "lamp" }, L: { at: [10, 70, 12], pose: "open" } }, expr: { brow: -0.8, part: 1.1 } }),
    sit_hold: (t, o) => base("boy", t, o, { at: { yaw: 35 }, root: [0, o.rootY ?? 20, 0], pitch: 8, side: o.side ?? 0, seated: true, legs: HEELS, head: { yaw: 0, tilt: 0, nod: 21 }, hands: { L: { px: o.L, pose: "grip", elbow: o.eL ?? -1 }, R: { px: o.R, pose: "grip", elbow: o.eR ?? 1 } }, expr: { brow: 0.7 } }),   // Fable check 1 item 7: sits on his heels turned 35 deg to screen-right, head tipped 15 deg toward her; L (far) hand cups her far shoulder, R (near) hand on her knees
  },
  sister: {
    stand: (t, o) => base("sister", t, o, { expr: { brow: 0.1 } }),
    lying_asleep: (t, o) => base("sister", t, o, { at: { yaw: -15, rot: -90 }, pitch: 4, bend: 8, legs: { L: { hip: 52, knee: 84 }, R: { hip: 60, knee: 98 } }, head: { yaw: 0, tilt: 8, nod: 0 }, hands: { R: { at: [-12, 89, 12], pose: "palm", elbow: -1 }, L: { at: [9, 56, 16], pose: "open", elbow: -1 } }, expr: { shut: true, part: 0.7 } }),   // on her side, a hand under the cheek
    lying_finger: (t, o) => base("sister", t, o, { at: { yaw: 25, rot: -90 }, pitch: 4, bend: 8, legs: { L: { hip: 58, knee: 92 }, R: { hip: 66, knee: 100 } }, head: { yaw: 0, tilt: 6, nod: 0 }, hands: { R: { at: [-12, 89, 12], pose: "palm", elbow: -1 }, L: { at: [8, 86, 26], pose: "point", elbow: 1, ang: 30 } }, expr: { shut: true, part: 0.9 } }),   // on her side, the lower arm bent under her head, ONE index lobe poking forward-up
    lying_cool: (t, o) => base("sister", t, o, { at: { yaw: 70, rot: -90 }, pitch: -4, legs: { L: { hip: 40, knee: 70 }, R: { hip: 48, knee: 84 } }, head: { yaw: 0, tilt: 12, nod: -12 }, hands: { R: { at: [-8, 62, 18], pose: "open" }, L: { at: [12, 66, 6], pose: "open" } }, expr: { shut: true, part: 1.6 } }),
    limp: (t, o) => base("sister", t, o, { at: { yaw: 90 }, root: [0, 8, 0], pitch: -55, seated: true, legs: { L: { hip: 86, knee: 8, foot: 25 }, R: { hip: 80, knee: 12, foot: 25 } }, head: { yaw: 0, tilt: 16, nod: 16 }, hands: { L: { at: [12, 3, 10], pose: "open" }, R: { at: [-12, 3, 10], pose: "open" } }, expr: { shut: true, part: 0.8 } }),
    lying_back: (t, o) => base("sister", t, o, { at: { yaw: 90, rot: -90 }, legs: { L: { hip: 2, knee: 4, foot: 25 }, R: { hip: -2, knee: 2, foot: 25 } }, head: { yaw: 0, tilt: 8, nod: 6 }, hands: { L: { at: [11, 114, 2], pose: "open" }, R: { at: [-11, 114, 2], pose: "open" } }, expr: { shut: true, part: 0.8 } }),
    reach: (t, o) => base("sister", t, o, { at: { yaw: -90, rot: o.rot ?? 55 }, legs: { L: { hip: 36, knee: 80 }, R: { hip: 34, knee: 84 } }, head: { yaw: o.hyaw ?? 50, tilt: 8, nod: -6 }, hands: { L: o.L ? { px: o.L, pose: "palm", elbow: o.eL ?? 1 } : { at: [12, 56, 14], pose: "open" }, R: { at: [-9, 60, 8], pose: "open" } }, expr: { open: 0.5, brow: 0.4, part: 0.5, look: 0.3 } }),   // on her back diagonal across his lap, head up-right (rot 55), face 3/4 to the camera, knees up; her camera-side arm (L) = the reaching one (o.L px)
  },
  mother: {
    stand: (t, o) => base("mother", t, o, { expr: { brow: 0 } }),
    burst: (t, o) => base("mother", t, o, { at: { yaw: 50 }, pitch: 5, twist: 8, legs: { L: { hip: 34, knee: 22 }, R: { hip: -8, knee: 6 } }, head: { yaw: -14, tilt: 0, nod: 4 }, hands: { R: { at: [-12, 156, 58], pose: "hold", holds: "torch" }, L: { at: [30, 134, 4], pose: "palm" } }, expr: { brow: 0.9, part: 0.9 } }),   // torch hand at head height held out from the body (arm ~45 deg up), L hand flat on an implied jamb at shoulder height
    wrap: (t, o) => base("mother", t, o, { at: { yaw: 40 }, root: [0, 40, 0], pitch: 20, bend: 4, side: o.side ?? 0, legs: KNEEL, head: { yaw: 0, tilt: 0, nod: o.nod ?? 24 }, hands: { L: { px: o.L, pose: "palm", elbow: o.eL ?? 1 }, R: { px: o.R, pose: "palm", elbow: o.eR ?? 1 } }, expr: { brow: 0.8, part: 0.5 } }),   // item 8: kneels behind and screen-left of the boy, torso leaning 20 deg toward screen-right, forehead on his crown; near arm (R) to the sister's waist, far arm (L) behind him, its hand on his far shoulder
    sweep: (t, o) => { const k = o.k ?? 0; return base("mother", t, o, { at: { yaw: 70 }, root: [0, 54, 0], pitch: sw(56, 50, k), bend: 8, legs: { L: { hip: 65, knee: 108 }, R: { hip: 58, knee: 100 } }, head: { yaw: 0, tilt: 0, nod: 46 }, hands: { R: { at: [-12, sw(32, 31, k), sw(30, 44, k)], pose: "hold", holds: "handbroom", elbow: -1 }, L: { at: [10, 16, 50], pose: "hold", holds: "basket", elbow: -1 } }, expr: { brow: 0, lookY: 0.8 } }); },   // head pitched 30 deg down, eyes on the broom tip (item 19); bent from the hips ~50 deg (knees bent so the hands reach the floor); k0 pull (broom at arm's length), k1 lift (broom at the basket lip)
    door: (t, o) => base("mother", t, o, { at: { yaw: 150 }, legs: { L: { hip: 4, knee: 4 }, R: { hip: -2, knee: 10 } }, head: { yaw: -40, tilt: 0, nod: 0 }, hands: { R: o.R ? { px: o.R, pose: "hold", holds: "basket", elbow: o.eR ?? 1 } : { at: [-26, 84, 6], pose: "hold", holds: "basket" }, L: o.L ? { px: o.L, pose: "grip", elbow: o.eL ?? -1 } : { at: [-30, 130, 6], pose: "grip" } }, expr: { brow: 0.1 } }),   // item 9 (Sol ref 5): back 3/4, her RIGHT side to the camera; basket on the RIGHT hip (R hand on its lower front), LEFT hand grips the door edge at shoulder height (px o.L: the grip lands on the door bar)
    freeze: (t, o) => base("mother", t, o, { at: { yaw: 150 }, legs: { L: { hip: 2, knee: 2 }, R: { hip: -2, knee: 6 } }, head: { yaw: -48, tilt: -3, nod: 0 }, pitch: -2, hands: { R: o.R ? { px: o.R, pose: "hold", holds: "basket", elbow: o.eR ?? 1 } : { at: [-26, 84, 6], pose: "hold", holds: "basket" }, L: o.L ? { px: o.L, pose: "open", elbow: o.eL ?? -1, spread: 15 } : { at: [-19 * 0.87, 61, 0], pose: "open", spread: 15 } }, shUp: 2, blink: 0, expr: { open: 1.15, brow: 0.9, part: 0.7, glint: 0.8 } }),   // item 9 cell 19: the L arm has let go and hangs straight (hand at h 61, 19 u screen-left of the spine, lobes spread 15 deg), shoulders up 2 u (o.up), head back 3 deg, weight on both feet, the basket tipped 5 deg
  },
};
export const POSE_NAMES = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, Object.keys(v)]));
export function pose(who, name, t = 0, o = {}) { const g = POSES[who]?.[name]; if (!g) throw new Error(`AP.pose: no pose ${who}.${name} (have ${POSE_NAMES[who]?.join(", ")})`); return g(t, o); }
// joints for builders (px)
export function joints(ch, pose, at) {
  const R = setup(ch, pose, at); const J = {}, Jp = {};
  const put = (k, p) => { if (p) { J[k] = [p[0], -p[1], 0]; Jp[k] = R.px(p); } };
  put("pelvis", R.pelvis); put("head", R.headC); put("neck", R.neckB); put("chest", R.levels[1].c); put("waist", R.levels[2].c); put("shoulderL", R.shL); put("shoulderR", R.shR);
  for (const S of ["L", "R"]) { const A = R.arms[S]; if (A) { put("elbow" + S, A.E); put("wrist" + S, A.W); put("grip" + S, A.grip); } put("knee" + S, R.legs[S].K); put("ankle" + S, R.legs[S].A); put("hip" + S, R.legs[S].H); }
  return { J, Jp, R };
}
export function anchors(ch, pose, at) { const { Jp } = joints(ch, pose, at); return { origin: [at.x, at.y], hip: Jp.pelvis, head: Jp.head, wristL: Jp.wristL ?? Jp.shoulderL, wristR: Jp.wristR ?? Jp.shoulderR, gripL: Jp.gripL ?? Jp.wristL, gripR: Jp.gripR ?? Jp.wristR }; }
export function faceAt(ch, pose, at) {   // px: the cheek on the camera side, the hair on top, the top of the head
  const R = setup(ch, pose, at), F = R.F, hc = R.headC, rt = (p) => R.px(add(hc, rot2(p, R.tilt))), fs = Math.sign(R.fx) || 1;
  return { cheek: rt([fs * F.rx * 0.55, 3.5]), hair: rt([0, -F.ry * 0.85]), top: rt([0, -F.ry]), chin: rt([0, F.ry * 0.95]) };
}
export const project = (p3, at, yaw = 0) => { const q = proj(p3, yaw * D2R); const k = at.u ?? at.k; return [at.x + q[0] * k, at.y + q[1] * k]; };

// =====================================================================================================================================================
// PROPS: placeholder boxes at DESIGN-SETS section 2 sizes, origin = the grip point, k px per u. Colours are M.
const PROP = { jar: { grip: [0, 0] }, lamp: { grip: [0, 3] }, broom: { grip: [0, 0] }, basket: { grip: [-13, 0] }, handbroom: { grip: [0, 0] }, torch: { grip: [0, 8] } };
export function prop(kind, x, y, k, o = {}) {
  const fl = o.flame ?? 1, T = (inner) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(o.rot ?? 0)}) scale(${f(k)})">${inner}</g>`;
  if (kind === "jar") return T(`<rect x="-6.5" y="-10" width="13" height="20" rx="3" fill="${M.jar}" stroke="${INK}" stroke-width="0.7"/><rect x="-5.2" y="-8" width="2.4" height="14" rx="1.2" fill="${M.jarT}" opacity="0.8"/><rect x="-6.4" y="6.5" width="12.8" height="3.4" rx="1.4" fill="${M.jarBase}" opacity="0.5"/><path d="M-7.5,-10 L7.5,-10 L6.8,-12.6 L-6.8,-12.6 Z" fill="${M.ochre}" stroke="${INK}" stroke-width="0.7"/>`);
  if (kind === "lamp") return T(`<path d="M-9,-3 Q0,2.4 9,-3 L8,3 Q0,6 -8,3 Z" fill="${M.lampLit}" stroke="${INK}" stroke-width="0.7"/><path d="M-2.4,3 L2.4,3 L3.4,9 L-3.4,9 Z" fill="${M.lampOff}" stroke="${INK}" stroke-width="0.6"/><ellipse cx="0" cy="-5.6" rx="1.3" ry="${f(2.6 * fl)}" fill="${M.flame}"/>`);
  if (kind === "broom") return T(`<path d="M-2.2,-27 L2.2,-27 L4.6,28 L-4.6,28 Z" fill="${M.beam}" stroke="${INK}" stroke-width="0.7"/><path d="M-1,-26 L-2,28 M1,-26 L2,28" stroke="${M.beamT}" stroke-width="0.5"/><rect x="-3.4" y="-2" width="6.8" height="2.6" fill="${M.ochre}" stroke="${INK}" stroke-width="0.4"/>`);
  if (kind === "handbroom") return T(`<path d="M-2.6,6 L2.6,6 L5.6,34 L-5.6,34 Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.7"/><path d="M-1.2,8 L-2.4,33 M0.6,8 L0.4,33 M2,8 L3,33" stroke="${M.frondT}" stroke-width="0.5"/><rect x="-1.9" y="-4" width="3.8" height="12" rx="1.4" fill="${M.beam}" stroke="${INK}" stroke-width="0.6"/><rect x="-3.1" y="4.6" width="6.2" height="2.6" fill="${M.ochre}" stroke="${INK}" stroke-width="0.4"/>`);   // short palm-rib hand broom ~38 u, origin = the grip, bristles to +y
  if (kind === "basket") { const dp = o.deep ? 11 : 7, bx = dp === 11 ? 11.5 : 12, fl = Array.from({ length: 12 }, (_, i) => { const x = -10 + 20 * hash(300 + i) * 0.98, y = -7 - 1.2 - 2.6 * Math.max(0, 1 - (x / 11) ** 2) * hash(320 + i); return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.45 + 0.4 * hash(340 + i))}" fill="${i % 3 ? mix(M.ash, M.blouse, 0.45) : M.ashT}"/>`; }).join("");   // basket 30 u wide rim; ash mound with 12 flecks above the rim (o.deep: 18 u deep body, the door cells)
    return T(`<path d="M-15,-7 L15,-7 L${bx},${dp} L${-bx},${dp} Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.8"/><path d="M-13,-3 L13,-3 M-12.5,1 L12.5,1${dp === 11 ? " M-12,5 L12,5" : ""}" stroke="${M.frondT}" stroke-width="0.6"/><ellipse cx="0" cy="-7" rx="15" ry="2" fill="${M.ash}" stroke="${INK}" stroke-width="0.6"/><path d="M-11,-7 Q-6,-12.2 0,-12.6 Q6,-12.2 11,-7 Q0,-5.4 -11,-7 Z" fill="${M.ash}" stroke="${M.ashT}" stroke-width="0.4"/><path d="M-5,-9.5 Q0,-12 6,-9.6" stroke="${M.ashT}" stroke-width="0.5" fill="none"/>${fl}`); }
  if (kind === "torch") return T(`<path d="M-3.4,-24 L3.4,-24 L2,30 L-2,30 Z" fill="${M.frond}" stroke="${INK}" stroke-width="0.7"/><path d="M-1.4,-22 L-0.6,28 M1.4,-22 L0.6,28" stroke="${M.frondT}" stroke-width="0.5"/>` + LK.lightBlobs(0, -42 * fl, [20 * fl, 11 * fl], M.firePool, [0.2, 0.4], 3, 1.4) + `<path d="M-5,-23 Q-9,-38 0,-56 Q9,-38 5,-23 Z" fill="${M.fire}" stroke="${M.fireHot}" stroke-width="0.6"/><path d="M-2.6,-24 Q-4.6,-34 0,-45 Q4.6,-34 2.6,-24 Z" fill="${M.fireHot}"/><path d="M-1.2,-24 Q-1.8,-30 0,-35 Q1.8,-30 1.2,-24 Z" fill="${M.fireCore}"/>`);
  return "";
}
export function held(ch, pose, at, o = {}) {   // a placeholder prop hung from a hand's grip (heldProp, logged)
  const R = setup(ch, pose, at), Sd = o.hand ?? "R", A = R.arms[Sd]; if (!A) return "";
  const k = R.ku, g = { ...(PROP[o.kind] ?? { grip: [0, 0] }), ...(o.grip ? { grip: o.grip } : {}) }, p = heldProp({ id: o.id ?? o.kind, hand: { grip: R.px(A.grip), ang: (R.at.rot ?? 0) + A.ang }, by: `${R.at.owner ?? ch.name}.${Sd}`, grip: g.grip, k, turn: false, rot0: o.rot ?? 0 });
  return prop(o.kind, p.x, p.y, k, { rot: o.rot ?? 0, flame: o.flame, deep: o.deep });
}
