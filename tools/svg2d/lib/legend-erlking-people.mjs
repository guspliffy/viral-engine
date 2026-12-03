// Erlking folklore video: the three human skins on the character kit (father, Lukas, mother), look "legend". Prefix EP.
// Typed from storyboards/series/legend/erlking/DESIGN-PEOPLE.md sections 0, 3, 4, 5 and "Three details added out of love".
//
// USAGE (all pure functions of their inputs; no Math.random, no clock; time comes in as `t` / `o.t`)
//   const ch = EP.father({ light: "lantern", hat: true, wind: 1, t });   // -> { name, prop, skin, look: "legend" } for kit drawFigure(ch, pose, at)
//   const ch = EP.lukas({ light, cold: 0, frost: 0, wrap: "A" | "B" | false, swing: deg });  const ch = EP.mother({ light: "farm" });
//   drawFigure(ch, pose, at)            at = { x, y, k, yaw, rot, owner }; k = px per HEAD HEIGHT (father 27 u, Lukas 22.7 u, mother 25.6 u)
//   Sets (EP.SETS): father 6.67 hh (180 u), lukas 5.2 hh (118 u), mother 6.4 hh (164 u); the kit's slim set scaled to the spec's head ratios.
//   Light states: "lantern" | "moon" | "dark" | "farm" (DESIGN-PEOPLE section 0 table). Skin opts: light, t (breath / mouth clock), swing (mitten deg).
//   FACE (pose.expr is an OBJECT here): { open (1; Lukas 0.8), brow -1..1, smile -1..1, look -1..1, lookY -1..1, talk 0..1, cold 0..1,
//     sweat 0..1, tear 0..1, t } plus pose.blink, pose.talk as in the kit. Father: beard, hat (opt hat), heavy brows. Lukas: red hood, flush, fever.
//   RIDERS: EP.SADDLE_U = 156 (saddle line, u above ground, derived from frame 0: head centre 235 u). A mounted figure's origin = the seat point ON the
//   saddle line (at.y = saddle line px); EP.ride("father"|"lukas", o) -> pose; EP.rideAt(atFather, who, carry) -> at for Lukas (carry "A" upright against
//   the right of the chest, "B" cradle across the lap). EP.anchors(ch, pose, at) -> { seat, hip, wristL, wristR, head } px (the horse builder attaches here).
//   EP.saddleLine(x, y, k) -> grey placeholder saddle (seat, cantle at the back, horn at the front, flap, blanket; horse faces screen right), origin = seat point, k = px per u.
//   Props: EP.mitten(x, y, k, o) (red, cream band, on a string from the right cuff; drawn by the Lukas hand hook, also free), EP.lamp(x, y, k, o) (the mother's
//   farm lamp, origin = ring, k px per u, o.glow), EP.fistOverlay is inside the Lukas hand hook: pose.hands.R.fx = { fist: 1, frost: 0..1, glow: 0..1 }.
//   Hands: pose "open" | "grip" | "palm" | "point" | "hold"; Lukas R hand is bare, L hand wears its mitten (red). Hand set.hand = 0.64 hh for all three (open length 0.64 hh = ~0.78 of chin-to-hairline; a fist is 0.46 hh, over handcheck's 0.45 floor), drawn 0.8 as wide (skin.hand squashes the kit mitten across its axis: width = 0.5 of its length).
//   Dressing (FIX-PEOPLE-1): sleeves get cuffs, elbow folds and a shade strip from the joints (drawn in the head hook, above the arms; far arms hidden behind the torso skip it);
//   father: cloak behind (back hook) + mantle over both shoulders and upper arms + lining at the open front edges and the turned hem; full cloak over the body in back views; boot tops.
//   Lamp: EP.lampHeld(ch, pose, at, o) -> { glow, body, x, y }: the ring hangs in the grip point of the R hand (contacts.mjs heldProp); draw glow BEFORE the figure, body after.
import { drawFigure as kitDraw, joints, project, propOf, stand, PROPS, handOf } from "./kit.mjs";
import { heldProp } from "./contacts.mjs";
import { LOOKS } from "./kit/looks.mjs";
import { mittHand } from "./limbs.mjs";
import { eye, headPath, talkMouth, mix, INK, hash, resetIds } from "./legend.mjs";
export { joints, project, stand, hash, resetIds };

// drawFigure = the kit's, plus one thing: an arm whose elbow pole gives a projected upper/forearm ratio far from the set's own (foreshortened forearm, armcheck ARM_RATIO)
// gets another pole from a small grid (the pole is a hint; the bone lengths never change). A pole you set that already gives a fair ratio is kept.
export function fitElbows(ch, pose, at) {
  const P = propOf(ch.prop), want = P.ua / P.fa, out = { ...pose, hands: { ...(pose.hands ?? {}) } }, dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ratio = (S, el) => { const { Jp } = joints(ch, { ...out, hands: { ...out.hands, [S]: { ...out.hands[S], elbow: el } } }, at); return dd(Jp["shoulder" + S], Jp["elbow" + S]) / (dd(Jp["elbow" + S], Jp["wrist" + S]) || 1e-6); };
  for (const S of ["L", "R"]) {
    const h = out.hands[S]; if (!h?.at) continue;
    const sh = joints(ch, out, at).J["shoulder" + S];
    if (h.elbow && Math.abs(Math.log(ratio(S, h.elbow) / want)) < 0.2) continue;
    let best = null;
    for (const x of [-1, -0.5, 0, 0.5, 1]) for (const y of [-1, -0.4, 0.5]) for (const z of [-1, -0.4, 0.4, 1]) { const el = [sh[0] + x, sh[1] + y, sh[2] + z], sc = Math.abs(Math.log(ratio(S, el) / want)) + (y > -0.5 ? 0.12 : 0) + (z > 0.5 ? 0.04 : 0); if (!best || sc < best.sc) best = { sc, el }; }
    out.hands[S] = { ...h, elbow: best.el };
  }
  return out;
}
export const drawFigure = (ch, pose, at) => kitDraw(ch, fitElbows(ch, pose, at), at);

const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const SADDLE_U = 156;

// ---- proportion sets: the kit's slim set scaled so H matches the spec's head ratio (hh = head height); widths from the spec
const mk = (H, hip, knee, ankle, shoulder, head, sw, hw, ua, fa, hand, foot, w) => ({ H, hip, knee, ankle, shoulder, neck: shoulder + 0.14, head, sw, hw, ua, fa, hand, foot, hunch: 0, ...w });
export const SETS = {
  father: mk(6.67, 3.46, 1.9, 0.25, 5.42, 6.17, 1.05, 0.56, 1.29, 1.14, 0.64, 1.0, { armW: 0.3, legW: 0.42, neckW: 0.3 }),
  lukas: mk(5.2, 2.55, 1.4, 0.22, 4.08, 4.7, 0.66, 0.46, 0.97, 0.86, 0.64, 0.75, { armW: 0.34, legW: 0.4, neckW: 0.3 }),
  mother: mk(6.4, 3.3, 1.82, 0.26, 5.17, 5.9, 0.8, 0.6, 1.25, 1.1, 0.64, 0.9, { armW: 0.28, legW: 0.42, neckW: 0.28 }),
};
const UHH = { father: 27, lukas: 22.7, mother: 25.6 };

// ---- light states (DESIGN-PEOPLE section 0): [lit, shade]
const L = { lantern: 0, moon: 1, dark: 2, farm: 3 };
const T = (a) => (light) => a[L[light] ?? 0];
export const PAL = {
  fSkin: T([["#e7b385", "#8d656a"], ["#ac9bac", "#6a536f"], ["#8682ae", "#544465"], ["#e8b687", "#8d6066"]]),
  cloak: T([["#477767", "#233f5f"], ["#377096", "#213867"], ["#2e619e", "#1b305f"], ["#507d6b", "#2b3d5c"]]),
  lining: T(["#d38236", "#9d7772", "#7a6783", "#d5873d"]),
  lSkin: T([["#f3c9a4", "#977381"], ["#b4abc2", "#725c7e"], ["#8c8ebf", "#5a4c71"], ["#e3e1df", "#9aa6c8"]]),
  coat: T([["#df5537", "#782a4c"], ["#a65673", "#5c2a59"], ["#814e83", "#492555"], ["#e15c3d", "#7a2a4a"]]),
  mSkin: ["#edbf94", "#90666e"], bodice: ["#c35846", "#6a284c"],
};
const tint = (c, light) => light === "moon" ? mix(c, "#6a7ec0", 0.3) : light === "dark" ? mix(c, "#5a5a9a", 0.45) : c;   // other colours follow the light state
const RIM = { lantern: "#9fd0ff", moon: "#cfe6ff", dark: "#bfe9ff", farm: "#ffc070" };

// ---- face kit (head space: origin = head centre, head 26.5 u tall; same shapes at every size)
const hs = (c) => c.k / 26.5;
let CID = 0;
function face(c, S, o, E) {
  // c = kit head ctx; S = who spec; o = skin opts; E = expression object
  const yaw = ((c.yaw % 360) + 540) % 360 - 180, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), back = cy < -0.2, mir = sy < -0.001;
  const fx = clamp(Math.abs(sy) * 1.02, 0, 1) * (cy < 0 ? 0.95 : 1), ex = fx * 5, sh = mir ? -1 : 1, light = o.light ?? "lantern";
  const cold = E.cold ?? 0, open = (E.open ?? S.open0) * (1 - (c.blink ?? 0)), brow = E.brow ?? 0, smile = E.smile ?? S.smile0, talk = Math.max(E.talk ?? 0, c.talk ?? 0), lk = E.look ?? 0, lkY = E.lookY ?? 0;
  const [skin, shade] = S.skin(light, cold), ink = (d, w = 0.8, col = INK, ex2 = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex2}/>`;
  let s = "", under = "", over = "";
  const hd = headPath(0, 0, 10.5, 13, fx, 1), cid = `epc${CID++}`;
  s += `<path d="${hd}" fill="${skin}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/><clipPath id="${cid}"><path d="${hd}"/></clipPath>`;
  s += `<path d="M${f(sh * 2)},-14 Q${f(sh * 11)},-6 ${f(sh * 10)},6 Q${f(sh * 8)},11 ${f(sh * 2)},14 L${f(sh * 14)},14 L${f(sh * 14)},-14 Z" fill="${shade}" opacity="0.55" clip-path="url(#${cid})"/>`;
  if (!back) {
    if (fx > 0.3) s += `<ellipse cx="-9.8" cy="1.5" rx="2" ry="3.2" fill="${skin}" stroke="${INK}" stroke-width="0.7"/>`;
    const iris = S.iris, ey = -1.5 + (S.eyeDy ?? 0);
    s += eye(ex - 4.4, ey, 2.6 * (fx > 0.3 ? 0.85 : 1), 2.3, lk, open, -1, iris, 0.45) + eye(ex + 4.4, ey, 2.6, 2.3, lk, open, 1, iris, 0.45);
    const by = S.browY ?? -6.5, bw = S.browW ?? 0.8, bi = brow * 1.6, bo = brow < 0 ? -brow * 0.6 : 0;
    s += ink(`M${f(ex - 7)},${f(by - bo)} Q${f(ex - 4.5)},${f(by - 1.1 - bo * 0.5)} ${f(ex - 2)},${f(by + 0.2 - bi)}`, bw, S.browCol) + ink(`M${f(ex + 2)},${f(by + 0.2 - bi)} Q${f(ex + 4.5)},${f(by - 1.1)} ${f(ex + 7)},${f(by - bo)}`, bw, S.browCol);
    if (S.lines) s += S.lines(ex, fx);
    s += ink(`M${f(ex + 0.6)},1 Q${f(ex + 2.4)},4.2 ${f(ex + 0.2)},4.9`, 0.8, shade);
    if (fx < 0.4) s += ink(`M${f(ex - 1.4)},5 Q${f(ex)},5.9 ${f(ex + 1.4)},5`, 0.8, shade);
    const mx = ex * 0.8, my = 8.3, w = 3.2;
    if (S.fever) {
      const fl = (E.flush ?? 1) * (1 - cold) * 0.5;
      if (fl > 0.01) s += `<ellipse cx="${f(ex - 6.5)}" cy="4" rx="3.4" ry="2" fill="#e0503a" opacity="${f(fl)}"/><ellipse cx="${f(ex + 6.5)}" cy="4" rx="3.4" ry="2" fill="#e0503a" opacity="${f(fl)}"/><ellipse cx="${f(ex)}" cy="0.6" rx="3.6" ry="1.1" fill="#e0503a" opacity="${f(fl * 0.4)}"/>`;
      const br = 0.5 + 0.5 * Math.sin(((o.t ?? 0) / 2.2) * Math.PI * 2), parted = 1 + 0.6 * br;
      if (talk > 0.12 || E.scream) s += talkMouth(mx, my, E.scream ? 3.5 : w, E.scream ? 1 : talk, "#5a1f30");
      else s += `<path d="M${f(mx - 2.6)},${my} Q${f(mx)},${f(my - 0.4)} ${f(mx + 2.6)},${my} Q${f(mx)},${f(my + parted * 0.8)} ${f(mx - 2.6)},${my} Z" fill="${cold > 0.5 ? "#7a6a90" : "#8a4a44"}" stroke="${cold > 0.5 ? "#9a8fb0" : "#c98a7a"}" stroke-width="0.6"/>`;
      for (let i = 0; i < 3; i++) { const run = i === 0 ? ((o.t ?? 0) % 3) / 3 : 0, sw = (E.sweat ?? 1) * (1 - cold); if (sw > 0.05) s += `<circle cx="${f(ex + (i - 1) * 4.2)}" cy="${f(-9 + run * 6)}" r="0.7" fill="#dff3ff" opacity="${f(0.8 * sw)}"/>`; }
      if (cold > 0.9) for (let e2 = -1; e2 <= 1; e2 += 2) for (let i = 0; i < 5; i++) s += ink(`M${f(ex + e2 * 4.4 - 1.6 + i * 0.8)},${f(ey + 1)} l${f(-0.3 + i * 0.15)},1.5`, 0.4, "#ffffff");
    } else if (S.mouth) s += S.mouth({ mx, my, w, talk, smile, ex, fx });
    else if (talk > 0.12) s += talkMouth(mx, my, w, talk) + ink(`M${f(mx - w)},${my} Q${f(mx)},${f(my - 0.6)} ${f(mx + w)},${my}`, 0.7, "#a5463f");
    else s += ink(`M${f(mx - w)},${my} Q${f(mx)},${f(my + smile * 2.2)} ${f(mx + w)},${f(my - 0.2)}`, 0.8, S.lips);
    if (E.tear > 0) s += ink(`M${f(ex + 5)},0 Q${f(ex + 5.6)},4 ${f(ex + 5.2)},9`, 0.7, "#dff3ff");
  }
  if (S.over) over += S.over({ fx, back, light, o, E, mir, sh, skin, shade, ink, cold, talk, smile, ex });
  const rim = `<path d="M${f(-sh * 10.4)},-6 Q${f(-sh * 10.9)},0 ${f(-sh * 9.2)},8" fill="none" stroke="${RIM[light]}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`;
  return `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.tilt)}) scale(${f(hs(c) * (mir ? -1 : 1))},${f(hs(c))})">${under}${s}${over}${rim}</g>`;
}

// ---- who: face specs
const FATHER = {
  id: "f", open0: 1, smile0: 0.1, iris: "#3a2416", browY: -6.2, browW: 1.5, browCol: "#3a2416", lips: "#6a2a38",
  skin: (l) => PAL.fSkin(l),
  lines: (ex) => `<path d="M${ex - 8.4},-1.4 l-1.6,-0.8 M${ex - 8.4},0.4 l-1.6,0.6 M${ex + 8.4},-1.4 l1.4,-0.8 M${ex + 8.4},0.4 l1.4,0.6" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`,
  mouth: () => "",   // the mouth is drawn inside the beard (over)
  back: ({ fx, back, o, light }) => `<path d="M-9,-6 C-12,6 -10,18 -5,22 L5,22 C10,16 11,4 9,-6 Z" fill="${tint("#3a2416", light)}" stroke="${INK}" stroke-width="0.8"/>`,
  over: ({ fx, back, light, o, E, sh, talk, smile, ex }) => {
    const hair = tint("#3a2416", light), hat = tint("#2a2238", light), band = tint("#c9772e", light);
    let s = "";
    if (back) s += `<path d="M-10.6,-3 C-11,-12 11,-12 10.6,-3 C11,8 8,18 0,20 C-8,18 -11,8 -10.6,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/><path d="M-5,2 Q-4,10 -3,17 M0,0 Q0,9 0,19 M5,2 Q4,10 3,17" stroke="${tint("#6b4a2e", light)}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
    else {
      // beard: shaped jaw outline from sideburn to chin, lit half lighter, 6 strand marks, 3 grey streaks, the mouth inside it
      const bx = ex * 0.7, mx = ex * 0.8, my = 8.3, lo = tint("#241408", light), hi = tint("#6b4a2e", light), strand = tint("#9a7650", light), id = `epb${CID++}`;
      const jaw = `M-10,-1 C-10.8,6 -9.6,11.5 ${f(-5 + bx * 0.5)},15.6 Q${f(-2.4 + bx * 0.8)},18.2 ${f(bx)},18.6 Q${f(2.4 + bx * 0.8)},18.2 ${f(5 + bx * 0.5)},15.6 C9.6,11.5 10.8,6 10,-1 C8.8,1.6 7.6,3 5.6,3.4 Q${f(3 + bx * 0.3)},4.6 ${f(bx * 0.5)},4.1 Q${f(-3 + bx * 0.3)},4.6 -5.6,3.4 C-7.6,3 -8.8,1.6 -10,-1 Z`;
      s += `<clipPath id="${id}"><path d="${jaw}"/></clipPath><path d="${jaw}" fill="${hair}"/>`;
      s += `<g clip-path="url(#${id})"><path d="M-12,-2 L${f(bx - 0.5)},-2 Q${f(bx - 3)},9 ${f(bx - 1)},20 L-12,20 Z" fill="${hi}" opacity="0.55"/><path d="M${f(bx + 2)},-2 L12,-2 L12,20 L${f(bx + 1)},20 Q${f(bx + 5)},9 ${f(bx + 2)},-2 Z" fill="${lo}" opacity="0.55"/></g>`;
      [-7, -4.8, -2.4, 2.4, 4.8, 7].forEach((x, i) => { const y0 = Math.abs(x) < 3 ? 11 : 5.8 + (Math.abs(x) > 6 ? 1.5 : 0), y1 = 16.4 - Math.abs(x) * 0.28, xe = x * 0.82 + bx * 0.4; s += `<path d="M${f(x + bx * 0.2)},${y0} Q${f(x * 1.06 + bx * 0.3)},${f((y0 + y1) / 2)} ${f(xe)},${f(y1)}" stroke="${i % 2 ? lo : strand}" stroke-width="0.6" fill="none" stroke-linecap="round" opacity="0.9"/>`; });
      s += `<path d="M${f(-3 + bx * 0.3)},12.6 l0.5,3.2 M${f(bx * 0.3)},13.4 l0,4 M${f(3 + bx * 0.3)},12.6 l-0.5,3.2" stroke="#8a7f86" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
      s += `<path d="${jaw}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
      const op = 0.5 + Math.min(1, talk) * 2.8 + Math.max(0, smile) * 0.5;   // the mouth, lips visible between moustache and beard
      s += talk > 0.12 ? talkMouth(mx, my, 3, talk, "#2a0f18") : `<path d="M${f(mx - 3.2)},${my} Q${f(mx)},${f(my + op)} ${f(mx + 3.2)},${f(my - 0.2)} Q${f(mx)},${f(my - 0.8)} ${f(mx - 3.2)},${my} Z" fill="#7a3a40" stroke="#c98a7a" stroke-width="0.5" stroke-linejoin="round"/>`;
      s += `<path d="M${f(mx - 0.3)},${my - 3.4} Q${f(mx - 4)},${my - 4.4} ${f(mx - 6.6)},${my - 1.2} Q${f(mx - 4)},${my - 1.2} ${f(mx - 0.3)},${my - 1.7} Z M${f(mx + 0.3)},${my - 3.4} Q${f(mx + 4)},${my - 4.4} ${f(mx + 6.6)},${my - 1.2} Q${f(mx + 4)},${my - 1.2} ${f(mx + 0.3)},${my - 1.7} Z" fill="${hair}" stroke="${INK}" stroke-width="0.5" stroke-linejoin="round"/>`;
      s += `<path d="M-10.2,-4 C-10.5,-11 10.5,-11 10.2,-4 C9,-8 -9,-8 -10.2,-4 Z" fill="${hair}"/>`;   // hair under the hat at the brow
    }
    if (E.hat !== false && o.hat !== false) {   // brim = 1.5 x the head width (21 u -> 31.5 u), tipped up in front; crown 19 u, low
      const t = fx * 3, up = back ? 0 : 1;
      s += `<path d="M-15.75,-7.8 Q-9,-10.8 0,-10.8 Q9,-10.4 ${f(14 + t)},-${11.4 + up * 1.4} Q${f(16.6 + t)},-${12.2 + up * 2.2} ${f(15.75 + t)},-9.6 Q9,-6.8 0,-7 Q-10,-6.8 -15.75,-7.8 Z" fill="${hat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`;
      s += `<path d="M-9.4,-9.2 C-10,-21 10,-21 9.4,-9.2 Z" fill="${hat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M-9.6,-10.2 Q0,-11.8 9.6,-10.2 L9.5,-13 Q0,-14.4 -9.5,-13 Z" fill="${band}" stroke="${INK}" stroke-width="0.5"/>`;
    } else s += `<path d="M-10.8,-3 C-12,-16 12,-16 10.8,-3 C8,-8 -8,-8 -10.8,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/><path d="M-7,-9 l-2,6 M2,-12 l3,5 M8,-9 l1.4,4" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
    return s;
  },
};
const LUKAS = {
  id: "l", open0: 0.8, smile0: -0.05, iris: "#4a6a8a", eyeDy: 0.9, browY: -6.2, browW: 0.7, browCol: "#a8823a", lips: "#c98a7a", fever: true,
  skin: (l, cold) => { const [a, b] = PAL.lSkin(l); return [mix(a, "#dfe6ee", 0.8 * cold), b]; },
  back: ({ light, o }) => `<path d="M-13,6 C-15,-10 -6,-17 -1,-22.5 C6,-16 15,-10 13,6 C12,14 8,16 0,16 C-8,16 -12,14 -13,6 Z" fill="${PAL.coat(light)[0]}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`,
  over: ({ fx, back, light, o, E, skin, cold }) => {
    // the red coat's hood: one shade tone (hard-edged, right half), a dark inner rim round the face opening, hair locks at the brow
    const [coat, coatS] = PAL.coat(light), hair = tint("#d9b25a", light), hairS = "#a8823a", dark = mix(coatS, INK, 0.45), id = `epk${CID++}`;
    const hoodD = "M-13.4,6 C-15.4,-10 -6,-17 -2.4,-22.8 Q-0.6,-23.6 0.8,-21.6 C7,-16 15.4,-10 13.4,6 C12.4,14.4 8,16.6 0,16.6 C-8,16.6 -12.4,14.4 -13.4,6 Z";
    if (back) return `<clipPath id="${id}"><path d="${hoodD}"/></clipPath><path d="${hoodD}" fill="${coat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M2,-24 L16,-24 L16,18 L4,18 Q9,6 8.4,-4 Q7,-14 2,-24 Z" fill="${coatS}" opacity="0.6" clip-path="url(#${id})"/><path d="M-1.6,-22 Q1.6,-10 0.4,4 Q-0.4,10 0,15" stroke="${dark}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M-9,7 Q-8,12 -5,15 M9,7 Q8,12 5,15" stroke="${dark}" stroke-width="0.7" fill="none" stroke-linecap="round"/><path d="M-12.6,11 Q0,18.4 12.6,11" stroke="${dark}" stroke-width="1.1" fill="none"/><path d="M-11.6,-6 Q-12,-0 -11,6" stroke="${RIM[light]}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    const dx = fx * 2.2, open = `M${f(dx - 8.6)},1 C${f(dx - 8.8)},-7 ${f(dx - 5)},-11.4 ${f(dx)},-11.4 C${f(dx + 5)},-11.4 ${f(dx + 8.8)},-7 ${f(dx + 8.6)},1 C${f(dx + 8)},9 ${f(dx + 4)},12.2 ${f(dx)},12.4 C${f(dx - 4)},12.2 ${f(dx - 8)},9 ${f(dx - 8.6)},1 Z`;
    let s = `<clipPath id="${id}"><path clip-rule="evenodd" d="${hoodD} ${open}"/></clipPath><path fill-rule="evenodd" d="${hoodD} ${open}" fill="${coat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`;
    s += `<path d="M${f(dx + 2)},-24 L16,-24 L16,18 L${f(dx + 3)},18 Q${f(dx + 8.4)},6 ${f(dx + 8.8)},-4 Q${f(dx + 7)},-14 ${f(dx + 2)},-24 Z" fill="${coatS}" opacity="0.6" clip-path="url(#${id})"/>`;
    s += `<path d="${open}" fill="none" stroke="${dark}" stroke-width="1.5" stroke-linejoin="round"/>`;   // dark inner rim
    s += `<path d="M-2.4,-22.4 Q-5,-17 ${f(dx - 5.4)},-11" stroke="${dark}" stroke-width="0.7" fill="none" stroke-linecap="round"/><path d="M${f(dx - 9.8)},5 Q-12.6,10 -11.4,15.2 M${f(dx + 9.8)},5 Q12.6,10 11.4,15.2" stroke="${dark}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-12.4,-6 Q-13.2,0 -12.2,6" stroke="${RIM[light]}" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    // fair hair: a soft band under the hood edge and 4 curved locks (not triangles)
    s += `<path d="M${f(dx - 8.5)},-1.4 C${f(dx - 8.8)},-8 ${f(dx - 5)},-11.2 ${f(dx)},-11.2 C${f(dx + 5)},-11.2 ${f(dx + 8.8)},-8 ${f(dx + 8.5)},-1.4 C${f(dx + 7.4)},-5 ${f(dx + 4)},-8.4 ${f(dx)},-8.6 C${f(dx - 4)},-8.4 ${f(dx - 7.4)},-5 ${f(dx - 8.5)},-1.4 Z" fill="${hair}" stroke="${hairS}" stroke-width="0.4"/>`;
    [[-6.6, 0.5, 4.6], [-2.4, 0.7, 3.4], [2.2, 0.5, 4.2], [6.4, 0.2, 4.8]].forEach(([x, bend, len], i) => { const x0 = dx + x * 0.95, y0 = -9.6 + Math.abs(x) * 0.2, d = `M${f(x0)},${f(y0)} C${f(x0 - bend * 0.4)},${f(y0 + len * 0.4)} ${f(x0 + bend * 1.3)},${f(y0 + len * 0.7)} ${f(x0 + bend * (i % 2 ? 0.6 : 1.6))},${f(y0 + len)}`; s += `<path d="${d}" stroke="${hairS}" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`; });
    s += `<path d="M-10,13.5 Q0,17.5 10,13.5 L9.4,16.6 Q0,20.6 -9.4,16.6 Z" fill="#eadfc8" stroke="${INK}" stroke-width="0.7"/>`;
    if (o.frost) for (let i = 0; i < 9; i++) s += `<path d="M${f(-12 + i * 3)},${f(-9 + Math.abs(i - 4) * 2.6)} l${f(0.8)},-2.2 l0.8,2.2" stroke="#f4fbff" stroke-width="0.7" fill="none"/>`;
    return s;
  },
};
const MOTHER = {
  id: "m", open0: 1, smile0: 0.1, iris: "#5a4020", browY: -6.7, browW: 0.8, browCol: "#6a4020", lips: "#a5463f",
  skin: (l) => PAL.mSkin,
  back: ({ fx, back, light }) => `<path d="M-10.4,-5 C-12,8 -9,16 -5,18 L5,18 C9,14 11,6 10.4,-5 Z" fill="${tint("#8a5a2e", light)}" stroke="${INK}" stroke-width="0.8"/>`,
  over: ({ fx, back, light, o, sh }) => {
    const hair = "#8a5a2e", cap = "#f5e5b5";
    let s = back ? `<path d="M-10.8,-3 C-11,-14 11,-14 10.8,-3 C11,9 7,15 0,16 C-7,15 -11,9 -10.8,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/>` : `<path d="M-10.8,-3 C-12,-15 12,-15 10.8,-3 C9,-8 6,-9.4 ${f(fx * 2)},-9.4 C-6,-9.4 -9,-8 -10.8,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/>`;
    s += `<path d="M${f(-10.8 + fx * 2)},-5 C-13,-12 -3,-15 ${f(2 - fx * 4)},-13 C-4,-9 -9,-4 ${f(-10 + fx * 2)},3 Z" fill="${cap}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
    return s;
  },
};

// ---- skins -----------------------------------------------------------------------------------------------------------------------------
const torsoShade = (c, col, op = 0.5) => { const J = c.J, mx = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const P1 = mx(J.shoulderL, J.shoulderR, 0.62), P2 = J.shoulderR, hipR = J.hipR, h6 = mx(J.hipL, J.hipR, 0.6);
  return `<path d="M${f(P1[0])},${f(P1[1])} L${f(P2[0])},${f(P2[1])} L${f(hipR[0])},${f(hipR[1])} L${f(h6[0])},${f(h6[1])} Z" fill="${col}" opacity="${op}"/>`; };

// small px geometry
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const unit = (a, b) => { const m = d2(a, b) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; }, nrm = (u) => [-u[1], u[0]], pt = (p, u, d) => [p[0] + u[0] * d, p[1] + u[1] * d];
const P2 = (pts) => pts.map((p) => `${f(p[0])},${f(p[1])}`).join("L");
const poly = (pts, fill, w = 1.4, ex = "") => `<path d="M${P2(pts)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" ${ex}/>`;
const stroke = (pts, w, col, op = 1) => `<path d="M${P2(pts)}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const curve = (a, c, b, w, col, op = 1) => `<path d="M${f(a[0])},${f(a[1])} Q${f(c[0])},${f(c[1])} ${f(b[0])},${f(b[1])}" fill="none" stroke="${col}" stroke-width="${f(w)}" stroke-linecap="round" opacity="${op}"/>`;
// hands: the kit mitten squashed across its axis to 0.8 (width = 0.5 of its length); wraps any hand svg drawn at wrist c.x, c.y turned c.ang
const slim = (svg, c, w = 0.8) => `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.ang)}) scale(${w},1) rotate(${f(-c.ang)}) translate(${f(-c.x)},${f(-c.y)})">${svg}</g>`;
const hand = (skinCol, wear) => (c) => slim(mittHand({ hand: { x: c.x, y: c.y }, ang: c.ang, scale: c.scale, skin: wear ?? skinCol, pose: c.pose, owner: c.owner, headH: c.k, holds: c.hand?.holds, reach: c.hand?.reach, touch: c.hand?.touch, bar: c.hand?.bar }), c);

// sleeve dressing from the joints (px): shade strip on the lower side, 2 fold marks at the elbow, a cuff. o = { sleeve: 1 (full) | 0.55 (to the elbow), cuff, cuffLo, fold, patch: "R" }.
// An arm drawn behind the torso (far arm, side view) is skipped. Returns { svg, near: { L, R } } (the arm joints that were dressed).
const widthAt = (aw, l1, tot, len) => { const u = len / tot, e = l1 / tot; return u <= e ? aw * (1 + (0.85 - 1) * (u / e)) : aw * (0.85 + (0.7 - 0.85) * ((u - e) / (1 - e))); };
const armsNear = (cur) => { const o = {}; for (const S of ["L", "R"]) { const J = cur.J; o[S] = (J["shoulder" + S][2] + J["elbow" + S][2] + J["wrist" + S][2]) / 3 + 0.35 >= J.waist[2]; } return o; };
function dressArms(cur, o) {
  const { J, k, P } = cur, aw = P.armW * k, near = armsNear(cur); let s = "";
  for (const S of ["L", "R"]) {
    if (!near[S]) continue;
    const sh = J["shoulder" + S], el = J["elbow" + S], wr = J["wrist" + S], l1 = d2(sh, el), l2 = d2(el, wr), tot = l1 + l2 || 1, uU = unit(sh, el), uF = unit(el, wr), W = (len) => widthAt(aw, l1, tot, len);
    const dark = (n0) => { const q = nrm(n0); return q[0] * 0.5 + q[1] * 0.85 > 0 ? q : [-q[0], -q[1]]; };   // the normal on the shaded side (light from the upper left)
    const sU = dark(uU), sF = dark(uF);
    const strip = (a, b, wa, wb, n0) => `<path d="M${P2([pt(a, n0, wa * 0.5), pt(b, n0, wb * 0.5), pt(b, n0, wb * 0.5 - wb * 0.4), pt(a, n0, wa * 0.5 - wa * 0.4)])}Z" fill="${o.fold}" opacity="0.38"/>`;
    s += strip(lp(sh, el, 0.1), lp(sh, el, 0.96), W(l1 * 0.1), W(l1 * 0.96), sU) + strip(lp(el, wr, 0.06), lp(el, wr, o.sleeve < 0.9 ? 0.3 : 0.76), W(l1 + l2 * 0.06), W(l1 + l2 * 0.76), sF);
    for (const [u, len] of [[0.1, 0.07], [0.19, 0.06]]) { const c = pt(el, uF, u * k), h = W(l1) * 0.36, nn = nrm(uF); s += curve(pt(c, nn, -h), pt(c, uF, 0.045 * k), pt(c, nn, h), 1.3, o.fold, 0.85); }
    if (o.sleeve >= 0.9) {   // cuff at the wrist: flared band, lighter edge
      const a = lp(el, wr, 0.78), nn = nrm(uF), wa = W(l1 + l2 * 0.78) * 0.5 * 1.08, wb = W(tot) * 0.5 * 1.2;
      s += poly([pt(a, nn, -wa), pt(a, nn, wa), pt(wr, nn, wb), pt(wr, nn, -wb)], o.cuff, 1.6) + stroke([pt(a, nn, -wa * 0.92), pt(a, nn, wa * 0.92)], 1, o.cuffLo, 0.8) + stroke([pt(lp(a, wr, 0.5), nn, -wb * 0.9), pt(lp(a, wr, 0.5), nn, wb * 0.9)], 0.8, o.cuffLo, 0.5);
    } else {   // sleeve ends at the elbow: a turned band round it
      const L = 0.55 * tot, f1 = (L - l1) / (l2 || 1), e = lp(el, wr, f1), a = lp(el, wr, Math.max(0, f1 - 0.16 * k / (l2 || 1))), nn = nrm(uF), w1 = W(L) * 0.5;
      s += poly([pt(a, nn, -w1 * 1.0), pt(a, nn, w1 * 1.0), pt(e, nn, w1 * 1.14), pt(e, nn, -w1 * 1.14)], o.cuff, 1.5);
    }
    if (o.patch === S) { const c = pt(el, uU, -0.02 * k), nn = nrm(uF), h = 0.11 * k; s += poly([pt(pt(c, uF, -h), nn, -h), pt(pt(c, uF, -h), nn, h), pt(pt(c, uF, h), nn, h), pt(pt(c, uF, h), nn, -h)], o.patchCol, 1) + `<path d="M${P2([pt(pt(c, uF, -h * 0.6), nn, -h * 0.6), pt(pt(c, uF, h * 0.6), nn, -h * 0.6), pt(pt(c, uF, h * 0.6), nn, h * 0.6), pt(pt(c, uF, -h * 0.6), nn, h * 0.6), pt(pt(c, uF, -h * 0.6), nn, -h * 0.6)])}" fill="none" stroke="${o.fold}" stroke-width="0.7" stroke-dasharray="2 2"/>`; }
  }
  return s;
}

export const father = (o = {}) => {
  const light = o.light ?? "lantern", [sk] = PAL.fSkin(light), [cl, clS] = PAL.cloak(light), lin = PAL.lining(light), wind = o.wind ?? 0, t = o.t ?? 0, shirt = tint("#eadfc8", light), shirtS = mix(shirt, "#3a2a40", 0.45);
  const boot = tint("#2b1d22", light), bootTop = tint("#6a3a22", light), L = LOOKS.legend; let cur = null;
  // the cloak body: top corners at the shoulders, hem at mid-calf (6 points), 5 fold lines from the shoulder line down, one hard shade panel, the turned hem in lining
  const cloak = (c, back) => {
    const { J, k, yaw } = c, Y = yaw * D2R, sY = Math.sin(Y), cY = Math.abs(Math.cos(Y)), a0 = J.shoulderL, b0 = J.shoulderR, a = a0[0] <= b0[0] ? a0 : b0, b = a0[0] <= b0[0] ? b0 : a0, m = lp(a, b, 0.5);
    const topH = Math.max(d2(a, b) / 2, 0.25 * k) + 0.2 * k, top = [[m[0] - topH, Math.min(a[1], b[1]) - 0.04 * k], [m[0] + topH, Math.min(a[1], b[1]) - 0.04 * k]];
    const hemY = (J.kneeL[1] + J.kneeR[1] + J.ankleL[1] + J.ankleR[1]) / 4 - 0.35 * k * wind, dx = back ? 0 : -sY * (0.3 + 2.3 * wind) * k, hw = (0.3 + 0.7 * cY) * k * (back ? 0.85 : 1) * (0.9 + 0.25 * wind);
    const hem = [0, 1, 2, 3, 4, 5].map((i) => { const u = i / 5; return [m[0] + dx + (2 * u - 1) * hw, hemY + (1 - (2 * u - 1) ** 2) * 0.05 * k + Math.sin(t * 7 + i * 1.7) * 0.06 * k * wind + (i % 2 ? 0.03 : -0.01) * k]; });
    const wa = J.waist, w0 = [lp(top[0], hem[0], 0.45)[0] + 0.0, wa[1]], w1 = [lp(top[1], hem[5], 0.45)[0], wa[1]];
    let s = L.shape([top[0], w0, ...hem.slice(0, 1), ...hem.slice(1, 5), hem[5], w1, top[1]], cl);
    const fold = (u) => [lp(top[0], top[1], u), lp(hem[0], hem[5], u)];
    s += `<path d="M${P2([lp(top[0], top[1], 0.58), lp(top[1], top[1], 0), hem[5], hem[3], lp(hem[2], hem[3], 0.7)])}Z" fill="${clS}" opacity="0.5"/>`;
    [0.14, 0.31, 0.47, 0.64, 0.83].forEach((u, i) => { const [p, q] = fold(u), p2 = [p[0], p[1] + (0.45 + 0.1 * (i % 2)) * k], q2 = [q[0], q[1] - 0.2 * k]; s += `<path d="M${f(p2[0])},${f(p2[1])} Q${f((p2[0] + q2[0]) / 2 + (i % 2 ? 1 : -1) * 0.05 * k)},${f((p2[1] + q2[1]) / 2)} ${f(q2[0])},${f(q2[1])}" fill="none" stroke="${clS}" stroke-width="${f(1.7 + (i % 3) * 0.3)}" stroke-linecap="round"/>`; });
    const up = hem.map((h, i) => [h[0] + (i - 2.5) * 0.02 * k, h[1] - (0.16 + 0.02 * (i % 2)) * k]);
    s += `<path d="M${P2(hem)}L${P2(up.slice().reverse())}Z" fill="${lin}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>` + stroke(up, 1, mix(lin, "#ffffff", 0.35), 0.7);   // the turned hem
    s += stroke([top[0], w0, hem[0]], 1.3, RIM[light], 0.8);
    return s;
  };
  const skin = {
    skinCol: sk, top: { col: shirt, sleeve: 1 }, bottom: { kind: "trousers", col: tint("#c9b083", light) }, shoe: { col: boot, kind: "boot" }, line: INK,
    back: (c) => { cur = c; return Math.cos(c.yaw * D2R) < -0.2 ? "" : cloak(c, false); },   // behind everything (front, 3/4, side, riders); in a back view it is drawn over the body
    over: (c) => ({ depth: c.J.pelvis[2] + 0.4, svg: "" }),
    hand: hand(sk),
    dress: () => {   // above the arms: boot tops, sleeve dressing, the mantle over both shoulders and upper arms, the open front edges, the clasp; back view: the whole cloak
      const c = cur, { J, k, P } = c, Y = c.yaw * D2R, cY = Math.cos(Y), sY = Math.sin(Y), backV = cY < -0.2, near = armsNear(c), aw = P.armW * k; let s = "";
      for (const S of ["L", "R"]) {   // boot tops: a turned-down band 40 % up from the ankle (far leg skipped in a side view)
        const an = J["ankle" + S], kn = J["knee" + S], other = J["knee" + (S === "L" ? "R" : "L")]; if (Math.abs(sY) > 0.85 && kn[2] < other[2]) continue;
        const q = lp(an, kn, 0.42), u = unit(an, kn), nn = nrm(u), w = P.legW * k * 0.5 * 0.78;
        s += poly([pt(q, nn, -w * 1.1), pt(q, nn, w * 1.1), pt(pt(q, u, 0.2 * k), nn, w * 1.18), pt(pt(q, u, 0.2 * k), nn, -w * 1.18)], bootTop, 1.4);
      }
      s += dressArms(c, { sleeve: 1, cuff: bootTop, cuffLo: "#2b1d22", fold: shirtS });
      if (backV) s += cloak(c, true);
      const a0 = J.shoulderL, b0 = J.shoulderR, a = a0[0] <= b0[0] ? a0 : b0, b = a0[0] <= b0[0] ? b0 : a0, m = lp(a, b, 0.5), nk = J.neck, ch = J.chest, spread = Math.max(d2(a, b) / 2, 0.25 * k), fc = Math.abs(cY);
      // upper-arm drapes: the cloak falls over the arm from the shoulder to just past 80 % of the upper arm, lining at the lower edge
      for (const S of ["L", "R"]) {
        if (!near[S]) continue;
        const sh = J["shoulder" + S], el = J["elbow" + S], e = lp(sh, el, 0.84), u = unit(sh, el), nn = nrm(u);
        s += L.tube([sh, lp(sh, e, 0.5), e], [aw * 1.45, aw * 1.35, aw * 1.15], cl);
        const sd = (nn[0] * 0.5 + nn[1] * 0.85 > 0 ? nn : [-nn[0], -nn[1]]);
        s += `<path d="M${P2([pt(lp(sh, e, 0.1), sd, aw * 0.85), pt(e, sd, aw * 0.65), pt(e, sd, aw * 0.2), pt(lp(sh, e, 0.1), sd, aw * 0.2)])}Z" fill="${clS}" opacity="0.5"/>`;
        s += poly([pt(e, nn, -aw * 0.66), pt(e, nn, aw * 0.66), pt(pt(e, u, -0.13 * k), nn, aw * 0.72), pt(pt(e, u, -0.13 * k), nn, -aw * 0.72)], lin, 1.2);
      }
      if (!backV) {   // mantle: two panels from the neck over the shoulders, open at the front; lining on the front edges (more of it the more the chest faces us)
        const E = (sg, A) => [m[0] + sg * (0.14 + 0.26 * fc) * k + (A[0] - m[0]) * 0.06, ch[1] + 1.2 * k], pan = (A, sg) => {
          const top = [A[0] + (A[0] - m[0]) * 0.1, A[1] - 0.04 * k], out = [top[0] + (A[0] - m[0]) * 0.02, A[1] + 0.8 * k], tip = E(sg, A), nt = [m[0] + sg * 0.08 * k * fc, nk[1] + 0.02 * k];
          let q = L.shape([nt, top, out, [lp(out, tip, 0.5)[0], lp(out, tip, 0.5)[1] + 0.12 * k], tip], cl);
          [0.34, 0.62].forEach((u, i) => { q += stroke([lp(nt, top, u * 0.9), lp(lp(out, tip, 0.5), tip, u * 0.3)], 1.4, clS, 0.8); });
          if (fc > 0.2) q += `<path d="M${P2([nt, tip, [tip[0] - sg * 0.12 * k * fc, tip[1] - 0.04 * k], [nt[0] - sg * 0.1 * k * fc, nt[1] + 0.12 * k]])}Z" fill="${lin}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
          return q;
        };
        s += pan(a, -1) + pan(b, 1);
      }
      s += `<circle cx="${f(m[0] + 0.03 * k * sY)}" cy="${f(nk[1] + 0.2 * k)}" r="${f(0.09 * k)}" fill="#a9a7b0" stroke="${INK}" stroke-width="1.4"/><circle cx="${f(m[0] + 0.03 * k * sY - 0.025 * k)}" cy="${f(nk[1] + 0.17 * k)}" r="${f(0.03 * k)}" fill="#e6e4ec"/>`;   // clasp at the throat
      return s;
    },
  };
  return { name: "father", prop: SETS.father, skin: { ...skin, head: (c) => (skin.dress() + face(c, FATHER, { light, hat: o.hat, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}) })) }, look: "legend" };
};

export const mitten = (x, y, k, o = {}) => {   // the mitten on its string, hanging from (x, y) = the cuff; k = px per u; swing deg (pendulum, from the board)
  const sw = (o.swing ?? 0) * D2R, ln = 10 * k, mx = x + Math.sin(sw) * ln, my = y + Math.cos(sw) * ln, red = o.red ?? "#d8402f", r = (o.rot ?? 0) + (o.swing ?? 0) * 0.6;
  return `<path d="M${f(x)},${f(y)} Q${f((x + mx) / 2 + 1.5 * k)},${f((y + my) / 2)} ${f(mx)},${f(my)}" stroke="#cfc3a8" stroke-width="${f(0.45 * k)}" fill="none" stroke-linecap="round"/>` +
    `<g transform="translate(${f(mx)},${f(my)}) rotate(${f(r)}) scale(${f(k)})"><path d="M-2.6,0 L-2.8,6 Q-3,9 0,9.2 Q3,9 2.8,6 L2.6,0 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-3.9,2.2 Q-5.2,4.4 -4,6.4 Q-2.5,5.6 -2.6,3 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-2.8,-1 L2.8,-1 L2.7,1.8 L-2.7,1.8 Z" fill="#eadfc8" stroke="${INK}" stroke-width="0.5"/></g>`;
};

// frost fern on the hand (hand units, +y toward the forearm): stalk with side branches, white
const fern = (x, y, len, ang, w = 7) => { let s = `<g transform="translate(${x},${y}) rotate(${ang})"><path d="M0,0 L0,${f(len)}" stroke="#f4fbff" stroke-width="${w}" stroke-linecap="round"/>`; for (let i = 1; i <= 6; i++) { const yy = len * i / 7, l = len * 0.32 * (1 - i / 9); s += `<path d="M0,${f(yy)} l${f(-l)},${f(l * 0.7)} M0,${f(yy)} l${f(l)},${f(l * 0.7)}" stroke="#f4fbff" stroke-width="${f(w * 0.7)}" stroke-linecap="round"/>`; } return s + "</g>"; };

// frost ferns on the R forearm (fist.frost >= 0.4): 3 ferns grow from the wrist back along the sleeve, 8 u at 0.5, longer with the frost
const frostArm = (cur, fx) => {
  if (!cur || !fx || (fx.frost ?? 0) < 0.4) return "";
  const { J, k } = cur, el = J.elbowR, wr = J.wristR, u = unit(wr, el), len = (0.2 + 0.5 * fx.frost) * k * (8 / 22.7 * 1.6), a0 = Math.atan2(-u[0], u[1]) * 180 / Math.PI;
  const at = (q, spread, l) => { const p = pt(wr, u, q); return `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(a0 + spread)})"><path d="M0,0 L0,${f(l)}" stroke="#f4fbff" stroke-width="${f(0.05 * k)}" stroke-linecap="round"/>` + [1, 2, 3, 4, 5].map((i) => { const y = l * i / 6, b = l * 0.3 * (1 - i / 8); return `<path d="M0,${f(y)} l${f(-b)},${f(b * 0.7)} M0,${f(y)} l${f(b)},${f(b * 0.7)}" stroke="#f4fbff" stroke-width="${f(0.014 * k)}" stroke-linecap="round"/>`; }).join("") + "</g>"; };
  return at(0.05 * k, 22, len) + at(0.1 * k, 0, len * 1.25) + at(0.05 * k, -22, len);
};
export const lukas = (o = {}) => {
  const light = o.light ?? "lantern", [sk] = PAL.lSkin(light), cold = o.cold ?? 0, coat = PAL.coat(light), skinC = mix(sk, "#dfe6ee", 0.8 * cold); let cur = null, fx0 = null;
  const sleeveCuff = mix(coat[0], "#4a1a28", 0.28), patch = mix(coat[0], "#eadfc8", 0.3);
  const skin = {
    skinCol: skinC, top: { col: coat[0], sleeve: 1 }, bottom: { kind: "trousers", col: tint("#5a4a3a", light) }, shoe: { col: tint("#3a2a22", light), kind: "shoe" },
    back: (c) => { cur = c; fx0 = null; return ""; },
    over: (c) => {
      const J = c.J, k = c.k, L = LOOKS.legend;
      let s = torsoShade(c, coat[1], 0.55);
      if (o.wrap) {   // the wrap: the father's cloak half over the boy from the armpits down, one mound 60 x 34 u (85 u long in the cradle)
        const cloakC = PAL.cloak(light), lin = PAL.lining(light), long = o.wrap === "B" ? 1.35 : 1, mid = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        const ap = mid(J.chest, J.waist, 0.3), kn = mid(J.kneeL, J.kneeR, 0.5), end = [J.pelvis[0] + (kn[0] - J.pelvis[0]) * long, J.pelvis[1] + (kn[1] - J.pelvis[1]) * long];
        const ax = [ap, J.waist, J.pelvis, end], w = [1.25, 1.5, 1.55, 0.95].map((v) => v * k);
        s += L.tube(ax, w, cloakC[0]);
        const dx = ax[3][0] - ax[0][0], dy = ax[3][1] - ax[0][1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m;
        s += [0.25, 0.5, 0.72].map((u, i) => { const p = mid(ap, end, u); return L.line([[p[0] - nx * w[1] * 0.4, p[1] - ny * w[1] * 0.4], [p[0] + dx / m * 0.5 * k, p[1] + dy / m * 0.5 * k], [p[0] + nx * w[1] * 0.38, p[1] + ny * w[1] * 0.38]], 1.4, cloakC[1]); }).join("");
        s += L.line([[ap[0] - nx * w[0] * 0.5, ap[1] - ny * w[0] * 0.5], [ap[0] + nx * w[0] * 0.5, ap[1] + ny * w[0] * 0.5]], 0.32 * k, lin) + L.line([[ap[0] - nx * w[0] * 0.5, ap[1] - ny * w[0] * 0.5 + 1], [ap[0] + nx * w[0] * 0.5, ap[1] + ny * w[0] * 0.5 + 1]], 1.2, RIM[light]);
      }
      return { depth: J.waist[2] + 0.002, svg: s };
    },
    hand: (c) => {   // R hand bare (fist glow / frost ferns / mitten on its string); L hand in its own mitten
      const right = String(c.owner).endsWith(".R"), fx = c.hand?.fx ?? {}, k = c.k; if (right && fx.fist) fx0 = fx;
      if (!right) return slim(mittHand({ hand: { x: c.x, y: c.y }, ang: c.ang, scale: c.scale, skin: tint("#d8402f", light), pose: c.pose, owner: c.owner, headH: k }), c);
      const base = mittHand({ hand: { x: c.x, y: c.y }, ang: c.ang, scale: c.scale, skin: skinC, pose: fx.fist ? "grip" : c.pose, owner: c.owner, headH: k, holds: c.hand?.holds });
      let s = "";
      if (fx.fist) {   // halo under the hand, three thin white wedges between the lobes, rime on the lobe tips, ferns past the wrist
        const g = fx.glow ?? 1, fr = fx.frost ?? 0, sc = c.scale;
        s += `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.ang)}) scale(${f(sc)})"><circle cx="0" cy="-120" r="${f(9 * 22.4)}" fill="#bfe9ff" opacity="${f(0.3 * g)}"/></g>` + slim(base, c);
        s += `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.ang)}) scale(${f(sc * 0.8)},${f(sc)})">` + [-44, 0, 44].map((x) => `<path d="M${x - 6},-150 L${x},-188 L${x + 6},-150 Z" fill="#ffffff" opacity="${f(g)}"/>`).join("");
        if (fr > 0) {
          for (let i = 0; i < 4; i++) s += `<path d="M${-66 + i * 44},-176 l${f(6 + fr * 8)},${f(-18 - fr * 22)} l${f(6 + fr * 6)},${f(18 + fr * 22)} Z" fill="#f4fbff" opacity="${f(clamp(fr * 2, 0, 1))}"/>`;
          if (fr > 0.4) s += `<ellipse cx="0" cy="30" rx="110" ry="60" fill="#9db0d8" opacity="0.5"/>`;
          if (fr > 0.12) s += fern(-70, -110, 50 + fr * 50, 160, 6) + fern(66, -100, 44 + fr * 50, -160, 6);
        }
        s += "</g>";
      } else s += slim(base, c);
      return s + mitten(c.x - 0.1 * k, c.y - 0.05 * k, k / 22.7, { swing: o.swing ?? 0, red: coat[0], rot: 0 });
    },
    head: (c) => dressArms(cur, { sleeve: 1, cuff: sleeveCuff, cuffLo: "#f3c9a4", fold: coat[1], patch: "R", patchCol: patch }) + frostArm(cur, fx0) + face(c, LUKAS, { light, t: o.t, frost: o.frost, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}), cold: (c.expr?.cold ?? cold) }),
  };
  return { name: "lukas", prop: SETS.lukas, skin, look: "legend" };
};

export const lamp = (x, y, k, o = {}) => {   // the mother's lamp: origin = the ring on top (the grip); 12 u tall x size, k px per u; o.glow 0..1 (pool rings round it; o.glow = 0: body only)
  const g = o.glow ?? 1, z = o.size ?? 1.4;
  return (g > 0 ? lampGlow(x, y + 7 * z * k, k, o) : "") + `<g transform="translate(${f(x)},${f(y)}) scale(${f(k * z)})"><circle cx="0" cy="-1.2" r="1.6" fill="none" stroke="#3a2a22" stroke-width="0.8"/><path d="M-2.6,0.6 L2.6,0.6 L3.6,2.2 L-3.6,2.2 Z" fill="#3a2a22" stroke="${INK}" stroke-width="0.5"/><path d="M-3.4,2.2 L3.4,2.2 L2.8,11 L-2.8,11 Z" fill="#ffc070" stroke="${INK}" stroke-width="0.7"/><path d="M0,3 L0,11 M-1.6,2.4 L-1.4,11 M1.6,2.4 L1.4,11" stroke="#3a2a22" stroke-width="0.5"/><ellipse cx="0" cy="7" rx="1.3" ry="2.2" fill="#fff6d0"/><path d="M-3.4,11 L3.4,11 L3,12.4 L-3,12.4 Z" fill="#3a2a22" stroke="${INK}" stroke-width="0.5"/></g>`;
};
// the farm-lamp light pool (DESIGN-SETS "FL farm lamp": pool rings #f0b860, flame #ffc070): 3 rings round (x, y) + a flame halo; r in u: 70 / 48 / 30
export const lampGlow = (x, y, k, o = {}) => { const g = o.glow ?? 1; return [[70, 0.09], [48, 0.12], [30, 0.17]].map(([r, a]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * k * (o.pool ?? 1))}" fill="#f0b860" opacity="${f(a * g)}"/>`).join("") + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 * k)}" fill="#ffc070" opacity="${f(0.3 * g)}"/>`; };
// the lamp in the mother's R hand: the ring sits on the hand's grip point (computed by contacts.mjs heldProp, never by eye); draw glow first, body after the figure
export function lampHeld(ch, pose, at, o = {}) {
  const h = handOf(ch, pose, at, "R"), k = o.k ?? at.k / UHH.mother, p = heldProp({ id: o.id ?? "lamp", hand: h, by: `${at.owner ?? ch.name}.R`, grip: [0, 0], k: 1, turn: false });
  return { x: p.x, y: p.y, glow: lampGlow(p.x, p.y + 8.5 * k, k, o), body: lamp(p.x, p.y, k, { ...o, glow: 0 }) };
}

export const mother = (o = {}) => {
  const light = o.light ?? "farm"; let cur = null;
  const skin = {
    skinCol: PAL.mSkin[0], top: { col: PAL.bodice[0], sleeve: 0.55 }, bottom: { kind: "skirt", col: "#2e3a78", hem: 0.55, legCol: "#2e3a78" }, shoe: { col: "#4a3322", kind: "shoe" },
    back: (c) => { cur = c; return ""; },
    hand: hand(PAL.mSkin[0]),
    over: (c) => {   // shawl crossed on the chest, laced bodice, cream apron
      const J = c.J, K = c.k, L = LOOKS.legend, a = J.shoulderL, b = J.shoulderR, ch = J.chest, wa = J.waist, pe = J.pelvis, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let s = torsoShade(c, "#6a284c", 0.5);
      s += L.shape([[wa[0] - 0.42 * K, wa[1] + 0.05 * K], [wa[0] + 0.42 * K, wa[1] + 0.05 * K], [pe[0] + 0.62 * K, pe[1] + 1.55 * K], [pe[0] - 0.62 * K, pe[1] + 1.55 * K]], "#efe3c6");   // apron
      s += L.shape([[a[0], a[1] - 0.04 * K], [b[0], b[1] - 0.04 * K], [m[0] + 0.45 * K, ch[1] + 0.85 * K], [m[0] - 0.45 * K, ch[1] + 0.85 * K]], "#f2e6c8") + L.line([[a[0] + 0.1 * K, a[1] + 0.1 * K], [m[0] + 0.35 * K, ch[1] + 0.8 * K]], 1.2, "#a9a0c0") + L.line([[b[0] - 0.1 * K, b[1] + 0.1 * K], [m[0] - 0.35 * K, ch[1] + 0.8 * K]], 1.2, "#a9a0c0");
      return { depth: J.waist[2] + 0.002, svg: s };
    },
    head: (c) => dressArms(cur, { sleeve: 0.55, cuff: "#f2e6c8", cuffLo: "#a9a0c0", fold: "#6a284c" }) + face(c, MOTHER, { light, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}) }),
  };
  return { name: "mother", prop: SETS.mother, skin, look: "legend" };
};

// ---- riders: poses on a grey placeholder saddle (origin of a mounted figure = the seat point on the saddle line; at.y = saddle line px)
const ballFor = (ank, pitch, P, S = 1) => { const F = P.foot, p = pitch * D2R, c = Math.cos(p), s = Math.sin(p); return [ank[0], ank[1] - (0.47 * F * s + P.ankle * c), ank[2] + 0.47 * F * c - P.ankle * s]; };
export function ride(who, o = {}) {
  const P = propOf(SETS[who]), gal = o.gallop ?? 1, bounce = (o.bounce ?? 0) / UHH[who], carry = o.carry ?? "A";
  const hipY = (who === "father" ? 8 : 7) / UHH[who] + bounce, root = [0, hipY, 0], up = (v, y = 0) => [v[0], v[1] + hipY + y, v[2]];
  let ankL, ankR;
  if (who === "father") {   // thigh 30 deg below level, knee 100 deg (interior), heel down in the stirrup
    const th = 30 * D2R, kn = (sd) => [sd * P.hw, -P.thigh * Math.sin(th), P.thigh * Math.cos(th)], a = (sd) => { const k = kn(sd), d = (150 + 100) * D2R; return [k[0] + sd * 0.1, k[1] + P.shin * Math.sin(d), k[2] + P.shin * Math.cos(d)]; };
    ankL = a(1); ankR = a(-1);
  } else { const k = (sd) => [sd * P.hw, -P.thigh * 0.26, P.thigh * 0.966]; ankL = [P.hw + 0.05, k(1)[1] - P.shin, k(1)[2]]; ankR = [-P.hw - 0.05, k(1)[1] - P.shin, k(1)[2]]; }
  const hy = (v) => [v[0], v[1] + hipY, v[2]], pitchFt = who === "father" ? -10 : 0;
  const pose = { root, pitch: o.lean ?? (who === "father" ? 18 * gal : -6), bend: o.bend ?? 0, side: o.side ?? 0, yaw: o.yaw ?? 0, head: o.head ?? { yaw: 0, tilt: 0, nod: 0 }, breath: o.breath ?? 0, blink: o.blink ?? 0, expr: o.expr ?? {}, talk: o.talk ?? 0,
    feet: { L: { ball: hy(ballFor(ankL, pitchFt, P)), pitch: pitchFt, planted: true }, R: { ball: hy(ballFor(ankR, pitchFt, P)), pitch: pitchFt, planted: true } }, hands: o.hands ?? {} };
  const D = (who === "father" ? { L: { at: [0.5, 0.9 + hipY, 1.9], elbow: [0.1, -1, 0.3], pose: "grip" }, R: { at: [-0.7, 1.5 + hipY, 1.4], pose: "palm" } } : { L: { at: [0.45, 0.95 + hipY, 0.7], pose: "grip" }, R: { at: [-0.6, 1.05 + hipY, 0.55], pose: "grip" } });
  for (const S of ["L", "R"]) pose.hands[S] = { ...D[S], ...(o.hands?.[S] ?? {}) };
  return pose;
}
// where Lukas sits: father's figure space [x, y, z] in u -> an `at` for Lukas (px), same yaw, own k
export function rideAt(atF, carry = "A", kL = null) {
  const kU = atF.k / UHH.father, p = carry === "B" ? [-6, 14, 22] : [-15, 7, 26], q = project([p[0] / UHH.father, p[1] / UHH.father, p[2] / UHH.father], { ...atF, rot: 0 }, atF.yaw ?? 0);
  return { ...atF, x: q[0], y: q[1], k: kL ?? kU * UHH.lukas, rot: carry === "B" ? (atF.rot ?? 0) - 68 : atF.rot ?? 0, owner: "lukas" };
}
export function anchors(ch, pose, at) {
  const { Jp } = joints(ch, pose, at);
  return { seat: [at.x, at.y], hip: [Jp.pelvis[0], Jp.pelvis[1]], wristL: [Jp.wristL[0], Jp.wristL[1]], wristR: [Jp.wristR[0], Jp.wristR[1]], head: [Jp.head[0], Jp.head[1]] };
}
export const saddleLine = (x, y, k) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})" stroke="#4a4a60" stroke-width="1" stroke-linejoin="round"><path d="M-30,6 L34,6 L38,36 L-34,36 Z" fill="#5c5c78"/><path d="M-18,6 L26,6 L23,30 Q3,34 -15,30 Z" fill="#8a8aa4"/><path d="M-14,26 Q4,30 20,26" fill="none" stroke="#5c5c78" stroke-width="0.8" stroke-dasharray="2 1.6"/><path d="M-34,-9 Q-33,-1 -26,0.5 Q-4,4.5 22,0.5 Q28,-1 29,-5 L31,-12 Q33,-15 35,-12 L36,-2 Q36,5 30,7 L-28,7 Q-35,6 -34,-9 Z" fill="#9a9ab4"/><path d="M-34,-9 Q-33,-1 -26,0.5" fill="none" stroke="#6a6a84" stroke-width="2.4"/><path d="M31,-12 Q33,-15 35,-12" fill="none" stroke="#6a6a84" stroke-width="2.4"/><circle cx="33" cy="-16" r="3" fill="#b4b4cc"/></g>`;
export const PEOPLE_KEYS = { father, lukas, mother };
