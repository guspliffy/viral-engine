// The Kuchisake-onna (legend/kuchisake DESIGN.md sections 1, 3; 10 Dec 2026): a too-tall beautiful woman in a bone trench coat, hip-long black
// hair, a gauze mask over a mouth slit from ear to ear, and tailor's shears. One coded creature on the stock TALL body (folklore/stock/tall.mjs).
//   import * as KC from "./legend-kuchi-creature.mjs";
//   const her = KC.kuchi();                                      // the person (owner "kuchi"); KC.kuchi({ owner }) for a second one
//   resetIds();                                                  // stock.mjs, once per frame
//   const s = KC.stand(her, t, { yaw: 35 });                     // every move returns { pose, yaw, st } (kneelPick adds candies ...)
//   svg += KC.draw(her, s.pose, { x, y, k, yaw: s.yaw, on: "floor" }, s.st, o);
// at = { x, y (ORIGIN = the floor point under the pelvis), k (px per head height hh), yaw (+90 faces screen right, 0 front, 180 back), on }.
// o  = { under, over (svg), held: { L | R: (h) => svg } (drawn over that hand; h = { wrist, tip, grip, ang (rad), k }), silent: true (no limb logs) }.
// After each draw KC.last = { head: [x, y], hands: { L, R: { wrist, tip, grip, ang } }, floor } in px.
//
// st (every key optional; a move's st can be spread and overridden: { ...s.st, face: 4 }):
//   face     1 | "smile"  crescent eyes, mask flat          2 | "stretch"  mask 0.70 -> 0.78 wide, lower edge bows up, grin line through the gauze
//            3 | "grin"   mask a band under the chin, lips + slit line to the ears, cold open eyes
//            4 | "open"   the slit opens (gap 0.26, chin drops 0.16, 26 + 26 teeth)     5 | "confused"  round eyes, one brow up, lips parted
//            a number 1..5 blends neighbours (default 1). The parts can be set alone (each 0..1, default from face):
//   smile, stretch, mask (0 on the face .. 1 under the chin), jaw, conf, teeth
//   jaw      speech: st.jaw 0..0.35 in faces 1, 2, 3, 5 opens the lips and the slit to a dark mouth (inside #1c0f1c, a thin upper-teeth
//            edge at most), the chin drops 0.16 x jaw and the gauze's lower edge rides it. The 26 + 26 teeth rows belong to face 4 only:
//            teeth = 1 at face 4, 0 at face <= 3.5 and >= 4.5 (st.teeth 0..1 overrides)
//   blink    0..1 (default: the move's / pose.blink)      look  -1..1 iris slide (default 0)
//   shears   null | { hand: "L" | "R", open: deg 0..55 (default 55), dir: deg screen angle of the blades (0 right, -90 up, 90 down), scale 1 }
//            | { laid: [dx, dy] hh from the origin (+x screen right, +y up), dir, open }  = lying flat on the ground
//   lag      [x, y] hh: how far the hair ends trail the head (the moves fill it: head position 4 f ago)   sway  rad phase of the idle sway
//   hem      hh, + = screen right: coat hem swing (KC.hemSwing(t) after a stop: 6 f)
//   sil      colour: draw everything as one flat silhouette of that colour (the shadows use it)
// Moves (t in s from the move's start; o.dir 1 = she faces screen right, -1 left; o.yaw overrides the view; o.face, o.carry too):
//   KC.stand(her, t, { yaw, dir, carry, face })      upright idle: breath, blink every 3.4 s, hair sway. Any yaw (0, +-35, +-90, 180 proven).
//        carry = where the shears are: "down" (default: arm hangs, blades down) | "out" (raised out to the side, blades up) | "low" (wrist 3.95 hh up, 1.05 hh out on that hand's screen side = 0.15+
//        outside the coat; blades down, 15 deg outward) | "back" (hand on the spine 0.35 above the hip, blades up; side-view bend only, never from behind) | "up" (raised beside the head) |
//        "high" (arm straight up, shears over the head) | "none"
//   KC.bend(her, t, { dur 1.1, u, carry "back" })     the hip hinge 0 -> 82 deg (o.u 0..1 sets it directly), knees locked, back straight,
//        face vertical, head centre lands 4.5 hh above the floor; both hands on the back (the free hand on the shears wrist, no arm hangs), the coat
//        front hangs 0.25 hh under the trunk, the hair hangs as 6 lanes fanning 0.55 -> 0.95 hh with gaps at the tips. Side views only (yaw +-90 = 90 * dir).
//   KC.unmask(her, t, { hand, carry "low" })          screen-side hand to the cheek in 10 f, mask down to under the chin in 8 f, hold;
//        face 1 -> 3. Views |yaw| <= 45 (default 35 * dir).
//   KC.tilt(her, t, { side -1, from 4, t0 })          frozen pose; head rolls 38 deg in 5 f (side -1 = top to screen left), creeps +4 over
//        45 f; slow blink at 30 f; only the hair moves; face from -> 5; shears stay open.
//   KC.kneelPick(her, t, { n 5, dir -1, down 0.5 })   0.5 s both knees down (rest: trunk 38 deg, head nod 25 = head centre over the knee
//        front, coat fans, hair hangs in front of the trunk with its tips on the ground, shears laid open 1 hh in front of the knees;
//        as the hips settle the feet roll from the tucked toes to instep-down, toes pointing back along the floor: seiza),
//        then 24 f per candy: trunk dips 38 -> 55 in 6 f, pinch 0.5 .. 0.8 hh in front of the knees, up by f 14, the candy held 0.45 hh
//        in front of the nose at eye height to f 24 (head tips 8 deg left / right); it drops into the cupped far hand as the hand goes
//        down for the next one. The last candy stays at her eye through the 20 f freeze; head snaps up. The cup hand (far, palm up, 1.9
//        hh above the ground at rest) is held to the trunk and drawn over the hair. n 0 = the rest pose only (near hand over the cup,
//        no snap). Returns also candies: [{ where: "ground" | "pinch" | "cup", dx, dy (hh from the origin, ground ones) }],
//        pinchHand, cupHand, inCup, dur. Draw the candies yourself: ground at [x + dx * k, y - dy * k], the others through o.held.
//   KC.snip(t)  -> shears open deg: 55 -> 0 in 3 f, closed 4 f, open again in 10 f (t < 0 or > 17 f: 55). KC.snips(t, [t0, ...]).
//   KC.hemSwing(t) -> st.hem after a stop at t = 0.
//   KC.shadow(her, t, at, { len 3, ang 0, flat 0.9, col "#1a1730", op 0.8, open, dir }) -> svg: her flat shadow on the ground, root at
//        at.{x,y}, head toward screen angle `ang`, len x her height long and flat x her width wide: front silhouette with hair, one arm
//        straight up (dir 1: her left) holding the shears over her head, so in the shadow the open shears lie beyond the head on the
//        body's line, attached to the arm (whole shadow 11.1 x len x k long). `open` = the shears' own angle 0..55, seen as 0..70 deg;
//        the shears lie ~3 x len x k x 1.02 hh long (214 px at k 70, len 3) and 1.6 x k wide. No limb logs.
//   KC.doorShadow(her, t, at, { clip: [x, y, w, h], drop 0, snipAt 50 f, col "#2a2440", op 0.85, dir }) -> svg: her shadow on the paper
//        door, clipped to the paper, hard edge: upright at t 0 (head above the frame: the builder places at.y), over 40 f she slides down
//        `drop` hh and bends (both hands off the hip: no arm hangs; hair in staggered lanes) until the head is at 4.5 - drop hh; the shears
//        arm comes forward, bows at her chin height, blades up, shears drawn 1.3 x (2.1 hh long) and 55 open reads as 70 deg; snip.
//   KC.shearsSvg(grip [x, y] px, dir deg, k, open deg) -> svg of the shears alone (close-ups, props on the ground).
//   KC.headXY(her, pose, at) -> [x, y] px of the head centre (no draw); KC.atForHead(her, pose, { k, yaw }, [cx, cy]) -> the `at` that puts the
//        head centre on [cx, cy] (the stand leans: at close-up k the head is up to 0.5 hh beside the origin).
// Size (hh): H 7.8 (head centre 7.3, shoulder 6.4, hip 4.05, hem 1.1); head 0.78 wide (hair mass 0.9), face window 0.72 (curtain edges +-0.36 at the eye line, +-0.30 at the jaw), eye 0.20 x 0.09 (confused: round 0.20 x 0.17), mask 0.70 x 0.47;
//   hair tips staggered 4.2 .. 3.7 above the floor standing (3.1 .. 3.6 below the head centre); side views: hair front edge 0.40 behind the face
//   front, feet 0.15 apart fore and aft; shears 1.6 long (blades 0.95, bows 0.42 / 0.26); kneeling she is
//   ~3.7 high (head centre 3.2) and 4.6 long with the coat fan and the laid shears. Phone sizes: face-state shots k >= 550 (head 430 px, eye 110 px; at k 440 the eye is 88 px); shears act at k >= 138.
// Held: the shears, by the bows (the grip sits between the bows, 0.44 behind the pivot); the hand is drawn over the bows.
// Layers far to near: far arm (+ its shears), legs, o.under, back hair, coat skirt, collar band, neck, coat top, lapels, the far curtain of a turned head, head, face,
//   mask, front hair + cap, near arm (+ its shears), o.over. Her shoes are her own pumps (heel block, pointed toe), drawn on the stock foot joints. Back views: the hair covers the head; the hand on the spine is on top.
// The moves put their own arm layouts in the pose (pose.lay: the unmask arm by angles; pose.hands[S].short: an elbow that points at the
//   camera is drawn with short bones, declared to armcheck as `fore`; pose.hands[S].fore: the cup arm's level forearm; pose.hands[S].front:
//   that far hand and its o.held are drawn over the hair): pass the pose on as it is.
// Gates (proof boards, --every 0.1): limbgate / armcheck / legcheck / facecheck are clean except speed (ARM_POP / LEG_POP on unmask 10 f,
//   kneel 15 f, 24 f per candy: the DESIGN timings; slower with o.down) (the kneel's feet lie instep-down, toes back: no FOOT_UP).
// Logs: arms, hands, legs, feet through folkFigure (stock limb code), one head (logHead, hair-mass width) per draw.
// Deterministic: hashes only. Colours: COL below (DESIGN 1).
import { folkFigure, tubeOutline } from "./folklimbs.mjs";
import { logHead } from "./limbs.mjs";
import { _internal } from "./folklore/stock/stock.mjs";
import TALL from "./folklore/stock/tall.mjs";
import { actor } from "./folklore/stock/actions.mjs";
import { kneel as kitKneel } from "./kit/moves.mjs";
import { torso, solve as kitSolve, mv, add, footFrame } from "./kit/skeleton.mjs";
import { INK, n, D2R, clamp, lerp, lerp2, uid, pathD, smoothD, shape, poly, line, ellipse, mitten, inkW, lineW, P2, sgn, headFrame, headLocal, toScreen,
  earSvg, bodyFrame, drawMitten } from "./folklore/stock/draw.mjs";

export const COL = { skin: "#f1d9c6", skinS: "#d9b9a6", nose: "#c9a08c", hair: "#15111c", hair2: "#1f1929", hairS: "#0d0a12", sheen: "#3d3560",
  iris: "#2a1a22", white: "#f6f1e7", lid: "#c98a8f", markC: "#3a1f2a", mask: "#f4f2ec", maskS: "#d6d0c4", weave: "#bdb6cc", grin: "#8f86a8", crease: "#a9a2b8",
  coat: "#cdb68c", coatS: "#a48d68", coatD: "#75634c", button: "#3a2a2a", buckle: "#d9a441", lining: "#8e2438",
  stock: "#2b2030", stockS: "#1d1522", shoe: "#8e2438", shoeS: "#5e1626", sole: "#5e1626",
  lips: "#b8475a", slit: "#3a1426", inside: "#1c0f1c", teeth: "#efe6d0", blade: "#aeb7c4", bladeS: "#737d8e", edge: "#e8edf2", handle: "#23202b", pivot: "#d9a441" };
export const IDENTITY = { owner: "kuchi", head: "oval", hair: "curtain", face: "mask", garment: "trench", palette: "bone" };
const FACES = { smile: 1, stretch: 2, grin: 3, open: 4, confused: 5 };
const HEAD = TALL.heads.oval, EW = 0.20, EH = 0.09, EX = 0.185, EY = -0.055, FR = -0.205, HEMU = 0.573, HAIR_LEN = 3.08, WIN = 0.36, WINJ = 0.30, PROF_EDGE = -0.01, LANE = 0.092, TIPS = [3.1, 3.4, 3.2, 3.6, 3.3, 3.5];   // WIN / WINJ: the face window's half width at the eye line / at the jaw
const F30 = 1 / 30;
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const clone = (o) => JSON.parse(JSON.stringify(o));
const lerp3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export let last = null;

// the person: the stock contract ({ kind, owner, def, id, colours, fig }) so actions.mjs actor() and the stock limb code take her
export function kuchi(o = {}) {
  const owner = o.owner ?? IDENTITY.owner;
  return { kind: "woman", owner, def: TALL, id: { ...IDENTITY, owner }, colours: { ...COL, ...(o.colours ?? {}) }, fig: folkFigure({ owner, prop: { ...TALL.prop } }) };
}

// ---------------------------------------------------------------- face state
function faceState(st, pose) {
  let f = typeof st.face === "string" ? FACES[st.face] ?? 1 : st.face ?? 1; f = clamp(f, 1, 5);
  const seg = (a) => clamp(f - a);
  return { smile: st.smile ?? (f <= 2 ? 1 : 1 - seg(2)), stretch: st.stretch ?? (f <= 2 ? seg(1) : 1 - seg(2)), mask: st.mask ?? seg(2),
    jaw: st.jaw ?? (f <= 4 ? seg(3) : 1 - seg(4)), teeth: clamp(st.teeth ?? 1 - Math.abs(f - 4) / 0.5), conf: st.conf ?? seg(4), blink: clamp(st.blink ?? pose.blink ?? 0), look: st.look ?? 0 };
}
// face x (hh from the face centre line, + = her left = screen right at yaw 0) -> head-local x; W = the local width scale; vis = on the seen side
function faceMap(F) {
  const f = F.f;
  if (Math.abs(F.yaw) <= 60) {
    const g = F.yaw * 0.62 * D2R, Rr = 0.40, ph = (x) => Math.asin(clamp(x / Rr, -0.985, 0.985));
    return { prof: false, X: (x) => Rr * Math.sin(ph(x) + g), W: (x) => clamp(Math.cos(ph(x) + g) / Math.cos(ph(x)), 0.3, 1), vis: () => true };
  }
  return { prof: true, X: (x) => { const t = -x * f; return f * (0.39 - 0.6 * t - 0.9 * t * Math.abs(t)); }, W: () => 0.8, vis: (x) => x * f < 0.075 };
}

// one eye: c screen centre, W x H px (the open almond, 0.20 x 0.09 hh), dir = the outer corner's screen side; e { open, smile, round, look }
// open: white almond, iris dia 0.085, lash line 0.022 + wing, lower line 0.008, lid patch 0.04 high above the lash line only;
// smile / blink: one arc 0.03 + 3 lashes of 0.04; round (confused): white 0.20 x 0.17, one outline 0.015, iris 0.09 centred, no patch
function eyeSvg(c, W, H, dir, e, k, col, tilt) {
  const a = W / 2, r0 = e.round, sm = e.smile, N = 18, wf = W / (EW * k);
  const hT = lerp(0.55, 0.944, r0) * H, hB = lerp(0.45, 0.944, r0) * H, slant = 0.012 * k * (1 - r0) * wf;
  const yTo = -hT * (1 + 0.15 * sm), yB = lerp(hB, yTo + 0.07 * H, sm), yT = lerp(yB - 0.09 * H, yTo, e.open);
  const us = Array.from({ length: N + 1 }, (_, i) => -Math.cos((Math.PI * i) / N));   // -1 inner corner .. 1 outer corner
  const prof = (u) => lerp(1 - u * u, Math.sqrt(Math.max(0, 1 - u * u)), r0), base = (u) => c[1] - slant * u, X = (u) => c[0] + dir * a * u;
  const curve = (h) => us.map((u) => [X(u), base(u) + h * prof(u)]), open = yB - yT >= 0.3 * H;
  const top = open ? curve(yT) : curve((yT + yB) / 2), lash = r0 > 0.5 ? col.hair : INK;
  const pl = (pts) => "M" + pts.map((q) => `${n(q[0])},${n(q[1])}`).join("L");
  let s = `<g transform="rotate(${n(tilt)} ${n(c[0])} ${n(c[1])})">`;
  if (r0 < 0.95) {   // the lid patch: above the lash line only
    const up = top.map((q, i) => [q[0], q[1] - 0.04 * k * (0.3 + 0.7 * (1 - us[i] * us[i]))]).reverse();
    s += `<path d="${pl(top.concat(up))}Z" fill="${col.lid}" opacity="${n(0.55 * (1 - r0))}"/>`;
  }
  if (!open) {   // closed: one arc + 3 lashes at the outer end
    s += `<path d="${pl(top)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1.4, 0.03 * k))}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (k >= 110) for (const i of [N - 5, N - 3, N - 1]) s += `<path d="M${n(top[i][0])},${n(top[i][1])} l${n(dir * 0.022 * k)},${n(0.033 * k)}" fill="none" stroke="${INK}" stroke-width="${n(Math.max(1, 0.012 * k))}" stroke-linecap="round"/>`;
    return s + "</g>";
  }
  const bot = curve(yB), d = pl(top.concat(bot.slice().reverse())) + "Z", id = uid("e");
  const r = Math.min(lerp(0.0425, 0.045, r0) * k, 0.31 * W), ix = c[0] + e.look * 0.4 * a, iy = c[1] + lerp(-0.012 * k, 0, r0);
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${col.white}"/><g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r)}" fill="${col.iris}"/>` +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(r * 0.42)}" fill="#0b0710"/><circle cx="${n(ix + r * 0.4)}" cy="${n(iy - r * 0.4)}" r="${n(Math.max(0.8, 0.01 * k))}" fill="#fff"/></g>`;
  s += `<path d="${pl(bot)}" fill="none" stroke="${lash}" stroke-width="${n(Math.max(0.8, lerp(0.008, 0.015, r0) * k))}" stroke-linecap="round" stroke-linejoin="round" opacity="${n(lerp(0.75, 1, r0))}"/>`;
  s += `<path d="${pl(top)}${r0 < 0.5 ? ` l${n(dir * 0.047 * k * (1 - 2 * r0))},${n(-0.017 * k * (1 - 2 * r0))}` : ""}" fill="none" stroke="${lash}" stroke-width="${n(Math.max(1.2, lerp(0.022, 0.015, r0) * k))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s + "</g>";
}

// the mouth under the mask: lips 0.20 wide, the slit from each lip corner up to the ears, the gape with 26 + 26 teeth
function mouthSvg(F, M, fs, k, c, nodY, jawDrop) {
  const xe = 0.37, ye = 0.065, my = 0.245, lw = 0.10 + 0.03 * fs.jaw, yc = my - 0.012 - 0.02 * fs.jaw;
  const U = (x) => { const ax = Math.abs(x); if (ax <= lw) return my - 0.02 * fs.jaw - 0.012 * (ax / lw) ** 2; return yc - (yc - ye) * Math.pow((ax - lw) / (xe - lw), 1.7); };
  const gap = (x) => (0.26 * fs.jaw + jawDrop * 0.2) * Math.pow(Math.max(0, 1 - (x / xe) ** 2), 0.8) + 0.04 * fs.conf * Math.max(0, 1 - (x / 0.08) ** 2);
  const Lo = (x) => U(x) + gap(x), FP = (x, y) => F.p(M.X(x), y + nodY), N = 44, xs = [];
  for (let i = 0; i <= N; i++) { const x = -xe + (2 * xe * i) / N; if (M.vis(x)) xs.push(x); }
  if (xs.length < 3) return "";
  let s = "";
  const open = fs.jaw > 0.02 || fs.conf > 0.02;
  if (open) {
    const up = xs.map((x) => FP(x, U(x))), lo = xs.slice().reverse().map((x) => FP(x, Lo(x))), d = pathD(up.concat(lo));
    s += `<path d="${d}" fill="${c.inside}" stroke="${c.slit}" stroke-width="${n(Math.max(1.5, 0.022 * k))}" stroke-linejoin="round"/>`;
    if (fs.jaw > 0.05 && fs.teeth > 0.02) {   // the teeth rows: face 4 only (they grow from face 3.5 and are gone by 4.5); st.jaw alone opens a dark mouth
      const T = 26, span = 2 * xe * 0.965, dx = span / T; let td = "";
      for (let i = 0; i < T; i++) {
        const x = -span / 2 + (i + 0.5) * dx; if (!M.vis(x)) continue;
        const tl = Math.min(0.05, 0.46 * gap(x)) * (0.85 + 0.3 * hash(i, 3)) * fs.teeth; if (tl < 0.006) continue;
        const a = FP(x - dx * 0.48, U(x - dx * 0.48)), b = FP(x + dx * 0.48, U(x + dx * 0.48)), t = FP(x, U(x) + tl);
        const a2 = FP(x - dx * 0.48, Lo(x - dx * 0.48)), b2 = FP(x + dx * 0.48, Lo(x + dx * 0.48)), t2 = FP(x + dx * 0.5, Lo(x + dx * 0.5) - tl);
        td += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}L${n(t[0])},${n(t[1])}Z`;
        if (i < T - 1 && M.vis(x + dx * 0.5)) td += `M${n(a2[0] + (b2[0] - a2[0]) * 0.5)},${n((a2[1] + b2[1]) / 2)}L${n(FP(x + dx, Lo(x + dx))[0])},${n(FP(x + dx, Lo(x + dx))[1])}L${n(t2[0])},${n(t2[1])}Z`;
      }
      if (td) s += `<path d="${td}" fill="${c.teeth}"/>`;
    }
    if (fs.teeth < 0.98 && fs.jaw > 0.08) {   // speech (no teeth rows): a thin upper-teeth edge under the upper lip
      const ex = xs.filter((x) => Math.abs(x) <= lw * 0.85), eh = (x) => Math.min(0.014, 0.3 * gap(x)) * Math.sqrt(Math.max(0, 1 - (x / (lw * 0.85)) ** 2));
      if (ex.length > 2) s += `<path d="${pathD(ex.map((x) => FP(x, U(x))).concat(ex.slice().reverse().map((x) => FP(x, U(x) + eh(x)))))}" fill="${c.teeth}" opacity="${n(1 - fs.teeth)}"/>`;
    }
  } else {
    // the slit: 0.035 thick at the lip corner tapering to 0.02 at the ear (x = +-0.37)
    for (const sd of [-1, 1]) { const sx = xs.filter((x) => x * sd >= lw - 0.01), th = (x) => lerp(0.035, 0.02, clamp((Math.abs(x) - lw) / (xe - lw))) / 2; if (sx.length > 1) s += `<path d="${pathD(sx.map((x) => FP(x, U(x) - th(x))).concat(sx.slice().reverse().map((x) => FP(x, U(x) + th(x)))))}" fill="${c.slit}" stroke="${c.slit}" stroke-width="${n(Math.max(0.6, 0.004 * k))}" stroke-linejoin="round"/>`; }
  }
  // a shade line just under the slit, from the lip corners out
  if (k >= 60) for (const sd of [-1, 1]) { const pts = xs.filter((x) => x * sd >= lw + 0.01).map((x) => FP(x, Lo(x) + (open ? 0.02 : 0.03))); if (pts.length > 1) s += line(pts, c.skinS, Math.max(0.8, 0.012 * k), { smooth: true }); }
  // lips: two bands on the centre 0.20 (they thin as the slit opens)
  const lx = xs.filter((x) => Math.abs(x) <= lw + 1e-6);
  if (lx.length > 2) {
    const th = 1 - 0.45 * fs.jaw, bow = (x) => Math.pow(Math.max(0, 1 - (x / lw) ** 2), 0.6);
    const upL = lx.map((x) => FP(x, U(x) - th * (0.034 * bow(x) - 0.012 * Math.exp(-((x / 0.02) ** 2))))).concat(lx.slice().reverse().map((x) => FP(x, U(x))));
    const loL = lx.map((x) => FP(x, Lo(x))).concat(lx.slice().reverse().map((x) => FP(x, Lo(x) + th * 0.04 * bow(x))));
    s += `<path d="${pathD(upL)}" fill="${c.lips}"/><path d="${pathD(loL)}" fill="${c.lips}"/>`;
    if (!open) s += line(lx.map((x) => FP(x, U(x))), c.slit, Math.max(1, lineW(k) * 1.2), { smooth: true });
  }
  return s;
}

// the gauze mask: on the face (md 0), stretched by the grin under it (stretch), pulled down to a band under the chin (md 1)
function maskSvg(F, M, fs, k, c, nodY, chinY) {
  const md = fs.mask, hw = (0.35 + 0.04 * fs.stretch) * (1 - 0.22 * md), f = F.f;
  const xl = M.prof ? (f > 0 ? -0.33 : -0.07) : -hw, xr = M.prof ? (f > 0 ? 0.07 : 0.33) : hw, xm = (xl + xr) / 2;
  const yt = lerp(EY + 0.14, chinY - 0.03, md), yb = lerp(chinY + 0.06, chinY + 0.13, md), bow = 0.05 * fs.stretch * (1 - md);
  const FP = (x, y) => F.p(M.X(x), y + nodY * (1 - md)), L = (u) => lerp(xl, xr, u), ym = lerp(yt, yb, 0.45);
  const loc = [[xl, yt + 0.025], [L(0.25), yt], [xm, yt - 0.02 * (1 - md)], [L(0.75), yt], [xr, yt + 0.025], [xr, ym], [lerp(xr, xm, 0.16), yb - 0.07 * (1 - 0.5 * md)],
    [lerp(xr, xm, 0.5), yb - 0.01 - bow * 0.55], [xm, yb - bow], [lerp(xl, xm, 0.5), yb - 0.01 - bow * 0.55], [lerp(xl, xm, 0.16), yb - 0.07 * (1 - 0.5 * md)], [xl, ym]];
  const pts = loc.map((q) => FP(q[0], q[1])), d = smoothD(pts, true, 0.3), id = uid("m");
  let s = "";
  // strings: 2 per side, from the mask corners back under the hair
  const sw = Math.max(1, 0.014 * k);
  for (const sd of [-1, 1]) {
    if ((M.prof && sd === f) || (!M.prof && sd * M.X(sd * WIN) > 0.375)) continue;   // the far side of a turned head: the strings are behind the cheek
    const x0 = sd < 0 ? xl : xr, ex = M.prof ? -f * 0.12 : sd * 0.42;
    if (md < 0.55) for (const [y0, y1] of [[yt + 0.04, lerp(-0.03, 0.2, md)], [yb - 0.1, lerp(0.07, 0.28, md)]]) s += line([FP(x0, y0), F.p(M.prof ? ex : M.X(sd * 0.39) + sd * 0.03, y1)], INK, sw * 2.2) + line([FP(x0, y0), F.p(M.prof ? ex : M.X(sd * 0.39) + sd * 0.03, y1)], c.maskS, sw);
  }
  s += shape(d, pts, c.mask, c.maskS, k, { band: 0.24 });
  if (k >= 60) {   // the weave: a grid clipped to the mask (step 0.035; coarser when small); it squashes as the mask is pulled down
    const step = k >= 150 ? 0.035 : 0.07, rows = Math.max(2, Math.round(0.47 / step)); let g = "";
    for (let x = Math.ceil((xl - 0.03) / step) * step; x <= xr + 0.03; x += step) { const a = FP(x, yt - 0.06), b = FP(x, yb + 0.03); g += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`; }
    for (let i = 1; i < rows; i++) { const y = lerp(yt - 0.02, yb, i / rows), row = [0, 0.25, 0.5, 0.75, 1].map((u) => FP(L(u), y + (md > 0.5 ? 0.012 * Math.sin(u * 9 + i) : 0))); g += "M" + row.map((q) => `${n(q[0])},${n(q[1])}`).join("L"); }
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${g}" fill="none" stroke="${c.weave}" stroke-width="${n(Math.max(0.7, 0.008 * k))}" clip-path="url(#${id})" opacity="0.8"/>`;
    // the grin under the gauze: one grey line from ear to ear + 2 creases per side
    if (fs.stretch > 0.02 && md < 0.6) {
      const xe = hw - 0.01, yg = (x) => 0.235 - 0.165 * Math.pow(Math.abs(x) / 0.37, 1.7), gx = [];
      for (let i = 0; i <= 24; i++) { const x = -xe + (2 * xe * i) / 24; if (x >= xl && x <= xr) gx.push(FP(x, yg(x))); }
      const op = n(fs.stretch * (1 - md / 0.6));
      s += `<g clip-path="url(#${id})" opacity="${op}">` + line(gx, c.grin ?? "#8f86a8", Math.max(1.8, 0.04 * k), { smooth: true });   // the stretch line 0.04, 3 creases per side
      for (const sd of [-1, 1]) { if (M.prof && sd === f) continue; const x0 = sd * (hw - 0.02); if (x0 < xl - 0.03 || x0 > xr + 0.03) continue;
        for (const dy of [-0.085, 0.06, 0.125]) s += line([FP(x0, yg(x0) + dy), FP(x0 - sd * 0.07, yg(x0) + dy * 0.6), FP(x0 - sd * 0.13, yg(x0 - sd * 0.13) + dy * 0.4)], c.crease ?? "#a9a2b8", Math.max(1, 0.015 * k), { smooth: true }); }
      s += "</g>";
    }
    if (md > 0.3) { s += `<g clip-path="url(#${id})" opacity="${n(clamp((md - 0.3) / 0.4))}">`; for (const u of [0.3, 0.62]) s += line([FP(L(0.06), lerp(yt, yb, u)), FP(xm, lerp(yt, yb, u) + 0.012), FP(L(0.94), lerp(yt, yb, u))], c.maskS, lineW(k) * 1.5, { smooth: true }); s += "</g>"; }
  }
  return s;
}

// the hair cap with the blunt fringe (head-local points); back views: the whole shell
function capPts(F, M, yb) {
  const vol = 1.1, rx = F.rx * vol, ryU = 1.05 * F.ry * vol, s = F.s, sh = -0.05 * s, f = F.f;
  const shell = (a) => { const cs = Math.cos(a); return [rx * cs + sh + (cs * s < 0 ? cs * 0.05 * F.as : 0), ryU * Math.sin(a)]; };
  const arc = (a0, a1, N = 20) => Array.from({ length: N + 1 }, (_, i) => shell(a0 + ((a1 - a0) * i) / N));
  const xRo = shell(0)[0], xLo = shell(Math.PI)[0];
  if (F.back) return { pts: [[xRo, yb], ...arc(0, -Math.PI), [xLo, yb], [xLo * 0.5, yb + 0.02], [0, yb + 0.03], [xRo * 0.5, yb + 0.02]], fringe: [], xRo, xLo };
  let xLw, xRw;
  if (M.prof) { xLw = f > 0 ? PROF_EDGE : -9; xRw = f > 0 ? 9 : -PROF_EDGE; }   // profile: the hair's front edge is 0.40 behind the face front line
  else { xLw = M.X(-WIN); xRw = M.X(WIN); }
  const openR = xRw >= xRo - 0.035, openL = xLw <= xLo + 0.035, aF = Math.asin(clamp(FR / ryU, -1, 1));
  const pts = [];
  if (openR) pts.push(...arc(aF, -Math.PI)); else pts.push([xRo, yb], ...arc(0, -Math.PI));
  if (openL) { pts.length = 0; if (openR) pts.push(...arc(aF, -Math.PI - aF)); else pts.push([xRo, yb], ...arc(0, -Math.PI - aF)); }
  else pts.push([xLo, yb], [Math.max(xLo + 0.02, xLw - 0.035), yb]);
  // the fringe: straight, small notches between the locks
  const x0 = openL ? shell(-Math.PI - aF)[0] : xLw, x1 = openR ? shell(aF)[0] : xRw, fringe = [];
  pts.push([x0, FR]);
  for (const u of [0.27, 0.5, 0.74]) { const nx = lerp(x0, x1, u); pts.push([nx - 0.009, FR], [nx, FR - 0.02], [nx + 0.009, FR]); }   // blunt edge, 3 notches 0.02 deep
  pts.push([x1, FR]);
  for (let i = 0; i < 9; i++) fringe.push(lerp(x0, x1, (i + 0.5) / 9));   // 9 vertical strand lines
  if (!openR) pts.push([Math.min(xRo - 0.02, xRw + 0.035), yb]);
  return { pts, fringe, xRo, xLo, top: [sh * 0.6 + M.X(0) * 0.5, -ryU], sh, rx, ryU };
}

// the hair strands: two curtains of 6 + 11 at the back, each a ribbon that hangs along gravity from its place on the head
function strandList(ctx, st, floorY) {
  const { F, k, R, bw } = ctx, Yh = F.yaw * D2R, lag = st.lag ?? [0, 0], ph = st.sway, amp = st.swayAmp ?? 1, pvx = R.torso.pelvis[0], out = { front: [], mid: [], back: [] };
  const fan = (1 - bw) * lerp(1, 0.55, F.as), r2b = 0.39 - 0.05 * Math.max(0, F.cy);
  const M = ctx.M, shx = -0.05 * F.s, rim = F.rx * 1.1 - 0.02;
  const one = (a1, a2, grp, j, idx) => {
    const sd = sgn(a1), r2 = grp === "c" ? 0.42 : r2b;
    if (M.prof && !F.back && (grp === "b" || sd === F.f)) return;   // profile: the hair is the 6 lanes of the near curtain (the rest hangs behind them)
    let x2 = r2 * Math.sin(Yh + a2 * D2R), mid = false, lane = null, x1, front, y0 = grp === "c" ? -0.1 : 0, edge = null, push = 0, x2f = null;
    const w0 = grp === "c" ? 0.06 : 0.095, w1 = grp === "c" ? 0.1 : 0.125;
    if (grp === "b" || F.back) { x1 = (grp === "c" ? 0.43 : 0.4) * Math.sin(Yh + a1 * D2R) + shx * (grp === "b" ? 1 : 0.3); front = grp === "b" ? Math.cos(Yh + a1 * D2R) > -0.05 : false; }
    else if (M.prof) {   // profile: 6 lanes, 0.55 wide at the root; bent over they fan to 0.95 at the tips, 0.03 gaps in the lowest 0.8
      x1 = F.f * (PROF_EDGE - LANE * (j + 0.5)); front = true; y0 = -0.2; lane = ease(clamp(((ctx.pose.pitch ?? 0) - 40) / 35)); x2 = x1 + (x1 - F.f * (PROF_EDGE - 3 * LANE)) * 0.727 * lane;
    }
    else {   // front, 3/4: from the face window edge (+-0.36 at the eye line, in to +-0.30 at the jaw, then straight down) out to the cap rim
      const xe = M.X(sd * WIN), cl = (xe - M.X(sd * WINJ)) * sd;
      x1 = clamp(lerp(xe, sd * rim + shx, j / 5), -rim + shx, rim + shx); front = true; y0 = -0.24;
      x2f = 0.44 * Math.sin(Yh + sd * (52 + 7.6 * j) * D2R);   // the tips: straight down from the jaw line
      if (sd * xe >= rim + sd * shx - 0.015) { front = false; mid = true; x1 = sd * (rim - 0.012 * (5 - j)) + shx; y0 = -0.1; x2 = x2f; }   // the far side of a turned head: this curtain hangs behind the cheek contour
      else edge = { a: F.p(xe, -0.3), b: F.p(xe, 0.56), off: ((x1 - xe) * sd + (w0 / 2) * (1 - j / 5)) * k, cl: cl * k * Math.cos(F.tilt * D2R) * (1 - j / 5), y1: F.p(xe, EY)[1], y2: F.p(xe - sd * cl, 0.28)[1] };
    }
    const A = F.p(x1, y0), len = grp === "c" ? TIPS[j] - y0 : HAIR_LEN - y0 - 0.07 * hash(idx, 5), N = lane != null ? 12 : 8, axis = [], ws = lane != null ? [] : null, f0 = grp === "b" ? 0.4 : lane != null ? 0.62 - y0 : 0.3 - y0;
    const dirG = sgn(A[0] - pvx || F.f);
    for (let i = 0; i <= N; i++) {
      const u = i / N, d = len * u, e = lane != null ? clamp((d - f0) / (len - f0)) : ease((d - f0) / 0.75), sw = ph != null ? Math.sin(ph + idx * 0.6) * 0.018 * amp * k * u * u : 0;
      let x = A[0] + (x2 - x1) * k * e * (lane != null ? 1 : fan) + lag[0] * k * Math.pow(u, 1.5) + sw;
      if (ws) ws.push((LANE * (1 + 0.727 * lane * e) + 0.006 - 0.076 * ease((d - (len - 0.8)) / 0.5)) * k);
      let y = A[1] + d * k + lag[1] * k * Math.pow(u, 1.5);
      if (edge) {   // the curtain's inner edge is the face window edge; on a rolled head it drapes over the cheek, it never hangs across the window
        const v = (y - edge.a[1]) / ((edge.b[1] - edge.a[1]) || 1), xb = A[0] + lag[0] * k * Math.pow(u, 1.5);
        if (v >= 0 && v <= 1) push = Math.max(push, sd * (lerp(edge.a[0], edge.b[0], v) + sd * edge.off - xb));
        x = xb + sd * push - sd * edge.cl * ease((y - edge.y1) / ((edge.y2 - edge.y1) || 1)) + (F.x + x2f * k - (A[0] + sd * edge.off - sd * edge.cl)) * e * fan + sw;
      }
      const fy = floorY - (0.02 + 0.012 * (idx % 3)) * k;
      if (y > fy) { x += (lane != null ? F.f * lerp(0.15, -0.6, j / 5) : dirG * 0.9) * (y - fy); y = fy - 0.004 * k * Math.sin(u * 20 + idx); }   // on the ground: the lanes' tips lie apart, fanned
      axis.push([x, y]);
    }
    const item = { axis, widths: ws ?? axis.map((_, i) => lerp(w0, w1, i / N) * k), alt: idx % 2, idx };
    (front ? out.front : mid ? out.mid : out.back).push(item);
  };
  let idx = 0;
  for (const sd of [1, -1]) { for (let j = 5; j >= 0; j--) one(sd * (76 + 3.2 * j), sd * (34 + 11.6 * j), "c", j, idx + j); idx += 6; }   // outer first: the window edge strand lies on top
  for (let j = 0; j < 11; j++) one(104 + 15.2 * j, 104 + 15.2 * j, "b", j, idx++);
  return out;
}
// a light ribbon outline (2 points per axis point; the stock tubeOutline samples every 12 px: 8 KB per strand at close-up size)
function ribbon(axis, widths) {
  const L = [], Rr = [], N = axis.length;
  for (let i = 0; i < N; i++) { const a = axis[Math.max(0, i - 1)], b = axis[Math.min(N - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1, w = widths[i] / 2; L.push([axis[i][0] - (ty / m) * w, axis[i][1] + (tx / m) * w]); Rr.push([axis[i][0] + (ty / m) * w, axis[i][1] - (tx / m) * w]); }
  return L.concat(Rr.reverse());
}
const strandD = (it) => (it.d ??= smoothD(ribbon(it.axis, it.widths), true, 0.25));
const hairInk = (k) => Math.max(1.2, 0.02 * k);   // the hair's one contour: 0.02 hh
const strandInk = (list, k) => list.map((it) => `<path d="${strandD(it)}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="round"/>`).join("");
function strandFill(list, k, c) {
  let s = "";
  for (const it of list) s += `<path d="${strandD(it)}" fill="${it.alt ? c.hair2 : c.hair}"/>`;
  if (k >= 60) for (const it of list) {   // sheen: 2 lines per strand (1 when small)
    const N = it.axis.length - 1, seg = (u0, u1, off) => { const pts = []; for (let i = 0; i <= N; i++) { const u = i / N; if (u >= u0 - 1e-6 && u <= u1 + 1e-6) pts.push([it.axis[i][0] + off * it.widths[i], it.axis[i][1]]); } return pts.length > 1 ? line(pts, c.sheen, Math.max(0.8, 0.011 * k), { smooth: true }) : ""; };
    const h = hash(it.idx, 9);
    s += seg(0.12 + 0.1 * h, 0.5 + 0.1 * h, -0.2); if (k >= 100) s += seg(0.6 - 0.1 * h, 0.9, 0.22);
  }
  return s;
}

// ---------------------------------------------------------------- the shears
// grip = the point between the bows (px), dir = blade axis (deg: 0 screen right, -90 up), open = deg between the blades
export function shearsSvg(grip, dir, k, open = 0, c = COL) {
  const a0 = dir * D2R, piv = [grip[0] + Math.cos(a0) * 0.44 * k, grip[1] + Math.sin(a0) * 0.44 * k];
  const half = (sg) => { const a = a0 + sg * (open / 2) * D2R, ca = Math.cos(a), sa = Math.sin(a); return (u, v) => [piv[0] + (u * ca - v * sg * sa) * k, piv[1] + (u * sa + v * sg * ca) * k]; };
  const ink = Math.max(1.5, 0.028 * k);
  let handles = "", blades = "";
  for (const sg of [1, -1]) {
    const H = half(sg), big = sg > 0, bc = big ? H(-0.45, 0.17) : H(-0.4, 0.11), br = (big ? 0.21 : 0.13) * k, rw = (big ? 0.062 : 0.052) * k;
    const sh = [H(0.02, 0), H(-0.14, 0.035), H(big ? -0.27 : -0.29, big ? 0.075 : 0.05)], shd = pathD(sh, false);
    handles += `<path d="${shd}" fill="none" stroke="${INK}" stroke-width="${n(0.085 * k + 2 * ink)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${n(bc[0])}" cy="${n(bc[1])}" r="${n(br - rw / 2)}" fill="none" stroke="${INK}" stroke-width="${n(rw + 2 * ink)}"/>` +
      `<path d="${shd}" fill="none" stroke="${c.handle}" stroke-width="${n(0.085 * k)}" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="${n(bc[0])}" cy="${n(bc[1])}" r="${n(br - rw / 2)}" fill="none" stroke="${c.handle}" stroke-width="${n(rw)}"/>`;
    const bl = [H(-0.03, -0.075), H(0.3, -0.085), H(0.95, 0), H(0.32, 0.07), H(-0.03, 0.075)], lo = [H(-0.03, 0.005), H(0.95, 0), H(0.32, 0.07), H(-0.03, 0.075)];
    blades += `<path d="${pathD(bl)}" fill="${c.blade}" stroke="${INK}" stroke-width="${n(ink)}" stroke-linejoin="round"/><path d="${pathD(lo)}" fill="${c.bladeS}"/>` +
      line([H(0.02, -0.058), H(0.3, -0.066), H(0.9, -0.006)], c.edge, Math.max(1, 0.016 * k));
  }
  return handles + blades + ellipse(piv, 0.05 * k, 0.05 * k, c.pivot, { stroke: INK, sw: ink * 0.8 }) + line([[piv[0] - 0.025 * k, piv[1]], [piv[0] + 0.025 * k, piv[1]]], INK, Math.max(1, 0.012 * k));
}

// ---------------------------------------------------------------- the coat
function coatSvg(ctx, st) {
  const { R, k, P, B, c, pose, bw } = ctx, Pp = R.P, Y = (R.Y ?? 0) * D2R, cY = Math.cos(Y), sY = Math.sin(Y), yawN = ((((R.Y ?? 0) % 360) + 540) % 360) - 180;
  const back = Math.abs(yawN) > 110, fw = B.fw, lh = 0.5 * P.legW * k, pv = B.pv;
  const TP = (d, x, z = 0) => B.at(d, x * cY + z * sY), dep = (x, z) => -x * sY + z * cY;
  // ---- skirt: belt line, hips, knees, hem on the shins at 1.1 hh; kneeling it pools and fans
  const wt = B.wid(0.37, 0.24), wL = B.at(2.04, -wt), wR = B.at(2.04, wt), wh = B.wid(0.47, 0.37) * k, wKn = clamp(pose.cloth?.kneel ?? 0);
  const legs = ["L", "R"].map((S) => { const kn = P2(Pp["knee" + S]), an = P2(Pp["ankle" + S]); return { kn, an, hem: lerp2(kn, an, HEMU) }; });
  const [lo, hi] = legs[0].hem[0] <= legs[1].hem[0] ? legs : [legs[1], legs[0]];
  const cx = (lo.hem[0] + hi.hem[0]) / 2 + (st.hem ?? 0) * k, hw = B.wid(0.64, 0.52) * k;
  let xl = Math.min(lo.hem[0] - lh - 0.1 * k, cx - hw), xr = Math.max(hi.hem[0] + lh + 0.1 * k, cx + hw), yl = lo.hem[1], yr = hi.hem[1];
  const floorY = ctx.at.y;
  if (wKn) {   // the pool: hem on the floor under knees, shins and toes (the stock rule), at least 1.6 hh wide
    const pts = ["L", "R"].flatMap((S) => ["knee", "ankle", "toe", "heel", "ball"].map((j) => Pp[j + S]).filter(Boolean)), xs = pts.map((q) => q[0]);
    const fy = Math.max(...["L", "R"].flatMap((S) => [Pp["toe" + S]?.[1], Pp["ball" + S]?.[1], Pp["knee" + S][1] + lh]).filter(Number.isFinite)) + 0.02 * k;
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2, half = Math.max(0.8 * k, (Math.max(...xs) - Math.min(...xs)) / 2 + lh + 0.15 * k);
    xl = lerp(xl, Math.min(xl, mid - half), wKn); xr = lerp(xr, Math.max(xr, mid + half), wKn); yl = lerp(yl, fy, wKn); yr = lerp(yr, fy, wKn);
  }
  const hL = [pv[0] - wh, pv[1] + 0.12 * k], hR = [pv[0] + wh, pv[1] + 0.12 * k], kxs = legs.map((g) => g.kn[0]), ky = Math.min((legs[0].kn[1] + legs[1].kn[1]) / 2, lerp(hL[1], Math.min(yl, yr), 0.6));
  const kl = Math.min(Math.min(...kxs) - lh - 0.12 * k, lerp(hL[0], xl, 0.58)), kr = Math.max(Math.max(...kxs) + lh + 0.12 * k, lerp(hR[0], xr, 0.58));
  const sag = 1 - 0.8 * wKn, sp = [wL];
  let kL = [[kl, ky]], kR = [[kr, ky]];
  if (wKn) {   // the coat drapes over the tucked feet behind the seat: a round hump, no shoe sticks out of the pool
    const ft = ["L", "R"].flatMap((S) => [Pp["heel" + S], Pp["ankle" + S], ...((pose.feet?.[S]?.pitch ?? 0) > 120 ? [Pp["ball" + S], Pp["toe" + S]] : [])]).filter(Boolean), top = Math.min(...ft.map((q) => q[1])) - 0.14 * k;
    if (-sgn(fw || 1) > 0) { const hx = Math.max(...ft.map((q) => q[0])); kR = [lerp2([kr, ky], [hx + 0.34 * k, top + 0.4 * k], wKn), lerp2([kr, ky], [hx + 0.06 * k, top], wKn)]; }
    else { const hx = Math.min(...ft.map((q) => q[0])); kL = [lerp2([kl, ky], [hx - 0.06 * k, top], wKn), lerp2([kl, ky], [hx - 0.34 * k, top + 0.4 * k], wKn)]; }
  }
  const bs = -sgn(fw || 1), cor = bw > 0.15 ? [pv[0] + bs * wh * 0.95, pv[1] - 0.26 * k * bw] : null;   // the seat: the round corner behind the pelvis in a bend
  if (cor && bs < 0) sp.push(cor);
  sp.push(hL, ...kL, [xl, yl], [lerp(xl, xr, 0.3), lerp(yl, yr, 0.3) + 0.04 * k * sag], [(xl + xr) / 2, (yl + yr) / 2 + 0.05 * k * sag], [lerp(xl, xr, 0.7), lerp(yl, yr, 0.7) + 0.04 * k * sag], [xr, yr], ...kR, hR);
  if (cor && bs > 0) sp.push(cor);
  sp.push(wR);
  let skirt = poly(sp, c.coat, c.coatS, k, { tension: 0.3 });
  const wm = lerp2(wL, wR, 0.5), hemPt = (u) => [lerp(xl, xr, u), lerp(yl, yr, u) + 0.03 * k * sag];
  if (k >= 50) {   // folds from the hem up + the front edge of the wrap
    for (const [u, tu, len] of [[0.16, 0.2, 0.55], [0.4, 0.42, 0.4], [0.84, 0.8, 0.6]]) { const h = hemPt(u), t = lerp2(h, lerp2(hL, hR, tu), len); skirt += line([[h[0], h[1] - 0.05 * k], t], c.coatS, lineW(k) * 1.2); }
    if (!back) { const ox = 0.1 * cY + 0.3 * sY, a = B.at(2.2, ox * 0.9), h = hemPt(clamp(0.5 + ox * 0.75, 0.08, 0.92)); skirt += line([a, lerp2(a, h, 0.5), [h[0], h[1] - 0.03 * k]], c.coatD, lineW(k) * 1.3, { smooth: true }); }
    else {   // back vent 1.6 hh high, the lining inside
      const h = hemPt(0.5), top = [lerp(h[0], wm[0], 0.55), h[1] - 1.6 * k * (1 - 0.5 * wKn)], vw = 0.09 * k;
      skirt += `<path d="${pathD([top, [h[0] - vw, h[1] + 0.03 * k], [h[0] + vw, h[1] + 0.03 * k]])}" fill="${c.lining}" stroke="${c.coatD}" stroke-width="${n(lineW(k))}" stroke-linejoin="round"/>`;
    }
    if (wKn > 0.5) { const e = fw >= 0 ? xl : xr, d0 = fw >= 0 ? 1 : -1; skirt += `<path d="${pathD([[e + d0 * 0.1 * k, yl - 0.01 * k], [e + d0 * 0.5 * k, yl - 0.02 * k], [e + d0 * 0.34 * k, yl - 0.2 * k]])}" fill="${c.lining}" opacity="${n(wKn)}"/>`; }
  }
  // ---- top: shoulders to under the belt
  const tp = B.rows([[0, 0.13, 0.13], [0.07, 0.36, 0.2], [0.18, 0.6, 0.27], [0.55, 0.54, 0.3, 0.06], [1.2, 0.44, 0.27, 0.03], [1.8, 0.375, 0.235], [2.08, 0.37, 0.235], [2.2, 0.39, 0.245]], 0.02);
  let top = poly(tp, c.coat, c.coatS, k);
  const dot = (p, r, fill) => ellipse(p, r, r, fill, { stroke: INK, sw: Math.max(0.6, r * 0.3) });
  // bent over (side views): the front panel hangs 0.25 hh below the trunk line from collar to belt, 2 buttons on it (the chest is 0.95 deep)
  const sagA = back ? 0 : 0.25 * ease(clamp((pose.pitch ?? 0) / 75)) * Math.abs(sY);
  if (sagA > 0.01) {
    const zf = (d) => (d < 0.55 ? lerp(0.27, 0.3, clamp((d - 0.18) / 0.37)) : d < 1.2 ? lerp(0.3, 0.27, (d - 0.55) / 0.65) : lerp(0.27, 0.235, clamp((d - 1.2) / 0.6)));
    const ds = [0.22, 0.5, 0.8, 1.1, 1.4, 1.7, 1.98], sg = (d) => sagA * k * Math.pow(Math.sin(Math.PI * clamp((d - 0.22) / 1.76)), 0.8);
    const lo = ds.map((d) => { const q = TP(d, 0, zf(d)); return [q[0], q[1] + sg(d)]; }), up = ds.map((d) => TP(d, 0, zf(d) - 0.14)).reverse();
    const sh2 = ds.map((d, i) => [lo[i][0], lo[i][1] - Math.min(0.08 * k, sg(d) * 0.45)]).reverse();
    top += line(lo, INK, 2 * inkW(k), { smooth: true }) + `<path d="${smoothD(lo.concat(up), true, 0.3)}" fill="${c.coat}"/><path d="${smoothD(lo.concat(sh2), true, 0.3)}" fill="${c.coatS}"/>`;
    if (k >= 40) for (const d of [0.85, 1.42]) { const q = TP(d, 0, zf(d) - 0.04); top += dot([q[0], q[1] + sg(d) * 0.4], Math.max(1.2, 0.035 * k), c.button); }
  }
  // belt + buckle, 2 x 3 buttons, the wrap line
  top += poly(B.rows([[2.0, 0.375, 0.24], [2.17, 0.39, 0.25]], 0), c.coatS, c.coatD, k, { smooth: false, band: 0.22 });
  if (k >= 40) {
    if (!back && sagA <= 0.01) top += line([TP(0.72, 0.02, 0.3), TP(1.3, 0.1, 0.29), TP(2.0, 0.1, 0.24)], c.coatS, lineW(k) * 1.2, { smooth: true });
    else top += line([B.at(0.3, 0), B.at(1.95, 0)], c.coatS, lineW(k) * 1.2) + line([TP(0.42, -0.5, -0.1), TP(0.5, 0, -0.26), TP(0.42, 0.5, -0.1)], c.coatS, lineW(k) * 1.2, { smooth: true });
    for (const bx of [-0.14, 0.14]) for (const d of [0.98, 1.36, 1.74]) if (dep(bx, 0.27) > 0.06 && sagA <= 0.05) top += dot(TP(d, bx, d < 1.2 ? 0.29 : 0.26), Math.max(1.2, 0.035 * k), c.button);   // 2 x 3, dia 0.07
    if (dep(0, 0.24) > 0.06) { const b = TP(2.085, 0, 0.245), w = 0.08 * k * (0.45 + 0.55 * Math.abs(cY)), h = 0.065 * k, iw = Math.max(0.6, 0.012 * k);   // the belt buckle: 0.16 x 0.13
      top += `<rect x="${n(b[0] - w)}" y="${n(b[1] - h)}" width="${n(2 * w)}" height="${n(2 * h)}" rx="${n(0.012 * k)}" fill="${c.buckle}" stroke="${INK}" stroke-width="${n(iw * 1.5)}"/><rect x="${n(b[0] - w * 0.55)}" y="${n(b[1] - h * 0.5)}" width="${n(w * 1.1)}" height="${n(h)}" fill="${c.coatD}"/>` + line([[b[0], b[1] - h * 0.5], [b[0], b[1] + h * 0.5]], c.buckle, Math.max(0.8, 0.02 * k)); }
  }
  // ---- collar: a band standing round the neck (behind it), then the two lapel wings up to the jaw line
  const cw = B.wid(0.25, 0.22), band = poly([B.at(0.12, -cw * 1.25), B.at(-0.22, -cw * 0.95), B.at(-0.27, 0), B.at(-0.22, cw * 0.95), B.at(0.12, cw * 1.25)], back ? c.coat : c.coatD, back ? c.coatS : null, k, { tension: 0.25 });
  let lapels = "";
  if (!back) {
    // the collar V: a dark high neck from 0.12 hh below the jaw
    const neckV = [TP(0.03, -0.14, 0.1), TP(-0.01, -0.07, 0.15), TP(-0.02, 0, 0.17), TP(-0.01, 0.07, 0.15), TP(0.03, 0.14, 0.1), TP(0.7, 0.02, 0.3)];
    lapels += `<path d="${pathD(neckV)}" fill="${c.stock}"/>` + line(neckV.slice(0, 5), c.stockS, Math.max(1, lineW(k) * 1.6), { smooth: true }) + (k >= 100 ? line([TP(0.1, -0.1, 0.12), TP(0.07, 0, 0.19), TP(0.1, 0.1, 0.12)], c.stockS, lineW(k), { smooth: true }) : "");
    for (const sd of [-1, 1].sort((a, b) => dep(a, 0) - dep(b, 0))) {
      if (dep(sd * 0.3, 0.15) < -0.12) continue;
      const aS = Math.abs(sY), w = [TP(0.0, sd * 0.11, 0.1), TP(-0.28, sd * 0.22, 0.12 + 0.1 * aS), TP(-0.06, sd * 0.8, 0.06 + 0.55 * aS), TP(0.36, sd * 0.5, 0.2 + 0.2 * aS), TP(0.74, 0.02 + sd * 0.01, 0.3)];
      lapels += poly(w, c.coat, sd * (cY || 1) > 0 ? c.coatS : null, k, { smooth: false, band: 0.4 }) + line([w[2], lerp2(w[0], w[4], 0.4)], c.coatS, lineW(k));
    }
  } else lapels += poly([TP(-0.2, -0.24, -0.1), TP(-0.25, 0, -0.14), TP(-0.2, 0.24, -0.1), TP(0.2, 0.4, -0.2), TP(0.14, 0, -0.26), TP(0.2, -0.4, -0.2)], c.coat, c.coatS, k, { tension: 0.2 });
  return { skirt, top, band, lapels };
}
// the cuff strap on a sleeve: a band 0.10 hh wide, 0.22 above the sleeve end, with a rectangular buckle 0.09 x 0.07
function cuffSvg(ctx, S) {
  const { R, k, P, c } = ctx; if (k < 50) return "";
  const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), aw = P.armW * k, a = lerp2(el, wr, 0.705), b = lerp2(el, wr, 0.777), m = lerp2(a, b, 0.5);
  const fl = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, e1 = [(wr[0] - el[0]) / fl, (wr[1] - el[1]) / fl], e2 = [-e1[1], e1[0]], q = (u, v) => [m[0] + e1[0] * u * k + e2[0] * v * k, m[1] + e1[1] * u * k + e2[1] * v * k];
  const hl = Math.hypot(b[0] - a[0], b[1] - a[1]) / (2 * k), hwd = (aw * 0.6) / k;
  return `<path d="${pathD([q(-hl, -hwd), q(hl, -hwd), q(hl, hwd), q(-hl, hwd)])}" fill="${c.coatS}" stroke="${c.coatD}" stroke-width="${n(lineW(k))}" stroke-linejoin="round"/>` +
    `<path d="${pathD([q(-0.035, -0.045), q(0.035, -0.045), q(0.035, 0.045), q(-0.035, 0.045)])}" fill="${c.buckle}" stroke="${INK}" stroke-width="${n(Math.max(0.6, 0.012 * k))}" stroke-linejoin="round"/>` + line([q(0, -0.045), q(0, 0.045)], c.coatD, Math.max(0.6, 0.012 * k));
}
// the pump on a foot (side and 3/4 views): pointed toe, block heel 0.16 high x 0.10 wide, low-cut vamp: 0.2 hh of stocking instep shows.
// Drawn on the flat stock foot (heel, ball, toe joints): the raised heel is the shoe's own shape. Front / back views: the stock foot shape + the vamp cut.
function pumpSvg(ctx, S, foot) {
  const { R, k, P, c } = ctx, he = R.P["heel" + S], to = R.P["toe" + S], an = R.P["ankle" + S]; if (!foot) return "";
  const stockFoot = () => shape(smoothD(foot.outline, true, 0.3), foot.outline, c.shoe, c.shoeS, k, { band: 0.35 });
  if (!he || !to || !an) return stockFoot();
  const L = Math.hypot(to[0] - he[0], to[1] - he[1]), fs = L / (P.foot * k);
  if (fs < 0.45) {   // toward / away from the camera
    const xs = foot.outline.map((p) => p[0]), ys = foot.outline.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), id = uid("p");
    return stockFoot() + `<clipPath id="${id}"><path d="${smoothD(foot.outline, true, 0.3)}"/></clipPath>` + `<g clip-path="url(#${id})">${ellipse([(x0 + x1) / 2, y0 + 0.05 * (y1 - y0)], 0.3 * (x1 - x0), 0.5 * (y1 - y0), c.stock)}</g>`;
  }
  const e1 = [(to[0] - he[0]) / L, (to[1] - he[1]) / L]; let e2 = [e1[1], -e1[0]]; if ((an[0] - he[0]) * e2[0] + (an[1] - he[1]) * e2[1] < 0) e2 = [-e2[0], -e2[1]];
  const q = (u, v) => [he[0] + e1[0] * u * L + e2[0] * v * k, he[1] + e1[1] * u * L + e2[1] * v * k], hw = (0.10 * k * Math.max(0.6, fs)) / L;
  const heel = [q(-0.03, 0.17), q(-0.03, 0), q(-0.03 + hw, 0), q(-0.03 + hw * 0.92, 0.17)];
  const instep = [q(0.16, 0.3), q(0.36, 0.3), q(0.58, 0.115), q(0.32, 0.15), q(0.06, 0.24)];
  const shoe = [q(1.07, 0.012), q(0.55, 0), q(0.3, 0.075), q(0.13, 0.155), q(-0.03, 0.16), q(-0.055, 0.25), q(0.09, 0.275), q(0.32, 0.175), q(0.55, 0.125), q(0.78, 0.105)];
  return poly(heel, c.shoeS, null, k, { smooth: false }) + poly(instep, c.stock, null, k, { tension: 0.2 }) + poly(shoe, c.shoe, c.shoeS, k, { tension: 0.18, band: 0.3 });
}

// an arm whose elbow points at the camera (the hand on the spine in a side view, the low carry in a front view): both bones are drawn at
// f of their length (never shorter than the shoulder-wrist distance needs), the log entry says so (fore), like the stock fold layout
function shortArm(ctx, S, spec) {
  let f = typeof spec === "object" ? spec.f : spec, g = (spec.f2 ?? f) / f;   // g: the forearm's own factor (a hand at the face: upper arm 0.7, forearm 0.97, the stock fold's numbers)
  const { R, k, P } = ctx, sh = P2(R.P["shoulder" + S]), wr = P2(R.P["wrist" + S]), el0 = R.P["elbow" + S];
  const dx = wr[0] - sh[0], dy = wr[1] - sh[1], D = Math.hypot(dx, dy) || 1;
  f = clamp(Math.max(f, (D / k + 0.12) / (P.ua + P.fa * g)), 0.6, 1); if (f > 0.995 && g > 0.995) return;
  const L1 = P.ua * k * f, L2 = P.fa * k * Math.min(1, f * g), a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), ux = dx / D, uy = dy / D;
  let h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let sdn = Math.sign((el0[0] - sh[0]) * -uy + (el0[1] - sh[1]) * ux) || 1;
  // spec.back: the elbow stays on her back side all through a bend (the solved side flips when the wrist passes the shoulder's height)
  const T = R.torso, tu = [T.neck[0] - T.pelvis[0], T.neck[1] - T.pelvis[1]], fwS = Math.sin(R.Y * D2R);
  if (spec.back && Math.abs(fwS) > 0.3) { const bn = (-tu[1]) * fwS <= 0 ? [-tu[1], tu[0]] : [tu[1], -tu[0]]; sdn = Math.sign(-uy * bn[0] + ux * bn[1]) || sdn; }
  if (spec.out) { const e1 = sh[0] + ux * a - uy * h, e2 = sh[0] + ux * a + uy * h; sdn = (e1 - e2) * spec.out >= 0 ? 1 : -1; }   // spec.out (+-1): the elbow on that screen side
  // the elbow never stands over the shoulder while the wrist is below it: the arch flattens, and opens again as the wrist rises past the shoulder
  if (ux * sdn < 0) h = Math.min(h, Math.max(0, (uy * a + 0.07 * k + 4 * Math.max(0, sh[1] - wr[1])) / (-ux * sdn)));
  const el = [sh[0] + ux * a - uy * h * sdn, sh[1] + uy * a + ux * h * sdn];
  R.P["elbow" + S] = [el[0], el[1], el0[2]];
  const own = `${ctx.owner}.${S}`, L = globalThis.__ARMLOG;
  if (Array.isArray(L)) for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === own) { Object.assign(L[i], { elbow: el, fore: +f.toFixed(3) }); break; }
  // the hand follows the new forearm: its log entry too (handcheck reads tip and grip)
  const hp = ctx.pose.hands?.[S]?.pose ?? "open", m = mitten(el, wr, P.hand * k, hp === "hold" || hp === "pinch" ? "grip" : hp), H = globalThis.__HANDLOG;
  if (Array.isArray(H)) for (let i = H.length - 1; i >= 0; i--) if (H[i].owner === own) { Object.assign(H[i], { tip: m.tip, grip: m.grip }); break; }
}

// an arm whose forearm direction is set (the cupped hand of the kneel): spec { ang: deg, the forearm on screen from level, + = the elbow higher
// than the wrist; f: forearm factor }. The elbow goes behind the wrist (away from her facing side), the upper arm takes what is left.
function foreArm(ctx, S, spec) {
  const { R, k, P } = ctx, sh = P2(R.P["shoulder" + S]), wr = P2(R.P["wrist" + S]), el0 = R.P["elbow" + S], fw = sgn(R.fwd?.[0] || Math.sin(R.Y * D2R) || 1), w = clamp(spec.w ?? 1);
  const a = (spec.ang ?? 0) * D2R, at = (l) => [wr[0] - fw * l * Math.cos(a), wr[1] - l * Math.sin(a)];
  let L2 = P.fa * k * (spec.f ?? 0.6);
  for (let i = 0; i < 4; i++) { const e = at(L2), r = Math.hypot(e[0] - sh[0], e[1] - sh[1]) / L2; if (r > 1.25) L2 = Math.min(P.fa * k * 0.98, (L2 * r) / 1.2); else if (r < 0.82) L2 = Math.max(P.fa * k * 0.4, (L2 * r) / 0.9); else break; }   // the two bones keep a human ratio (armcheck 0.75-1.33)
  const el = lerp2(P2(el0), at(L2), w), L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]);
  R.P["elbow" + S] = [el[0], el[1], el0[2]];
  const own = `${ctx.owner}.${S}`, L = globalThis.__ARMLOG, H = globalThis.__HANDLOG, m = mitten(el, wr, P.hand * k, "open");
  if (Array.isArray(L)) for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === own) { Object.assign(L[i], { elbow: el, fore: +Math.min(L1 / (P.ua * k), Math.hypot(wr[0] - el[0], wr[1] - el[1]) / (P.fa * k), 0.998).toFixed(3) }); break; }
  if (Array.isArray(H)) for (let i = H.length - 1; i >= 0; i--) if (H[i].owner === own) { Object.assign(H[i], { tip: m.tip, grip: m.grip }); break; }
}

// an arm laid out on screen by angles (the unmask): spec { w 0..1 from the solved arm, a1 upper arm from straight down (deg, + = away from
// the body), a2 forearm from straight down (+ = toward the body, 180 = up), f1 / f2 bone factors at w 1, dip: forearm shortening mid-sweep
// (it points at the camera while it passes the chest) }. Bones keep their ratio (0.78..1.3); the arm and hand log entries are rewritten.
function layArm(ctx, S, spec) {
  const { R, k, P } = ctx, sh = P2(R.P["shoulder" + S]), el0 = P2(R.P["elbow" + S]), wr0 = P2(R.P["wrist" + S]), sx = sgn(sh[0] - R.torso.neck[0] || (S === "L" ? 1 : -1)), w = clamp(spec.w ?? 1);
  const t0 = Math.atan2((el0[0] - sh[0]) * sx, el0[1] - sh[1]), p0 = Math.atan2(-(wr0[0] - el0[0]) * sx, wr0[1] - el0[1]);
  const t1 = lerp(t0, spec.a1 * D2R, w), p1 = lerp(p0, spec.a2 * D2R, w), L1 = P.ua * k * lerp(1, spec.f1 ?? 1, w), L2 = P.fa * k * (lerp(1, spec.f2 ?? 1, w) - (spec.dip ?? 0) * Math.sin(Math.PI * w));
  const el = [sh[0] + L1 * Math.sin(t1) * sx, sh[1] + L1 * Math.cos(t1)], wr = [el[0] - L2 * Math.sin(p1) * sx, el[1] + L2 * Math.cos(p1)], z = R.P.chest[2] + 1;
  R.P["elbow" + S] = [el[0], el[1], z]; R.P["wrist" + S] = [wr[0], wr[1], z];
  const own = `${ctx.owner}.${S}`, L = globalThis.__ARMLOG, H = globalThis.__HANDLOG, m = mitten(el, wr, P.hand * k, "open");
  if (Array.isArray(L)) for (let i = L.length - 1; i >= 0; i--) if (L[i].owner === own) { Object.assign(L[i], { elbow: el, wrist: wr, cuff: wr, glove: wr, fore: +Math.min(L1 / (P.ua * k), L2 / (P.fa * k), 0.998).toFixed(3), under: false }); break; }
  if (Array.isArray(H)) for (let i = H.length - 1; i >= 0; i--) if (H[i].owner === own) { Object.assign(H[i], { wrist: wr, tip: m.tip, grip: m.grip }); break; }
}

// ---------------------------------------------------------------- draw
const LOGS = ["__ARMLOG", "__HANDLOG", "__LEGLOG", "__HEADLOG", "__FOOTLOG", "__CONTACTLOG"];
const silOf = (svg, col) => svg.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, `$1="${col}"`).replace(/ opacity="[^"]*"/g, "");

export function draw(person, pose = {}, at = {}, st = {}, o = {}) {
  const k = at.k ?? 100, at2 = { ...at, k }, P = person.fig.P, c = person.colours;
  const saved = o.silent ? LOGS.map((g) => { const v = globalThis[g]; if (v !== undefined) globalThis[g] = null; return v; }) : null;
  const R = person.fig.solve(pose, at2);
  const F = headFrame(R, k, HEAD), B = bodyFrame(R, k, P), fold = pose.fold ?? {}, fs = faceState(st, pose), bw = clamp((pose.pitch ?? 0) / 60);
  F.nod = (pose.head?.nod ?? 0) * (1 - bw);
  const M = faceMap(F), ctx = { R, k, P, F, B, c, id: person.id, pose, e: {}, fold, owner: person.owner, at: at2, sp: {}, bw, M };
  for (const S of ["L", "R"]) { if (fold[S]) _internal.foldArm(ctx, S, fold[S]); else if (pose.lay?.[S]) layArm(ctx, S, pose.lay[S]); else if (pose.hands?.[S]?.fore) foreArm(ctx, S, pose.hands[S].fore); else if (pose.hands?.[S]?.short) shortArm(ctx, S, pose.hands[S].short); }
  for (const S of ["L", "R"]) if ((pose.feet?.[S]?.pitch ?? 0) > 120) {   // an instep-down foot (the kneel): its toes point back, away from the knee; the leg log says so (legcheck toeFwd)
    const LL = globalThis.__LEGLOG, own = `${person.owner}.${S}`;
    if (Array.isArray(LL)) for (let i = LL.length - 1; i >= 0; i--) if (LL[i].owner === own) { if (LL[i].fwd) LL[i].toeFwd = [-LL[i].fwd[0], -LL[i].fwd[1]]; break; }
  }
  const fit = { sleeve: { fill: "coat", shade: "coatS", to: 0.9 } }, legCtx = { ...ctx, c: { ...c, skin: c.stock, skinS: c.stockS } };
  const front = Math.abs(Math.sin(R.Y * D2R)) < 0.3, armP = (S) => R.parts.find((p) => p.name === "arm" + S);
  const isFar = (S) => !fold[S] && !pose.lay?.[S] && (front ? R.P["wrist" + S][2] < R.P.chest[2] - 0.2 : R.far(armP(S)));
  const footOf = (S) => R.parts.find((p) => p.name === "foot" + S), legOrder = R.parts.filter((p) => p.name.startsWith("leg")).map((p) => p.side);
  const sh = st.shears ?? null, hands = {}, overS = ["L", "R"].filter((S) => pose.hands?.[S]?.front && isFar(S));   // a far hand held out past the hair: drawn again over it
  const handOf = (S) => {
    const el = P2(R.P["elbow" + S]), wr = P2(R.P["wrist" + S]), ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]), hp = pose.hands?.[S]?.pose, L = P.hand * k * (hp === "grip" || hp === "hold" || hp === "pinch" ? 0.74 : 0.88);
    return (hands[S] = { wrist: wr, ang, k, grip: [wr[0] + Math.cos(ang) * 0.5 * L, wr[1] + Math.sin(ang) * 0.5 * L], tip: [wr[0] + Math.cos(ang) * L, wr[1] + Math.sin(ang) * L] });
  };
  const armSvg = (S) => {
    const h = handOf(S);
    return (sh && sh.hand === S && !sh.laid ? shearsSvg(h.grip, sh.dir ?? 90, k * (sh.scale ?? 1), sh.open ?? 55, c) : "") + _internal.armSvg(ctx, S, fit) + cuffSvg(ctx, S) + (o.held?.[S] && !overS.includes(S) ? o.held[S](h) : "");
  };
  let svg = "";
  for (const S of ["L", "R"].filter(isFar).sort((a, b) => armP(a).depth - armP(b).depth)) svg += armSvg(S);
  for (const S of legOrder) svg += _internal.legSvg(legCtx, S, { legs: "skin" }, null) + pumpSvg(ctx, S, footOf(S));
  if (sh?.laid) svg += ellipse([at2.x + (sh.laid[0] + 0.5 * Math.cos((sh.dir ?? 0) * D2R)) * k, at2.y - (sh.laid[1] - 0.05) * k], 0.95 * k, 0.1 * k, "#0b0710", { op: 0.25 }) + `<g transform="translate(${n(at2.x + sh.laid[0] * k)} ${n(at2.y - sh.laid[1] * k)}) scale(1 0.5)">${shearsSvg([0, 0], sh.dir ?? 0, k, sh.open ?? 55, c)}</g>`;
  svg += o.under ?? "";
  const floorY = at2.y, hair = strandList(ctx, st, floorY), coat = coatSvg(ctx, st);
  svg += strandInk(hair.back, k) + strandFill(hair.back, k, c) + coat.skirt + coat.band;
  // neck: skin shade, from under the collar into the skull base (a tube, so it also works in the bend)
  const nk = P2(R.torso.neck), sb = F.p(0, 0.3), nw = (P.neckW ?? 0.2) * k;
  svg += `<path d="${smoothD(tubeOutline([[nk[0], nk[1] + 0.06 * k], sb], [nw * 1.08, nw]), true, 0.2)}" fill="${c.skinS}" stroke="${INK}" stroke-width="${n(inkW(k))}"/>`;
  svg += coat.top + coat.lapels + strandInk(hair.mid, k) + strandFill(hair.mid, k, c);
  // ---- head
  const jawDrop = 0.16 * fs.jaw, Fh = { ...F, chin: F.chin + jawDrop / F.ry }, hl = headLocal(Fh), hs = toScreen(F, hl), hd = smoothD(hs, true, 0.35);
  const chinY = F.chin * F.ry + jawDrop, nodY = clamp(F.nod / 18, -1.4, 1.2) * 0.06, yb = F.back ? 0.22 : 0.12, cap = capPts(F, M, yb), capS = toScreen(F, cap.pts), capD = pathD(capS);
  logHead({ owner: person.owner, head: [F.x, F.y], rot: F.tilt, headH: k, headW: 0.9 * k, jaw: F.p(0, chinY), neckTop: sb, neckBase: nk, k: 1, view: F.back ? "back" : F.as > 0.7 ? "side" : "front" });
  svg += shape(hd, hs, c.skin, null, k);
  if (!F.back) {
    svg += earSvg(F, c, 0.3);
    const cid = uid("h"); svg += `<clipPath id="${cid}"><path d="${hd}"/></clipPath><path d="${capD}" transform="translate(0,${n(0.03 * k)})" fill="${c.skinS}" clip-path="url(#${cid})"/>`;
    const FP = (x, y) => F.p(M.X(x), y + nodY), eyeE = { open: 1 - fs.blink, smile: fs.smile, round: fs.conf, look: fs.look };
    const sides = M.prof ? [-F.f] : [-1, 1];
    for (const sd of sides) {
      const w = EW * M.W(sd * EX), ec = FP(sd * EX, EY), wf = w / EW, by = EY - 0.118 - 0.01 * fs.conf - (sd > 0 ? 0.02 * fs.conf : 0) + 0.006 * fs.smile;   // brow: 0.015 thick, 0.16 long, 0.07 above the eye
      const b0 = FP(sd * EX - sd * 0.07 * wf, by + 0.01), bm = FP(sd * EX + sd * 0.01 * wf, by - 0.016 - 0.01 * fs.conf), b1 = FP(sd * EX + sd * 0.09 * wf, by + 0.003);
      svg += `<path d="M${n(b0[0])},${n(b0[1])} Q${n(bm[0])},${n(bm[1])} ${n(b1[0])},${n(b1[1])}" fill="none" stroke="${c.hair}" stroke-width="${n(Math.max(1, 0.015 * k))}" stroke-linecap="round"/>`;
      svg += eyeSvg(ec, w * k, EH * k, M.prof ? sd : sd, eyeE, k, c, F.tilt);
    }
    if (M.vis(0.2) && (!M.prof || F.f < 0)) svg += ellipse(FP(0.215, EY + 0.105), Math.max(1, 0.015 * k), Math.max(1, 0.015 * k), c.markC);
    if (fs.mask > 0.02) {
      if (!M.prof && k >= 70) { const a = FP(0.012, 0.03), b = FP(0.045, 0.125), e2 = FP(0.0, 0.14); svg += `<path d="M${n(a[0])},${n(a[1])} Q${n(b[0])},${n(b[1] - 0.03 * k)} ${n(b[0])},${n(b[1])} Q${n(b[0])},${n(e2[1])} ${n(e2[0])},${n(e2[1])}" fill="none" stroke="${c.nose}" stroke-width="${n(lineW(k) * 1.3)}" stroke-linecap="round"/>`; }
      svg += mouthSvg(F, M, fs, k, c, nodY, jawDrop);
    }
    svg += maskSvg(F, M, fs, k, c, nodY, chinY);
  }
  // front hair + cap: ink of all first, then the fills (one outline round the hair)
  svg += strandInk(hair.front, k) + `<path d="${capD}" fill="none" stroke="${INK}" stroke-width="${n(2 * hairInk(k))}" stroke-linejoin="round"/>` + strandFill(hair.front, k, c) + shape(capD, capS, c.hair, c.hairS, k, { ink: false, band: 0.26 });
  if (!F.back && k >= 80) {
    let g = "";   // the fringe: 9 parallel vertical strand lines (+-3 deg)
    cap.fringe.forEach((x, i) => {
      const yTop = -cap.ryU * Math.sqrt(Math.max(0, 1 - ((x - cap.sh) / cap.rx) ** 2)), len = Math.min(0.19 + 0.05 * hash(i, 2), FR - 0.014 - (yTop + 0.05)); if (len < 0.03) return;
      const a = F.p(x, FR - 0.014), b = F.p(x + Math.tan((hash(i, 4) - 0.5) * 6 * D2R) * len, FR - 0.014 - len); g += `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`;
    });
    svg += `<path d="${g}" fill="none" stroke="${c.sheen}" stroke-width="${n(Math.max(0.8, 0.01 * k))}" stroke-linecap="round" opacity="0.9"/>`;
  }
  if (st.sil && M.prof && !F.back) svg += `<path d="${pathD([F.p(F.f * 0.28, -0.5), F.p(F.f * 0.46, -0.38), F.p(F.f * 0.5, FR + 0.01), F.p(F.f * 0.36, FR + 0.04)])}" fill="${c.hair}"/>`;   // shadow: the blunt fringe's corner
  for (const S of overS) svg += drawMitten(mitten(P2(R.P["elbow" + S]), P2(R.P["wrist" + S]), P.hand * k, "open", (S === "L" ? 1 : -1) * (Math.cos(R.Y * D2R) >= 0 ? 1 : -1)), c.skin, c.skinS, k) + (o.held?.[S] ? o.held[S](hands[S]) : "");
  for (const S of ["L", "R"].filter((S) => !isFar(S))) svg += armSvg(S);
  svg += o.over ?? "";
  if (saved) LOGS.forEach((g, i) => { if (saved[i] !== undefined) globalThis[g] = saved[i]; });
  last = { head: [F.x, F.y], hands, floor: floorY };
  return st.sil ? silOf(svg, st.sil) : svg;
}

// where the head centre lands on screen for a pose (px), without drawing; atForHead moves `at` so the head centre sits on `to` (close-ups)
export function headXY(person, pose, at) {
  const k = at.k ?? 100, Y = ((at.yaw ?? 0) + (pose.yaw ?? 0)) * D2R, h = torso(pose, person.fig.P).head;
  return [(at.x ?? 0) + (h[0] * Math.cos(Y) + h[2] * Math.sin(Y)) * k, (at.y ?? 0) - h[1] * k];
}
export function atForHead(person, pose, at, to) { const h = headXY(person, pose, { ...at, x: 0, y: 0 }); return { ...at, x: to[0] - h[0], y: to[1] - h[1] }; }

// ---------------------------------------------------------------- moves
const ACT = new WeakMap();
const actorOf = (person, dir) => { let m = ACT.get(person); if (!m) ACT.set(person, (m = {})); return (m[dir] ??= actor(person, { dir, blinks: [] })); };
const restPose = (person, t, dir) => clone(actorOf(person, dir).rest(t).pose);
const blinkAt = (t, T = 3.4, off = 1.3) => { const u = (((t - off) % T) + T) % T; return u < 5 * F30 ? Math.sin((Math.PI * u) / (5 * F30)) : 0; };
const otherS = (S) => (S === "L" ? "R" : "L"), sdOf = (S) => (S === "L" ? 1 : -1), nearS = (yaw) => (Math.sin(yaw * D2R) >= 0 ? "R" : "L");
// the pelvis height that keeps the longer leg at 0.994 of its length (knees locked) for the pose's feet and pelvis x / z
function lockLegs(p, P) {
  const L = 0.994 * (P.thigh + P.shin), D = 1.2, J = kitSolve({ ...p, root: [p.root[0], p.root[1] - D, p.root[2]], hands: {} }, P).J;
  let dy = Infinity;
  for (const S of ["L", "R"]) { const h = J["hip" + S], a = J["ankle" + S], dx = h[0] - a[0], dz = h[2] - a[2], q = L * L - dx * dx - dz * dz; if (q > 0) dy = Math.min(dy, a[1] + Math.sqrt(q) - (h[1] + D)); }
  if (Number.isFinite(dy)) p.root = [p.root[0], p.root[1] + dy, p.root[2]];
  return p;
}
// where the shears are: sets the hand of side S on the pose and returns the st.shears entry
function carry(P, p, S, mode, yaw) {
  if (!mode || mode === "none") return null;
  const sd = sdOf(S), T = torso(p, P), sh = S === "L" ? T.sL : T.sR, sY = Math.sin(yaw * D2R), fc = sgn(sY || 1), h = { pose: "grip", holds: "shears" };
  p.hands = { ...(p.hands ?? {}) };
  if (mode === "back") { p.hands[S] = { ...h, short: { f: lerp(1, 0.6, Math.abs(sY)), back: true }, at: add(T.root, mv(T.Rl, [sd * 0.05, 0.35, -0.36])), elbow: add(T.root, mv(T.Rl, [sd * 1.3, 1.4, -1.8])) }; return { hand: S, dir: -90 - 8 * fc * Math.abs(sY) }; }
  if (mode === "low") {   // held out beside her: the wrist 1.05 hh out on that hand's screen side (>= 0.15 outside the coat outline at every yaw), blades down and 15 deg outward: open, the tips stay clear of the coat and the other hand
    const cY = Math.cos(yaw * D2R), sS = Math.abs(cY) > 0.25 ? sgn(sd * cY) : fc, Dp = -sh[0] * sY + sh[2] * cY, X = T.root[0] * cY + T.root[2] * sY + sS * 1.05;
    p.hands[S] = { ...h, short: lerp(1, 0.6, Math.sqrt(1 - sY * sY)), at: [X * cY - Dp * sY, 3.95, X * sY + Dp * cY], elbow: add(sh, [sd * 0.5, -1, -1.2]) }; return { hand: S, dir: 90 - sS * 15 };
  }
  if (mode === "high") { p.hands[S] = { ...h, at: [T.root[0] + sd * 0.2, sh[1] + 2.72, sh[2]], elbow: add(sh, [sd * 0.6, 1.3, -0.3]) }; return { hand: S, dir: -90 }; }   // overhead: the arm straight up, the blades above the head (the ground shadow)
  if (mode === "up") { p.hands[S] = { ...h, at: [sh[0] + sd * 0.12, sh[1] + 0.3, sh[2] + 0.95], elbow: add(sh, [sd * 0.6, -1.2, -0.2]) }; return { hand: S, dir: -90 + fc * 14 * Math.abs(sY) }; }
  if (mode === "out") { const cY = Math.cos(yaw * D2R); p.hands[S] = { ...h, at: [sh[0] + sd * 0.95, sh[1] + 0.45, sh[2] + 0.1], elbow: add(sh, [sd * 1.2, -1.0, -0.2]) }; return { hand: S, dir: -90 + sgn(sd * cY || 1) * 14 }; }
  p.hands[S] = { ...(p.hands[S] ?? {}), ...h };   // "down": the hanging arm
  return { hand: S, dir: 90 };
}
// the hair ends trail the head by 4 f: head position 4 f ago minus now, in hh on screen
function lagged(P, f, t, yaw) {
  const s = f(t), q = f(t - 4 * F30), Y = yaw * D2R, hp = (pz) => { const h = torso(pz, P).head; return [h[0] * Math.cos(Y) + h[2] * Math.sin(Y), -h[1]]; };
  const a = hp(q.pose), b = hp(s.pose), x0 = s.st.lag?.[0] ?? 0;
  s.st.lag = [clamp(a[0] - b[0], -0.5, 0.5) + x0, clamp((a[1] - b[1]) * 0.5, -0.3, 0.1)];
  return s;
}

// side views: the feet stand 0.15 hh apart fore and aft, so both legs show
function sideFeet(p, yaw) {
  const L = p.feet?.L?.ball, R = p.feet?.R?.ball; if (!L || !R || Math.abs(Math.sin(yaw * D2R)) < 0.86) return p;
  const m = (L[2] + R[2]) / 2, s = sgn(L[2] - R[2] || 1); L[2] = m + s * 0.075; R[2] = m - s * 0.075; return p;
}
export function stand(person, t, o = {}) {
  const dir = o.dir ?? (o.yaw != null && Math.sin(o.yaw * D2R) < 0 ? -1 : 1), yaw = o.yaw ?? 35 * dir, P = person.fig.P, S = o.hand ?? nearS(yaw);
  const p = sideFeet(restPose(person, t, dir), yaw), sh = carry(P, p, S, o.carry ?? "down", yaw);
  return { pose: p, yaw, st: { face: o.face ?? 1, shears: sh ? { ...sh, open: o.open ?? 55 } : null, blink: blinkAt(t), sway: t * 1.9, lag: [0, 0] } };
}

export function bend(person, t, o = {}) {
  const dir = o.dir ?? 1, yaw = o.yaw ?? 90 * dir, P = person.fig.P, dur = o.dur ?? 1.1, near = o.hand ?? nearS(yaw), far = otherS(near);
  const f = (tt) => {
    const u = o.u ?? ease(tt / dur), p = sideFeet(restPose(person, tt, dir), yaw);
    p.pitch = (p.pitch ?? 0) + 82 * u; p.root = [p.root[0], p.root[1], p.root[2] - 0.55 * u];
    p.head = { ...(p.head ?? {}), nod: lerp(p.head?.nod ?? 0, -6, u) };
    p.side = (p.side ?? 0) * (1 - u); p.roll = (p.roll ?? 0) * (1 - u);
    lockLegs(p, P);
    p.hands = { ...(p.hands ?? {}) }; delete p.hands[far]; delete p.hands[near];
    const sh = carry(P, p, near, o.carry ?? "back", yaw), T = torso(p, P), sdF = sdOf(far);
    // the free arm is folded onto the back too, its hand on the shears wrist: no arm hangs in any bend frame
    p.hands[far] = { pose: "open", short: { f: lerp(1, 0.6, Math.abs(Math.sin(yaw * D2R))), back: true }, at: add(T.root, mv(T.Rl, [sdF * 0.12, 0.47, -0.36])), elbow: add(T.root, mv(T.Rl, [sdF * 1.3, 1.4, -1.8])) };
    return { pose: p, yaw, st: { face: o.face ?? 1, shears: sh ? { ...sh, open: o.open ?? 55 } : null, blink: blinkAt(tt), sway: tt * 1.9 } };
  };
  return lagged(P, f, t, yaw);
}

export function unmask(person, t, o = {}) {
  const dir = o.dir ?? 1, yaw = o.yaw ?? 35 * dir, P = person.fig.P, S = o.hand ?? nearS(yaw);
  const f = (tt) => {
    const p = restPose(person, tt, dir), a = ease(tt / (10 * F30)), b = ease((tt - 10 * F30) / (8 * F30));
    // the arm is laid out by angles (draw: layArm): the elbow swings 27 deg out, the forearm sweeps up in front of the chest to the cheek
    // (hand beside the head, thumb at the mask string), then turns 28 deg down with the mask until the hand lies under the chin
    if (a > 0) { p.lay = { [S]: { w: a, a1: 26.6, a2: 168 - 28 * b, f1: 0.77, f2: 0.97, dip: 0.22 } }; p.hands = { ...(p.hands ?? {}), [S]: { ...(p.hands?.[S] ?? {}), pose: "open", touch: { id: person.owner } } }; }
    const sh = carry(P, p, otherS(S), o.carry ?? "low", yaw);
    return { pose: p, yaw, st: { face: o.face ?? lerp(1, 3, b), mask: b, shears: sh ? { ...sh, open: o.open ?? 55 } : null, blink: 0, sway: tt * 1.9 } };
  };
  return lagged(P, f, t, yaw);
}

export function tilt(person, t, o = {}) {
  const dir = o.dir ?? 1, yaw = o.yaw ?? 35 * dir, P = person.fig.P, side = o.side ?? -1, S = o.hand ?? otherS(nearS(yaw));
  const p = restPose(person, o.t0 ?? 0.5, dir), u = ease(t / (5 * F30)), roll = side * (38 * u + 4 * clamp((t - 5 * F30) / (45 * F30)));
  p.head = { ...(p.head ?? {}), tilt: (p.head?.tilt ?? 0) + roll };
  const sh = carry(P, p, S, o.carry ?? "low", yaw), bt = (t - 30 * F30) / (8 * F30), sw = t > 0 ? -side * 0.22 * Math.exp(-t / 0.4) * Math.sin((2 * Math.PI * t) / 0.6) : 0;
  return { pose: p, yaw, st: { face: o.face ?? lerp(o.from ?? 4, 5, u), shears: sh ? { ...sh, open: o.open ?? 55 } : null, blink: bt > 0 && bt < 1 ? Math.sin(Math.PI * bt) : 0,
    lag: [sw, 0], sway: t * 1.9, swayAmp: 1.6 } };
}

// the kneel's feet: the kit kneels on tucked toes (foot pitch 70: the toes point up the shin). As the hips settle (w 0..1) each foot rolls
// over its toes and lies instep-down behind her, toes pointing back along the floor (seiza); the ankle swings about the planted knee, so
// the shin keeps its length and comes to lie on the floor. The foot is then free (not planted: its sole faces up, 0.38 hh above the floor).
function seizaFeet(p, P, w) {
  if (w <= 0) return;
  for (const S of ["L", "R"]) {
    const ft = p.feet?.[S], K = p.contacts?.["knee" + S]?.p; if (!ft?.ball || !K) continue;
    const A0 = footFrame(ft, P).ankle, r = Math.hypot(A0[1] - 0.12, K[2] - A0[2]) || 1, ph = lerp(Math.atan2(A0[1] - 0.12, K[2] - A0[2]), Math.asin(-0.02 / r), w);
    const pt = lerp(ft.pitch ?? 0, 180, w) * D2R, a = 0.47 * P.foot, A = [A0[0], 0.12 + r * Math.sin(ph), K[2] - r * Math.cos(ph)];
    p.feet[S] = { ball: [A[0], Math.max(0, A[1] - (a * Math.sin(pt) + P.ankle * Math.cos(pt))), A[2] - (-a * Math.cos(pt) + P.ankle * Math.sin(pt))], pitch: pt / D2R, planted: false, flat: true, yaw: ft.yaw ?? 0 };
  }
}
export function kneelPick(person, t, o = {}) {
  const dir = o.dir ?? -1, yaw = o.yaw ?? 70 * dir, P = person.fig.P, cnt = o.n ?? 5, near = o.hand ?? nearS(yaw), far = otherS(near), kd = o.down ?? 0.5, per = 0.8;
  const sN = sdOf(near), sF = sdOf(far), end = kd + cnt * per, Y = yaw * D2R, scr = (g) => ({ dx: g[0] * Math.cos(Y) + g[2] * Math.sin(Y), dy: g[1] });
  const ZS = [0.7, 0.55, 0.8, 0.62, 0.5, 0.75, 0.58], REST = 38, DIP = 55, HL = P.hand * 0.74, KN = { t0: 0, dur: kd, dir: "down", knees: "both", near, lean: REST / 55 };
  const kz = kitSolve(kitKneel(kd, KN, P), P).J["knee" + near][2] + 0.5 * P.legW;   // the knee front, kneeling (the ground spots do not move while she comes down)
  const G = (j) => [sN * 0.16, 0.1, kz + ZS[j % ZS.length]], lay = [sN * 0.45, 0.0, kz + 1.2];   // candies 0.5 .. 0.8 hh in front of the knees, the shears' bows from 0.99
  const f = (tt) => {
    const i = Math.floor((tt - kd) / per), u = (tt - kd) / per - i, on = tt >= kd && tt < end;
    const dip = on ? (u < 0.25 ? ease(u / 0.25) : u < 0.333 ? 1 : 1 - ease((u - 0.333) / 0.25)) : 0;   // 38 -> 55 in 6 f, the pinch, back to 38 by f 14
    const p = kitKneel(Math.max(0, tt), KN, P), v = ease(tt / kd);
    seizaFeet(p, P, ease((v - 0.75) / 0.25));
    p.pitch = (p.pitch ?? 0) + (DIP - REST) * dip;
    let nod = lerp(8, 25, v), ht = 0, hN, shears, inHand = -1, done = 0;
    const look = !on ? (tt >= end && cnt > 0 ? 1 : 0) : u < 0.3 ? (i > 0 ? 1 - ease(u / 0.16) : 0) : ease((u - 0.42) / 0.16);
    if (tt >= kd) nod = lerp(25, 6, look) - 18 * dip * (1 - look);   // dipping, she keeps her head up: the picking arm passes under the chin, not across the face
    if (tt >= end && cnt > 0) nod = lerp(6, -26, ease((tt - end - 20 * F30) / (3 * F30)));
    if (on) ht = (i % 2 ? -1 : 1) * 8 * ease((u - 0.62) / 0.1) * (1 - ease((u - 0.88) / 0.1));
    p.head = { ...(p.head ?? {}), nod, tilt: ht, yaw: 0 }; p.cloth = { run: 0, kneel: v, sit: 0 };
    const T = torso(p, P), shN = near === "L" ? T.sL : T.sR, shF = far === "L" ? T.sL : T.sR, reach = 0.965 * (P.ua + P.fa);
    const cap = (sh, q) => { const d = [q[0] - sh[0], q[1] - sh[1], q[2] - sh[2]], l = Math.hypot(...d); return l > reach ? [sh[0] + (d[0] * reach) / l, sh[1] + (d[1] * reach) / l, sh[2] + (d[2] * reach) / l] : q; };
    const Gw = (j) => cap(shN, add(G(j), [0, 0.42, -0.3])), layW = cap(shN, add(lay, [0, 0.5, -0.35]));
    const hangN = add(shN, [sN * 0.05, -reach, 0]), hangF = add(shF, [sF * 0.05, -reach, 0]);
    // the cup hand: palm up, at rest 1.9 hh above the ground and 0.45 in front of the coat front; it is held to the trunk (trunk frame), so it
    // rides the dip: a hand that stayed put in the room would need the far elbow up over her back while the chest comes down on it
    const C = add(T.root, mv(T.Rl, [sF * 0.2, 1.84, 0.4])), H = cap(shN, [sN * 0.2, C[1] + 0.55, C[2] + 0.35]);
    // the candy at the eye: the fingertips 0.45 hh in front of the nose at eye height
    const E = [sN * 0.08, T.head[1] + 0.055, T.head[2] + 0.45 + 0.45], el0 = add(shN, [sN * 0.3, -1.3, 0.6]), eD = [E[0] - el0[0], E[1] - el0[1], E[2] - el0[2]], eL = Math.hypot(...eD) || 1;
    const eyeW = cap(shN, [E[0] - (eD[0] / eL) * HL, E[1] - (eD[1] / eL) * HL, E[2] - (eD[2] / eL) * HL]);
    if (tt < kd) { hN = lerp3(hangN, layW, ease(tt / kd)); shears = v < 0.85 ? { hand: near, dir: lerp(90, dir > 0 ? 20 : 160, v) } : null; }
    else if (cnt === 0) hN = lerp3(layW, H, ease((tt - kd) / (8 * F30)));   // n 0: the rest pose, the near hand over the cup
    else if (tt < end) {
      if (u < 0.25) {
        const s = ease(u / 0.25), g = Gw(i);
        if (i === 0) hN = lerp3(layW, g, s);
        else {   // from the eye down past the cup (the candy drops in) and out to the next one
          const V = add(C, [sN * 0.2 - sF * 0.2, 0.6, 0.45]); hN = [0, 1, 2].map((a) => (1 - s) * (1 - s) * eyeW[a] + 2 * s * (1 - s) * (2 * V[a] - (eyeW[a] + g[a]) / 2) + s * s * g[a]);
          if (s < 0.5) inHand = i - 1;
        }
      } else if (u < 0.333) { hN = Gw(i); inHand = i; }
      else if (u < 0.583) { hN = lerp3(Gw(i), eyeW, ease((u - 0.333) / 0.25)); inHand = i; }
      else { hN = eyeW; inHand = i; }
      done = inHand === i - 1 && i > 0 ? i - 1 : i;
    } else { hN = eyeW; inHand = cnt - 1; done = cnt - 1; }   // the freeze: the last candy stays at her eye
    const hold = tt < kd && shears;
    p.hands = { [near]: { at: hN, elbow: add(shN, [sN * 0.4, -1.0, 1.2]), pose: hold ? "grip" : inHand >= 0 ? "pinch" : "open", ...(hold ? { holds: "shears" } : {}) },
      [far]: { at: lerp3(hangF, C, v), elbow: add(shF, [sF * 0.9, -0.9, -1.0]), pose: "open", fore: { w: ease((v - 0.5) / 0.5), ang: (DIP - REST) * dip, f: 0.6 }, front: v > 0.9 } };
    const lz = scr(lay), stS = shears ? { ...shears, open: 55 } : { laid: [lz.dx, 0.06], dir: dir > 0 ? 8 : 172, open: 55 };
    const candies = Array.from({ length: cnt }, (_, j) => (j < done ? { where: "cup" } : j === inHand ? { where: "pinch" } : { where: "ground", ...scr(G(j)) }));
    return { pose: p, yaw, st: { face: o.face ?? 3, shears: stS, blink: 0, sway: tt * 1.9 }, candies, pinchHand: near, cupHand: far, inCup: done, dur: end + 23 * F30 };
  };
  return lagged(P, f, t, yaw);
}

// shears open angle through one snip starting at t = 0: 55 -> 0 in 3 f, closed 4 f, open again in 10 f
export function snip(t) { const f = t / F30; return f <= 0 || f >= 17 ? 55 : f < 3 ? 55 * (1 - f / 3) : f < 7 ? 0 : 55 * ease((f - 7) / 10); }
export const snips = (t, times) => Math.min(55, ...times.map((t0) => snip(t - t0)));
// coat hem swing after a stop at t = 0 (hh, 6 f)
export const hemSwing = (t, amp = 0.14) => (t < 0 ? 0 : amp * Math.exp(-t / 0.09) * Math.cos((2 * Math.PI * t) / 0.2));

// her shadow on the ground: the silhouette laid along screen angle `ang` from the root at.{x,y}
export function shadow(person, t, at, o = {}) {
  const dir = o.dir ?? 1, k = at.k ?? 100, A = (o.ang ?? 0) * D2R, len = o.len ?? 3, flat = o.flat ?? 0.9;
  // front silhouette, the shears held up over her head: in the shadow they lie beyond the head, attached to the raised arm, on the body's line.
  // The blades are drawn wider open so that the shears' own `open` (0..55) reads as 0..70 deg after the stretch
  const wide = 2 * Math.atan((Math.tan((((o.open ?? 55) * 70) / 55 / 2) * D2R) * len) / flat) / D2R, s = stand(person, t, { yaw: 0, hand: dir > 0 ? "L" : "R", carry: "high", open: wide });
  const body = draw(person, s.pose, { x: 0, y: 0, k, yaw: s.yaw }, { ...s.st, sil: o.col ?? "#1a1730" }, { silent: true });
  const lx = Math.cos(A) * len, ly = Math.sin(A) * len, dx = o.skew ?? 0, dy = flat;
  return `<g transform="matrix(${n(dx)} ${dy} ${(-lx).toFixed(3)} ${(-ly).toFixed(3)} ${n(at.x)} ${n(at.y)})" opacity="${o.op ?? 0.8}">${body}</g>`;
}

// her shadow on the lit paper door: she slides down and bends until head and hanging hair are on the paper, the shears rise, snip
export function doorShadow(person, t, at, o = {}) {
  const dir = o.dir ?? -1, yaw = 90 * dir, k = at.k ?? 100, P = person.fig.P, u = ease(t / (40 * F30)), near = nearS(yaw), sd = sdOf(near), snipAt = o.snipAt ?? 50 * F30;
  const f = (tt) => {
    const s = bend(person, tt, { dir, u: ease(tt / (40 * F30)), carry: "none" }), p = s.pose, T = torso(p, P), sh = near === "L" ? T.sL : T.sR, w = ease(tt / (52 * F30));
    const hang = add(sh, [sd * 0.05, -(P.ua + P.fa) * 0.985, 0]), up = [sd * 0.1, T.head[1] - 0.8, T.head[2] + 1.2];   // the arm forward, the bows at her chin height
    p.hands = { ...p.hands, [near]: { at: lerp3(hang, up, w), elbow: add(sh, [sd * 0.4, -1.2, -0.4]), pose: "grip", holds: "shears" } };
    s.st = { ...s.st, face: 1, shears: { hand: near, dir: lerp(90, -90 + dir * 12, w), open: (snip(tt - snipAt) * 70) / 55, scale: 1.3 } };   // on the paper the shears are 1.3 x and 55 reads as 70 deg
    return s;
  };
  const s = lagged(P, f, t, yaw), id = uid("ds"), cl = o.clip;
  const body = draw(person, s.pose, { ...at, k, y: at.y + (o.drop ?? 0) * k * u, yaw }, { ...s.st, sil: o.col ?? "#2a2440" }, { silent: o.silent ?? false });
  return (cl ? `<clipPath id="${id}"><rect x="${n(cl[0])}" y="${n(cl[1])}" width="${n(cl[2])}" height="${n(cl[3])}"/></clipPath>` : "") + `<g opacity="${o.op ?? 0.85}"${cl ? ` clip-path="url(#${id})"` : ""}>${body}</g>`;
}
