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
//     cuff   false = no cuff band at the wrist (a bare forearm); default true
//     pose   'open' (fingers out) | 'grip' (a loose fist) | 'palm' (flat, thumb out: pushing) | 'point' (index out)
//            | 'pinch' (thumb tip to index tip: something thin held at about (-106, -282); simple look draws it as a grip)
//            | 'hold' (the fist CLOSED AROUND a bar: torch, latch, handle, rail, key bow, cloth hem)
//     bar    pose 'hold' only: { d, fill } the held thing's thickness in screen px and its fill. It runs across the fist,
//            square to the arm, through the point 120 hand units beyond the wrist (barAt() gives that point in the
//            frame): draw the prop first, aim the arm so the prop crosses there, and the fist redraws its middle with
//            the fingers curled over its front, the thumb across them and contact shadows at both sides.
//     owner / headH  (optional, for tools/svg2d/armcheck.mjs only) a name for the arm in its report; the head height in px
//     look   'simple' (the default: one smooth silhouette, short joined finger lobes, a clear thumb, one soft crease; no
//            knuckle / joint lines, so nothing can fan or cross in motion) | 'detailed' (four separate jointed fingers)
// The detailed hand look is LL.meHand's (legend-llorona.mjs), drawn in the arm's own frame: wrist at the origin, fingers up (-y).
const n = (v) => +v.toFixed(2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mixc = (a, b, u) => { const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };
const INK = "#14100c";
const lerp_ = (a, b, u) => a + (b - a) * u;
export const POSES = ["open", "grip", "palm", "point", "pinch", "hold"];
const POSE = { open: { curl: 0.1, thumb: 0.5, index: 1 }, grip: { curl: 0.9, thumb: 0.3, index: 0 }, palm: { curl: 0, thumb: 0.8, index: 1 }, point: { curl: 0.95, thumb: 0.2, index: 1 }, pinch: { curl: 0.85, thumb: 1, index: 0 } };

// Arm log for tools/svg2d/armcheck.mjs (2 Dec 2026, from Setagaya: 17 of Sol's 40 round-1 items were arm / body joins no check saw).
// Only when globalThis.__ARMLOG is an array (armcheck sets it); otherwise nothing runs and nothing changes. A rig that draws its own
// arms (shoulder -> elbow -> wrist) calls logArm() once per arm drawn, in ITS OWN units, and says how big a unit is on screen:
//   logArm({ owner: "man.R", shoulder: [x, y], elbow: [x, y] | null, wrist: [x, y], k: px per unit (1 = already px),
//            headH, headW (head height / width, same units), handLen, sleeveW (at the shoulder), cuff: [x, y] (where the sleeve /
//            cuff ends), glove: [x, y] | null (where the hand drawing starts), midX (x of the torso midline), side (a profile view:
//            no midline), holding (a prop in the hand), fore (1 = full length; < 1 = pointing at the camera), edge (the shoulder is
//            off frame, so no limb length can be judged), under (set after the call: the arm is drawn behind the torso),
//            real ([upper, fore] = the true lengths of a 3-D arm, any unit: ARM_RATIO judges these, not the lengths on the screen) })
export function logArm(e) {
  const L = globalThis.__ARMLOG;
  if (!Array.isArray(L)) return null;
  const entry = { k: 1, fore: 1, ...e };
  L.push(entry);
  return entry;   // a rig may set entry.under = true later (the arm ended up drawn behind its torso)
}

// Leg log for tools/svg2d/legcheck.mjs (4 Dec 2026, from Tokoloshe: wedge feet, legs pointing up-right, knees bent the wrong way, and no
// check looked at legs at all). Same pattern: only when globalThis.__LEGLOG is an array. A rig calls logLeg() once per leg drawn:
//   logLeg({ owner: "girl.L", fig: "girl" (the figure, for both-feet checks; default owner minus ".L"/".R"), hip, knee, ankle, heel,
//            toe: [x, y] (the toe tip), k: px per unit, headH (same units), fwd: [x, y] (screen direction the figure faces, unit
//            length when seen side-on, shorter as it turns to the camera, [0, 0] front or back), fore (1 = full length; < 1 = the leg
//            points at the camera), planted (the sole is on the floor), pelvis: [x, y] (the body's centre over the feet),
//            creature: true (no human length limits), toeFwd: [x, y] (where the toes face, when not fwd: a beast's front leg
//            bends backwards, fwd is reversed for it), edge (the hip is off frame),
//            kind: "hock" (a horse's hind leg: "knee" = the hock, it must bend back), swing: true (the hoof is in the air in a run and may
//            fold back), popPx (screen px a leg may move in 1/12 s in a gallop, instead of 60) })
// tools/svg2d/lib/folklimbs.mjs logs every leg it solves; a rig with its own legs calls this.
export function logLeg(e) {
  const L = globalThis.__LEGLOG;
  if (!Array.isArray(L)) return null;
  const entry = { k: 1, fore: 1, ...e };
  L.push(entry);
  return entry;
}

// Feet that stick out under a gown, coat or quilt, for a rig that solves no whole leg: one call per figure with the feet it really drew
// (The Pied Piper, 30 Dec 2026: its own feet logged nothing, so the leg check called all 63 figures legless and the one that stood on
// one leg was lost among them).   logFeet("ma", [{ ankle: [x, y], tip: [x, y] }, ...])   {alone: true} when the other foot is hidden on purpose
export function logFeet(who, feet, o = {}) {
  if (!Array.isArray(globalThis.__LEGLOG)) return;
  feet.forEach((f, i) => logLeg({ owner: `${who}.foot${i}`, fig: who, ankle: f.ankle, heel: f.heel, toe: f.tip ?? f.toe, foot: true, ...o }));
}

// Hand log for tools/svg2d/handcheck.mjs (3 Dec 2026, from the Sol lists of 17 videos: hands were in 36 % of round-1 items, most
// often a hand with no wrist or arm joined to it, fingertips at the frame edge with the arm out of shot, an oversized hand, a claw
// sinking into a face, a hand that jumps and changes shape at once). Same pattern as logArm: only when globalThis.__HANDLOG is an
// array. attachedArm() and mittHand() log their hands themselves; a rig with its own hands calls logHand() once per hand drawn:
//   logHand({ owner: "man.R" (the same owner as its logArm entry), wrist: [x, y], tip: [x, y] (the far end of the hand: the middle
//             fingertip, or the knuckles of a fist), grip: [x, y] (where a held thing sits: the fist's hole, the pinch point),
//             pose: "open" | "grip" | "palm" | "point" | "pinch" | "hold" | any name, k: px per unit, o: [x, y] (screen point of
//             the rig's 0,0, so screen = o + p * k; leave out when already screen px), headH (same units), arm: true (the rig
//             drew this hand joined to its sleeve but logs no arm), cover: "<what hides the wrist on purpose>", big: true (an
//             oversized hand by design: no size judged), holds: "<prop id>", reach: "<prop id it reaches for>",
//             touch: { id: "<head owner or surface id>", at: [x, y] } (an intended touch: no HAND_IN_FACE for that head) })
// Log the arm in the same units (logArm with the same k and o), or handcheck cannot join the hand to it.
export function logHand(e) {
  const L = globalThis.__HANDLOG;
  if (!Array.isArray(L)) return null;
  const entry = { k: 1, o: [0, 0], ...e };
  L.push(entry);
  return entry;
}
// a hand's length (wrist -> tip) and grip point in the limbs.mjs hand frame (wrist at 0,0, fingers up), per pose
const HAND_TIP = { open: 280, palm: 290, grip: 200, point: 330, pinch: 250, hold: 190 }, HAND_GRIP = { pinch: [-90, -250] };
// where a limbs.mjs hand drawn at wrist w (screen px), angle ang (deg, 0 = fingers up) and scale k puts its tip and its grip point
// (used by logHand, and by contacts.mjs gripTarget to put the wrist where the grip lands on a prop)
export function handPoints(w, ang = 0, k = 1, pose = "open") {
  const a = ang * Math.PI / 180, at = (x, y) => [w.x + (x * Math.cos(a) - y * Math.sin(a)) * k, w.y + (x * Math.sin(a) + y * Math.cos(a)) * k];
  const L = HAND_TIP[pose] ?? HAND_TIP.open, g = HAND_GRIP[pose] ?? [0, -120];
  return { tip: at(0, -L), grip: at(g[0], g[1]), gripLocal: g };
}
function logLimbsHand(owner, w, ang, k, pose, extra = {}) {
  const P = handPoints(w, ang, k, pose);
  logHand({ owner, wrist: [w.x, w.y], tip: P.tip, grip: P.grip, pose: pose ?? "open", ...extra });
}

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

// look 'simple': the hand as ONE silhouette (all ink first, then all skin, so the parts merge with no inner lines):
// palm + four short round lobes joined side by side (no gaps) + a thumb; a fist folds the thumb across the front.
function simpleHand(o, k, skin, skinS) {
  const pose = o.pose === "pinch" ? "grip" : POSE[o.pose] ? o.pose : "open", P = POSE[pose], th = P.thumb, fist = pose === "grip" || pose === "point", FW = 46;
  if (o.pose === "hold") {
    const d = clamp((o.bar?.d ?? 30) / k, 18, 90), fill = o.bar?.fill ?? "#3a3030", by = -120, t = by - d / 2, b = by + d / 2;
    let s = `<path d="M-88,6 Q-102,-80 -94,${n(t - 40)} Q0,${n(t - 70)} 94,${n(t - 40)} Q104,-80 86,6 Q0,34 -88,6 Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    s += `<rect x="-118" y="${n(t)}" width="236" height="${n(d)}" fill="${fill}"/><path d="M-118,${n(t)} L118,${n(t)} M-118,${n(b)} L118,${n(b)}" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<path d="M-100,${n(t)} h12 v${n(d)} h-12 Z M88,${n(t)} h12 v${n(d)} h-12 Z" fill="#000" opacity="0.32"/>`;   // contact shadows
    s += `<ellipse cx="4" cy="${n(b + 20)}" rx="76" ry="7" fill="#000" opacity="0.25"/>`;
    const band = [[-66, 4], [-22, 12], [22, 9], [66, 0]].map(([fx, dl]) => `M${fx},${n(t - 14)} L${fx},${n(b - 12 + dl)}`).join(" ");   // the fingers: one band of four joined lobes over the bar's front
    s += `<path d="${band}" fill="none" stroke="${INK}" stroke-width="${FW + 6}" stroke-linecap="round"/><path d="${band}" fill="none" stroke="${skin}" stroke-width="${FW}" stroke-linecap="round"/>`;
    const thumb = `M-76,-24 Q-108,${n(b + 14)} -70,${n(b + 6)} L-30,${n(b + 2)}`;
    s += `<path d="${thumb}" fill="none" stroke="${INK}" stroke-width="47" stroke-linecap="round" stroke-linejoin="round"/><path d="${thumb}" fill="none" stroke="${skin}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s + `<path d="M-60,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.6"/>`;
  }
  const lens = { open: [86, 106, 98, 72], palm: [100, 112, 106, 88], grip: [20, 28, 24, 14], point: [158, 24, 22, 12] }[pose], fan = pose === "open" ? [-8, -2, 3, 9] : [0, 0, 0, 0];
  const parts = [`M-88,6 Q-102,-80 -89,-170 L89,-170 Q104,-80 86,6 Q0,34 -88,6 Z`];
  [-66, -22, 22, 66].forEach((fx, i) => parts.push([`M${fx},-160 L${fx + fan[i]},${-170 - lens[i]}`, FW]));
  const thumb = fist ? [`M-74,-34 Q-106,-116 -52,-120 L-6,-114`, 42] : [`M-62,-36 Q-122,-58 ${n(-112 - 62 * th)},${n(-166 + 44 * th)}`, 46];
  if (!fist) parts.push(thumb);
  const ink = ([d, w]) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>`, fillP = ([d, w]) => `<path d="${d}" fill="none" stroke="${skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s = `<path d="${parts[0]}" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + parts.slice(1).map(ink).join("") + `<path d="${parts[0]}" fill="${skin}"/>` + parts.slice(1).map(fillP).join("");
  s += fist ? `<path d="M-30,-164 Q24,-150 80,-166" fill="none" stroke="${skinS}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>` + ink(thumb) + fillP(thumb)
    : `<path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`;
  return s;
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
  if (globalThis.__HANDLOG) logLimbsHand(o.owner ?? "mittHand", w, o.ang ?? 0, k, o.pose, { headH: o.headH ?? null, cover: o.cover, big: o.big, holds: o.holds, reach: o.reach, touch: o.touch });
  return `<g transform="translate(${n(w.x)},${n(w.y)}) rotate(${n(o.ang ?? 0)}) scale(${n(k)})">` + (o.pose === "hold" ? holdHand(o, k, skin, skinS) : mittShape(o.pose, skin, skinS)) + "</g>";
}
export function attachedArm(o = {}) {
  const W = o.W ?? 1080, H = o.H ?? 1920, r = rootPoint(o.root, W, H), w = o.hand ?? { x: W / 2, y: H / 2 };
  const dx = w.x - r.x, dy = w.y - r.y, len = Math.max(1, Math.hypot(dx, dy)), ang = Math.atan2(dx, -dy) * 180 / Math.PI;
  const k = clamp(o.scale ?? 1, 0.15, Math.max(0.15, len / 300));                 // the hand can never outgrow its arm
  const sleeve = o.sleeve ?? "#8a2e3a", skin = o.skin ?? "#c48a5e", skinS = mixc(skin, "#3a1a10", 0.38), sleeveS = mixc(sleeve, "#000000", 0.35);
  const P = POSE[o.pose] ?? POSE.open, cl = P.curl, th = P.thumb, L = len / k;     // L = arm length in the hand's own units
  if (globalThis.__ARMLOG) logArm({ owner: o.owner ?? "attachedArm", shoulder: [r.x, r.y], elbow: null, wrist: [w.x, w.y], headH: o.headH ?? null, handLen: 300 * k, sleeveW: 2 * (r.body ? 118 : 120) * k, cuff: [w.x, w.y], glove: [w.x, w.y], holding: o.pose === "hold" || o.pose === "pinch", edge: !r.body });
  if (globalThis.__HANDLOG) logLimbsHand(o.owner ?? "attachedArm", w, ang, k, o.pose, { headH: o.headH ?? null, arm: true, cover: o.cover, big: o.big, holds: o.holds, reach: o.reach, touch: o.touch });
  const wr = 85, ro = r.body ? 118 : 120;                                          // half-widths at the wrist and at the root
  let s = `<g transform="translate(${n(w.x)},${n(w.y)}) rotate(${n(ang)}) scale(${n(k)})">`;
  // ONE tapered shape: root -> wrist (a body root gets a round shoulder cap), a cuff band at the wrist, creases
  s += `<path d="M${-wr},10 L${wr},10 L${ro},${n(L)} L${-ro},${n(L)} Z" fill="${sleeve}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  if (r.body) s += `<circle cx="0" cy="${n(L)}" r="${ro}" fill="${sleeve}" stroke="${INK}" stroke-width="3"/>`;
  if (o.cuff !== false) s += `<path d="M${-wr - 5},26 Q0,48 ${wr + 5},26 L${wr + 7},62 Q0,84 ${-wr - 7},62 Z" fill="${mixc(sleeve, "#ffffff", 0.08)}" stroke="${INK}" stroke-width="2.4"/>`;   // cuff:false = bare forearm, no cuff band (default true: unchanged)
  s += `<path d="M-40,${n(Math.min(L * 0.3, 260))} Q-50,${n(Math.min(L * 0.55, 480))} -${ro - 30},${n(L * 0.9)} M44,${n(Math.min(L * 0.35, 300))} Q54,${n(Math.min(L * 0.6, 520))} ${ro - 20},${n(L * 0.95)}" fill="none" stroke="${sleeveS}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  if (o.mitt && o.pose !== "hold") return s + mittShape(o.pose, skin, skinS) + "</g>";
  if (o.look !== "detailed") return s + simpleHand(o, k, skin, skinS) + "</g>";
  if (o.pose === "hold") return s + holdHand(o, k, skin, skinS) + "</g>";
  // the thumb (behind the palm)
  const ty0 = -40 - 30 * th;
  s += `<path d="M-72,-40 Q${n(-150 - 20 * th)},${n(-60 - 40 * th)} ${n(-150 - 10 * th)},${n(ty0 - 70)} Q-120,${n(ty0 - 90)} -96,${n(ty0 - 40)} Q-70,-10 -60,6 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // the palm
  s += `<path d="M-88,6 Q-102,-80 -88,-170 L88,-170 Q104,-80 86,6 Q0,34 -88,6 Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-56,-30 Q-4,-6 48,-28" fill="none" stroke="${skinS}" stroke-width="3" opacity="0.6"/>`;
  // four fingers: open = long and straight, curl = short and folded; 'point' keeps the index out
  [[-66, 1.0], [-22, 1.12], [22, 1.04], [64, 0.84]].forEach(([fx, f], i) => {
    const c = o.pose === "point" && i === 1 ? 0.05 : cl, L2 = 150 * f * (1 - 0.55 * c) * (o.pose === "point" && i === 1 ? 1.25 : 1), fw = 38 - (i === 3 ? 6 : 0), tipY = -170 - L2, bend = 28 * c;
    s += `<path d="M${fx - fw / 2},-160 L${fx - fw / 2 - 2},${n(tipY + fw / 2)} Q${fx - fw / 2},${n(tipY - 6)} ${n(fx + bend * 0.3)},${n(tipY - 8)} Q${n(fx + fw / 2 + 2)},${n(tipY - 6)} ${fx + fw / 2 + 2},${n(tipY + fw / 2)} L${fx + fw / 2},-160 Z" fill="${skin}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M${fx - fw / 2 + 3},${n(-170 - L2 * 0.45)} L${fx + fw / 2 - 3},${n(-170 - L2 * 0.45)}" stroke="${skinS}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>`;
  });
  s += `<path d="M-70,-168 L-70,-150 M-26,-168 L-26,-150 M20,-168 L20,-150 M62,-168 L62,-150" stroke="${skinS}" stroke-width="3" opacity="0.5"/>`;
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
// Head log for tools/svg2d/headcheck.mjs (2 Dec 2026, from Perchta / Strigoi / Villisca: heads not attached to bodies). Same pattern as logArm:
// only when globalThis.__HEADLOG is an array; otherwise nothing runs. attachedNeck() logs by itself when o.owner is given; a rig that
// places its own head calls logHead() once per head drawn, in ITS OWN units, with k = screen px per unit (1 = already px):
//   logHead({ owner: "mama", head: [x, y] (the head's origin), rot (deg, 0 = upright, + = clockwise on screen), headH, headW (head height / width,
//             same units), jaw: [x, y] (where the neck enters the head), neckTop: [x, y], neckBase: [x, y], k, view: 'front' | 'side' | 'back',
//             hidden (the neck is covered by a collar / hair / hood on purpose: no neck length is judged),
//             o: [x, y] (screen point of the rig's 0,0 when k is not 1; legcheck's LEGLESS needs it), creature: true (LEGLESS leaves it out) })
export function logHead(e) {
  const L = globalThis.__HEADLOG;
  if (!Array.isArray(L)) return null;
  const entry = { k: 1, view: "front", hidden: false, ...e };
  L.push(entry);
  return entry;
}
// A plait or a loose strand drawn IN FRONT of the face (30 Dec 2026: Frau Trude's braid and Hanako-san's plait slid over an eye when
// the head turned; Gemini or the builder's own eyes found it, no check did). Call it right after logHead(), once per strand drawn in
// the front layer (not for the fringe): headcheck.mjs then warns HAIR_OVER_EYE. All in the same units as logHead's head / headH.
//   logHair({ owner: "aiko", eyes: [at.eyeL, at.eyeR] (only eyes that show), pts: [[x, y], ...] (the strand's middle line), w (half its width) })
export function logHair({ owner, eyes = [], pts = [], w = 0 }) {
  const L = globalThis.__HEADLOG; if (!Array.isArray(L)) return null;
  for (let i = L.length - 1; i >= 0; i--) if ((L[i].owner ?? "head") === (owner ?? "head")) { (L[i].strands ??= []).push({ eyes, pts, w }); return L[i]; }
  return null;
}
export function attachedNeck(o = {}) {
  const { bx, by, tx, ty } = neckPoints(o);
  if (o.owner && Array.isArray(globalThis.__HEADLOG)) {
    const h = o.head ?? { x: 0, y: -20 }, a = (o.rot ?? 0) * Math.PI / 180, sc = o.scale ?? 1, jy = o.jaw ?? 10;
    logHead({ owner: o.owner, head: [h.x, h.y], rot: o.rot ?? 0, headH: o.headH ?? null, headW: o.headW ?? null, jaw: [h.x - Math.sin(a) * jy * sc, h.y + Math.cos(a) * jy * sc], neckTop: [tx, ty], neckBase: [bx, by], k: o.k ?? 1, view: o.view ?? "front", hidden: !!o.hidden });
  }
  const wTop = o.wTop ?? 3.8, wBot = o.wBot ?? 5, skin = o.skin ?? "#c48a5e", skinS = o.skinS ?? mixc(skin, "#3a1a10", 0.38), lw = o.lw ?? 1.6;
  const L = Math.hypot(tx - bx, ty - by) || 1, nx = -(ty - by) / L, ny = (tx - bx) / L;
  const P0 = [bx + nx * wBot, by + ny * wBot], P1 = [tx + nx * wTop, ty + ny * wTop], P2 = [tx - nx * wTop, ty - ny * wTop], P3 = [bx - nx * wBot, by - ny * wBot];
  const mid = (A, B, s) => [(A[0] + B[0]) / 2 + s * nx * wBot * 0.12, (A[1] + B[1]) / 2 + s * ny * wBot * 0.12], mL = mid(P0, P1, -1), mR = mid(P3, P2, 1);
  const side = `M${n(P0[0])},${n(P0[1])} Q${n(mL[0])},${n(mL[1])} ${n(P1[0])},${n(P1[1])}`, side2 = `${n(P2[0])},${n(P2[1])} Q${n(mR[0])},${n(mR[1])} ${n(P3[0])},${n(P3[1])}`;
  return `<g class="neck"><path d="${side} L${side2} Z" fill="${skin}"/><path d="${side} M${side2}" stroke="${INK}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    `<path d="M${n(P1[0] * 0.9 + P2[0] * 0.1)},${n(P1[1] * 0.9 + P2[1] * 0.1)} L${n(P1[0] * 0.1 + P2[0] * 0.9)},${n(P1[1] * 0.1 + P2[1] * 0.9)} L${n(bx + (tx - bx) * 0.6)},${n(by + (ty - by) * 0.6)} Z" fill="${skinS}" opacity="0.55"/></g>`;
}
