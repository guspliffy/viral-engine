// Attached limbs for code-drawn (svg2d) clips. A hand is NEVER drawn alone: attachedArm() draws one continuous tapered
// sleeve + forearm + wrist from a root (a frame edge, or a body point = a shoulder) to the wrist, then the hand on the
// wrist, in ONE group, so the hand cannot exist without its arm (Jonny 29 Nov: "the hand isn't attached to the body",
// "arms glitchy, head detached"). The hand's size is clamped to the arm's length, so it can never be 3x the door.
//   attachedArm({ root, hand, scale, sleeve, skin, pose, W, H }) -> svg string
//     root   'bottom' | 'left' | 'right' | 'top' (a frame edge; the arm enters from outside it), or { edge, at } with
//            at 0..1 along that edge (default 0.7), or { x, y } a body point (a shoulder: the arm gets a round cap)
//     hand   { x, y } the WRIST (the hand sits beyond it, pointing the way the arm runs)
//     scale  hand size from depth (1 = a 190 px palm); clamped to [0.15, armLength / 300]
//     sleeve / skin  colours (default: a maroon hoodie cuff, medium-brown skin)
//     detail true = tapered fingers, joint creases, nails, knuckle bumps (opt-in); thick = finger width factor
//     pose   'open' (fingers out) | 'grip' (a loose fist) | 'palm' (flat, thumb out: pushing) | 'point' (index out)
//            | 'pinch' (thumb tip to index tip, the other fingers folded: something thin held at about (-106, -282))
//            | 'hold' (the fist CLOSED AROUND a bar: torch, latch, handle, rail, key bow, cloth hem)
//     bar    pose 'hold' only: { d, fill } the held thing's thickness in screen px and its fill. It runs across the fist,
//            square to the arm, through the point 120 hand units beyond the wrist (barAt() gives that point in the
//            frame): draw the prop first, aim the arm so the prop crosses there, and the fist redraws its middle with
//            the fingers curled over its front, the thumb across them and contact shadows at both sides.
// The hand look is LL.meHand's (legend-llorona.mjs), drawn in the arm's own frame: wrist at the origin, fingers up (-y).
const n = (v) => +v.toFixed(2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const INK = "#14100c";
const lerp_ = (a, b, u) => a + (b - a) * u;
export const POSES = ["open", "grip", "palm", "point", "pinch", "hold"];
const POSE = { open: { curl: 0.1, thumb: 0.5, index: 1 }, grip: { curl: 0.9, thumb: 0.3, index: 0 }, palm: { curl: 0, thumb: 0.8, index: 1 }, point: { curl: 0.95, thumb: 0.2, index: 1 }, pinch: { curl: 0.85, thumb: 1, index: 0 } };

// where the arm enters: a point outside the frame edge, or the given body point
export function rootPoint(root, W = 1080, H = 1920) {
  if (root && typeof root === "object" && root.x != null) return { x: root.x, y: root.y, body: true };
  const edge = typeof root === "string" ? root : root?.edge ?? "bottom", at = clamp(typeof root === "object" && root ? root.at ?? 0.7 : 0.7, 0, 1), out = 170;
  if (edge === "left") return { x: -out, y: at * H };
  if (edge === "right") return { x: W + out, y: at * H };
  if (edge === "top") return { x: at * W, y: -out };
  return { x: at * W, y: H + out };
}

// where a 'hold' fist's bar centre lands in the frame (aim the arm so the prop passes through it)
export function barAt(o = {}) {
  const r = rootPoint(o.root, o.W ?? 1080, o.H ?? 1920), w = o.hand ?? { x: 540, y: 960 }, dx = w.x - r.x, dy = w.y - r.y, len = Math.max(1, Math.hypot(dx, dy));
  const k = clamp(o.scale ?? 1, 0.15, Math.max(0.15, len / 300));
  return { x: w.x + dx / len * 120 * k, y: w.y + dy / len * 120 * k };
}
// the closed fist around a bar, in the arm's frame (wrist at the origin, fingers up): bar centre at (0, -120)
function holdHand(o, k, skin, skinS) {
  const d = clamp((o.bar?.d ?? 30) / k, 18, 90), fill = o.bar?.fill ?? "#3a3030", by = -120, t = by - d / 2, b = by + d / 2;
  let s = `<path d="M-88,6 Q-102,-80 -94,${n(t - 40)} Q0,${n(t - 70)} 94,${n(t - 40)} Q104,-80 86,6 Q0,34 -88,6 Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<rect x="-118" y="${n(t)}" width="236" height="${n(d)}" fill="${fill}"/><path d="M-118,${n(t)} L118,${n(t)} M-118,${n(b)} L118,${n(b)}" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<path d="M-100,${n(t)} h12 v${n(d)} h-12 Z M88,${n(t)} h12 v${n(d)} h-12 Z" fill="#000" opacity="0.32"/>`;   // contact shadows
  [[-64, 36, 4], [-22, 38, 12], [22, 38, 9], [62, 32, 0]].forEach(([fx, fw, dl]) => {
    const tip = b + 8 + dl - fw / 2, top = t - 30;
    s += `<ellipse cx="${fx}" cy="${n(tip + fw / 2 + 4)}" rx="${n(fw * 0.42)}" ry="6" fill="#000" opacity="0.25"/>`;
    s += `<path d="M${fx},${n(top)} L${fx},${n(tip)}" stroke="${INK}" stroke-width="${fw + 5.2}" stroke-linecap="round"/><path d="M${fx},${n(top)} L${fx},${n(tip)}" stroke="${skin}" stroke-width="${fw}" stroke-linecap="round"/>`;
    s += `<path d="M${n(fx - fw * 0.3)},${n(t + 6)} Q${fx},${n(t + 12)} ${n(fx + fw * 0.3)},${n(t + 6)}" fill="none" stroke="${skinS}" stroke-width="2.4" opacity="0.8"/>`;
  });
  s += `<path d="M-84,${n(t - 34)} Q0,${n(t - 46)} 84,${n(t - 34)}" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.55"/>`;
  const thumb = `M-76,-24 Q-108,${n(b + 14)} -70,${n(b + 6)} L-30,${n(b + 2)}`;
  s += `<path d="${thumb}" fill="none" stroke="${INK}" stroke-width="47" stroke-linecap="round" stroke-linejoin="round"/><path d="${thumb}" fill="none" stroke="${skin}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s + `<path d="M-60,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.6"/>`;
}

// o.mitt (opt-in, 1 Dec 2026; the producer: "less detail with the hands ... might actually improve the looks"): a clean
// mitten hand in the same frame: the thumb + ONE finger mass with two soft finger lines, no nails, no knuckles. The pose
// still reads: curl shortens the mass, 'point' keeps one finger out, 'pinch' brings a finger nub to the thumb tip
// (still about (-106, -282)); 'hold' stays the closed fist round its bar.
function mittShape(pose, skin, skinS) {
  const P = POSE[pose] ?? POSE.open, c = P.curl, th = P.thumb, PIN = pose === "pinch", top = -170 - 140 * (1 - 0.66 * c), ty0 = -40 - 30 * th, st = `fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"`; let s = "";
  if (pose === "point") s += `<path d="M-42,-150 L-44,-316 Q-23,-340 -2,-316 L-4,-150 Z" ${st}/>`;
  if (PIN) s += `<path d="M-74,-30 Q-156,-70 -154,-170 Q-152,-252 -116,-276 Q-92,-266 -100,-200 Q-102,-110 -60,4 Z" ${st}/><path d="M-94,-176 Q-104,-258 -86,-288 Q-58,-286 -54,-226 Z" ${st}/>`;
  else s += `<path d="M-72,-40 Q${n(-150 - 20 * th)},${n(-60 - 40 * th)} ${n(-150 - 10 * th)},${n(ty0 - 70)} Q-120,${n(ty0 - 90)} -96,${n(ty0 - 40)} Q-70,-10 -60,6 Z" ${st}/>`;
  s += `<path d="M-88,6 Q-102,-80 -92,${n(top + 34)} Q-90,${n(top - 4)} -46,${n(top - 12)} Q8,${n(top - 22)} 54,${n(top - 8)} Q94,${n(top + 8)} 94,${n(top + 56)} Q104,-80 86,6 Q0,34 -88,6 Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  const fl = 62 * (1 - 0.5 * c);
  return s + `<path d="M-30,${n(top - 4)} L-28,${n(top - 4 + fl)} M18,${n(top - 8)} L18,${n(top - 8 + fl)}" fill="none" stroke="${skinS}" stroke-width="3" stroke-linecap="round" opacity="0.6"/><path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.5"/>`;
}
// the mitten hand alone, for an arm whose sleeve the caller draws as one continuous shape (shoulder -> elbow -> wrist):
// mittHand({ hand: { x, y } the wrist, ang (deg, 0 = fingers up), scale, skin, pose, bar }) -> svg
export function mittHand(o = {}) {
  const k = o.scale ?? 1, skin = o.skin ?? "#c48a5e", skinS = mixc(skin, "#3a1a10", 0.38), w = o.hand ?? { x: 0, y: 0 };
  return `<g transform="translate(${n(w.x)},${n(w.y)}) rotate(${n(o.ang ?? 0)}) scale(${n(k)})">` + (o.pose === "hold" ? holdHand(o, k, skin, skinS) : mittShape(o.pose, skin, skinS)) + "</g>";
}
export function attachedArm(o = {}) {
  const W = o.W ?? 1080, H = o.H ?? 1920, r = rootPoint(o.root, W, H), w = o.hand ?? { x: W / 2, y: H / 2 };
  const dx = w.x - r.x, dy = w.y - r.y, len = Math.max(1, Math.hypot(dx, dy)), ang = Math.atan2(dx, -dy) * 180 / Math.PI;
  const k = clamp(o.scale ?? 1, 0.15, Math.max(0.15, len / 300));                 // the hand can never outgrow its arm
  const sleeve = o.sleeve ?? "#8a2e3a", skin = o.skin ?? "#c48a5e", skinS = mixc(skin, "#3a1a10", 0.38), sleeveS = mixc(sleeve, "#000000", 0.35);
  const P = POSE[o.pose] ?? POSE.open, cl = P.curl, th = P.thumb, L = len / k;     // L = arm length in the hand's own units
  const wr = 85, ro = r.body ? 118 : 120;                                          // half-widths at the wrist and at the root
  let s = `<g transform="translate(${n(w.x)},${n(w.y)}) rotate(${n(ang)}) scale(${n(k)})">`;
  // ONE tapered shape: root -> wrist (a body root gets a round shoulder cap), a cuff band at the wrist, creases
  s += `<path d="M${-wr},10 L${wr},10 L${ro},${n(L)} L${-ro},${n(L)} Z" fill="${sleeve}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  if (r.body) s += `<circle cx="0" cy="${n(L)}" r="${ro}" fill="${sleeve}" stroke="${INK}" stroke-width="3"/>`;
  s += `<path d="M${-wr - 5},26 Q0,48 ${wr + 5},26 L${wr + 7},62 Q0,84 ${-wr - 7},62 Z" fill="${mixc(sleeve, "#ffffff", 0.08)}" stroke="${INK}" stroke-width="2.4"/>`;
  s += `<path d="M-40,${n(Math.min(L * 0.3, 260))} Q-50,${n(Math.min(L * 0.55, 480))} -${ro - 30},${n(L * 0.9)} M44,${n(Math.min(L * 0.35, 300))} Q54,${n(Math.min(L * 0.6, 520))} ${ro - 20},${n(L * 0.95)}" fill="none" stroke="${sleeveS}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  if (o.pose === "hold") return s + holdHand(o, k, skin, skinS) + "</g>";
  if (o.mitt) return s + mittShape(o.pose, skin, skinS) + "</g>";
  // the thumb (behind the palm)
  const ty0 = -40 - 30 * th;
  const PIN = o.pose === "pinch";
  if (PIN) s += `<path d="M-74,-30 Q-156,-70 -154,-170 Q-152,-252 -116,-276 Q-92,-266 -100,-200 Q-102,-110 -60,4 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-140,-150 Q-128,-158 -116,-150 M-142,-200 Q-128,-208 -112,-200" fill="none" stroke="${skinS}" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>`;
  else s += `<path d="M-72,-40 Q${n(-150 - 20 * th)},${n(-60 - 40 * th)} ${n(-150 - 10 * th)},${n(ty0 - 70)} Q-120,${n(ty0 - 90)} -96,${n(ty0 - 40)} Q-70,-10 -60,6 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // the palm
  s += `<path d="M-88,6 Q-102,-80 -88,-170 L88,-170 Q104,-80 86,6 Q0,34 -88,6 Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.6"/>`;
  // four fingers: open = long and straight, curl = short and folded; 'point' keeps the index out
  // o.detail (opt-in, 30 Nov 2026): tapered fingers with two joint creases, small nails, knuckle bumps, a thumb nail,
  // wrist creases; o.thick (default 1) = finger width factor (a heavy hand). Without o.detail the hand is unchanged.
  const DT = !!o.detail, TH = DT ? o.thick ?? 1 : 1, nail = mixc(skin, "#ffffff", 0.5);
  [[-66, 1.0], [-22, 1.12], [22, 1.04], [64, 0.84]].forEach(([fx, f], i) => {
    const pin = PIN && i === 0, c = pin ? 0.28 : o.pose === "point" && i === 1 ? 0.05 : cl, L2 = 150 * f * (1 - 0.55 * c) * (o.pose === "point" && i === 1 ? 1.25 : 1), fw = (38 - (i === 3 ? 6 : 0)) * TH, tipY = -170 - L2, bend = 28 * c;
    if (DT) {
      const bw = fw / 2, tw = fw * 0.37, tx = fx + bend * 0.3 - (pin ? 26 : 0), my = -165 - L2 * 0.5;
      s += `<path d="M${n(fx - bw)},-158 Q${n(fx - bw - 1.5)},${n(my)} ${n(tx - tw)},${n(tipY + tw)} Q${n(tx - tw)},${n(tipY - 7)} ${n(tx)},${n(tipY - 8)} Q${n(tx + tw)},${n(tipY - 7)} ${n(tx + tw)},${n(tipY + tw)} Q${n(fx + bw + 1.5)},${n(my)} ${n(fx + bw)},-158 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
      for (const q of c > 0.5 ? [0.5] : [0.36, 0.68]) { const y = -168 - L2 * q, hw = lerp_(bw, tw, q) - 4, x = lerp_(fx, tx, q); s += `<path d="M${n(x - hw)},${n(y + 2)} Q${n(x)},${n(y - 5)} ${n(x + hw)},${n(y + 2)}" fill="none" stroke="${skinS}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>`; }
      if (c < 0.5) { const nw = tw * 0.66, y1 = tipY + tw * 1.7; s += `<path d="M${n(tx - nw)},${n(y1)} L${n(tx - nw)},${n(tipY + 5)} Q${n(tx)},${n(tipY - 5)} ${n(tx + nw)},${n(tipY + 5)} L${n(tx + nw)},${n(y1)} Q${n(tx)},${n(y1 + nw * 0.7)} ${n(tx - nw)},${n(y1)} Z" fill="${nail}" stroke="${skinS}" stroke-width="1.6" stroke-linejoin="round"/>`; }
      s += `<path d="M${n(fx - bw + 4)},-161 Q${n(fx)},-180 ${n(fx + bw - 4)},-161" fill="none" stroke="${skinS}" stroke-width="2.6" stroke-linecap="round" opacity="0.75"/>`;
      return;
    }
    s += `<path d="M${fx - fw / 2},-160 L${fx - fw / 2 - 2},${n(tipY + fw / 2)} Q${fx - fw / 2},${n(tipY - 6)} ${n(fx + bend * 0.3)},${n(tipY - 8)} Q${n(fx + fw / 2 + 2)},${n(tipY - 6)} ${fx + fw / 2 + 2},${n(tipY + fw / 2)} L${fx + fw / 2},-160 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M${fx - fw / 2 + 3},${n(-170 - L2 * 0.45)} L${fx + fw / 2 - 3},${n(-170 - L2 * 0.45)}" stroke="${skinS}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>`;
  });
  if (DT) { const tx = PIN ? -128 : -143 - 10 * th, ty = PIN ? -246 : ty0 - 62; s += `<ellipse cx="${n(tx)}" cy="${n(ty)}" rx="12" ry="17" transform="rotate(-18 ${n(tx)} ${n(ty)})" fill="${nail}" stroke="${skinS}" stroke-width="1.6"/><path d="M-58,10 Q0,22 58,10 M-110,${n(ty0 + 6)} Q-96,${n(ty0 + 14)} -84,${n(ty0 + 4)}" fill="none" stroke="${skinS}" stroke-width="2.2" stroke-linecap="round" opacity="0.6"/>`; }
  else s += `<path d="M-70,-168 L-70,-150 M-26,-168 L-26,-150 M20,-168 L20,-150 M62,-168 L62,-150" stroke="${skinS}" stroke-width="3" opacity="0.5"/>`;
  return s + "</g>";
}

// A head is NEVER placed alone either: attachedNeck() draws the neck from the collar point to the jaw of a head drawn
// with translate(head.x, head.y) rotate(rot) scale(scale), jaw = (0, jaw) in head space, so whatever the head does
// (turn, tilt, rise, nod, crawl) the neck follows it (Jonny 30 Nov on Strigoi: "some heads were again not attached to
// some bodies"; the necks were drawn at fixed points while the heads moved). Draw the neck first, then the head over it.
//   attachedNeck({ base, head, rot, scale, jaw, wTop, wBot, skin, skinS, lw }) -> svg string
//     base   { x, y } the collar point on the body (move it with the body)
//     head   { x, y } the head's own origin, rot degrees, scale; jaw = the jaw's y in head units (default 10)
//     wTop / wBot  half-widths at the jaw and at the collar (default 3.8 / 5, in the figure's own units)
export function neckPoints(o = {}) {
  const b = o.base ?? { x: 0, y: 0 }, h = o.head ?? { x: 0, y: -20 }, a = (o.rot ?? 0) * Math.PI / 180, sc = o.scale ?? 1, jy = o.jaw ?? 10;
  const jx = h.x - Math.sin(a) * jy * sc, jyy = h.y + Math.cos(a) * jy * sc;
  const tx = jx + (h.x - jx) * 0.35, ty = jyy + (h.y - jyy) * 0.35;           // the top ends inside the head, which covers it
  return { bx: b.x, by: b.y, tx, ty };
}
export function attachedNeck(o = {}) {
  const { bx, by, tx, ty } = neckPoints(o), wTop = o.wTop ?? 3.8, wBot = o.wBot ?? 5, skin = o.skin ?? "#c48a5e", skinS = o.skinS ?? mixc(skin, "#3a1a10", 0.38), lw = o.lw ?? 1.6;
  const L = Math.hypot(tx - bx, ty - by) || 1, nx = -(ty - by) / L, ny = (tx - bx) / L;
  const P0 = [bx + nx * wBot, by + ny * wBot], P1 = [tx + nx * wTop, ty + ny * wTop], P2 = [tx - nx * wTop, ty - ny * wTop], P3 = [bx - nx * wBot, by - ny * wBot];
  const mid = (A, B, s) => [(A[0] + B[0]) / 2 + s * nx * wBot * 0.12, (A[1] + B[1]) / 2 + s * ny * wBot * 0.12], mL = mid(P0, P1, -1), mR = mid(P3, P2, 1);
  const side = `M${n(P0[0])},${n(P0[1])} Q${n(mL[0])},${n(mL[1])} ${n(P1[0])},${n(P1[1])}`, side2 = `${n(P2[0])},${n(P2[1])} Q${n(mR[0])},${n(mR[1])} ${n(P3[0])},${n(P3[1])}`;
  return `<g class="neck"><path d="${side} L${side2} Z" fill="${skin}"/><path d="${side} M${side2}" stroke="${INK}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${n(P1[0] * 0.9 + P2[0] * 0.1)},${n(P1[1] * 0.9 + P2[1] * 0.1)} L${n(P1[0] * 0.1 + P2[0] * 0.9)},${n(P1[1] * 0.1 + P2[1] * 0.9)} L${n(bx + (tx - bx) * 0.6)},${n(by + (ty - by) * 0.6)} Z" fill="${skinS}" opacity="0.55"/></g>`;
}
