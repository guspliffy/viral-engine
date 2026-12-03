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
//   EP.saddleLine(x, y, k) -> grey placeholder (saddle + blanket + reins stub), origin = seat point, k = px per u.
//   Props: EP.mitten(x, y, k, o) (red, cream band, on a string from the right cuff; drawn by the Lukas hand hook, also free), EP.lamp(x, y, k, o) (the mother's
//   farm lamp, origin = ring, k px per u, o.glow), EP.fistOverlay is inside the Lukas hand hook: pose.hands.R.fx = { fist: 1, frost: 0..1, glow: 0..1 }.
//   Hands: pose "open" | "grip" | "palm" | "point" | "hold"; Lukas R hand is bare, L hand wears its mitten (red). Hand at 0.55 hh (Lukas), 0.74 hh (father).
import { drawFigure, joints, project, propOf, stand, PROPS } from "./kit.mjs";
import { LOOKS } from "./kit/looks.mjs";
import { mittHand } from "./limbs.mjs";
import { eye, headPath, talkMouth, mix, INK, hash, resetIds } from "./legend.mjs";
export { drawFigure, joints, project, stand, hash, resetIds };

const D2R = Math.PI / 180, f = (v) => Math.round(v * 100) / 100, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const SADDLE_U = 156;

// ---- proportion sets: the kit's slim set scaled so H matches the spec's head ratio (hh = head height); widths from the spec
const mk = (H, hip, knee, ankle, shoulder, head, sw, hw, ua, fa, hand, foot, w) => ({ H, hip, knee, ankle, shoulder, neck: shoulder + 0.14, head, sw, hw, ua, fa, hand, foot, hunch: 0, ...w });
export const SETS = {
  father: mk(6.67, 3.46, 1.9, 0.25, 5.42, 6.17, 1.05, 0.56, 1.29, 1.14, 0.74, 1.0, { armW: 0.3, legW: 0.42, neckW: 0.3 }),
  lukas: mk(5.2, 2.55, 1.4, 0.22, 4.08, 4.7, 0.66, 0.46, 0.97, 0.86, 0.55, 0.75, { armW: 0.34, legW: 0.4, neckW: 0.3 }),
  mother: mk(6.4, 3.3, 1.82, 0.26, 5.17, 5.9, 0.8, 0.6, 1.25, 1.1, 0.68, 0.9, { armW: 0.28, legW: 0.42, neckW: 0.28 }),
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
      if (fl > 0.01) s += `<ellipse cx="${f(ex - 6.5)}" cy="4" rx="3.4" ry="2" fill="#e0503a" opacity="${f(fl)}"/><ellipse cx="${f(ex + 6.5)}" cy="4" rx="3.4" ry="2" fill="#e0503a" opacity="${f(fl)}"/><path d="M${f(ex - 4)},-0.4 Q${f(ex)},-1.4 ${f(ex + 4)},-0.4 L${f(ex + 4)},1.6 Q${f(ex)},0.8 ${f(ex - 4)},1.6 Z" fill="#e0503a" opacity="${f(fl * 0.5)}"/>`;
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
  if (S.over) over += S.over({ fx, back, light, o, E, mir, sh, skin, shade, ink, cold });
  const rim = `<path d="M${f(-sh * 10.4)},-6 Q${f(-sh * 10.9)},0 ${f(-sh * 9.2)},8" fill="none" stroke="${RIM[light]}" stroke-width="1" stroke-linecap="round" opacity="0.8"/>`;
  return `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.tilt)}) scale(${f(hs(c) * (mir ? -1 : 1))},${f(hs(c))})">${under}${s}${over}${rim}</g>`;
}

// ---- who: face specs
const FATHER = {
  id: "f", open0: 1, smile0: 0.1, iris: "#3a2416", browY: -6.2, browW: 1.5, browCol: "#3a2416", lips: "#6a2a38",
  skin: (l) => PAL.fSkin(l),
  lines: (ex) => `<path d="M${ex - 8.4},-1.4 l-1.6,-0.8 M${ex - 8.4},0.4 l-1.6,0.6 M${ex + 8.4},-1.4 l1.4,-0.8 M${ex + 8.4},0.4 l1.4,0.6" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`,
  mouth: ({ mx, my, w, talk, smile }) => `<path d="M${f(mx - 3)},${my} Q${f(mx)},${f(my + smile * 1.8)} ${f(mx + 3)},${f(my - 0.2)}" fill="none" stroke="#4a1f2a" stroke-width="1" stroke-linecap="round"/>` + (talk > 0.12 ? talkMouth(mx, my, 3, talk, "#2a0f18") : ""),
  back: ({ fx, back, o, light }) => `<path d="M-9,-6 C-12,6 -10,18 -5,22 L5,22 C10,16 11,4 9,-6 Z" fill="${tint("#3a2416", light)}" stroke="${INK}" stroke-width="0.8"/>`,
  over: ({ fx, back, light, o, E, sh }) => {
    const hair = tint("#3a2416", light), hat = tint("#2a2238", light), band = tint("#c9772e", light);
    let s = "";
    if (back) s += `<path d="M-10.6,-3 C-11,-12 11,-12 10.6,-3 C11,8 8,18 0,20 C-8,18 -11,8 -10.6,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/>`;
    else {
      const bx = fx * 1.4;   // beard: one shape, soft scalloped upper edge, 3 grey streaks
      s += `<path d="M-9.6,2.5 Q-9,1 ${f(-6 + bx)},3.2 q1.4,1.6 2.8,0 q1.4,-1.4 2.6,0.2 q1.2,1.2 2.4,0 q1.6,-1.8 2.8,0 q1.4,1.4 2.6,-0.2 Q9.4,1 9.8,2.5 C10.2,11 6,16.5 ${f(bx)},17.5 C-6,16.5 -10.2,11 -9.6,2.5 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
      s += `<path d="M-4,9 l-0.8,5 M0,10.5 l0,5.5 M4,9 l0.8,5" stroke="#8a7f86" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M-10.2,-4 C-10.5,-11 10.5,-11 10.2,-4 C9,-8 -9,-8 -10.2,-4 Z" fill="${hair}"/>`;   // hair under the hat at the brow
    }
    if (E.hat !== false && o.hat !== false) {
      const t = fx * 3, up = back ? 0 : 1;
      s += `<path d="M-17,-8 Q-9,-11.5 0,-11.5 Q9,-11 ${f(15 + t)},-${12 + up * 3} Q${f(19 + t)},-${13 + up * 4} ${f(18 + t)},-9.5 Q9,-7 0,-7.6 Q-10,-7.2 -17,-8 Z" fill="${hat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`;
      s += `<path d="M-9.5,-9.5 C-10.5,-24 10.5,-24 9.5,-9.5 Z" fill="${hat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M-9.7,-10.6 Q0,-12.4 9.7,-10.6 L9.5,-13.6 Q0,-15.2 -9.5,-13.6 Z" fill="${band}" stroke="${INK}" stroke-width="0.5"/>`;
    } else s += `<path d="M-10.8,-3 C-12,-16 12,-16 10.8,-3 C8,-8 -8,-8 -10.8,-3 Z" fill="${hair}" stroke="${INK}" stroke-width="0.8"/><path d="M-7,-9 l-2,6 M2,-12 l3,5 M8,-9 l1.4,4" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
    return s;
  },
};
const LUKAS = {
  id: "l", open0: 0.8, smile0: -0.05, iris: "#4a6a8a", eyeDy: 0.9, browY: -6.2, browW: 0.7, browCol: "#a8823a", lips: "#c98a7a", fever: true,
  skin: (l, cold) => { const [a, b] = PAL.lSkin(l); return [mix(a, "#dfe6ee", 0.8 * cold), b]; },
  back: ({ light, o }) => `<path d="M-13,6 C-15,-10 -6,-17 ${f(-1)},-22.5 C6,-16 15,-10 13,6 C12,14 8,16 0,16 C-8,16 -12,14 -13,6 Z" fill="${PAL.coat(light)[0]}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`,
  over: ({ fx, back, light, o, E, skin, cold }) => {
    const coat = PAL.coat(light)[0], hair = tint("#d9b25a", light), hairS = "#a8823a";
    if (back) return `<path d="M-13,6 C-15,-10 -6,-17 -1,-22.5 C6,-16 15,-10 13,6 C12,14 8,16 0,16 C-8,16 -12,14 -13,6 Z" fill="${coat}" stroke="${INK}" stroke-width="0.9"/><path d="M-1,-22.5 q-3,-1 -6,2" stroke="${INK}" stroke-width="0.9" fill="none"/>`;
    const dx = fx * 2.2;
    let s = `<path fill-rule="evenodd" d="M-13.4,6 C-15.4,-10 -6,-17 ${f(-1.4)},-22.5 C6,-16 15.4,-10 13.4,6 C12.4,14.4 8,16.6 0,16.6 C-8,16.6 -12.4,14.4 -13.4,6 Z M${f(dx - 8.6)},1 C${f(dx - 8.8)},-7 ${f(dx - 5)},-11.4 ${f(dx)},-11.4 C${f(dx + 5)},-11.4 ${f(dx + 8.8)},-7 ${f(dx + 8.6)},1 C${f(dx + 8)},9 ${f(dx + 4)},12.2 ${f(dx)},12.4 C${f(dx - 4)},12.2 ${f(dx - 8)},9 ${f(dx - 8.6)},1 Z" fill="${coat}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`;
    s += `<path d="M-1.4,-22.5 q-3.5,-0.6 -7,2.4" stroke="${INK}" stroke-width="0.7" fill="none"/>`;
    s += [-5, 0, 5].map((x, i) => `<path d="M${f(dx + x - 2)},-11.2 q${f(1 + i * 0.4)},4.4 ${f(2.6 + i * 0.3)},${f(6 + (i === 1 ? 1.5 : 0))} q1,-3 1.8,-6 Z" fill="${hair}" stroke="${INK}" stroke-width="0.5"/>`).join("");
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
const sel = (c) => { const a = c.yaw; return Math.sin(((a % 360) * D2R)); };
const torsoShade = (c, col, op = 0.5) => { const J = c.J, mx = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], sr = Math.sign(sel(c)) || 1, e = (p, q) => [p, q];
  const P1 = mx(J.shoulderL, J.shoulderR, 0.62), P2 = J.shoulderR, W1 = mx(J.waist, J.pelvis, 0), hipR = mx(J.hipL, J.hipR, 1);
  return `<path d="M${f(P1[0])},${f(P1[1])} L${f(P2[0])},${f(P2[1])} L${f(hipR[0])},${f(hipR[1])} L${f(mx(J.hipL, J.hipR, 0.6)[0])},${f(mx(J.hipL, J.hipR, 0.6)[1])} Z" fill="${col}" opacity="${op}"/>`; };

export const father = (o = {}) => {
  const light = o.light ?? "lantern", [sk] = PAL.fSkin(light), [cl, clS] = PAL.cloak(light), lin = PAL.lining(light), wind = o.wind ?? 0, t = o.t ?? 0;
  const skin = {
    skinCol: sk, top: { col: tint("#eadfc8", light), sleeve: 1 }, bottom: { kind: "trousers", col: tint("#c9b083", light) }, shoe: { col: tint("#2b1d22", light), kind: "boot" }, line: INK,
    back: (c) => {   // the cloak streaming back (left half and cape, 0.12 s lag is the board's `wind` phase)
      const J = c.J, Y = c.yaw * D2R, bx = -Math.sin(Y), by = 0.35 * wind, k = c.k, sw = 0.5 + 0.5 * wind, hang = (0.9 + 1.5 * (1 - wind * 0.4)) * k;
      const s1 = J.shoulderL, s2 = J.shoulderR, top = [s1, s2], reach = (1.1 + 2.2 * wind) * k * (Math.abs(bx) < 0.2 ? 0.25 : 1);
      const dx = bx * reach, wave = (i) => Math.sin(t * 7 + i * 1.7) * 0.07 * k * wind;
      const hem = [0, 1, 2, 3, 4].map((i) => [s2[0] + (s1[0] - s2[0]) * (i / 4) + dx * (0.55 + 0.45 * (i % 2 ? 1 : 0.8)), J.pelvis[1] + hang * 0.25 + by * k + wave(i) * 3 + i * 0.05 * k]);
      const body = [s1, ...hem, s2], liningP = [hem[0], hem[1], hem[2], hem[3], hem[4], [hem[4][0] - dx * 0.12, hem[4][1] - 0.35 * k], [hem[2][0] - dx * 0.1, hem[2][1] - 0.5 * k], [hem[0][0] - dx * 0.12, hem[0][1] - 0.35 * k]];
      return LOOKS.legend.shape(body, cl) + LOOKS.legend.shape(liningP, lin) + LOOKS.legend.line([[s1[0], s1[1]], [hem[0][0], hem[0][1]]], 1.4, RIM[light]);
    },
    over: (c) => {   // shoulder cape + clasp, torso shade, boot tops
      const J = c.J, k = c.k, a = J.shoulderL, b = J.shoulderR, ch = J.chest, ww = J.waist, ex = 0.12 * k;
      const cape = [[a[0] - ex, a[1] - 0.05 * k], [b[0] + ex, b[1] - 0.05 * k], [b[0] + ex * 1.8, b[1] + 0.8 * k], [(a[0] + b[0]) / 2, ch[1] + 1.0 * k], [a[0] - ex * 1.8, a[1] + 0.8 * k]];
      let s = torsoShade(c, "#000", 0) + LOOKS.legend.shape(cape, cl) + LOOKS.legend.shape([[b[0] + ex * 1.8, b[1] + 0.8 * k], [(a[0] + b[0]) / 2, ch[1] + 1.0 * k], [(a[0] + b[0]) / 2, ch[1] + 0.82 * k], [b[0] + ex * 1.4, b[1] + 0.62 * k]], clS);
      s += `<circle cx="${f((a[0] + b[0]) / 2 + 0.05 * k)}" cy="${f(ch[1] + 0.12 * k)}" r="${f(0.09 * k)}" fill="#a9a7b0" stroke="${INK}" stroke-width="1.4"/>`;
      return { depth: J.pelvis[2] + 0.4, svg: s };
    },
  };
  return { name: "father", prop: SETS.father, skin: { ...skin, head: (c) => face(c, FATHER, { light, hat: o.hat, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}) }) }, look: "legend" };
};

export const mitten = (x, y, k, o = {}) => {   // the mitten on its string, hanging from (x, y) = the cuff; k = px per u; swing deg (pendulum, from the board)
  const sw = (o.swing ?? 0) * D2R, ln = 10 * k, mx = x + Math.sin(sw) * ln, my = y + Math.cos(sw) * ln, red = o.red ?? "#d8402f", r = (o.rot ?? 0) + (o.swing ?? 0) * 0.6;
  return `<path d="M${f(x)},${f(y)} Q${f((x + mx) / 2 + 1.5 * k)},${f((y + my) / 2)} ${f(mx)},${f(my)}" stroke="#cfc3a8" stroke-width="${f(0.45 * k)}" fill="none" stroke-linecap="round"/>` +
    `<g transform="translate(${f(mx)},${f(my)}) rotate(${f(r)}) scale(${f(k)})"><path d="M-2.6,0 L-2.8,6 Q-3,9 0,9.2 Q3,9 2.8,6 L2.6,0 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-3.9,2.2 Q-5.2,4.4 -4,6.4 Q-2.5,5.6 -2.6,3 Z" fill="${red}" stroke="${INK}" stroke-width="0.5"/><path d="M-2.8,-1 L2.8,-1 L2.7,1.8 L-2.7,1.8 Z" fill="#eadfc8" stroke="${INK}" stroke-width="0.5"/></g>`;
};

export const lukas = (o = {}) => {
  const light = o.light ?? "lantern", [sk] = PAL.lSkin(light), cold = o.cold ?? 0, coat = PAL.coat(light), skinC = mix(sk, "#dfe6ee", 0.8 * cold);
  const skin = {
    skinCol: skinC, top: { col: coat[0], sleeve: 1 }, bottom: { kind: "trousers", col: tint("#5a4a3a", light) }, shoe: { col: tint("#3a2a22", light), kind: "shoe" },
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
    hand: (c) => {   // R hand bare (fist glow / frost / mitten on its string); L hand in its own mitten
      const right = String(c.owner).endsWith(".R"), fx = c.hand?.fx ?? {}, k = c.k;
      if (!right) return mittHand({ hand: { x: c.x, y: c.y }, ang: c.ang, scale: c.scale, skin: tint("#d8402f", light), pose: c.pose, owner: c.owner, headH: k });
      const base = mittHand({ hand: { x: c.x, y: c.y }, ang: c.ang, scale: c.scale, skin: skinC, pose: fx.fist ? "grip" : c.pose, owner: c.owner, headH: k, holds: c.hand?.holds });
      let s = "";
      if (fx.fist) {   // halo under the hand, three thin white wedges between the lobes, rime on the lobe tips
        const g = fx.glow ?? 1, fr = fx.frost ?? 0, sc = c.scale;
        s += `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.ang)}) scale(${f(sc)})"><circle cx="0" cy="-120" r="${f(9 * 22.4)}" fill="#bfe9ff" opacity="${f(0.3 * g)}"/></g>` + base;
        s += `<g transform="translate(${f(c.x)},${f(c.y)}) rotate(${f(c.ang)}) scale(${f(sc)})">` + [-44, 0, 44].map((x) => `<path d="M${x - 6},-150 L${x},-188 L${x + 6},-150 Z" fill="#ffffff" opacity="${f(g)}"/>`).join("");
        if (fr > 0) { for (let i = 0; i < 4; i++) s += `<path d="M${-66 + i * 44},-176 l${f(6 + fr * 8)},${f(-18 - fr * 22)} l${f(6 + fr * 6)},${f(18 + fr * 22)} Z" fill="#f4fbff" opacity="${f(clamp(fr * 2, 0, 1))}"/>`; if (fr > 0.4) s += `<path d="M-60,40 l-40,50 M0,50 l0,70 M60,40 l40,50" stroke="#f4fbff" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="30" rx="110" ry="60" fill="#9db0d8" opacity="0.45"/>`; }
        s += "</g>";
      } else s += base;
      return s + mitten(c.x - 0.1 * k, c.y - 0.05 * k, k / 22.7, { swing: o.swing ?? 0, red: coat[0], rot: 0 });
    },
    head: (c) => face(c, LUKAS, { light, t: o.t, frost: o.frost, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}), cold: (c.expr?.cold ?? cold) }),
  };
  return { name: "lukas", prop: SETS.lukas, skin, look: "legend" };
};

export const lamp = (x, y, k, o = {}) => {   // the mother's lamp: origin = the ring on top; 11 u tall, 7 u wide; glow 0..1
  const g = o.glow ?? 1;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})"><circle cx="0" cy="8" r="${f(18 * g)}" fill="#ffc070" opacity="${f(0.22 * g)}"/><circle cx="0" cy="-1.2" r="1.6" fill="none" stroke="#3a2a22" stroke-width="0.8"/><path d="M-2.6,0.6 L2.6,0.6 L3.6,2.2 L-3.6,2.2 Z" fill="#3a2a22" stroke="${INK}" stroke-width="0.5"/><path d="M-3.4,2.2 L3.4,2.2 L2.8,11 L-2.8,11 Z" fill="#ffc070" stroke="${INK}" stroke-width="0.7"/><path d="M0,3 L0,11 M-1.6,2.4 L-1.4,11 M1.6,2.4 L1.4,11" stroke="#3a2a22" stroke-width="0.5"/><ellipse cx="0" cy="7" rx="1.3" ry="2.2" fill="#fff6d0"/><path d="M-3.4,11 L3.4,11 L3,12.4 L-3,12.4 Z" fill="#3a2a22" stroke="${INK}" stroke-width="0.5"/></g>`;
};

export const mother = (o = {}) => {
  const light = o.light ?? "farm", k = (c) => c.k;
  const skin = {
    skinCol: PAL.mSkin[0], top: { col: PAL.bodice[0], sleeve: 0.55 }, bottom: { kind: "skirt", col: "#2e3a78", hem: 0.55, legCol: "#2e3a78" }, shoe: { col: "#4a3322", kind: "shoe" },
    over: (c) => {   // shawl crossed on the chest, laced bodice, cream apron
      const J = c.J, K = c.k, L = LOOKS.legend, a = J.shoulderL, b = J.shoulderR, ch = J.chest, wa = J.waist, pe = J.pelvis, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let s = torsoShade(c, "#6a284c", 0.5);
      s += L.shape([[wa[0] - 0.42 * K, wa[1] + 0.05 * K], [wa[0] + 0.42 * K, wa[1] + 0.05 * K], [pe[0] + 0.62 * K, pe[1] + 1.55 * K], [pe[0] - 0.62 * K, pe[1] + 1.55 * K]], "#efe3c6");   // apron
      s += L.shape([[a[0], a[1] - 0.04 * K], [b[0], b[1] - 0.04 * K], [m[0] + 0.45 * K, ch[1] + 0.85 * K], [m[0] - 0.45 * K, ch[1] + 0.85 * K]], "#f2e6c8") + L.line([[a[0] + 0.1 * K, a[1] + 0.1 * K], [m[0] + 0.35 * K, ch[1] + 0.8 * K]], 1.2, "#a9a0c0") + L.line([[b[0] - 0.1 * K, b[1] + 0.1 * K], [m[0] - 0.35 * K, ch[1] + 0.8 * K]], 1.2, "#a9a0c0");
      return { depth: J.waist[2] + 0.002, svg: s };
    },
    head: (c) => face(c, MOTHER, { light, ...o }, { ...(c.expr && typeof c.expr === "object" ? c.expr : {}) }),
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
  const D = (who === "father" ? { L: { at: [0.5, 0.9 + hipY, 1.9], pose: "grip" }, R: { at: [-0.7, 1.5 + hipY, 1.4], pose: "palm" } } : { L: { at: [0.5, 1.7 + hipY, 0.9], pose: "grip" }, R: { at: [-0.6, 1.9 + hipY, 0.6], pose: "grip" } });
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
export const saddleLine = (x, y, k) => `<g transform="translate(${f(x)},${f(y)}) scale(${f(k)})" opacity="0.8"><path d="M-48,0 L52,0" stroke="#8a8aa0" stroke-width="1.4"/><path d="M-48,0 Q-52,12 -40,14 L44,14 Q56,12 52,0 Z" fill="#6a6a80"/><path d="M-30,14 L-30,60 M30,14 L30,60" stroke="#6a6a80" stroke-width="3"/><path d="M60,-6 L90,22" stroke="#8a8aa0" stroke-width="0.8"/></g>`;
export const PEOPLE_KEYS = { father, lukas, mother };
