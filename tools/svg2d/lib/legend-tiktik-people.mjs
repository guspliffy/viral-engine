// Tiktik folklore video: PEOPLE drawing lib (Lia, Ben, Lola, Sela day form, the newborn, Sela's eye close-up).
// Typed from storyboards/series/legend/tiktik/DESIGN-PEOPLE.md sections 0-4 and 6 (Fable 5.2, 2 Dec 2026). Prefix TP.
// The creature (spec section 5 v2: crouch, nightHead, tongue, flyer, heldFace, tikEnv) is further down, with its own usage block.
//
// UNITS. Every function returns an SVG string in figure units u. Origin = midpoint between the soles, x right, y DOWN.
//   Wrap it yourself:  <g transform="translate(px,py) scale(K)">...</g>   (K = px per u; reference K = 4: Lia = 664 px).
//   Call resetIds() once per frame (clip ids). No Math.random, no clock: hash(i) seeds only; time comes in as st.t.
// HEIGHTS: lia 166 u, ben 172 u (rig x 1.036), lola 142 u, sela 162 u (rig x 0.976). Newborn bundle 46 u (own origin).
//
// EXPORTS
//   resetIds()                                  restart clip-path ids (per frame)
//   person(who, st)   who = "lia"|"ben"|"lola"|"sela" -> a standing or seated figure (3/4 default, facing screen-RIGHT)
//        st (default): view "q" 3/4 | "f" front | "s" side | "b" back ("q")   turn -0.75..0.75 (0.75; negative mirrors)
//        t seconds (0)  breath 0..1 (0)  blink 0..1 closed (0)  tilt head deg -35..35 (0)  look -1..1 (0.35)  lookY -1..1 (0)
//        open eyes 0..1.25 (1; sela: 1 - 0.3*smile)  brow -1..1 (0)  smile -1..1 (0.15; sela 1 = w 4.8 + teeth)  talk mouth 0..1 (0)
//        lean torso deg about the hips (0)  weight -1..1 (0.6; >0 loads the near leg: hips shift 4 u, free knee bends 5 u, free foot turned out 20 deg)
//        sway 0..1 (0.3)  belly 0..1 (1; lia only)  heel 0..? raise of the heels in u (0)  headDx/headDy head push in u (0)
//        seat null | { dy, hip:[x,y], knN:[x,y], knF:[x,y], anN:[x,y], anF:[x,y] } (see SEAT_BENCH, SEAT_STOOL, SEAT_BED)
//        arms { n:{ W:[x,y], E:[x,y] hint (exact:true = use E as given), handAng deg (0 fingers up, 90 right), pose "open"|"palm"|"grip"|"point"|"hold", bar:{d,fill}, bandage:true }, f:{...} }
//            W/E are in the upper-body coordinates of the standing rig; lengths never change (two-bone solve from the shoulder).
//        headFx override the head's turn (sela glance back; add headFace:true on view "b" to draw a face), flip, legsJ {n:[hip,knee,ankle],f:[...]}
//        override of the leg joints, armsAbs (arm points are final body coords, not rig coords), svg strings in rig coords: back (behind the legs),
//        mid (after the torso, before the near arm), front (over everything); midAbs (final body coords, over legs and lap, under the torso).
//   headSvg(who, st)        the head alone, origin = head centre Hc, same face kit at every size (K = 9 for close ups)
//   headBackSvg(who, st)    the back of the head (view "b")
//   lyingLia(st)  st: pose "back"|"side" (back), open, lookY, brow, handW:[x,y] (back: W of the near hand, default (77,-31)), handE:[x,y] (exact elbow with handW), handAng deg, breathVis 0..1 (0: the blanket rises with st.breath; SOL R1 FIX 1),
//        grip 0..1 (fingers tighten), t, breath. Origin = mattress top under the crown, x toward the feet, y down.
//   props: bedProp(), stoolProp(), benchProp(), sillProp(), ladderProp(), pot(cx,cy), bowl(cx,cy,rot), bolo(handle,tip,rot),
//        garlicBraid(cx,cy), cradleBundle(): grey stand-ins, in u (design props are Opus's)
//   newborn(st)   st: { t (0), yawn 0..1 (0), fist 0..1 (0), turn deg (0) }. Origin = bundle centre, head end to the RIGHT,
//        46 u long (K = 5: 230 px). Reference scale for sheets K = 4 (184 px).
//   eyeEcu(st)    Sela's eye close-up, FULL FRAME 1080 x 1920 px (NOT u): the 900 x 520 almond box x1.4 about the iris, iris centre (540,1000), iris r 238,
//        pupil r = pupil x 1.4. st: { grow 0..1 (Lola's reflection 240 -> 270 px tall), pupil px (70; 52 = the squeezed 73 px), drift 0..1 (iris 6 px toward Lola), twitch 0..1, lola (true) }
//   ---- ADDED 2 Dec 2026 (MISSING list in SHOT-SPEC; every new param is off by default, old calls draw exactly as before) ----
//   clawHand(st)         the held-face hand free-standing (item 1): st { t, grip 0..1 (0.5), rot deg (0), arm u (22) }. Origin = wrist, fingers +y, forearm up. See its comment (below the creature).
//   eyeEcu({ blink 0..1 (0), night false })   item 3: blink = upper lid closes (1 = shut); night = nipa leaf ends frame all four sides + no day-sky reflection in the iris.
//   walkLegs(phase, view = "q", o)   item 5: legsJ for a walk cycle (q, s, b, f views), feet planted in stance. person(..., { weight: 0, legsJ: walkLegs(...) }); root moves J.vel per cycle.
//   climbLegs(u, o)      item 6: legsJ for one ladder step (rung n -> n+1), u 0..1; o { alt 0|1, rise, rung 15 }. u 0 = the castD pose exactly.
//   lyingLia({ headTurn deg })   item 9 (0): rolls the head on the pillow about its centre, neck stays joined; + clockwise on screen (both poses).
//   person arms { n|f: { white 0..1 } }   item 10 (0): knuckle blanch on a grip / hold / any pose (paler skin on the four knuckle spots).
//   heldFace({ k })      item 11: k px per u (default 24 = the full frame with roof and hand). With k: the face group alone, origin = face centre, hair mass included, no roof / back / hand.
//   setLineScale(v)  multiplier on every ink / line stroke (1 default; heldFace uses 0.3 at 24 px/u)
//   PEOPLE   the colour / size table per person. SEAT_BENCH/SEAT_STOOL/SEAT_BED seat presets (spec section 1-2 numbers).
// Hand: a hand is always the limbs.mjs attachedArm 'simple' look (cuff:false for bare forearms), heads always sit on
// attachedNeck, drawn before the head, with its base on the moving torso.
import { INK, lerp, clamp, ease, tr, hash, blinkAmt, mix, limb, headPath, talkMouth } from "./legend.mjs";
import { attachedArm, attachedNeck } from "./limbs.mjs";
export { hash, tr, ease, blinkAmt, lerp, clamp, mix, INK };

const f = (v) => +(+v).toFixed(2);
let ID = 0;
export const resetIds = () => { ID = 0; };
const uid = (p) => `${p}${ID++}`;
let LIGHT = 1;
let LWS = 1;   // line-width scale (close-ups at 31 px/u use ~0.3 so the ink stays 'thin')
export const setLineScale = (v) => { LWS = v; };   // +1: shade on the screen-right; -1 while a figure is drawn mirrored (so the shade still lands screen-right)

// ------------------------------------------------------------------ svg bits
const inkP = (d, w = 1, extra = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w * LWS)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fillP = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;
const lineP = (d, c, w, extra = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w * LWS)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (x, y, r, c, extra = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${extra}/>`;
const ellp = (x, y, rx, ry, c, extra = "") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${extra}/>`;
const NUM = "(-?\\d*\\.?\\d+(?:e-?\\d+)?)";
export function bbox(d) {
  const re = new RegExp(`${NUM},${NUM}`, "g"); let m, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  while ((m = re.exec(d))) { const x = +m[1], y = +m[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1 };
}
export const mapPath = (d, fn) => d.replace(new RegExp(`${NUM},${NUM}`, "g"), (_, x, y) => { const [a, b] = fn(+x, +y); return `${f(a)},${f(b)}`; });
const pt = (a) => `${f(a[0])},${f(a[1])}`;
// smooth curve through points (Catmull-Rom as cubic Beziers); returns the segments AFTER the first point
function curve(P) {
  let s = "";
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    s += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)} `;
  }
  return s;
}
// the one flat shade shape: the screen-right third of a form (edge slightly curved), clipped to the form itself
function shadeD(b, frac = 1 / 3) {
  const w = b.x1 - b.x0, xe = LIGHT > 0 ? b.x1 - w * frac : b.x0 + w * frac, out = LIGHT > 0 ? b.x1 + 3 : b.x0 - 3;
  return `M${f(xe + 1.5)},${f(b.y0 - 2)} Q${f(xe - 2)},${f((b.y0 + b.y1) / 2)} ${f(xe + 1)},${f(b.y1 + 2)} L${f(out)},${f(b.y1 + 2)} L${f(out)},${f(b.y0 - 2)} Z`;
}
export function form(d, fill, shade, o = {}) {
  let s = `<path d="${d}" fill="${fill}"/>`;
  if (shade) { const id = uid("c"); s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${o.shadeD ?? shadeD(bbox(d), o.frac)}" fill="${shade}" clip-path="url(#${id})"/>`; }
  if (!o.noInk) s += inkP(d, o.sw ?? 1);
  return s;
}
const clipTo = (d, inner) => { const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

// ------------------------------------------------------------------ the people table
export const PEOPLE = {
  lia:  { h: 166, g: 1,     skin: "#c98a5c", skinS: "#a96a44", hair: "#17111f", sheen: "#3a2f55", lips: "#a5463f", iris: "#3a2416", rx: 10.5, ry: 13,   chin: 1,    collar: -136, hc: -152, shY: -133, shN: -13, shF: 9,  hipY: -84, kneeY: -44, lu: 27, lf: 25, uw: 8.2, nT: 4.4, nB: 5.4, hipX: 7, ankX: 6 },
  ben:  { h: 172, g: 1.036, skin: "#b97a4c", skinS: "#96593a", hair: "#17111f", sheen: "#3a2f55", lips: "#8a4a44", iris: "#3a2416", rx: 10.8, ry: 13,   chin: 0.90, collar: -136, hc: -152, shY: -133, shN: -20, shF: 14, hipY: -84, kneeY: -44, lu: 27, lf: 25, uw: 9.6, nT: 5.4, nB: 6.6, hipX: 7, ankX: 6, calf: 1.2 },
  lola: { h: 142, g: 1,     skin: "#b98562", skinS: "#96664a", hair: "#c9c4d6", sheen: "#eeeaf4", hairS: "#8f8aa0", lips: "#8a4a44", iris: "#3a2416", rx: 10.5, ry: 12.5, chin: 1,    collar: -114, hc: -129, shY: -111, shN: -12, shF: 8,  hipY: -70, kneeY: -36, lu: 23, lf: 21, uw: 7.4, nT: 3.8, nB: 4.8, hipX: 6, ankX: 5.5 },
  sela: { h: 162, g: 0.976, skin: "#c48a60", skinS: "#a36a48", hair: "#241620", sheen: "#4a3048", lips: "#c0392f", iris: "#5a3418", rx: 10.8, ry: 13,   chin: 1.02, collar: -136, hc: -152, shY: -133, shN: -13, shF: 9,  hipY: -84, kneeY: -44, lu: 27, lf: 25, uw: 8.2, nT: 4.4, nB: 5.4, hipX: 7, ankX: 6 },
};
const BEN = { under: "#f1ece0", underS: "#cfc6b8", shorts: "#2f6f8f", shortsS: "#23566f", stripe: "#f2b33d", slip: "#3a2f55" };
const LIA = { duster: "#f2b33d", dusterS: "#d18f2a", pipe: "#fff3d6", petal: "#fff3d6", centre: "#e2483a", slip: "#e2483a", hi: "#ffd77a" };
const LOLA = { blouse: "#7a3f8c", blouseS: "#5a2c6c", dots: "#f6dfae", skirt: "#3b2a5a", skirtS: "#2a1d44", band: "#e0a43a", bead: "#7a4a2a", cross: "#5a3418", slip: "#2a1d44" };
const SELA = { blouse: "#e23a7a", blouseS: "#b8245e", print: "#ffd23a", pc: "#fff3d6", skirt: "#1f8a7a", skirtS: "#166a5e", lips: "#c0392f", teeth: "#fff8ea", clip: "#e2483a", clipC: "#ffd23a", slip: "#ffd23a", mark: "#3a1a10" };

// ------------------------------------------------------------------ eyes (house eye() + lookY, lid weight, lash)
function eyeT(x, y, w, h, look, lookY, open, dir, iris, pupil = 0.45, o = {}) {
  h *= Math.max(0.08, open);
  const lid = o.lid ?? 1.1, ox = x + w * dir, oy = y - h * 0.25;
  const lash = o.lash ? inkP(`M${f(ox)},${f(oy)} l${f(1.0 * dir)},-0.8`, lid) : "";
  if (open < 0.25) return `<path d="M${f(x - w * dir)},${f(y)} Q${f(x)},${f(y + 1)} ${f(ox)},${f(y - 0.3)}" stroke="${INK}" stroke-width="${f(Math.max(0.9, lid))}" fill="none" stroke-linecap="round"/>` + lash;
  const id = uid("e");
  const shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(ox)},${f(oy)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  const ix = x + look * w * 0.45, ir = Math.min(w * 0.42, 2.6), cy = y - h * 0.15 + lookY * 0.9;
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f3ede6"/>` +
    `<g clip-path="url(#${id})">${circ(ix, cy, ir, iris)}${circ(ix, cy, ir * pupil, "#0b0710")}${circ(ix + ir * 0.35, cy - ir * 0.35, ir * 0.28, "#fff")}</g>` +
    inkP(`M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(ox)},${f(oy)}${o.noFlick ? "" : ` l${f(0.9 * dir)},-0.7`}`, lid) + lash;
}

// ------------------------------------------------------------------ the head (origin = head centre Hc)
const EAR = (c, fx) => fx > 0.3 ? `<ellipse cx="-9.8" cy="1.5" rx="2" ry="3.2" fill="${c.skin}" stroke="${INK}" stroke-width="0.8"/>${lineP("M-10.2,0 Q-9,1.5 -10.2,3.4", c.skinS, 0.6)}` : "";
function smileMouth(mx, my, w, smile, teeth, o = {}) {
  const up = 2 * clamp(smile, 0, 1), band = o.band ?? 1.6, lip = o.lip ?? SELA.lips, tc = o.teeth ?? SELA.teeth, cy = my + up * 0.9, cy2 = cy + band * 2;
  const U = `M${f(mx - w)},${f(my - up)} Q${f(mx)},${f(cy)} ${f(mx + w)},${f(my - up)}`, Lw = `M${f(mx - w)},${f(my - up)} Q${f(mx)},${f(cy2)} ${f(mx + w)},${f(my - up)}`;
  if (!teeth) return lineP(U, lip, 0.8);
  return fillP(`${U} Q${f(mx)},${f(cy2)} ${f(mx - w)},${f(my - up)} Z`, tc) + lineP(U, lip, 0.7) + lineP(Lw, lip, 0.7);
}
// three 1 u scallops along a quadratic lower edge a -> c (control b), as Q segments (the Lia hairline)
function scallops(a, b, c) {
  const at = (u) => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  let s = ""; for (let i = 0; i < 3; i++) { const p = at((i + 1) / 3), m = at((i + 0.5) / 3); s += `Q${f(m[0])},${f(m[1] + 2)} ${f(p[0])},${f(p[1])} `; }
  return s;
}
const SHEEN2 = (hx, c) => lineP(`M${f(hx - 5.5)},-15.6 Q${f(hx - 2)},-17 ${f(hx + 0.5)},-15.4`, c.sheen, 0.6) + lineP(`M${f(hx + 1.5)},-17.8 Q${f(hx + 3.6)},-17.6 ${f(hx + 5.4)},-16`, c.sheen, 0.6);
export function headSvg(who, st = {}) {
  const c = PEOPLE[who], fx = Math.abs(st.fx ?? 0.75), hx = fx * 2, ex = fx * 5, rx = c.rx, ry = c.ry;
  const smile = st.smile ?? 0.15, talk = st.talk || 0, brow = st.brow || 0, look = st.look ?? 0.35, lookY = st.lookY || 0;
  const sela = who === "sela", lola = who === "lola", ben = who === "ben", lia = who === "lia";
  let open = st.open ?? (sela ? lerp(1, 0.7, clamp(smile)) : 1); open *= 1 - (st.blink || 0);
  const hd = headPath(hx, 0, rx, ry, fx, c.chin), hid = uid("h"), jd = ben ? polyD(crDense([[-9.2, 1], [-8.8, 7], [-6, 10.8], [0, 11.7], [6, 10.8], [8.8, 7], [9.2, 1]], 5, true)) : null;
  let s = "";
  // ---- hair behind the head
  if (sela) { const bx = -fx * 16; s += circ(bx, 2, 5, c.hair) + inkP(`M${f(bx - 5)},2 A5,5 0 1 1 ${f(bx + 5)},2`, 0.8) + lineP(`M${f(bx - 2)},0 Q${f(bx)},-1.6 ${f(bx + 2.4)},-0.4`, c.sheen, 0.7); }
  if (lola) s += circ(-fx * 9, -13, 5.5, c.hair) + inkP(`M${f(-fx * 9 - 5.5)},-13 A5.5,5.5 0 1 1 ${f(-fx * 9 + 5.5)},-13`, 0.8) + [0, 1, 2].map((i) => lineP(`M${f(-fx * 9 - 3 + i * 3)},-16 Q${f(-fx * 9 + i * 2.6 - 2)},-13 ${f(-fx * 9 - 2 + i * 3)},-10.4`, c.sheen, 0.5)).join("") + lineP(`M${f(-fx * 9 - 6)},-18 L${f(-fx * 9 + 4)},-9.5`, "#8a5a2a", 1.1);
  if (lia) s += lineP(`M${f(hx + 11)},-4 C${f(hx + 12)},1 ${f(hx + 12)},5 ${f(hx + 10.6)},5`, c.hair, 1) + lineP(`M${f(hx + 10)},-3 C${f(hx + 11)},2 ${f(hx + 10.5)},5 ${f(hx + 9.6)},6`, c.hair, 1);
  // ---- head shape: one ink pass, one skin, a crescent of shade on the screen-right edge (4.5 u at most, never right of an eye: always outside ex + 7.6)
  const dS = LIGHT > 0 ? 1 : -1, edge = dS > 0 ? hx + rx : hx - rx, wC = clamp(Math.abs(edge - (ex + dS * 7.6)), 0.5, 4.5);
  s += `<path d="${hd}" fill="${INK}" stroke="${INK}" stroke-width="${f(2 * LWS)}" stroke-linejoin="round"/>` + (jd ? `<path d="${jd}" fill="${INK}" stroke="${INK}" stroke-width="${f(2 * LWS)}" stroke-linejoin="round"/>` : "") + fillP(hd, c.skin) + (jd ? fillP(jd, c.skin) : "");
  { const id = uid("c"); s += `<clipPath id="${id}"><path d="${hd}"/>${jd ? `<path d="${jd}"/>` : ""}</clipPath><g clip-path="url(#${id})"><rect x="-40" y="-40" width="80" height="80" fill="${c.skinS}"/><path d="${hd}" transform="translate(${f(-dS * wC)},0)" fill="${c.skin}"/>${jd ? `<path d="${jd}" transform="translate(${f(-dS * wC)},0)" fill="${c.skin}"/>` : ""}</g>`; }
  s += EAR(c, fx);
  const face = [];
  if (!(who === "lia" && st.noFace)) {
    const ey = lola ? 1.9 : ben ? 2.0 : 2.3, ew = 2.6, iris = st.iris ?? c.iris, eo = { lid: ben ? 0.8 : sela ? 1.2 : lola ? 1.1 : 1.1, lash: sela, noFlick: ben };
    face.push(`<ellipse cx="${f(ex - 6.5)}" cy="${f(4 - (sela ? 0.8 * clamp(smile) : 0))}" rx="2.6" ry="1.5" fill="#e0705a" opacity="0.28"/><ellipse cx="${f(ex + 6.5)}" cy="${f(4 - (sela ? 0.8 * clamp(smile) : 0))}" rx="2.6" ry="1.5" fill="#e0705a" opacity="0.28"/>`);
    face.push(lineP(`M${f(ex + 0.6)},1 Q${f(ex + 2.4)},4.2 ${f(ex + 0.2)},4.9`, c.skinS, 0.8) + (fx < 0.2 ? lineP(`M${f(ex - 1.4)},5 Q${f(ex)},5.9 ${f(ex + 1.4)},5`, c.skinS, 0.8) : ""));
    // brows (inner ends move -brow*1.6 in y; fierce: outer ends up 0.6); Ben 1.3 u straight at y -5.6; Sela's frame-1 brows flat at st.browFlat
    const bi = -brow * 1.6, bo = brow < 0 ? brow * 0.6 : 0, bw = ben ? 1.3 : lola ? 0.6 : 0.8, bc = lola ? c.hairS : INK, bt = st.browFlat != null ? [st.browFlat, st.browFlat, st.browFlat] : ben ? [-5.6, -5.6, -5.6] : sela ? [-7, -9, -7.2] : [-6.5, -7.6, -6.8];
    face.push(lineP(`M${f(ex - 7)},${f(bt[0] + bo)} Q${f(ex - 4.5)},${f(bt[1] + (bi + bo) / 2)} ${f(ex - 2)},${f(bt[2] + bi)}`, bc, bw) + lineP(`M${f(ex + 2)},${f(bt[2] + bi)} Q${f(ex + 4.5)},${f(bt[1] + (bi + bo) / 2)} ${f(ex + 7)},${f(bt[0] + bo)}`, bc, bw));
    face.push(eyeT(ex - 4.4, -1.5, ew * (fx > 0.3 ? 0.85 : 1), ey, look, lookY, open, -1, iris, 0.45, eo) + eyeT(ex + 4.4, -1.5, ew, ey, look, lookY, open, 1, iris, 0.45, eo));
    if (sela) { face.push(circ(ex - 6.6, 3.4, 0.7, SELA.mark)); for (const d of [-1, 1]) [[2.4, -30], [3.0, 0], [2.2, 28]].forEach(([L, a]) => face.push(lineP(`M${f(ex + d * 7.2)},-1.6 l${f(d * Math.cos(a * Math.PI / 180) * L)},${f(Math.sin(a * Math.PI / 180) * L)}`, c.skinS, 0.5, `opacity="${f(0.4 + 0.6 * clamp(smile))}"`))); }
    if (lola) face.push(lineP(`M${f(ex + 6)},2 L${f(ex + 4.5)},7`, c.skinS, 0.7) + inkP(`M${f(ex + 7.4)},-1.8 l1.5,-0.6 M${f(ex + 7.4)},-1 l1.5,0.5`, 0.5));
    // mouth
    const mx = ex * 0.8, my = 8.3;
    let w = lola ? 2.8 : ben ? 3.6 : 3.2, m;
    if (sela) { w = lerp(3.2, 4.8, clamp(smile)); }
    if (st.mw) w = st.mw;
    if (talk > 0.12) m = talkMouth(mx, my, w, talk, "#5a1f30") + lineP(`M${f(mx - w)},${f(my)} Q${f(mx)},${f(my - 0.6)} ${f(mx + w)},${f(my)}`, c.lips, 0.7) + (st.teethBand ? fillP(`M${f(mx - w + 0.6)},${f(my + 0.3)} Q${f(mx)},${f(my - 0.2)} ${f(mx + w - 0.6)},${f(my + 0.3)} L${f(mx + w - 1)},${f(my + 0.3 + Math.min(st.teethBand, 1.4))} Q${f(mx)},${f(my + 0.2 + Math.min(st.teethBand, 1.4))} ${f(mx - w + 1)},${f(my + 0.3 + Math.min(st.teethBand, 1.4))} Z`, SELA.teeth) : "");
    else if (sela && smile > 0.7) m = smileMouth(mx, my, w, smile, true, { band: st.teethBand ? st.teethBand / 2 : 1.6 });
    else if (sela && smile > 0.05) m = smileMouth(mx, my, w, smile, false);
    else m = lineP(`M${f(mx - w)},${f(my)} Q${f(mx)},${f(my + smile * 2.2)} ${f(mx + w)},${f(my - 0.2)}`, c.lips, 0.8);
    face.push(m);
  }
  s += `<clipPath id="${hid}"><path d="${hd}"/>${jd ? `<path d="${jd}"/>` : ""}</clipPath><g clip-path="url(#${hid})">${face.join("")}</g>`;
  if (!ben) s += inkP(hd, 1);
  // ---- hair in front: a hairline of its own per person, 2 sheen strokes along the comb
  if (lia) {
    const e = scallops([hx + 9.6, -5], [hx + 5, -10.5], [hx - 3, -10.5]);
    s += fillP(`M${f(hx - 11.7)},-2 C${f(hx - 13)},-24 ${f(hx + 13)},-24 ${f(hx + 11.7)},-2 L${f(hx + 9.6)},-5 ${e}Q${f(hx - 8.5)},-9.5 ${f(hx - 11.7)},-2 Z`, c.hair, `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`) + SHEEN2(hx, c);
  }
  if (ben) {
    let spikes = ""; for (let i = 0; i < 5; i++) { const x = hx + 3.5 + i * 1.9, y = -17.4 + i * 1.5; spikes += `L${f(x + 1)},${f(y - 2.2)} L${f(x + 1.9)},${f(y + 0.2)} `; }
    s += fillP(`M${f(hx - 11.5)},-5 C${f(hx - 13)},-14 ${f(hx - 8)},-19.5 ${f(hx + 2)},-19.6 ${spikes}L${f(hx + 11.4)},-8 L${f(hx + 10.6)},-3.5 Q${f(hx + 3)},-10.5 ${f(hx - 4)},-10.5 Q${f(hx - 9)},-9.5 ${f(hx - 11.5)},-5 Z`, c.hair, `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`) + SHEEN2(hx - 1, c);
  }
  if (lola) {
    s += fillP(`M${f(hx - 11.7)},-2 C${f(hx - 13)},-20 ${f(hx + 13)},-20 ${f(hx + 11.7)},-2 L${f(hx + 10)},-4 Q${f(hx + 6)},-9.5 ${f(hx)},-11.5 Q${f(hx - 6)},-9.5 ${f(hx - 10)},-4 Z`, c.hair, `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`);
    for (let i = 0; i < 5; i++) s += lineP(`M${f(hx - 7 + i * 3.4)},-9.6 Q${f(hx - 9 + i * 3.4)},-14 ${f(hx - 12 + i * 3.2 - fx * 2)},-17`, c.sheen, 0.55);
  }
  if (sela) {
    s += fillP(`M${f(hx - 11.9)},-2 C${f(hx - 13)},-23 ${f(hx + 13)},-23 ${f(hx + 11.9)},-2 L${f(hx + 10.6)},-3 Q${f(hx + 8.5)},-7.5 ${f(hx + 6)},-8.5 Q${f(hx + 3)},-10 ${f(hx)},-11 Q${f(hx - 3)},-10 ${f(hx - 6)},-8.5 Q${f(hx - 8.5)},-7.5 ${f(hx - 10.6)},-3 Z`, c.hair, `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`) + SHEEN2(hx, c);
    // hibiscus clip above the near ear, gold stud
    let fl = ""; for (let i = 0; i < 5; i++) { const a = i * 72 * Math.PI / 180; fl += circ(-7 + Math.sin(a) * 1.6, -9 - Math.cos(a) * 1.6, 1.4, st.clip ?? SELA.clip, `stroke="${INK}" stroke-width="0.3"`); }
    if (fx > 0.05) s += `<g transform="rotate(${f(st.clipRot || 0)} -7 -9)">${fl}${circ(-7, -9, 0.6, SELA.clipC)}</g>`;
    if (fx > 0.3) s += circ(-9.8, 4.6, 0.6, SELA.clipC);
  }
  return s;
}
export function headBackSvg(who, st = {}) {
  const c = PEOPLE[who], rx = c.rx, ry = c.ry, d = headPath(0, 0, rx + 0.3, ry + 0.3, 0, c.chin);
  let s = `<path d="M-11.2,-2 Q-12,-4 -12.4,-0.5 Q-12,4 -10.5,3" fill="${c.skin}"/>`;
  s += form(d, c.hair, mix(c.hair, "#000000", 0.35), { sw: 1 });
  s += lineP("M-6,-14 Q-2,-15.6 1,-14.2", c.sheen, 0.6) + lineP("M2,-15.6 Q4,-15.4 5.6,-14", c.sheen, 0.6);
  if (who === "sela") s += circ(0, 3, 5, c.hair, `stroke="${INK}" stroke-width="0.9"`) + lineP("M-2.4,1 Q0,-0.6 2.6,0.6", c.sheen, 0.8);
  if (who === "lola") s += circ(0, -14, 5.5, c.hair, `stroke="${INK}" stroke-width="0.9"`) + lineP("M-7,-19 L5,-10", "#8a5a2a", 1.1);
  if (who === "lia") s += lineP("M-9,6 Q-11,12 -8,14", c.hair, 1);
  return s;
}

// ------------------------------------------------------------------ arms: ARM(S, E, W, pose) of the spec, two-bone solved (o.exact + o.E: the elbow is used as given)
function ik(S, W, lu, lf, hint) {
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
  const maxd = lu + lf - 0.02;
  if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  const a = (lu * lu - lf * lf + d * d) / (2 * d), h = Math.sqrt(Math.max(0, lu * lu - a * a)), ux = dx / d, uy = dy / d;
  const mx = S[0] + ux * a, my = S[1] + uy * a, nx = -uy, ny = ux;
  let side = ny >= 0 ? 1 : -1;                                   // default: the elbow hangs low
  if (hint) side = ((hint[0] - S[0]) * nx + (hint[1] - S[1]) * ny) >= 0 ? 1 : -1;
  return { E: [mx + nx * h * side, my + ny * h * side], W: [S[0] + dx, S[1] + dy] };
}
// upper arm + forearm = ONE tapered outline (8.2 u at the shoulder, 6.6 at the elbow, 6.1 at the wrist, scaled by uw / 8.2), ink 1.0 u on the outside of the pair only,
// 2 crease strokes inside the bend, the top 5 u under the garment (cap / sleeve), the hand clipped at the wrist so its outline continues the forearm's
export function ARM(S, Wt, o) {
  const skin = o.skin, pose = o.pose ?? "open", r = o.exact && o.E ? { E: o.E, W: Wt } : ik(S, Wt, o.lu, o.lf, o.hint), E = r.E, W = r.W;
  const uw = o.uw, w0 = uw, w1 = uw * 0.805, w2 = uw * 0.744, bump = o.bump ?? 0, dirS = nrm([E[0] - S[0], E[1] - S[1]]);
  const P = [S, lerp2(S, E, 0.25), lerp2(S, E, 0.6), E, lerp2(E, W, 0.5), W];
  const parts = [{ pts: taperPoly(P, [w0, w0 + bump, (w0 + w1) / 2, w1, (w1 + w2) / 2, w2], { n: 6 }), fill: skin, shade: o.shade, frac: 0.38 }];
  const out = nrm([E[0] - (S[0] + W[0]) / 2, E[1] - (S[1] + W[1]) / 2]), a0 = [E[0] - out[0] * (w1 / 2 - 0.2), E[1] - out[1] * (w1 / 2 - 0.2)], toS = nrm([S[0] - E[0], S[1] - E[1]]), toW = nrm([W[0] - E[0], W[1] - E[1]]);
  parts[0].deco = [toS, toW].map((v) => lineP(lineD([[a0[0] + v[0] * 1.2, a0[1] + v[1] * 1.2], [a0[0] + v[0] * 1.2 + out[0] * 2.5, a0[1] + v[1] * 1.2 + out[1] * 2.5]]), o.shade, 0.6)).join("");
  let seam = "";
  if (o.sleeve === "lola") { const tipE = [E[0] + toW[0] * 4, E[1] + toW[1] * 4]; parts.push({ pts: taperPoly([S, lerp2(S, E, 0.5), E, tipE], [w0 + 0.5, (w0 + w1) / 2 + 0.5, w1 + 0.5, w1 + 0.5], { n: 6 }), fill: o.col, shade: o.colS, frac: 0.38 }); seam = lineP(lineD([[tipE[0] - toW[1] * 3.6, tipE[1] + toW[0] * 3.6], [tipE[0] + toW[1] * 3.6, tipE[1] - toW[0] * 3.6]]), o.colS, 0.6); }
  else if (o.sleeve === "puff") { const c0 = [S[0] + dirS[0] * 4, S[1] + dirS[1] * 4]; parts.push({ pts: ellipsePoly(c0, 6.4, w0 / 2 + 1.5, Math.atan2(dirS[1], dirS[0]) * 180 / Math.PI, 18), fill: o.puff, shade: o.puffS, frac: 0.38 }); seam = lineP(lineD([[c0[0] + dirS[0] * 6.2 - dirS[1] * (w0 / 2 + 0.6), c0[1] + dirS[1] * 6.2 + dirS[0] * (w0 / 2 + 0.6)], [c0[0] + dirS[0] * 6.2 + dirS[1] * (w0 / 2 + 0.6), c0[1] + dirS[1] * 6.2 - dirS[0] * (w0 / 2 + 0.6)]]), o.puffS, 0.6); }
  else if (o.cap) { const c0 = [S[0] + dirS[0] * 2.4, S[1] + dirS[1] * 2.4]; parts.push({ pts: ellipsePoly(c0, 3.9, w0 / 2 + 0.8, Math.atan2(dirS[1], dirS[0]) * 180 / Math.PI, 16), fill: o.cap }); seam = lineP(lineD([[S[0] + dirS[0] * 5.6 - dirS[1] * (w0 / 2 - 0.4), S[1] + dirS[1] * 5.6 + dirS[0] * (w0 / 2 - 0.4)], [S[0] + dirS[0] * 5.6 + dirS[1] * (w0 / 2 - 0.4), S[1] + dirS[1] * 5.6 - dirS[0] * (w0 / 2 - 0.4)]]), o.capS ?? o.shade, 0.5); }
  let s = body(parts, { rim: false, ink: 2.0 }) + seam;
  // the hand (limbs.mjs 'simple' look), cut free of its forearm at the wrist
  let root = { x: E[0] * 5, y: E[1] * 5 };
  if (o.handAng != null) { const L = Math.hypot(W[0] - E[0], W[1] - E[1]) || 20, a = o.handAng * Math.PI / 180; root = { x: (W[0] - Math.sin(a) * L) * 5, y: (W[1] + Math.cos(a) * L) * 5 }; }
  if (o.hold) {   // SOL R1 FIX 7: a held prop (svg in u, origin = its grip centre) is drawn UNDER the fist with its centre exactly at the fist's bar centre (120 hand units beyond the wrist, as limbs.barAt); o.holdRot deg about that centre
    const lenA = Math.hypot(W[0] * 5 - root.x, W[1] * 5 - root.y) || 1, kf = clamp(o.hs ?? 0.18, 0.15, Math.max(0.15, lenA / 300)), dd = [(W[0] * 5 - root.x) / lenA, (W[1] * 5 - root.y) / lenA];
    s += `<g transform="translate(${f(W[0] + dd[0] * 120 * kf / 5)},${f(W[1] + dd[1] * 120 * kf / 5)}) rotate(${f(o.holdRot || 0)})">${o.hold}</g>`;
  }
  const ao = { root, hand: { x: W[0] * 5, y: W[1] * 5 }, scale: o.hs ?? 0.18, sleeve: skin, skin, pose, look: "simple", cuff: false };
  if (pose === "hold") ao.bar = { d: (o.bar?.d ?? 2.6) * 5, fill: o.bar?.fill ?? "#8a8794" };
  const ang = Math.atan2(W[0] - root.x / 5, -(W[1] - root.y / 5)) * 180 / Math.PI, cid = uid("hc");
  s += `<clipPath id="${cid}"><rect x="-40" y="-45" width="80" height="45.3" transform="translate(${f(W[0])},${f(W[1])}) rotate(${f(ang)})"/></clipPath><g clip-path="url(#${cid})"><g transform="scale(0.2)">${attachedArm(ao)}</g></g>`;
  if (o.white > 0.01) {   // MISSING 10: knuckle blanch. A paler copy of the same hand, shown only over the four knuckle spots (soft: a wide faint ring + a core), cut at the wrist like the hand
    const wk = clamp(o.white), kk = clamp(ao.scale, 0.15, Math.max(0.15, Math.hypot(W[0] * 5 - root.x, W[1] * 5 - root.y) / 300)), pale = attachedArm({ ...ao, skin: mix(skin, "#f4ece0", 0.7) });
    const tf = `translate(${f(W[0] * 5)},${f(W[1] * 5)}) rotate(${f(ang)}) scale(${f(kk)})`, dH = clamp((ao.bar?.d ?? 30) / kk, 18, 90), ky = pose === "hold" ? -120 - dH / 2 - 8 : -165;
    const ells = (m) => [-66, -22, 22, 66].map((fx) => `<ellipse transform="${tf}" cx="${fx}" cy="${f(ky)}" rx="${f(30 * m)}" ry="${f(26 * m)}"/>`).join(""), c1 = uid("wk"), c2 = uid("wk");
    s += `<g clip-path="url(#${cid})"><g transform="scale(0.2)"><clipPath id="${c1}">${ells(1.45)}</clipPath><clipPath id="${c2}">${ells(1)}</clipPath><g clip-path="url(#${c1})" opacity="${f(0.45 * wk)}">${pale}</g><g clip-path="url(#${c2})" opacity="${f(0.92 * wk)}">${pale}</g></g></g>`;
  }
  if (o.bandage) {
    const bc = "#f4efe6", bs = "#cfc8ba", u = 1 / 0.036, palm = "M-96,60 L-92,-130 Q0,-166 92,-130 L96,60 Z";
    let b = `<g transform="translate(${f(W[0])},${f(W[1])}) rotate(${f(ang)}) scale(0.036)">`;
    b += form(palm, bc, bs, { sw: 0.8 * u }) + clipTo(palm, [[-96, 10, 96, -50], [-96, -40, 96, -100], [-96, -90, 96, -140]].map(([x0, y0, x1, y1]) => lineP(`M${x0},${y0} L${x1},${y1}`, bs, 0.6 * u)).join(""));
    b += `<ellipse cx="0" cy="-70" rx="${f(1.9 * u)}" ry="${f(1.5 * u)}" fill="#c9785f" opacity="0.6"/>`;   // one soft blot
    b += circ(0, 52, 15, bc, `stroke="${INK}" stroke-width="${0.6 * u}"`) + [["M-4,60 L-34,125"], ["M4,60 L32,128"]].map(([d]) => lineP(d, INK, 0.5 * u + 12) + lineP(d, bc, 0.5 * u)).join("") + "</g>";
    s += b;
  }
  return { svg: s, E, W };
}
const armOpts = (c, extra = {}) => ({ skin: c.skin, shade: c.skinS, lu: c.lu, lf: c.lf, uw: c.uw, ...extra });

// ------------------------------------------------------------------ legs and feet (thigh + shin = ONE outline: 9.5 hip -> 7.0 knee -> 5.0 ankle, calf +0.8 u at 30 % of the shin; feet 15 u long)
function foot(x, y0, view, band, c, lift = 0, out = 0) {
  let d;
  if (view === "f" || view === "b") d = `M${f(x - 4.4)},${f(y0)} Q${f(x - 5)},${f(y0 - 4.5)} ${f(x)},${f(y0 - 4.8)} Q${f(x + 5)},${f(y0 - 4.5)} ${f(x + 4.4)},${f(y0)} Z`;
  else d = `M${f(x - 3)},${f(y0 - 4.5)} Q${f(x + 4)},${f(y0 - 5)} ${f(x + 9)},${f(y0 - 2.8)} Q${f(x + 12)},${f(y0 - 1)} ${f(x + 9.5)},${f(y0)} L${f(x - 3)},${f(y0)} Q${f(x - 5)},${f(y0 - 1.5)} ${f(x - 3)},${f(y0 - 4.5)} Z`;
  const bandD = view === "f" || view === "b" ? `M${f(x - 4.4)},${f(y0 - 4)} L${f(x + 4.4)},${f(y0 - 4)} L${f(x + 4.4)},${f(y0 - 2)} L${f(x - 4.4)},${f(y0 - 2)} Z` : `M${f(x + 3)},${f(y0 - 6)} L${f(x + 7)},${f(y0 - 6)} L${f(x + 7)},${f(y0 + 1)} L${f(x + 3)},${f(y0 + 1)} Z`;
  let s = form(d, band?.skin ?? c.skin, c.skinS, { sw: 1 });
  if (band?.col) s = form(d, c.skin, c.skinS, { noInk: true }) + clipTo(d, fillP(bandD, band.col)) + inkP(d, 1);
  if (band?.full) s = form(d, band.col, null, { sw: 1 });
  if (lift) s = `<g transform="rotate(${f(Math.atan(lift / 13) * 180 / Math.PI)} ${f(x + 10)} ${f(y0)})">${s}</g>`;
  if (out) s = view === "f" || view === "b" ? `<g transform="rotate(${f(out)} ${f(x)} ${f(y0 - 2)})">${s}</g>` : `<g transform="translate(${f(x - 3)},0) scale(${f(Math.cos(Math.abs(out) * Math.PI / 180))},1) translate(${f(-(x - 3))},0)">${s}</g>`;
  return s;
}
function legs(c, st, view, band, o = {}) {
  const w = st.weight ?? 0.6, aw = Math.abs(w), seat = st.seat, heel = st.heel || 0; let hy = c.hipY, ky = c.kneeY;
  let J, outN = 0, outF = 0;
  if (st.legsJ) J = st.legsJ;
  else if (seat) J = { n: [seat.hip, seat.knN, seat.anN], f: [seat.hip, seat.knF, seat.anF] };
  else {
    const hx = c.hipX, ax = c.ankX, hl = heel * 0.9;
    hy = c.hipY - hl; ky = c.kneeY - hl * 0.5;
    const shift = (w > 0 ? -6.67 : 6.67) * aw, bend = 8.33 * aw;
    const nBend = w > 0 ? 0 : bend, fBend = w > 0 ? bend : 0;
    if (view === "s") J = { n: [[-0.5 + shift, hy], [0.5 + nBend, ky], [0, -5 - heel]], f: [[0.8 + shift, hy], [2 + fBend, ky], [3, -5 - heel]] };
    else if (view === "q") J = { n: [[-hx + shift, hy], [-6 + nBend + shift * 0.3, ky], [-ax, -5 - heel]], f: [[hx + shift, hy], [5 + fBend + shift * 0.3, ky], [ax - 1, -5 - heel]] };
    else J = { n: [[-hx + shift, hy], [-hx - 0.5 + nBend * 0.3, ky], [-hx - 1, -5 - heel]], f: [[hx + shift, hy], [hx + 0.5 - fBend * 0.3, ky], [hx + 1, -5 - heel]] };
    if (view === "f" || view === "b") { outN = -12; outF = 12; }
    if (w > 0.05) { if (view === "f" || view === "b") outF = 20; else outF = 20; } else if (w < -0.05) { if (view === "f" || view === "b") outN = -20; else outN = 20; }
  }
  const calf = c.calf ?? 0.8;
  const leg = (j) => { const P = [j[0], lerp2(j[0], j[1], 0.5), j[1], lerp2(j[1], j[2], 0.3), j[2]], K = j[1], out = nrm([K[0] - (j[0][0] + j[2][0]) / 2, K[1] - (j[0][1] + j[2][1]) / 2]), a0 = [K[0] - out[0] * 2.8, K[1] - out[1] * 2.8], tH = nrm([j[0][0] - K[0], j[0][1] - K[1]]), tA = nrm([j[2][0] - K[0], j[2][1] - K[1]]);
    const part = { pts: taperPoly(P, [9.5, 8.2, 7.0, 6.0 + calf, 5.0], { n: 6 }), fill: c.skin, shade: c.skinS, frac: 0.38 };
    part.deco = [tH, tA].map((v) => lineP(lineD([[a0[0] + v[0] * 1.2, a0[1] + v[1] * 1.2], [a0[0] + v[0] * 1.2 + out[0] * 2.5, a0[1] + v[1] * 1.2 + out[1] * 2.5]]), c.skinS, 0.6)).join("");
    return body([part], { rim: false, ink: 2.0 }); };
  const ft = (j, out) => foot(j[2][0], j[2][1] + 5 + heel, view, band, c, heel, out);
  return { far: leg(J.f) + ft(J.f, outF), near: leg(J.n) + ft(J.n, outN), J };
}

// ------------------------------------------------------------------ MISSING 5 and 6: leg cycles (legsJ for person(); build on the leg drawing above, nothing new drawn)
// walkLegs(phase, view = "q", o = {}) -> legsJ { n, f, vel, kz }. phase 0..1 = one full cycle (two steps), wraps; the near leg heel-strikes at 0, the far leg at 0.5.
//   view "q" / "s" (facing screen-RIGHT, like person()) | "b" (walking away) | "f" (toward the camera). Call person(..., { weight: 0, legsJ }).
//   o { who "sela" (leg lengths), stride D = 40 u * hipY/84 (the stance foot travels D under the hip), stance 0.6 (share of the cycle a foot is down), lift 8 (u, swing clearance), depth 0.12 (b/f: screen y per u of forward travel), knee 7 (u: the knee stands at most this far in front of the hip-ankle line) }.
//   PLANTED: in stance the ankle stays at y -5 and moves back under the hip at D / stance per cycle; move the figure root FORWARD by J.vel * phase (u; screen x in q/s,
//   in b/f the root goes up (b) / down (f) the screen by J.vel * depth * phase and its scale follows your camera) and the foot does not slide. The foot is never turned (flat in swing).
export function walkLegs(phase, view = "q", o = {}) {
  const c = PEOPLE[o.who ?? "sela"], D = o.stride ?? 40 * (-c.hipY) / 84, B = o.stance ?? 0.6, H = o.lift ?? 8, kz = o.depth ?? 0.12, kmax = o.knee ?? 7, L1 = (c.kneeY - c.hipY) * 1.04, L2 = (-5 - c.kneeY) * 1.04;
  const ph = ((phase % 1) + 1) % 1, hx = c.hipX, side = view === "b" || view === "f", dir = view === "f" ? -1 : 1;
  const lat = view === "s" ? { n: [-0.5, 0.5, 0], f: [0.8, 2, 3] } : side ? { n: [-hx, -hx - 0.5, -hx - 1], f: [hx, hx + 0.5, hx + 1] } : { n: [-hx, -6, -c.ankX], f: [hx, 5, c.ankX - 1] };
  const leg = (off, L) => {
    const p = (ph - off + 1) % 1; let x, lift = 0;
    if (p < B) x = D / 2 - D * p / B;                                                      // stance: the foot goes back under the hip at the body's speed
    else { const s = (p - B) / (1 - B); x = -D / 2 + D * s * s * (3 - 2 * s); lift = H * Math.sin(Math.PI * s); }   // swing: forward, lifted
    const A = [x, -5 - lift], hip = [0, c.hipY], E = ik(hip, A, L1, L2, [x + 100, (c.hipY + A[1]) / 2]).E, M = [(hip[0] + A[0]) / 2, (hip[1] + A[1]) / 2], dE = Math.hypot(E[0] - M[0], E[1] - M[1]) || 1e-6, kk = Math.min(1, kmax / dE), K = [M[0] + (E[0] - M[0]) * kk, M[1] + (E[1] - M[1]) * kk];   // knee forward of the hip-ankle chord, at most kmax (the shin / thigh shorten a little instead of the knee poking out of a skirt)
    const sc = (q, i) => side ? [L[i], q[1] - dir * q[0] * kz] : [L[i] + q[0], q[1]];
    return [sc(hip, 0), sc(K, 1), sc(A, 2)];
  };
  return { n: leg(0, lat.n), f: leg(0.5, lat.f), vel: D / B, kz };
}
// climbLegs(u, o = {}) -> legsJ { n, f, rise, rung }: ONE ladder step (rung n -> n+1), u 0..1, the castD pose at u 0: near foot on the upper rung (ankle -20), far foot on the lower (ankle -5).
//   The far foot (alt 0) lifts two rungs (30 u) over u 0.1-0.9 and ends where the near one was; the near foot is pinned to its rung. o { alt 0 (1 = the near foot moves; use it
//   for the next step: the end pose of alt 0 is the start pose of alt 1 with the roles swapped), rise (0..1, how far the root has climbed; default smoothstep(u): raise the figure root by
//   J.rise * J.rung u = 15 u = the porch ladder's 0.15 m, and the pinned foot stays on its rung), rung 15 }. Feet flat; both soles on a rung at u 0 and u 1.
export function climbLegs(u, o = {}) {
  const uu = clamp(u, 0, 1), ss = (v) => v * v * (3 - 2 * v), rung = o.rung ?? 15, rise = o.rise ?? ss(uu), alt = o.alt ? 1 : 0;
  const s = clamp((uu - 0.1) / 0.8, 0, 1), hw = 2 * rung * ss(s), R = rung * rise, bulge = Math.sin(Math.PI * s);
  const pose = (sg, up, bul) => { const p = clamp(up / rung, 0, 1); return [[sg * 7, -84], [lerp(5, 10, p) + 8 * bul, lerp(-44, -52, p) - 8 * bul], [lerp(5, 6, p), -5 - up]]; };   // sg -1 near, +1 far
  const mv = pose(alt ? -1 : 1, hw - R, bulge), st = pose(alt ? 1 : -1, rung - R, 0);
  return alt ? { n: mv, f: st, rise, rung } : { n: st, f: mv, rise, rung };
}

// ------------------------------------------------------------------ garments
const clipRect = (inner, x0, y0, x1, y1) => { const id = uid("r"); return `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const hemD = (xa, xb, y, k = 3) => { let s = ""; for (let i = 0; i < k; i++) { const x0 = xa + (xb - xa) * i / k, x1 = xa + (xb - xa) * (i + 1) / k; s += `Q${f((x0 + x1) / 2)},${f(y + 2)} ${f(x1)},${f(y)} `; } return s; };
// a flower grid clipped to a garment path. draw(x, y, i) -> svg of one flower
function flowerGrid(d, g, y0, y1, x0, x1, draw, off) {
  let s = "", i = 0;
  for (let r = 0, y = y0; y < y1; y += g, r++) for (let x = x0 + (r % 2 ? (off ?? g / 2) : 0); x < x1; x += g, i++) s += draw(x, y, i);
  return clipTo(d, s);
}
const liaFlower = (b, cxB) => (x, y, i) => {
  x += (hash(i) - 0.5) * 2; y += (hash(i + 500) - 0.5) * 2;
  const dx = x - cxB, dy = y + 98, d = Math.hypot(dx, dy);
  if (d < 16 && d > 0.01) { const k = 0.12 * (1 - d / 16) ** 2; x += dx * k; y += dy * k; }   // 12 % * (1 - d/16)^2 of its distance, away from the belly centre
  let s = ""; for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; s += circ(x + Math.sin(a) * 1.1, y - Math.cos(a) * 1.1, 0.75, LIA.petal); }
  return s + circ(x, y, 0.6, LIA.centre);
};
export const ap = (b) => 14 + 12 * b;   // belly apex x (3/4): 26 at 1, 17 at 0.25
function liaDress(view, b) {
  const a = ap(b), cx = (a - 4) / 0.75, hwb = 12.5 + 4 * b;
  let d, R, L, top, pipe;
  if (view === "q") {
    d = `M-12.5,-135 Q-6,-131 -3,-134 L6,-135 Q9,-133 10,-134 C14,-124 14,-116 16,-112 C${f(cx)},-110 ${f(cx)},-88 16,-78 L20,-34 ${hemD(20, -19, -34)}L-15,-80 Q-12,-100 -13,-120 Z`;
    pipe = "M-12.5,-135 Q-6,-131 -3,-134 L6,-135 Q9,-133 10,-134 M-13,-120 Q-12,-128 -12.5,-135";
  } else {
    if (view === "f") { R = [[12.5, -135], [13, -122], [13.4, -112], [hwb, -98], [hwb - 2, -87], [15, -78], [19.5, -34]]; top = "Q0,-129"; }
    else if (view === "s") { R = [[7, -135], [9.5, -122], [13, -112], [a + 2, -98], [18, -84], [17, -78], [19, -34]]; L = [[-7, -135], [-8.5, -120], [-8, -108], [-6, -96], [-8, -84], [-9, -70], [-15, -34]]; top = "Q0,-130"; }
    else { R = [[12, -135], [13, -120], [13, -108], [15, -98], [14.5, -86], [15.5, -64], [19.5, -34]]; top = "Q0,-132"; }
    L = L ?? R.map(([x, y]) => [-x, y]);
    d = `M${pt(L[0])} ${top} ${pt(R[0])} ${curve(R)}${hemD(R[6][0], L[6][0], -34)}${curve([...L].reverse())}Z`;
    pipe = `M${pt(L[0])} ${top} ${pt(R[0])}`;
  }
  return { d, pipe, a, hwb };
}
function liaTorso(view, st) {
  const b = st.belly ?? 1, { d, pipe, a, hwb } = liaDress(view, b), L = LIA;
  let s;
  if (view === "q") {
    const id = uid("c");
    s = fillP(d, L.duster) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="M-25,-140 L-8,-140 L-14,-36 L-25,-36 Z" fill="${L.dusterS}"/>${lineP(`M10,-84 Q${f(a - 4)},-80 17,-78`, L.dusterS, 3)}</g>`;
  } else s = form(d, L.duster, L.dusterS, { noInk: true });
  s += flowerGrid(d, 7, -138, -30, -24, 32, liaFlower(b, view === "q" ? 16 : 0), 3.5);
  if (view === "f") {   // the belly: an embossed dome (centre (0,-98), rx 15, ry 14 at belly 1)
    const rx = hwb - 1.5, ry = 11 + 3 * b, hid = uid("c"), arc = (r0, r1) => { const p = (deg) => [rx * Math.cos(deg * Math.PI / 180), -98 + ry * Math.sin(deg * Math.PI / 180)]; return `M${pt(p(r0))} A${f(rx)},${f(ry)} 0 0 1 ${pt(p(r1))}`; };
    s += `<clipPath id="${hid}"><path d="${d}"/></clipPath><g clip-path="url(#${hid})">${lineP(`M${f(-rx + 1)},-90 Q0,${f(-98 + ry + 2)} ${f(rx - 1)},-90`, L.dusterS, 3)}</g>`;
    s += inkP(`M${f(-rx)},-98 A${f(rx)},${f(ry)} 0 0 0 ${f(rx)},-98`, 0.5, `opacity="0.5"`) + lineP(arc(200, 290), L.hi, 1.2);
  }
  s += lineP(pipe, L.pipe, 0.9) + inkP(d, 1);
  return s;
}
// Ben's sando (v3): a sleeveless undershirt with a scooped neck and deep armholes over his bare shoulders. Skin first (the shoulder line from the
// neck over the deltoids), then the vest (straps 5 u, neck scoop to y -125, armholes to y -118, concave side seams, a soft hem with 2 folds).
const BEN_Q = { q: [1, 0.7], f: [1, 1], s: [0.3, 0.3], b: [1, 1] };
const benMap = (d, view) => { const k = BEN_Q[view]; return mapPath(d, (x, y) => [x < 0 ? x * k[0] : x * k[1], y]); };
const BEN_SKIN = "M-6.4,-137 Q-13.5,-136.6 -19.6,-134 Q-24.4,-132.4 -24.6,-127.4 Q-23.6,-121.6 -17.6,-118 L-15,-100 L15,-100 L17.6,-118 Q23.6,-121.6 24.6,-127.4 Q24.4,-132.4 19.6,-134 Q13.5,-136.6 6.4,-137 Q0,-131.5 -6.4,-137 Z";
const BEN_VEST = "M-11.2,-135.8 L-6.2,-136.6 Q-4.2,-126.5 0,-125 Q4.2,-126.5 6.2,-136.6 L11.2,-135.8 Q11.2,-124.5 15.4,-118 Q13.6,-108 12.5,-100 Q12.2,-92 11.5,-86 Q6,-83 0,-85.5 Q-6,-83 -11.5,-86 Q-12.2,-92 -12.5,-100 Q-13.6,-108 -15.4,-118 Q-11.2,-124.5 -11.2,-135.8 Z";
// the near shoulder region (skin + strap + armhole) that hides the top of the near arm, so the arm comes out of the armhole (no cap, no disc)
const BEN_CUT = { q: "M-6.4,-137 Q-13.5,-136.6 -19.6,-134 Q-24.4,-132.4 -24.6,-127.4 Q-23.6,-121.6 -17.6,-118 L-8,-117 L-6,-128 Z", s: "M-7,-139 L5,-139 L6,-128 L4,-120.5 L-5,-120.5 L-7,-128 Z" };
export const benShoulderCut = (view) => view === "s" ? BEN_CUT.s : benMap(BEN_CUT.q, view);
function benTorso(view, st) {
  const B = BEN, c = PEOPLE.ben;
  let s = form(benMap(BEN_SKIN, view), c.skin, c.skinS);
  s += lineP(benMap("M-1.6,-130.6 Q-4,-132.4 -6.4,-132.8 M1.6,-130.6 Q4,-132.4 6.4,-132.8", view), c.skinS, 0.5) + lineP(benMap("M-20.6,-124.2 Q-19,-121 -16.8,-119.4 M20.6,-124.2 Q19,-121 16.8,-119.4", view), c.skinS, 0.5);
  const v = benMap(BEN_VEST, view);
  s += form(v, B.under, B.underS);
  s += clipTo(v, lineP(benMap("M-8,-122 Q-8.6,-106 -7.6,-88 M-2.6,-121 L-2.4,-87 M3,-121 L3.2,-87 M8.2,-121 Q8.8,-106 7.8,-88", view), B.underS, 0.35, `opacity="0.55"`));
  s += lineP(benMap("M-6.2,-136.6 Q-4.2,-126.5 0,-125 Q4.2,-126.5 6.2,-136.6 M-11.2,-135.8 Q-11.2,-124.5 -15.4,-118 M11.2,-135.8 Q11.2,-124.5 15.4,-118", view), B.underS, 0.9);   // bound edges
  return s + lineP(benMap("M-6,-90 q2.5,1.6 5,0.6 M3,-91 q2.5,1.4 5,0.2", view), B.underS, 0.5);
}
function benShorts(c, st, view, J) {
  const B = BEN; let s = "", seat = st.seat;
  const kk = { q: [1, 0.75], f: [1, 1], s: [0.4, 0.4], b: [1, 1] }[view];
  const tube = (j, outer) => {
    const hip = j[0], kn = j[1], tt = seat ? 0.74 : (hip[1] + 56) / (hip[1] - kn[1]), p = [lerp(hip[0], kn[0], tt), lerp(hip[1], kn[1], tt)], dir = nrm([kn[0] - hip[0], kn[1] - hip[1]]), nv = [-dir[1] * 5.75, dir[0] * 5.75];
    const e = seat ? p : [p[0] + dir[0] * 8, p[1] + dir[1] * 8], q = [[hip[0] + nv[0], hip[1] + nv[1]], [e[0] + nv[0], e[1] + nv[1]], [e[0] - nv[0], e[1] - nv[1]], [hip[0] - nv[0], hip[1] - nv[1]]];
    const g = form(polyD(q), B.shorts, B.shortsS, { sw: 1 }) + lineP(`M${f(hip[0] + outer * 4.4)},${f(hip[1] + 2)} L${f(p[0] + outer * 4.4)},${f(p[1])}`, B.stripe, 1.2);
    return seat ? g : clipRect(g, -80, -200, 80, -56);
  };
  s += tube(J.f, 1) + tube(J.n, -1);
  if (!seat) s += form(mapPath(`M-11.5,-87 Q0,-85 11.5,-87 L12,-79 Q0,-77 -12,-79 Z`, (x, y) => [x < 0 ? x * kk[0] : x * kk[1], y]), B.shorts, B.shortsS, { sw: 1 });
  return s;
}
function lolaTorso(view, st) {
  const C = LOLA, k = { q: [0.95, 0.7], f: [1, 1], s: [0.5, 0.5], b: [1, 1] }[view];
  const m = (d) => mapPath(d, (x, y) => [x < 0 ? x * k[0] : x * k[1], y]);
  const bl = m("M-13,-111 Q-7,-107 -2,-111 L2,-111 Q7,-107 13,-111 L14,-92 Q15,-78 14,-66 L-14,-66 Q-15,-78 -14,-92 Z");
  let s = form(bl, C.blouse, C.blouseS, { noInk: true });
  s += flowerGrid(bl, 6, -112, -64, -16, 16, (x, y, i) => circ(x, y, 0.6, C.dots), 3);
  s += inkP(bl, 1);
  const fx = view === "q" ? 0.75 : view === "s" ? 0.95 : 0;
  if (view !== "b") { s += lineP(`M${f(fx * 4)},-109 L${f(fx * 4)},-68`, C.blouseS, 0.5); for (let i = 0; i < 5; i++) s += circ(fx * 4, -106 + i * 8, 0.6, C.dots); }
  return s;
}
function lolaSkirt(view) {
  const C = LOLA, k = { q: [1, 0.85], f: [1, 1], s: [0.55, 0.55], b: [1, 1] }[view];
  const m = (d) => mapPath(d, (x, y) => [x < 0 ? x * k[0] : x * k[1], y]);
  const sk = m("M-12,-72 L12,-72 L14,-6 Q0,-3 -14,-6 Z"), band = m("M-13.8,-9 Q0,-6 13.8,-9 L14,-6 Q0,-3 -14,-6 Z");
  return form(sk, C.skirt, C.skirtS, { noInk: true }) + fillP(band, C.band) + lineP(m("M-5,-66 L-6.5,-10 M2,-68 L3,-10 M8,-66 L10,-10"), C.skirtS, 0.6).replace('stroke="' + C.skirtS, 'stroke="' + mix(C.skirt, "#000000", 0.35)) + inkP(sk, 1);
}
function selaPrint(d) { return flowerGrid(d, 9, -138, -76, -18, 18, (x, y, i) => { x += (hash(i + 7) - 0.5) * 2.5; y += (hash(i + 207) - 0.5) * 2.5; let s = ""; for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; s += circ(x + Math.sin(a) * 1.25, y - Math.cos(a) * 1.25, 0.95, SELA.print); } return s + circ(x, y, 0.5, SELA.pc); }, 4.5); }
function selaTorso(view) {
  const k = { q: [1, 0.75], f: [1, 1], s: [0.5, 0.5], b: [1, 1] }[view];
  const m = (d) => mapPath(d, (x, y) => [x < 0 ? x * k[0] : x * k[1], y]);
  const bl = m("M-13,-134 Q-9,-130 -6,-133 Q-3,-130.5 0,-133 Q3,-130.5 6,-133 Q9,-130 13,-134 L12.5,-120 Q12,-108 11,-100 Q11.5,-90 11.5,-80 L-11.5,-80 Q-11.5,-90 -11,-100 Q-12,-108 -12.5,-120 Z");
  return form(bl, SELA.blouse, SELA.blouseS, { noInk: true }) + selaPrint(bl) + inkP(bl, 1);
}
function selaSkirt(view) {
  const k = { q: [1, 0.85], f: [1, 1], s: [0.55, 0.55], b: [1, 1] }[view];
  const m = (d) => mapPath(d, (x, y) => [x < 0 ? x * k[0] : x * k[1], y]);
  const sk = m("M-12.5,-82 L12.5,-82 L18,-30 Q0,-27 -18,-30 Z");
  return form(sk, SELA.skirt, SELA.skirtS, { noInk: true }) + lineP(m("M-6,-78 L-9,-32 M1,-79 L2,-30 M8,-78 L12,-32"), mix(SELA.skirt, "#000000", 0.35), 0.6) + inkP(sk, 1);
}
function lolaRosary(view, st, t) {
  const fx = view === "q" ? 0.75 : view === "s" ? 0.95 : 0; if (view === "b") return "";
  const sw = (st.sway ?? 0.3) * 1.5 * Math.sin(2 * Math.PI * 0.9 * (t - 0.15)), bx = fx * 2.5, S0 = [[-3.4, -113], [3.4, -113]], bot = [bx + sw, -86];
  let s = "";
  for (let side = 0; side < 2; side++) for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11, a = S0[side], x = lerp(a[0] + fx, bot[0], u) + (side ? 1 : -1) * Math.sin(Math.PI * u) * 2.2, y = lerp(a[1], bot[1], u);
    s += circ(x, y, 0.8, LOLA.bead);
  }
  return s + fillP(`M${f(bot[0] - 0.6)},-86 h1.2 v1 h1.4 v1.2 h-1.4 v2 h-1.2 v-2 h-1.4 v-1.2 h1.4 Z`, LOLA.cross);
}
// the braid: 7 overlapping lozenges along start -> shoulder -> chest end, rounded, tapering 6.5 -> 4.5, tie, tuft
export function braid(path, st = {}, sway = 0) {
  const P = path, pos = (u) => { const n_ = P.length - 1, i = Math.min(n_ - 1, Math.floor(u * n_)), v = u * n_ - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
  let s = "";
  for (let i = 0; i < 7; i++) {
    const u = 0.1 + i * 0.13, p = pos(u), q = pos(Math.min(1, u + 0.02)), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, w = lerp(6.5, 4.5, i / 6);
    s += `<g transform="translate(${pt(p)}) rotate(${f(ang + (i % 2 ? 18 : -18))})">${fillP(`M-3,0 Q0,${f(-w)} 3,0 Q0,${f(w)} -3,0 Z`, "#17111f", `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`)}${lineP(`M-1.8,${f(-w * 0.2)} Q0,${f(-w * 0.4)} 1.8,${f(-w * 0.2)}`, "#3a2f55", 0.5)}</g>`;
  }
  const e = pos(0.97), tie = pos(0.9);
  s += circ(tie[0], tie[1], 1.5, LIA.centre, `stroke="${INK}" stroke-width="0.6"`);
  for (let k = -1; k <= 1; k++) s += lineP(`M${pt(e)} q${f(k * 1.4 + sway)},${f(3)} ${f(k * 2 + sway * 1.5)},${f(5)}`, "#17111f", 1);
  return s;
}

// ------------------------------------------------------------------ seats (spec sections 1 and 2; arm coords with armsAbs are final body coords)
export const SEAT_BENCH = { dy: 38, lean: -6, hip: [0, -46], knN: [24, -44], knF: [20, -45], anN: [22, -5], anF: [18, -5] };
export const SEAT_STOOL = { dy: 56, lean: 10, hip: [0, -28], knN: [22, -40], knF: [15, -41], anN: [20, -5], anF: [13, -5] };
export const SEAT_BED = { dy: 70, lean: 0, hip: [0, -14], knN: [34, -22], knF: [34, -20], anN: [68, -14], anF: [68, -12] };

// ------------------------------------------------------------------ the figure
export function person(who, st = {}) {
  const c = PEOPLE[who], turn = st.turn ?? 0.75, mir = turn < 0 || !!st.flip;
  const view = st.view ?? (Math.abs(turn) < 0.05 ? "f" : "q");
  const fxB = view === "f" || view === "b" ? 0 : view === "s" ? 0.95 : Math.abs(turn), fxH = st.headFx != null ? Math.abs(st.headFx) : fxB;
  const t = st.t || 0, seat = st.seat, w = st.weight ?? 0.6, aw = Math.abs(w);
  const bre = (st.breath || 0) * (0.5 + 0.5 * Math.sin(2 * Math.PI * t / 3.6));
  const sway = (st.sway ?? 0.3) * 1.5 * Math.sin(2 * Math.PI * 0.9 * (t - 0.12));
  LIGHT = mir ? -1 : 1;
  const heel = st.heel || 0, dxW = seat ? 0 : (w > 0 ? -6.67 : 6.67) * aw, dyU = seat ? seat.dy : -heel * 0.9;
  const lean = (st.lean ?? seat?.lean ?? 0) + (seat ? 0 : (w > 0 ? 5 : -5) * aw);
  const hipY = seat ? c.hipY : c.hipY - heel * 0.9;
  const band = who === "lia" ? { col: LIA.slip } : who === "sela" ? { col: SELA.slip } : who === "ben" ? { col: BEN.slip } : { col: LOLA.slip };
  const lg = legs(c, st, view, band, {});
  const sk = c.skin, sS = c.skinS;
  // ---- shoulders and arms (upper-body coords of the standing rig)
  const shX = { q: [c.shN, c.shF], f: [c.shN, -c.shN], s: [-1, 1.4], b: [c.shN, -c.shN] }[view], shY = c.shY;
  const SN = [shX[0], shY], SF = [shX[1], shY];
  const sub = seat && st.armsAbs ? [0, -seat.dy] : [0, 0];
  const restW = (S, side) => view === "s" ? [S[0] + 0.5, S[1] + c.lu + c.lf - 1] : side < 0 ? [S[0] + 5, S[1] + (c.lu + c.lf) * 0.985] : [S[0] + 1.2, S[1] + (c.lu + c.lf) * 0.995];   // near arm bent 15 deg, hand 4 u in front of the thigh; far arm 6 deg
  const armO = (side, a) => {
    const base = armOpts(c, { pose: a?.pose ?? "open", bar: a?.bar, bandage: a?.bandage, white: a?.white, hint: a?.E ? [a.E[0] + sub[0], a.E[1] + sub[1]] : [(side < 0 ? SN : SF)[0] + (side * 3), (side < 0 ? SN : SF)[1] + c.lu] });
    if (who === "sela") Object.assign(base, { sleeve: "puff", puff: SELA.blouse, puffS: SELA.blouseS });
    if (who === "lola") Object.assign(base, { sleeve: "lola", col: LOLA.blouse, colS: LOLA.blouseS });
    if (who === "lia") Object.assign(base, { cap: LIA.duster, capS: LIA.dusterS });
    if (who === "ben") Object.assign(base, { bump: 1.2 });
    if (a?.E && a.exact) Object.assign(base, { exact: true, E: [a.E[0] + sub[0], a.E[1] + sub[1]] });
    if (a?.handAng != null) base.handAng = a.handAng;
    if (a?.hold) Object.assign(base, { hold: a.hold, holdRot: (a.holdRot ?? 0) - lean });   // SOL R1 FIX 7: holdRot is in the final (unleaned, unmirrored) frame like midAbs
    return base;
  };
  const armOf = (side) => {
    const a = (side < 0 ? st.arms?.n : st.arms?.f) ?? null, S0 = side < 0 ? SN : SF, S = who === "ben" ? [S0[0], S0[1] + 3.5] : S0;   // Ben: the root sits 3.5 u lower so the arm's round top stays inside his bare shoulder
    const W = a?.W ? [a.W[0] + sub[0], a.W[1] + sub[1]] : restW(S, side);
    const arm = ARM(S, W, armO(side, a)).svg;
    if (who === "ben" && side < 0) { const id = uid("bc"); return `<clipPath id="${id}"><path clip-rule="evenodd" d="M-200,-400 H200 V200 H-200 Z ${benShoulderCut(view)}"/></clipPath><g clip-path="url(#${id})">${arm}</g>`; }
    return arm;
  };
  const nearArm = armOf(-1), farArm = armOf(1);
  // ---- torso (upper) and lower garments
  let upper = "", lower = "", under = "";
  const lapC = who === "lia" ? [LIA.duster, LIA.dusterS] : who === "sela" ? [SELA.skirt, SELA.skirtS] : who === "lola" ? [LOLA.skirt, LOLA.skirtS] : null;
  if (who === "lia") { const full = liaTorso(view, st); upper = clipRect(full, -60, -200, 60, hipY + 8); lower = seat ? "" : clipRect(full, -60, hipY - 8, 60, 10); }
  if (who === "ben") { upper = benTorso(view, st); under = benShorts(c, st, view, lg.J); }
  if (who === "lola") { upper = lolaTorso(view, st) + lolaRosary(view, st, t); lower = seat ? "" : lolaSkirt(view); }
  if (who === "sela") { upper = selaTorso(view); lower = seat ? "" : selaSkirt(view); }
  let lap = "";
  if (seat && lapC) {
    const J = seat, d = `M${f(J.hip[0] - 8)},${f(J.hip[1] - 12)} Q${f(J.hip[0] + 12)},${f(J.hip[1] - 18)} ${f(J.knN[0] + 4)},${f(J.knN[1] - 6)} L${f(J.knN[0] + 5)},${f(J.knN[1] + 22)} Q${f(J.knN[0] - 4)},${f(J.knN[1] + 24)} ${f(J.knN[0] - 12)},${f(J.knN[1] + 22)} L${f(J.hip[0] - 4)},${f(J.hip[1] + 5)} Z`;
    lap = form(d, lapC[0], lapC[1]) + lineP(`M${f(J.knN[0] - 4)},${f(J.knN[1] - 2)} L${f(J.knN[0] - 6)},${f(J.knN[1] + 20)}`, lapC[1], 0.6);
  }
  // ---- head, neck, braid
  const hc = [(st.headDx || 0), c.hc + (st.headDy || 0)], tilt = st.tilt || 0, C = [fxH * 1.5 * (view === "b" ? 0 : 1), c.collar - bre * 0.8];
  const neck = attachedNeck({ base: { x: C[0], y: C[1] }, head: { x: hc[0], y: hc[1] }, rot: tilt, scale: 1, jaw: 11, wTop: c.nT, wBot: c.nB, skin: sk, skinS: sS, lw: 1 }) + (who === "lola" ? lineP(`M${f(C[0] - 2.4)},${f(C[1] - 2.6)} q2.4,1 4.8,0 M${f(C[0] - 2.2)},${f(C[1] - 5)} q2.2,0.8 4.4,0` , sS, 0.4) : "");
  const hs = view === "b" && !st.headFace ? headBackSvg(who, st) : headSvg(who, { ...st, fx: fxH, t });
  const head = `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)})">${hs}</g>`;
  let br = "";
  if (who === "lia" && view !== "b") {
    const a = tilt * Math.PI / 180, ex = -9, ey = 3, st0 = [hc[0] + ex * Math.cos(a) - ey * Math.sin(a), hc[1] + ex * Math.sin(a) + ey * Math.cos(a)];
    br = braid(view === "s" ? [st0, [-6, -130], [-4, -116], [-3, -104]] : [st0, [-12.5, -128], [-12, -114], [-9, -104]], st, sway * 0.6);
  }
  if (who === "lia" && view === "b") br = braid([[-6, -148], [-9, -130], [-9, -116], [-8, -104]], st, sway * 0.6);
  // ---- assemble
  const tf = `translate(${f(dxW)},${f(dyU - bre * 0.8)}) rotate(${f(lean)} 0 ${f(hipY)})`;
  const chest = `scale(1,${+(1 + 0.015 * bre).toFixed(4)})`;   // 4 decimals (precheck 2 Dec: 2 decimals made the breath step 1.00/1.01/1.02 = a 3-4 px jump of the torso)
  const body = `<g transform="${tf}">${farArm}<g transform="translate(0,${f(1.5 * bre)}) ${chest}">${upper}</g>${st.mid || ""}${neck}${head}${br}${lap ? "" : ""}${nearArm}${st.front || ""}</g>`;
  let out = `${st.back || ""}${lg.far}${lg.near}${under}${lower}${lap}${st.midAbs || ""}${body}`;
  const g = c.g;
  LIGHT = 1;
  return `<g transform="${mir ? "scale(-1,1) " : ""}scale(${g})">${out}</g>`;
}

// ------------------------------------------------------------------ stand-in props (grey; the real props are Opus's)
const PG = { a: "#6b6585", b: "#8d87a6", c: "#4a4566", d: "#aaa4c2" };
const slab = (x0, y0, x1, y1, c = PG.a, s = PG.c) => form(`M${x0},${y0} L${x1},${y0} L${x1},${y1} L${x0},${y1} Z`, c, s, { sw: 0.8 });
export const bedProp = () => slab(-18, 0, 186, 9, PG.b, PG.a) + slab(-14, 9, -6, 22, PG.a) + slab(172, 9, 180, 22, PG.a);
export const stoolProp = () => slab(-14, -24, 17, -20, PG.b) + slab(-10, -20, -6, 0) + slab(9, -20, 13, 0);
export const benchProp = () => slab(-34, -40, 44, -35, PG.b) + slab(-30, -35, -25, 0) + slab(36, -35, 41, 0);
export const sillProp = (x0 = -70, x1 = 90, y = -88) => slab(x0, y, x1, y + 4, PG.b) + slab(x0, y + 4, x1, y + 8, PG.a);
export function ladderProp(x0 = -14, x1 = 34, top = -200, y0 = -20) { let s = slab(x0 - 2, top, x0 + 2, 0) + slab(x1 - 2, top, x1 + 2, 0); for (let y = y0; y > top; y -= 42) s += slab(x0, y - 1.5, x1, y + 1.5, PG.b); return s; }
export const pot = (cx, cy) => form(`M${f(cx - 11)},${f(cy - 7)} L${f(cx + 11)},${f(cy - 7)} Q${f(cx + 12)},${f(cy + 7)} ${f(cx + 5)},${f(cy + 8)} L${f(cx - 5)},${f(cy + 8)} Q${f(cx - 12)},${f(cy + 7)} ${f(cx - 11)},${f(cy - 7)} Z`, PG.b, PG.a, { sw: 0.9 }) + slab(cx - 12, cy - 9, cx + 12, cy - 7, PG.d);
export const bowl = (cx, cy, rot = 0, w = 15) => `<g transform="translate(${f(cx)},${f(cy)}) rotate(${f(rot)})">${form(`M${-w / 2},-3 L${w / 2},-3 Q${w / 2 - 1},${w / 3} 0,${w / 3} Q${-w / 2 + 1},${w / 3} ${-w / 2},-3 Z`, PG.b, PG.a, { sw: 0.9 })}${slab(-w / 2 - 0.5, -4, w / 2 + 0.5, -2.4, PG.d)}</g>`;
export function bolo(h, tip, rot = 0, pv = null) {   // handle end h, blade tip, optional rotation about pv; the blade's pale edge faces the target (down/forward)
  const dx = tip[0] - h[0], dy = tip[1] - h[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const body = `<g transform="translate(${f(h[0])},${f(h[1])}) rotate(${f(ang)})">${form(`M0,-1.3 L14,-1.3 L14,1.3 L0,1.3 Z`, "#5a4636", "#3a2c20", { sw: 0.7 })}${form(`M14,-2.2 L${f(L - 6)},-2.4 Q${f(L)},-1 ${f(L)},2.2 L14,2.2 Z`, PG.d, PG.b, { sw: 0.8 })}${lineP(`M15,2 L${f(L - 1)},2`, "#f1efff", 0.8)}</g>`;
  return rot && pv ? `<g transform="rotate(${f(rot)} ${f(pv[0])} ${f(pv[1])})">${body}</g>` : body;
}
export function garlicBraid(cx, cy, L = 32) {   // hangs from a nail at (cx, cy): a top loop and 5 bulbs down to cy + L
  let s = lineP(`M${f(cx)},${f(cy)} q-4,5 -1,9 q3,4 1,8`, "#d9cf9c", 1.2) + circ(cx, cy, 1, PG.c);
  for (let i = 0; i < 5; i++) s += circ(cx + (i % 2 ? 2.6 : -2.6), cy + 12 + i * (L - 14) / 4, 2.8, "#efe8d2", `stroke="${INK}" stroke-width="0.6"`);
  return s;
}

// ------------------------------------------------------------------ Lia in bed (origin: mattress top under the crown, x toward the feet)
export function lyingLia(st = {}) {
  const c = PEOPLE.lia, pose = st.pose ?? "back", t = st.t || 0, turn = st.headTurn || 0, br = (st.breath ?? 1) * 0.5 * (1 + Math.sin(2 * Math.PI * t / 4.8)), B = { c: "#e8553d", s: "#bf3d2c", stripe: "#f6dfae" };
  const pillowD = "M-8,0 Q-8,-9 0,-9 Q13,-6 28,-9 Q36,-9 36,0 Z";
  let s = bedProp();
  const pillowBack = form(pillowD, "#d8d2ea", "#b5aed0", { sw: 0.9 });
  const face = { open: st.open ?? 1, lookY: st.lookY ?? 0, brow: st.brow ?? 0, smile: st.smile ?? 0.1, blink: st.blink || 0, look: st.look, talk: st.talk || 0 };
  const hair = (cx, cy, rot, fx) => `<g transform="translate(${f(cx)},${f(cy)}) rotate(${rot})">${headSvg("lia", { ...face, fx })}</g>`;
  if (pose === "back") {
    s += pillowBack;
    s += attachedNeck({ base: { x: 33, y: -10 }, head: { x: 13, y: -11 }, rot: -72 + turn, scale: 1, jaw: 11, wTop: c.nT, wBot: c.nB, skin: c.skin, skinS: c.skinS, lw: 1 });
    s += hair(13, -11, -72 + turn, 0.75);
    s += clipRect(form(pillowD, "#d8d2ea", "#b5aed0", { sw: 0.9 }), -20, -3, 40, 4);   // head sunk 30 % into the pillow
    const top = (x) => { const P_ = [[39, -18], [46, -19], [56, -18], [66, -26], [76, -34], [84, -36], [92, -34], [100, -26], [108, -17], [118, -14], [130, -15], [150, -17], [166, -12]]; for (let i = 1; i < P_.length; i++) if (x <= P_[i][0]) return lerp(P_[i - 1][1], P_[i][1], (x - P_[i - 1][0]) / (P_[i][0] - P_[i - 1][0])); return -12; };
    const bd = `M38,-6 Q35,-13 39,-18 ${curve([[39, -18], [46, -19], [56, -18]])}C66,-20 70,-36 84,-36 C98,-36 102,-20 108,-17 ${curve([[108, -17], [118, -14], [130, -15]])}Q158,-20 166,-12 L172,4 L38,4 Z`;
    const blk0 = s.length;
    s += form(bd, B.c, B.s, { noInk: true });
    let st_ = ""; for (let i = 0; i < 11; i++) { const x = 42 + i * 12, y = top(x), dome = clamp(1 - Math.abs(x - 84) / 26), bot = 3 - 9 * dome; st_ += lineP(`M${x},${f(y)} Q${f(x + (x - 84) * 0.06)},${f((y + bot) / 2)} ${x},${f(bot)}`, B.stripe, 2.5); }
    s += clipTo(bd, st_ + [[126, -15, 132, -14, 129, -3], [98, -18, 105, -16, 101, -5], [58, -18, 63, -17, 59, -8]].map(([a, b, c2, d, e, g]) => fillP(`M${a},${b} L${c2},${d} L${e},${g} Z`, B.s, `opacity="0.9"`)).join("") + ellp(57, -17, 4, 2, B.s, `opacity="0.8"`));
    s += lineP("M56,-18 C66,-20 70,-36 84,-36", "#ff9a7a", 1) + lineP("M84,-36 C98,-36 102,-20 108,-17", "#8c2c20", 1.2) + inkP(bd, 1);
    if (st.breathVis) s = s.slice(0, blk0) + `<g transform="translate(0,${f(-st.breathVis * br * 1.6)}) scale(1,${f(1 + st.breathVis * br * 0.035)})">` + s.slice(blk0) + `</g>`;   // SOL R1 FIX 1: breathVis (0) makes the blanket (belly) rise and settle with st.breath (it did not move before); breathVis 1 = 1.6 u lift at the peak
    s += braid([[13, -1.5], [30, -6], [42, -16], [52, -19]], st, 0);
    const slide = st.slide ?? 1, es = ease(slide, "out"), W = st.handW ? st.handW : [lerp(66, 79.5, es), lerp(-14, -28.2, es)], grip = st.grip ?? 0;
    if (grip > 0.05) s += clipTo("M60,-34 L110,-34 L110,-10 L60,-10 Z", [0, 1, 2].map((i) => lineP(`M${f(72 + i * 5)},${f(-31 + i)} q3,3 6,6`, B.s, 0.7)).join(""));
    if (es > 0.98 && !st.handW) s += ellp(83, -27.2, 6, 0.8, "#bf3d2c");   // the hand turns at the wrist to lie along the dome (axis -15 deg); contact shadow 0.8 u
    s += ARM([42, -17], W, armOpts(c, { hint: [62, -4], exact: !st.handW || !!st.handE, E: st.handE ?? [lerp(58, 64, es), lerp(-6, -4, es)], pose: grip > 0.5 ? "grip" : "palm", handAng: st.handAng ?? (es > 0.98 && !st.handW ? 75 : undefined) })).svg;   // SOL R1 FIX 20: handE (exact elbow) and handAng pass through; unset = as before
  } else {
    s += pillowBack;
    const bd = `M36,0 Q36,-14 40,-24 Q44,-30 50,-29 Q60,-28 70,-23 Q86,-24 100,-31 Q110,-28 118,-24 Q124,-22 130,-20 Q142,-16 152,-12 Q166,-12 168,4 L94,4 Q80,6 66,4 L36,4 Z`;
    const hw = [ARM([40, -10], [16, -5], armOpts(c, { hint: [28, -26], pose: "palm", handAng: 300 })).svg];
    s += attachedNeck({ base: { x: 34, y: -12 }, head: { x: 14, y: -13 }, rot: -90 + turn, scale: 1, jaw: 11, wTop: c.nT, wBot: c.nB, skin: c.skin, skinS: c.skinS, lw: 1 });
    s += hw[0] + hair(14, -13, -90 + turn, 0.2) + clipRect(form(pillowD, "#d8d2ea", "#b5aed0", { sw: 0.9 }), -20, -2, 40, 4);
    s += form(bd, B.c, B.s, { noInk: true });
    s += clipTo(bd, Array.from({ length: 11 }, (_, i) => { const x = 46 + i * 11, bend = 9 * clamp(1 - Math.abs(x - 80) / 24); return lineP(`M${x},-34 Q${f(x + 2)},${f(-12 - bend)} ${x},3`, B.stripe, 2.5); }).join(""));
    const belly = `M63,-13 C63,-26 97,-26 97,-13 C97,-2 90,5 80,5 C70,5 63,-2 63,-13 Z`;   // the belly lies forward and sags 5 u over the mattress edge
    s += inkP("M64,-18 C68,-27 92,-27 96,-18", 0.8) + lineP("M65.5,-20.5 C70,-28 90,-28 94.5,-20.5", "#ff9a7a", 1) + inkP(bd, 1);   // no closed ellipse: a soft contour + a lit rim over the crest
    s += ARM([48, -28], [82, -22], armOpts(c, { exact: true, E: [66, -27], pose: "palm" })).svg;
    s += braid([[14, -2], [34, -8], [44, -20], [50, -24]], st, 0);
  }
  return s;
}

// ------------------------------------------------------------------ the newborn (origin = bundle centre, head end to the right)
export function newborn(st = {}) {
  const t = st.t || 0, bre = 1 + 0.02 * Math.sin(2 * Math.PI * t / 2.2), yawn = st.yawn || 0, fist = st.fist ?? 0, turn = st.turn ?? 0;
  const sw = "M-22,0 C-22,-11 -6,-12 8,-10 C18,-9 24,-5 24,0 C24,6 16,10 6,10 C-8,11 -22,9 -22,0 Z";
  const cloth = "#f8eed8", shade = "#e3d2b0", skin = "#d79a70";
  let s = `<g transform="scale(1,${+bre.toFixed(4)})">`;   // 4 decimals: the newborn breath was stepping 0.01
  s += form(sw, cloth, shade, { noInk: true });
  s += flowerGrid(sw, 8, -12, 12, -24, 26, (x, y, i) => { let r = ""; for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180; r += circ(x + Math.sin(a) * 1.3, y - Math.cos(a) * 1.3, 0.9, "#f2b33d"); } return r + circ(x, y, 0.55, "#e2483a"); }, 4);
  s += lineP("M-4,-11 L10,9 M2,-11 L-14,8", shade, 0.8) + fillP("M-22,0 C-22,5 -21,8 -18,9.2 L-14,6 L-17,2 Z", shade, `opacity="0.8"`) + inkP(sw, 0.9);
  s += `</g>`;
  s += `<g transform="rotate(${f(turn)} 15 -1)">`;
  s += lineP("M20.7,-5.8 A7.4,7.4 0 0 0 7.6,-1", shade, 1.6) + inkP("M20.7,-6.6 A8.2,8.2 0 0 0 6.9,-1", 0.7);
  s += circ(15, -1, 6.2, skin, `stroke="${INK}" stroke-width="0.8"`);
  s += ellp(11, 1.8, 1.6, 1.6, "#e0705a", `opacity="0.35"`) + ellp(19, 1.8, 1.6, 1.6, "#e0705a", `opacity="0.35"`);
  s += yawn > 0.3 ? inkP("M11.6,-2.6 L14.4,-1.8 M19,-2.6 L16.2,-1.8", 0.7) + circ(15.5, 3.3, 1.2, "#7a2a2a") : inkP("M12,-2 Q13,-3.2 14.2,-2 M16.4,-2 Q17.5,-3.2 18.6,-2", 0.6) + inkP("M14,3.4 Q15.2,4.4 16.4,3.4", 0.6);
  s += inkP("M15.3,0.2 l0.4,0.9", 0.6) + [0, 1, 2].map((i) => lineP(`M${f(13 + i * 2)},-6.8 q${f(0.4 + i * 0.4)},-1.4 ${f(1.2 + i * 0.3)},-2.2`, "#17111f", 0.7)).join("");
  s += `</g>`;
  s += circ(6 + fist * 0.4, -3, 2 - fist * 0.3, skin, `stroke="${INK}" stroke-width="0.7"`);
  return s;
}

// ------------------------------------------------------------------ the eye close-up, FULL FRAME 1080 x 1920 px: the almond box (900 x 520, centre of the iris (450,255)) is scaled x1.4 about the iris
// and the iris centre sits at (540,1000): iris r 238, pupil r = pupil px x 1.4, both corners 35 px outside the frame; Lola upside down in the pupil (light on dark)
export function eyeEcu(st = {}) {
  const { grow = 0, pupil = 70, drift = 0, twitch = 0, lola = true, blink = 0, night = false } = st, K = 1.4, F = (x, y) => [540 + (x - 450) * K, 1000 + (y - 255) * K];
  const almond = "M40,290 Q380,40 860,236 Q520,470 40,290 Z", upper = "M40,290 Q380,40 860,236", lower = `M40,290 Q520,${470 - 6 * twitch} 860,236`;
  const aid = uid("a"), iid = uid("i"), cx = 450 - 4.5 * drift, cy = 255 + 4 * drift, sk = SELA_SKIN;
  let s = fillP("M0,0 H1080 V1920 H0 Z", sk);
  // ---- skin: nose-bridge shade, blush, hair strands, brow, fold, laugh lines, beauty mark (final px)
  s += fillP("M0,830 L160,990 L0,1170 Z", "#a36a48", `opacity="0.55"`) + ellp(810, 1290, 260, 100, "#e0705a", `opacity="0.22"`);
  for (let i = 0; i < 5; i++) s += lineP(`M${1010 + i * 15},0 C${960 - i * 40},${170 + i * 20} ${1020 - i * 70},${340 + i * 20} ${930 - i * 90},${520 + i * 25}`, "#241620", 6);
  const brow = taperPoly([[120, 745], [330, 676], [560, 652], [800, 676], [1000, 728]], [34, 28, 20, 13, 8], { n: 8 });
  s += fillP(polyD(brow), "#241620");
  for (let i = 0; i < 12; i++) { const u = 0.06 + i * 0.077, k = Math.min(brow.length / 2 - 1, Math.floor(u * (brow.length / 2 - 1))), p = brow[brow.length - 1 - Math.min(brow.length - 1, k + 6)] ?? brow[0]; s += lineP(`M${f(p[0])},${f(p[1])} l${f(2 - hash(i) * 4)},${f(9 + 4 * hash(i + 20))}`, "#241620", 3); }
  s += lineP("M280,1200 Q560,1235 800,1170", "#b0764e", 5);
  // modelling so the flat skin stays under a quarter of the frame: soft cheek shade, cheek light, forehead light, temple shade, a second crease, pores
  s += ellp(300, 1560, 420, 230, "#a36a48", `opacity="0.28"`) + ellp(640, 1480, 340, 150, "#d9a174", `opacity="0.38"`) + ellp(520, 330, 300, 150, "#d9a174", `opacity="0.34"`) + ellp(980, 420, 200, 330, "#a36a48", `opacity="0.28"`) + ellp(560, 1770, 520, 170, "#a36a48", `opacity="0.22"`);
  s += lineP("M180,1350 Q520,1450 900,1330", "#b0764e", 4, `opacity="0.7"`) + lineP("M120,1620 Q460,1700 860,1600", "#b0764e", 3, `opacity="0.5"`);
  for (let i = 0; i < 22; i++) s += circ(80 + hash(i + 300) * 920, 1250 + hash(i + 340) * 600, 4 + 3 * hash(i + 380), "#a36a48", `opacity="0.5"`);
  s += circ(210, 1300, 28, SELA.mark);
  // ---- the eye box
  s += `<g transform="translate(540,1000) scale(${K}) translate(-450,-255)">`;
  s += lineP("M70,150 Q430,10 840,170", "#a36a48", 6);
  s += `<clipPath id="${aid}"><path d="${almond}"/></clipPath><clipPath id="${iid}"><circle cx="${f(cx)}" cy="${f(cy)}" r="170"/></clipPath>`;
  s += fillP(almond, "#f3ede6") + `<g clip-path="url(#${aid})">${lineP(upper, "#d9cfc6", 80)}`;
  let ir = circ(cx, cy, 170, "#5a3418") + `<circle cx="${f(cx)}" cy="${f(cy)}" r="164" fill="none" stroke="#2e1a0e" stroke-width="12"/>`;
  for (let i = 0; i < 18; i++) { const a = (i * 20 + hash(i) * 8) * Math.PI / 180; ir += lineP(`M${f(cx + Math.cos(a) * 78)},${f(cy + Math.sin(a) * 78)} L${f(cx + Math.cos(a) * 150)},${f(cy + Math.sin(a) * 150)}`, "#7a4a22", 4); }
  ir += circ(cx, cy, pupil, "#0b0710");
  ir += (night ? "" : `<rect x="${cx - 200}" y="100" width="400" height="70" fill="#9fd0e8" opacity="0.5"/>`) + `<rect x="${cx - 200}" y="350" width="400" height="120" fill="#3a2416" opacity="0.6"/>`;   // night: no day sky in the eye
  if (lola) {
    // Lola upside down, light on dark, 240 px tall x 100 px wide growing to 270 (frame px, so drawn at 1 / 1.4 inside the scaled box)
    const g = 1 + grow * 30 / 240, R = "#fff3d6";
    let r = "";
    r += `<ellipse cx="-14" cy="-115.5" rx="10" ry="4.5" fill="#e2a886"/><ellipse cx="14" cy="-115.5" rx="10" ry="4.5" fill="#e2a886"/>`;
    r += fillP("M-50,-111 H50 V-103 H-50 Z", "#e0a43a") + fillP("M-50,-103 H50 L38,-3 H-38 Z", "#6f5aa8") + fillP("M-26,-3 H26 L29,67 H-29 Z", "#b06ac8");
    r += lineP("M-31,66 L-39,6 M31,66 L39,6", "#b06ac8", 12) + circ(-39, 0, 6.5, "#e2a886") + circ(39, 0, 6.5, "#e2a886");
    r += fillP("M-4,67 H4 V75 H-4 Z", "#e2a886") + ellp(0, 92, 19, 21, "#e2a886");
    r += `<clipPath id="${uid("lh")}"/>` + fillP("M-19,92 Q-20,118 0,122 Q20,118 19,92 Q10,106 0,106 Q-10,106 -19,92 Z", "#f0ecf8") + circ(0, 106, 14, "#f0ecf8");
    r += lineP("M-50,-103 L-38,-3 L-26,-3 L-29,67 M-19,92 Q-20,104 -12,114", R, 3, `opacity="0.7"`);
    ir += `<g opacity="0.95" transform="translate(${f(cx)},${f(cy + 26)}) scale(${f(g / K)})">${r}</g>`;
  }
  s += `<g clip-path="url(#${iid})">${ir}</g>`;
  s += fillP("M505,152 h54 a8,8 0 0 1 8,8 v20 a8,8 0 0 1 -8,8 h-54 a8,8 0 0 1 -8,-8 v-20 a8,8 0 0 1 8,-8 Z", "#ffffff", `opacity="0.92" transform="translate(${f(-4.5 * drift)},${f(4 * drift)})"`) + circ(392 - 4.5 * drift, 318 + 4 * drift, 10, "#ffffff", `opacity="0.6"`);
  // blink 0..1 (MISSING 3): the upper lid comes down on the lower lid's curve (skin over the eye, inside the almond); 1 = shut
  const bl = clamp(blink, 0, 1), lq = [lerp(380, 520, bl), lerp(40, 470 - 6 * twitch, bl)], lidD = `M40,290 Q${f(lq[0])},${f(lq[1])} 860,236`;
  if (bl > 0.001) s += fillP(`M40,290 Q380,40 860,236 Q${f(lq[0])},${f(lq[1])} 40,290 Z`, sk) + lineP(lidD, "#a36a48", 26, `opacity="${f(0.45 * bl)}"`);
  s += `</g>`;
  s += lineP(bl > 0.001 ? lidD : upper, INK, 14);
  if (bl > 0.001) {
    s += lineP(upper, "#a36a48", 7, `opacity="${f(0.55 * bl)}"`);   // the lid fold stays where the open lid was
    for (let i = 0; i < 8 && bl > 0.5; i++) { const u = 0.1 + i * 0.1, w = 1 - u, bx = w * w * 40 + 2 * w * u * lq[0] + u * u * 860, by = w * w * 290 + 2 * w * u * lq[1] + u * u * 236; s += lineP(`M${f(bx)},${f(by)} l${f((hash(i + 60) - 0.5) * 5)},${f((11 + 6 * hash(i + 70)) * bl)}`, INK, 4); }
  }
  for (const [k, L] of [[0, 40], [1, 34], [2, 26]]) { const a = (-30 - k * 16) * Math.PI / 180; s += lineP(`M${f(860 - k * 9)},${f(236 + k * 6)} l${f(Math.cos(a) * L)},${f(Math.sin(a) * L)}`, INK, 9); }
  s += lineP(lower, "#7a4a3a", 5) + fillP("M40,290 L74,278 L72,306 Z", "#e59a8a");
  s += `</g>`;
  // lower lashes (8, 14-20 px) and the 3 laugh lines from the outer corner (80 / 100 / 70 px, 7 px wide, box px)
  for (let i = 0; i < 8; i++) { const u = 0.14 + i * 0.1, w = 1 - u, bx = w * w * 40 + 2 * w * u * 520 + u * u * 860, by = w * w * 290 + 2 * w * u * (470 - 6 * twitch) + u * u * 236, p = F(bx, by); s += lineP(`M${f(p[0])},${f(p[1])} l${f((hash(i + 40) - 0.5) * 6)},${f(14 + 6 * hash(i))}`, "#241620", 4); }
  { const p0 = F(872, 236); [[80, -30], [100, 0], [70, 28]].forEach(([L, a]) => { s += lineP(`M${f(p0[0])},${f(p0[1])} l${f(Math.cos(a * Math.PI / 180) * L)},${f(Math.sin(a * Math.PI / 180) * L)}`, "#a36a48", 7, `opacity="0.5"`); }); }
  if (night) s += ecuThatch();
  return s;
}
// night = the eye seen through the gap: torn nipa leaf ends frame the picture on all four sides (the held-face thatch colours; leaf tips point into the picture,
// <= 200 px at the top, 170 at the bottom, 90 at the sides; the eye box, brow and laugh-line area stay clear), a few amber lamp-rim strokes on the leaf tips
function ecuThatch() {
  const LC = ["#4a1c58", "#5e2468", "#3a1448", "#6a2a70"], leaf = (x, y, dx, dy, w, i, rim) => {   // base centre (x, y), tip at (x + dx, y + dy), base width w across the leaf
    const L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, tx = x + dx, ty = y + dy;
    return `<path d="M${f(x - nx * w / 2)},${f(y - ny * w / 2)} L${f(x + nx * w / 2)},${f(y + ny * w / 2)} L${f(tx + nx * 4 - dx * 0.1)},${f(ty + ny * 4 - dy * 0.1)} L${f(tx)},${f(ty)} L${f(tx - nx * 7 - dx * 0.2)},${f(ty - ny * 7 - dy * 0.2)} Z" fill="${LC[i % 4]}"/>` + (rim ? lineP(`M${f(tx - nx * 7 - dx * 0.2)},${f(ty - ny * 7 - dy * 0.2)} L${f(tx)},${f(ty)}`, "#ffb45a", 3, `opacity="0.75"`) : "");
  };
  let s = `<path d="M0,0 H1080 V70 L0,84 Z" fill="#3a1448"/><path d="M0,1920 H1080 V1850 L0,1860 Z" fill="#3a1448"/><path d="M0,0 V1920 H26 V0 Z M1080,0 V1920 H1054 V0 Z" fill="#3a1448"/>`;
  for (let i = 0; i < 16; i++) { const x = i * 70 - 12 + (hash(i + 5200) - 0.5) * 16; s += leaf(x, 40, 12 + (hash(i + 5240) - 0.5) * 16, 100 + 100 * hash(i + 5220), 56 + 28 * hash(i + 5260), i, i % 3 === 0); }
  for (let i = 0; i < 16; i++) { const x = i * 70 + 10 + (hash(i + 5300) - 0.5) * 16; s += leaf(x, 1880, -10 + (hash(i + 5340) - 0.5) * 16, -(90 + 80 * hash(i + 5320)), 56 + 28 * hash(i + 5360), i + 1, i % 3 === 1); }
  for (let i = 0; i < 8; i++) { const y = 150 + i * 215 + (hash(i + 5400) - 0.5) * 30; s += leaf(14, y, 40 + 50 * hash(i + 5420), 8 + (hash(i + 5440) - 0.5) * 20, 70 + 24 * hash(i + 5460), i + 2, i % 3 === 2) + leaf(1066, y + 100, -(40 + 50 * hash(i + 5480)), 8 + (hash(i + 5500) - 0.5) * 20, 70 + 24 * hash(i + 5520), i + 3, i % 3 === 0); }
  return s;
}
const SELA_SKIN = "#c48a60";

// the neck of a bare head cell (sheet P3): base on the collar, head at Hc, rotated like the head group
export function attachedNeckFor(who, tilt = 0) { const c = PEOPLE[who]; return attachedNeck({ base: { x: 1, y: 16 }, head: { x: 0, y: 0 }, rot: tilt, scale: 1, jaw: 11, wTop: c.nT, wBot: c.nB, skin: c.skin, skinS: c.skinS, lw: 1 }); }
export { attachedNeck };


// =====================================================================================================================
// THE TIKTIK, night (spec section 5 v2 + Fable's check of 2 Dec: items 1-3, 5-7). Same units: u, origin O = the ridge line under the
// body's centre (crouch), 3/4 facing RIGHT.
//   TK                         colour table (ash-grey skin, wings #24121f, red #a3122e ONLY through membrane over the moon, teal rim)
//   crouch(st)                 the spider crouch. st: view "q"|"f"|"s"|"b" (q), t (0), sink 0..1 (0), backlit 0..1 (1),
//        moon {cx,cy,r} disc in O units or null, detail 0|1|2 (1; <300 px tall 0, frame 0 = 1, >700 px = 2), rim true,
//        smile lens u (0.8 + 1.8*sink), open eyes (0.7 + 0.4*sink), look, lookY (1), bob deg (0), throat u (0), tongueSlip u (0),
//        shiver u (0), tap 0..1 (far hand's index claw lifts 3 u), breath 0..1 (1), bg colour showing through tears (moon colour),
//        ground { hn, hf, fn, ff } height of the surface under the near hand, far hand, near foot, far foot in u (+ = LOWER; 0 = the
//        ridge line y 0): the limb is solved to it with fixed bone lengths (arm 34 + 36, near leg 36 + 36) and the claw tips end 1.5 u inside it.
//        A weight-bearing arm whose shoulder-to-wrist would pass 68 u is pulled toward the shoulder in x.
//        Rig (3/4): arms near S (10,-62) E (12,-28) W (38,-3), far S (22,-60) E (36,-29) W (60.6,-4); head scale 1.15, head centre
//        (36 + 8 sink, -50 + 30 sink), tilt 24 + 28 sink. Origin = ridge under the centre; bounds x -46..66, y +6..-128 (3/4).
//   crouchContacts()           after a crouch() call: { hn, hf, fn, ff } = the lowest claw tip of each contact { x, y, gap } (O units; gap = tip y minus
//                              the surface y: -1.5 = 1.5 u inside), for the "four measured gaps" line under a still
//   tikEnv(ts, vol)            -> { bob, throat, slip, shiver, tap } for ts seconds after a tik (tikVol 1 loud .. 0 silent)
//   tongue({root,len,sway,curl,hl,drop,fall,t,w0,w1,ink,px,wave,waveL}) -> svg, a taut wet thread hanging straight down from root (u), len 0..1 = 150 u;
//        w0 -> w1 = root and tip width (2.0 -> 0.9 u where the creature is under 700 px tall; 0.7 -> 0.4 u in the held face at 24 px/u);
//        wave u (0) = a slight side-to-side waver of period waveL u (11); col / wetc = body and wet-line colours (TK.tongue / TK.wet; roofClose shots use #6a1424 / #ff8aa0)
//   heldFace(st)               shot 20 (v3): Sela's face upside down in screen px (24 px/u, 1080 x 1920): st { t, blink, open (0.62, half-closed smiling lids),
//        lens u (2.6), mw mouth width 0.3..1 (1; SOL R1 FIX 19), salt 0..1, look (0.15), lookY (0), tongue len (0.14, clamped to tongueMax 0.14: the drop hangs ~1/3 of the frame below the chin),
//        drop (0.85), lift u, bg (true: stand-in room; false: none), roof (true: front thatch + 2 poles; false: none, the hand then grips nothing) }.
//        Head centre (540,1010), eyes y 1046, face 523 px wide, chin y 667, gap edge y 266; the first group in the string is the figure, the hand is last.
//   flyer(st)                  flight silhouette, origin = body centre, span 192 u: { flap -1..1, flapL, flapR, rot, moon {cx,cy,r}, bank }; head r 10, hands 0.28
//   nightHead(st)              the head alone, origin head centre (fx, smile lens, eyes, detail, shadow side, gravRot for the flower)
// Look rules: ONE ink outline per limb (1.6 u stroke = 0.8 out), teal rim 0.8 u only on outer edges whose normal is within 70 deg of the moon
// (-0.5,-0.85); no ink between body parts; hands have no ink between lobes; claws #120a12.
// =====================================================================================================================
export const TK = { skin: "#7d8580", shade: "#565e5c", tint: "#5c6648", socket: "#3d4534", hair: "#1a1022", strand: "#3a2a44", lips: "#3a1626", gums: "#4a1626", mouth: "#1a0810", teeth: "#e6dfc0", back: "#a89f86", rim: "#b9a85a", iris: "#e8b820", ring: "#a87a10", glint: "#fff6a8", wing: "#24121f", wingS: "#160a14", bone: "#3a1d30", red: "#a3122e", teal: "#49c2b8", claw: "#120a12", tongue: "#7a0f22", wet: "#ffc9c9", hib: "#9a2f3a", brown: "#5a3a22", stamen: "#5a3a22", mott: "#6c746f", sheen: "#aab3ab", vein: "#4f5a5c", leaf: "#6a8a3a", warm: "#ffb45a", nipa: "#8a4a6a", nipaS: "#4a2a5a" };
const rad = (d) => d * Math.PI / 180;
const nrm = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const rotv = (v, deg) => { const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const polyD = (P) => `M${P.map(pt).join("L")}Z`;
const lineD = (P) => `M${P.map(pt).join("L")}`;
const circD = (x, y, r) => `M${f(x - r)},${f(y)} a${f(r)},${f(r)} 0 1,0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1,0 ${f(-2 * r)},0 Z`;
const MOONV = nrm([-0.5, -0.85]);
let CONTACTS = {};
export const crouchContacts = () => CONTACTS;

// Catmull-Rom samples through P (n per segment)
function crDense(P, n = 6, closed = false) {
  const out = [], m = P.length, g = (i) => closed ? P[((i % m) + m) % m] : P[Math.max(0, Math.min(m - 1, i))], segs = closed ? m : m - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u, q = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push([q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  if (!closed) out.push(P[m - 1]);
  return out;
}
function ellipsePoly(c, a, b, ang = 0, n = 14) {
  const out = [], ca = Math.cos(rad(ang)), sa = Math.sin(rad(ang));
  for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n, x = a * Math.cos(t), y = b * Math.sin(t); out.push([c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]); }
  return out;
}
// one closed tapered outline around the centreline P (control points) with widths W at them; round caps
function taperPoly(P, W, o = {}) {
  const n = o.n ?? 8, C = crDense(P, n), m = P.length, N = C.length;
  const Wd = C.map((_, i) => { const u = Math.min(m - 1 - 1e-9, i / n), a = Math.floor(u), b = u - a, e = b * b * (3 - 2 * b); return lerp(W[a], W[Math.min(m - 1, a + 1)], e); });
  const tg = (i) => nrm([C[Math.min(N - 1, i + 1)][0] - C[Math.max(0, i - 1)][0], C[Math.min(N - 1, i + 1)][1] - C[Math.max(0, i - 1)][1]]);
  const L = [], R = [];
  for (let i = 0; i < N; i++) { const t = tg(i), nv = [-t[1], t[0]]; L.push([C[i][0] + nv[0] * Wd[i] / 2, C[i][1] + nv[1] * Wd[i] / 2]); R.push([C[i][0] - nv[0] * Wd[i] / 2, C[i][1] - nv[1] * Wd[i] / 2]); }
  const capE = [], capS = [], te = tg(N - 1), ts = tg(0), ne = [-te[1], te[0]], ns = [-ts[1], ts[0]], re = Wd[N - 1] / 2, rs = Wd[0] / 2;
  for (let k = 1; k < 6; k++) { const a = Math.PI * k / 6; capE.push([C[N - 1][0] + (ne[0] * Math.cos(a) + te[0] * Math.sin(a)) * re, C[N - 1][1] + (ne[1] * Math.cos(a) + te[1] * Math.sin(a)) * re]); capS.push([C[0][0] + (-ns[0] * Math.cos(a) - ts[0] * Math.sin(a)) * rs, C[0][1] + (-ns[1] * Math.cos(a) - ts[1] * Math.sin(a)) * rs]); }
  return [...L, ...capE, ...R.reverse(), ...capS];
}
function inPoly(p, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
  return c;
}
// the teal rim: only on vertices whose outward normal is within 70 deg of the moon direction and whose outside is not inside another part
function rimRuns(P, others, o = {}) {
  const N = P.length, cosT = o.cos ?? 0.342, off = o.off ?? 1.15, w = o.w ?? 1.0, dir = o.dir ?? MOONV; let A = 0;
  for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; A += a[0] * b[1] - b[0] * a[1]; }
  const sg = A > 0 ? 1 : -1, ok = [], pts = [], fill = [];
  for (let i = 0; i < N; i++) {
    const kk = o.k ?? 2, a = P[(i + N - kk) % N], b = P[(i + kk) % N], t = nrm([b[0] - a[0], b[1] - a[1]]), nv = [t[1] * sg, -t[0] * sg], p = P[i];
    ok.push(nv[0] * dir[0] + nv[1] * dir[1] >= cosT && !others.some((q) => inPoly([p[0] + nv[0] * 1.6, p[1] + nv[1] * 1.6], q)));
    pts.push([p[0] + nv[0] * off, p[1] + nv[1] * off]);
  }
  for (let i = 0; i < N; i++) if (!ok[i]) { let l = 0, r = 0; while (l < 4 && !ok[(i - 1 - l + N) % N]) l++; while (r < 4 && !ok[(i + 1 + r) % N]) r++; if (ok[(i - 1 - l + N) % N] && ok[(i + 1 + r) % N] && l + r <= 3) fill.push(i); }
  fill.forEach((i) => { ok[i] = true; });
  let s = "", run = [];
  const flush = () => { if (run.length > 1) s += `<path d="${lineD(run)}" fill="none" stroke="${o.color ?? TK.teal}" stroke-width="${f(w * LWS)}" stroke-linecap="round" stroke-linejoin="round"/>`; run = []; };
  for (let i = 0; i < N; i++) { if (ok[i]) run.push(pts[i]); else flush(); }
  flush();
  return s;
}
// parts = [{ pts, fill, shade?, frac?, deco?, rim? }]; one ink outline round the merged silhouette (fills cover the inner ink), rim on the moon side only
function body(parts, o = {}) {
  const polys = parts.map((p) => p.pts), ink = (o.ink ?? 1.6) * LWS;
  let s = "";
  if (o.rim !== false) parts.forEach((p, i) => { if (p.rim !== false) s += rimRuns(p.pts, [...polys.filter((_, j) => j !== i), ...(o.others || [])], { w: 1.0 * LWS, off: (ink / 2 + 0.55), dir: o.dir }); });
  for (const p of parts) s += `<path d="${polyD(p.pts)}" fill="${INK}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
  for (const p of parts) s += `<path d="${polyD(p.pts)}" fill="${p.fill}"/>`;
  for (const p of parts) if (p.shade || p.deco) {
    const id = uid("c"), d = polyD(p.pts);
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + (p.shade ? `<path d="${shadeD(bbox(d), p.frac ?? 0.4)}" fill="${p.shade}"/>` : "") + (p.deco ?? "") + `</g>`;
  }
  return s;
}
// a hooked claw polyline from (x,y): heading dir (deg), length L, turning `hook` deg toward `turn` (+1 clockwise on screen)
function clawPts(x, y, dir, L, hook, turn) {
  const N = 14, pts = [[x, y]]; let px = x, py = y;
  for (let i = 1; i <= N; i++) { const h = dir + turn * hook * (i / N) ** 1.7; px += Math.cos(rad(h)) * L / N; py += Math.sin(rad(h)) * L / N; pts.push([px, py]); }
  return pts;
}
// the starting heading (within [lo, hi] of base) that puts the claw tip on tipY
function solveClaw(x, y, base, L, hook, turn, tipY, lo = -85, hi = 30) {
  let best = base, bd = 1e9;
  for (let d = lo; d <= hi; d += 1.5) { const p = clawPts(x, y, base + d, L, hook, turn), e = Math.abs(p[p.length - 1][1] - tipY) + 0.002 * Math.abs(d); if (e < bd) { bd = e; best = base + d; } }
  return best;
}
// claw: root width rw -> 0.15; moon-side rim 0.5 u by the same normal rule
function claw(x, y, dir, L, rw, hook, turn, o = {}) {
  const P = clawPts(x, y, dir, L, hook, turn), W = P.map((_, i) => lerp(rw, 0.15, (i / (P.length - 1)) ** 0.9)), poly = taperPoly(P, W, { n: 1 });
  let s = `<path d="${polyD(poly)}" fill="${TK.claw}" stroke="${INK}" stroke-width="${f(0.4 * LWS)}" stroke-linejoin="round"/>`;
  if (o.rim !== false) s += rimRuns(poly, [], { w: 0.5 * LWS, off: 0.35, color: o.rimColor, cos: o.rimAll ? -2 : undefined });
  return s;
}
const ctip = (x, y, dir, L, hook, turn) => { const p = clawPts(x, y, dir, L, hook, turn); return p[p.length - 1]; };

// ---- the creature hand: palm silhouette (9.8 u) + 4 rounded lobes 4.9 u long touching for their first third + a thumb, ONE merged outline, no notch;
// local frame: origin at the wrist, +x along the hand axis (deg), +y clockwise. Returns parts for body() and the claw anchors.
function crHandParts(W, ang, o = {}) {
  const ca = Math.cos(rad(ang)), sa = Math.sin(rad(ang)), s = o.s ?? 1, T = (x, y) => [W[0] + (x * ca - y * sa) * s, W[1] + (x * sa + y * ca) * s], skin = o.skin ?? TK.skin;
  const palm = crDense([[-1.8, -3.2], [0, -4.8], [3, -4.9], [6.4, -4.6], [6.9, 0], [6.4, 4.6], [3, 4.9], [0, 4.8], [-1.8, 3.2], [-2.4, 0]].map(([x, y]) => T(x, y)), 5, true);
  const parts = [{ pts: palm, fill: skin }], yc = [-3.7, -1.23, 1.23, 3.7], len = [0.81, 1, 0.92, 0.68].map((k) => 4.9 * k + 0.4), anchors = [];
  yc.forEach((y0, i) => {
    const y1 = y0 * 1.16, x0 = 5.2, x1 = 6.8 + len[i], P = [T(x0, y0), T((x0 + x1) / 2, (y0 + y1) / 2), T(x1, y1)];
    parts.push({ pts: taperPoly(P, [3.0, 2.9, 2.8], { n: 5 }), fill: skin });
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy);
    anchors.push({ p: T(x1 + 0.9 * dx / l, y1 + 0.9 * dy / l), dir: ang + Math.atan2(dy, dx) * 180 / Math.PI, i });
  });
  const tp = [T(1.5, -4), T(3.9, -7.6), T(6.2, -9.8)];
  parts.push({ pts: taperPoly(tp, [3.6, 3.1, 2.8], { n: 5 }), fill: skin });
  anchors.push({ p: T(7.0, -10.7), dir: ang - 50, i: 4, thumb: true });
  let deco = "";
  for (let i = 0; i < 3; i++) { const m = (yc[i] + yc[i + 1]) / 2, a = T(7.6, m * 1.04), b = T(9.2, m * 1.1); deco += lineP(lineD([a, b]), TK.shade, 0.5); }
  parts[0].deco = deco;
  return { parts, anchors, T };
}
// claws for a hand: each lobe's claw is turned so its tip lands tipY (when given)
function crClaws(anchors, o = {}) {
  let s = "", low = -1e9, lowX = 0;
  for (const a of anchors) {
    const L = o.cl ?? 10, hook = o.hook ?? 80, rw = o.rw ?? 2.8, d0 = o.tipY != null ? solveClaw(a.p[0], a.p[1], a.dir, L, hook, 1, o.tipY - (a.thumb ? 3 : 0) - (a.i === 1 ? (o.tap || 0) : 0), -75, 25) : a.dir;
    const dir = a.thumb ? a.dir + ((o.thumbRel ?? -50) + 50) : d0, tip = ctip(a.p[0], a.p[1], dir, a.thumb ? L * 0.85 : L, hook, 1);
    s += claw(a.p[0], a.p[1], dir, a.thumb ? L * 0.85 : L, rw, hook, 1, o);
    if (!a.thumb && tip[1] > low) { low = tip[1]; lowX = tip[0]; }
  }
  return { svg: s, low, lowX };
}
// the nipa-coloured snapped strands bent UP beside the claw tips, plus a 2 u contact shadow
function strands(x, y, k) {
  let s = ellp(x + 3, y + 0.6, 5, 0.9, "#0b0710", `opacity="0.55"`);
  for (let i = 0; i < 3; i++) { const bx = x - 1.5 + i * 3.2 + k, by = y + 0.8, h = 6, d = `M${f(bx)},${f(by)} q${f(0.8 + 0.3 * i)},${f(-h * 0.55)} ${f(1.8 + 0.5 * i)},${f(-h)} q${f(-0.2)},${f(h * 0.5)} ${f(-0.9)},${f(h)} Z`; s += fillP(d, i === 1 ? TK.nipaS : TK.nipa); }
  return s;
}

// ---- limbs: one tapered outline each (arm 6.0/3.4/4.2/5.0/2.6 u, leg 9.0/7.0/5.0/5.8/2.6 u), bone spur on the outside of the bend only
function limbParts(S, E, A, kind, o = {}) {
  const arm = kind === "arm", W5 = arm ? [6.0, 3.4, 4.2, 5.0, 2.6] : [9.0, 7.0, 5.0, 5.8, 2.6];
  const P = [S, lerp2(S, E, 0.5), E, lerp2(E, A, arm ? 0.3 : 0.25), A], poly = taperPoly(P, W5, { n: 8 });
  const out = nrm([E[0] - (S[0] + A[0]) / 2, E[1] - (S[1] + A[1]) / 2]), inn = [-out[0], -out[1]], wE = W5[2];
  const parts = [{ pts: poly, fill: TK.skin, shade: TK.shade, frac: 0.42 }];
  const spur = arm ? ellipsePoly(add2(E, out, wE / 2 + 0.6), 1.6, 1.2, Math.atan2(out[1], out[0]) * 180 / Math.PI) : ellipsePoly(add2(E, out, wE / 2 + 0.2), 1.4, 1.6, Math.atan2(out[1], out[0]) * 180 / Math.PI);
  parts.push({ pts: spur, fill: TK.skin });
  // hollow shade wedge 5 u long in the crook behind the joint; a sinew line + sheen along the lower segment (detail 1+)
  const a0 = add2(E, inn, wE / 2 - 0.4), toS = nrm([S[0] - E[0], S[1] - E[1]]), toA = nrm([A[0] - E[0], A[1] - E[1]]);
  let deco = fillP(polyD([a0, add2(a0, toS, 5), add2(a0, toA, 5)]), TK.shade, `opacity="0.9"`);
  if ((o.det ?? 1) >= 1) {
    const m1 = lerp2(E, A, 0.3), m2 = lerp2(E, A, 0.85), nl = nrm([-(A[1] - E[1]), A[0] - E[0]]);
    deco += lineP(lineD([add2(m1, nl, 0.9), add2(m2, nl, 0.5)]), TK.shade, 0.5) + lineP(lineD([add2(m1, nl, -1.4), add2(m2, nl, -1.0)]), TK.sheen, 0.6, `opacity="0.7"`);
    if (arm) deco += lineP(lineD([add2(lerp2(S, E, 0.3), nl, -0.5), add2(lerp2(S, E, 0.75), nl, -0.2)]), TK.shade, 0.5);
  }
  if ((o.det ?? 1) >= 2) for (let i = 0; i < 5; i++) { const u = hash(90 + i + (o.far ? 5 : 0)), p = lerp2(S, A, 0.2 + 0.7 * u); deco += ellp(p[0], p[1], 1 + hash(100 + i), 0.8, TK.mott, `opacity="0.9"`); }
  parts[0].deco = deco;
  return parts;
}
const add2 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];

// one arm of the crouch: S shoulder, Eh elbow hint (spec point), Wt wrist target (spec point, y already includes the contact height g)
function crArm(S, Eh, Wt, g, o = {}) {
  let W = [Wt[0], Wt[1]];
  // the wrist height is solved so the lowest claw tip (claws start 20 deg above the lobe, hooked 80 deg) lands on g + 1.5; the tip offset does not depend on the wrist position
  { const ang0 = o.ang ?? 82, hp0 = crHandParts([0, 0], ang0, {}); let low = -1e9;
    for (const a of hp0.anchors) if (!a.thumb) low = Math.max(low, ctip(a.p[0], a.p[1], a.dir - 20, 10, 80, 1)[1]);
    W[1] = g + 1.5 - low; }
  const dx = W[0] - S[0], dy = W[1] - S[1], dd = Math.hypot(dx, dy);
  if (o.pull !== false && dd > 68) W[0] = S[0] + Math.sign(dx || 1) * Math.sqrt(Math.max(0, 68 * 68 - dy * dy));
  const { E, W: W2 } = ik(S, W, o.l1 ?? 34, o.l2 ?? 36, Eh);
  const ang = o.ang ?? 82;
  const hp = crHandParts(W2, ang, { skin: TK.skin }), parts = [...limbParts(S, E, W2, "arm", o), ...hp.parts];
  const cl = crClaws(hp.anchors, { tipY: g + 1.5, rim: o.rim, tap: o.tap });
  CONTACTS[o.name] = { x: cl.lowX, y: cl.low, gap: cl.low - g };
  return { svg: body(parts, { rim: o.rim }) + cl.svg, E, W: W2, tip: cl, anchors: hp.anchors };
}
// one leg: H hip joint, Kh knee hint, A ankle target = foot contact; bone lengths l1/l2 fixed
function crFoot(Fx, g, view, o = {}) {
  const T = (x, y) => [Fx + x, g + y];
  if (view === "f" || view === "b") {
    const pts = crDense([[-4.4, -6.6], [-3.6, -7.6], [3.6, -7.6], [4.4, -6.6], [4.6, -2.6], [3.4, 0.2], [2.2, -0.8], [1.2, 0.5], [-1.2, 0.5], [-2.2, -0.8], [-3.4, 0.2], [-4.6, -2.6]].map(([x, y]) => T(x, y)), 4, true);
    return { parts: [{ pts, fill: TK.skin, shade: TK.shade, frac: 0.4 }, { pts: ellipsePoly(T(0, -7.6), 1.2, 1.2), fill: TK.skin }], anchors: [-2.4, 0, 2.4].map((x, i) => ({ p: T(x, 0.2), dir: 80 + (i - 1) * 14, i })), T, front: true };
  }
  const pts = crDense([[-4.6, -4.8], [-3.8, -7.4], [0.5, -7.8], [4.6, -6], [7.4, -3.8], [9.6, -2.8], [9.8, -0.8], [8.2, 0.5], [5, 0.3], [2.6, -0.5], [-1, -2], [-4, -2.9]].map(([x, y]) => T(x, y)), 4, true);
  const parts = [{ pts, fill: TK.skin, shade: TK.shade, frac: 0.4 }, { pts: ellipsePoly(T(-4.6, -4.8), 1.2, 1.2), fill: TK.skin }];
  const anchors = [];
  [-2.5, -1.2, 0].forEach((y, i) => { const x1 = 8.5 + i * 0.4, P = [T(5.4, y - 0.3), T((5.4 + x1) / 2, y), T(x1, y + 0.1)]; parts.push({ pts: taperPoly(P, [2.4, 2.3, 2.2], { n: 4 }), fill: TK.skin }); anchors.push({ p: T(x1 + 0.9, y + 0.1), dir: -10 + i * 10, i }); });
  let deco = ""; for (let i = 0; i < 2; i++) deco += lineP(lineD([T(6.2, -2.0 + i * 1.2), T(8.0, -1.9 + i * 1.2)]), TK.shade, 0.4);
  parts[0].deco = deco;
  return { parts, anchors, T };
}
function crLeg(H, Kh, Fx, g, view, o = {}) {
  const A = [Fx + 1, g - 6.4], { E: K, W: A2 } = ik(H, A, o.l1 ?? 36, o.l2 ?? 36, Kh), ft = crFoot(Fx, g, view, o);
  const parts = [...limbParts(H, K, A2, "leg", o), ...ft.parts], tgt = g + 1.5;
  let s = "", low = -1e9, lowX = Fx;
  for (const a of ft.anchors) {
    const L = ft.front ? 6 : 9, d0 = ft.front ? solveClaw(a.p[0], a.p[1], a.dir, L, 70, 1, tgt, -70, 40) : solveClaw(a.p[0], a.p[1], 0, L, 70, 1, tgt - 0.3 * a.i, -60, 40), dir = d0, tip = ctip(a.p[0], a.p[1], dir, L, 70, 1);
    s += claw(a.p[0], a.p[1], dir, L, 2.2, 70, 1, o);
    if (tip[1] > low) { low = tip[1]; lowX = tip[0]; }
  }
  CONTACTS[o.name] = { x: lowX, y: low, gap: low - g };
  return { svg: body(parts, { rim: o.rim }) + s, K, A: A2 };
}

// ---- night head (Sela's shapes; origin = head centre). Hair: crown in head space (no cap), see hairLocks() for the hanging mass
const qb = (a, b, c, n = 8) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, w = 1 - u; return [w * w * a[0] + 2 * w * u * b[0] + u * u * c[0], w * w * a[1] + 2 * w * u * b[1] + u * u * c[1]]; });
const cb = (a, b, c, d, n = 10) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, w = 1 - u; return [w * w * w * a[0] + 3 * w * w * u * b[0] + 3 * w * u * u * c[0] + u * u * u * d[0], w * w * w * a[1] + 3 * w * w * u * b[1] + 3 * w * u * u * c[1] + u * u * u * d[1]]; });
function headPoly(hx, rx, ry, fx, chin) {
  const jx = hx + fx * rx * 0.38, a = [hx - rx, -ry * 0.15], b = [hx + rx, -ry * 0.15], j = [jx, ry * chin];
  return [a, ...cb(a, [hx - rx * 1.05, -ry * 1.35], [hx + rx * 1.05, -ry * 1.35], b, 14), ...cb(b, [hx + rx * 0.98 - (fx < 0 ? 0 : fx * 1.5), ry * 0.45], [jx + rx * 0.45, ry * 0.95 * chin], j, 10), ...cb(j, [jx - rx * 0.45, ry * 0.95 * chin], [hx - rx * 0.98 - (fx > 0 ? 0 : fx * 1.5), ry * 0.45], a, 10).slice(0, -1)];
}
const JAW = crDense([[-9.6, 0], [-8.8, 5], [-8.6, 7.5], [-6, 11], [-3, 12.8], [0, 13.2], [3, 12.8], [6, 11], [8.6, 7.5], [8.8, 5], [9.6, 0]], 5, true);
function eyeN(x, y, w, dir, o) {
  const op = o.open ?? 0.7, h = 2.3 * Math.max(0.08, op), ox = x + w * dir, oy = y - h * 0.25, id = uid("e"), ir = o.iris ?? 2.6;
  // ONE socket ellipse (rx 3.6, ry 2.2) and a brow-ridge shade wedge 6 x 1.4 on the forehead side
  let s = ellp(x, y + 0.3, 3.6, 2.2, TK.socket) + fillP(`M${f(x - 3)},${f(y - 2.5)} Q${f(x)},${f(y - 4.7)} ${f(x + 3)},${f(y - 2.5)} Q${f(x)},${f(y - 3.3)} ${f(x - 3)},${f(y - 2.5)} Z`, TK.shade, `opacity="0.95"`);
  s += lineP(`M${f(x - 3.4)},${f(y + 2.2)} Q${f(x)},${f(y + 3.2)} ${f(x + 3.4)},${f(y + 2.2)}`, o.lamp ? TK.warm : TK.shade, o.lamp ? 0.5 : 0.5);
  if (op < 0.2) return s + inkP(`M${f(x - w)},${f(y - 0.6)} Q${f(x)},${f(y + 1.4)} ${f(x + w)},${f(y - 0.6)} M${f(x - w * 0.6)},${f(y + 1.4)} l-0.8,1 M${f(x + w * 0.6)},${f(y + 1.4)} l0.8,1`, 0.9);
  const shape = `M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(ox)},${f(oy)} Q${f(x + w * 0.2 * dir)},${f(y + h * 0.75)} ${f(x - w * dir)},${f(y + h * 0.1)} Z`;
  const ix = x + (o.look ?? 0.4) * w * 0.3, cy = y - h * 0.15 + (o.lookY ?? 0) * 0.9;
  s += `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + fillP(shape, TK.rim) + `<g clip-path="url(#${id})">${circ(ix, cy, ir, TK.iris)}<circle cx="${f(ix)}" cy="${f(cy)}" r="${f(ir - 0.2)}" fill="none" stroke="${TK.ring}" stroke-width="0.4"/>`;
  if (o.detail >= 1) for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 11); s += lineP(`M${f(ix + Math.cos(a) * 0.9)},${f(cy + Math.sin(a) * 0.9)} L${f(ix + Math.cos(a) * (ir - 0.5))},${f(cy + Math.sin(a) * (ir - 0.5))}`, TK.ring, 0.25); }
  s += circ(ix, cy, o.pupil ?? 0.35, "#0b0710") + circ(ix + 0.7, cy - 0.7, 0.3, TK.glint) + `</g>`;
  return s + inkP(`M${f(x - w * dir)},${f(y + h * 0.1)} Q${f(x - w * 0.25 * dir)},${f(y - h * 1.05)} ${f(ox)},${f(oy)}`, 1.1);
}
// the hibiscus: 4 limp petals 6-7.5 u (k scales; the held face uses 1.45 -> 9-11 u), fill #9a2f3a, browned edge band 0.6 u, one of 5 gone, one torn
function wilted(x, y, grav, detail, k = 1, band = 1.2) {
  let s = "";
  const pet = [[-26, 6.2], [-9, 7.5], [10, 6.0], [28, 7.0]];
  pet.forEach(([a, L], i) => {
    const q = L / 5 * k, torn = i === 2, d = `M0,0 C-1.8,${f(5 * 0.3)} -2.2,${f(5 * 0.8)} 0,5 ${torn ? `L0.5,3.5 L1.2,5 ` : ""}C2.2,${f(5 * 0.8)} 1.8,${f(5 * 0.3)} 0,0 Z`, id = uid("p");
    s += `<g transform="rotate(${a}) scale(${f(q)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${TK.hib}"/><g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="${TK.brown}" stroke-width="${f(band / q)}"/></g>` + (detail >= 1 ? lineP("M0,0.6 L-0.4,3.5 M0,0.6 L0.7,3", "#4a1a1e", 0.35 / q) : "") + `</g>`;
  });
  s += lineP("M0,0 Q1,2 0.6,4", TK.stamen, 0.5 * k) + circ(0, 0, 0.8 * k, "#4a2a1c");
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(grav)})"><g transform="rotate(35)">${s}</g></g>`;
}
// the mouth: half-width 9.5 (x 0.8 + 0.2 smile), corners turned 2.0 u toward the eyes, lens u; lips 1.1 u; 17 + 15 needle teeth 0.9 u at the root, 2.0-2.6 u long,
// each turned to the lip curve's normal, 0.2 u gaps, back row 9 x 1.2 u; gum band 0.9 u. Returns { lens, teeth } so a tongue can be drawn between them.
function nightMouth(mx, my, fx, lens, smile, det) {
  const w = 9.5 * (1 - 0.2 * fx / 0.75) * (0.55 + 0.45 * clamp(smile)), cy = my - 2.0 * clamp(smile + 0.2), cu = 2 * my - cy, cl = 2 * (my + lens) - cy;
  const bez = (c, u) => { const a = 1 - u; return [a * a * (mx - w) + 2 * a * u * mx + u * u * (mx + w), a * a * cy + 2 * a * u * c + u * u * cy]; };
  const nor = (c, u, sgn) => { const a = 1 - u, tx = 2 * a * (mx - (mx - w)) + 2 * u * ((mx + w) - mx), ty = 2 * a * (c - cy) + 2 * u * (cy - c), l = Math.hypot(tx, ty) || 1; return [-ty / l * sgn, tx / l * sgn]; };
  const up = `M${f(mx - w)},${f(cy)} Q${f(mx)},${f(cu)} ${f(mx + w)},${f(cy)}`, lo = `M${f(mx - w)},${f(cy)} Q${f(mx)},${f(cl)} ${f(mx + w)},${f(cy)}`;
  const lensS = fillP(`${up} Q${f(mx)},${f(cl)} ${f(mx - w)},${f(cy)} Z`, TK.mouth);
  const needle = (p, n_, L, wd, col) => { const t = [-n_[1], n_[0]]; return fillP(`M${f(p[0] - t[0] * wd / 2)},${f(p[1] - t[1] * wd / 2)} L${f(p[0] + n_[0] * L)},${f(p[1] + n_[1] * L)} L${f(p[0] + t[0] * wd / 2)},${f(p[1] + t[1] * wd / 2)} Z`, col); };
  let t = "";
  if (det === 0) {
    t += fillP(`M${f(mx - w * 0.9)},${f(cy + 0.4)} Q${f(mx)},${f(cu + 0.6)} ${f(mx + w * 0.9)},${f(cy + 0.4)} L${f(mx + w * 0.8)},${f(cy + 1.2)} Q${f(mx)},${f(cl - 0.6)} ${f(mx - w * 0.8)},${f(cy + 1.2)} Z`, TK.teeth) + lineP(up, TK.lips, 1.1) + lineP(lo, TK.lips, 1.1);
    return { lens: lensS, teeth: t };
  }
  t += lineP(up, TK.gums, 1.9) + lineP(lo, TK.gums, 1.9);   // gum band 0.9 u inside the 1.1 u lip
  if (det >= 2) for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, p = bez(cl, u), n_ = nor(cl, u, -1); t += needle([p[0] - n_[0] * 0.2, p[1] - n_[1] * 0.2], n_, 1.2, 1.2, TK.back); }
  for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, p = bez(cl, u), n_ = nor(cl, u, -1), L = 2.0 + 0.6 * hash(120 + i); t += needle(p, n_, L, 0.9, TK.teeth); }
  for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17, p = bez(cu, u), n_ = nor(cu, u, 1), L = 2.0 + 0.6 * hash(140 + i); t += needle(p, n_, L, 0.9, TK.teeth); }
  t += lineP(up, TK.lips, 1.1) + lineP(lo, TK.lips, 1.1) + lineP(`M${f(mx - w)},${f(cy)} l-2,-1 M${f(mx + w)},${f(cy)} l2,-1`, TK.shade, 0.5);
  return { lens: lensS, teeth: t };
}
// the hair crown in head space: 3 u proud of the skull, 6 lumps of 1-2 u, ending on the hairline
const HAIRLINE = (() => { const a = [-10.8, -3], m = [0, -10.5], b = [10.8, -3]; return [a, ...cb(a, [-10, -9], [-5, -11.5], m, 10), ...cb(m, [5, -11.5], [10, -9], b, 10)]; })();
function crownPoly() {
  const out = crDense([[-10.8, -3], [-13.2, -8], [-13.4, -14], [-9.5, -18.5], [-3, -20], [4, -19.6], [10, -17.5], [13.4, -13.5], [13.2, -8], [10.8, -3]], 6), n = out.length;
  const lump = out.map((p, i) => { const u = i / (n - 1), k = Math.sin(u * Math.PI * 6) ** 2 * (1 + hash(60 + Math.floor(u * 6))) * Math.sin(Math.PI * u) ** 0.5 * 0.9; return p; });
  const pts = out.map((p, i) => { const u = i / (n - 1), q = out[Math.min(n - 1, i + 1)], r = out[Math.max(0, i - 1)], t = nrm([q[0] - r[0], q[1] - r[1]]), bump = (0.5 - 0.5 * Math.cos(u * Math.PI * 12)) * (1 + hash(60 + Math.floor(u * 6))) * 0.9 * Math.sin(Math.PI * u) ** 0.6; return [p[0] + t[1] * bump, p[1] - t[0] * bump]; });
  return [...pts, ...HAIRLINE.slice().reverse().slice(1, -1)];
}
function laughLines(ex, smile, col) {
  let s = ""; const op = 0.4 + 0.6 * clamp(smile);
  for (const d of [-1, 1]) [[2.4, -30], [3.0, 0], [2.2, 28]].forEach(([L, a]) => { s += lineP(`M${f(ex + d * 7.2)},-1.6 l${f(d * Math.cos(rad(a)) * L)},${f(Math.sin(rad(a)) * L)}`, col, 0.5, `opacity="${f(op)}"`); });
  return s;
}
export function nightHead(st = {}) {
  const fx = Math.abs(st.fx ?? 0.75), hx = fx * 2, ex = fx * 5, det = st.detail ?? 1, ss = st.shadowSide ?? 1, sink = st.sink || 0, rx = 10.8, ry = 13;
  const smile = st.smile ?? 1, lens = st.lens ?? 0.8 + 1.8 * sink, open = (st.open ?? 0.7 + 0.4 * sink) * (1 - (st.blink || 0));
  const hp = headPoly(hx, rx, ry, fx, 1.02), jaw = fx < 0.3 ? JAW : null, hd = polyD(hp), jd = jaw ? polyD(jaw) : null;
  let s = fx > 0.3 ? `<ellipse cx="-9.8" cy="1.5" rx="2" ry="3.2" fill="${TK.skin}" stroke="${INK}" stroke-width="0.8"/>` : "";
  // face shade: a crescent on the shadow edge (4.5 u at most, never over an eye); the rest of the face is one flat skin tone
  const edge = ss > 0 ? hx + rx : hx - rx, wC = clamp(Math.abs(edge - (ss > 0 ? ex + 7.6 : ex - 7.6)), 0.5, 4.5), tx = -wC * ss;
  const deco = `<rect x="-40" y="-40" width="80" height="80" fill="${TK.shade}"/><path d="${hd}" transform="translate(${f(tx)},0)" fill="${TK.skin}"/>` + (jd ? `<path d="${jd}" transform="translate(${f(tx)},0)" fill="${TK.skin}"/>` : "");
  const parts = [{ pts: hp, fill: TK.skin, deco }]; if (jaw) parts.push({ pts: jaw, fill: TK.skin, deco });
  s += body(parts, { rim: st.rim !== false, ink: 1.6, dir: st.moonDir });
  const face = [];
  for (const d of [-1, 1]) {
    face.push(lineP(`M${f(ex + d * 7.4)},1.6 Q${f(ex + d * 4.6)},3.4 ${f(ex + d * 2.4)},2.4`, TK.shade, 0.6) + fillP(`M${f(ex + d * 7.8)},3.4 Q${f(ex + d * 4.6)},7.6 ${f(ex + d * 2.2)},6.2 Q${f(ex + d * 4.8)},4.8 ${f(ex + d * 7.8)},3.4 Z`, TK.shade, `opacity="0.85"`));
    face.push(lineP(`M${f(ex + d * 8.6)},-5 Q${f(ex + d * 9.6)},-2 ${f(ex + d * 8.8)},0.6`, TK.vein, 0.5));
  }
  if (det >= 1) face.push(lineP(`M${f(ex - 8.4)},-8 Q${f(ex - 7)},-5 ${f(ex - 8)},-3.4 M${f(ex + 8.4)},-8 Q${f(ex + 7)},-5 ${f(ex + 8)},-3.4`, TK.vein, 0.45));
  face.push(inkP(`M${f(ex - 1.6)},5 q0.6,-0.5 1.2,0.3 M${f(ex + 1.3)},5.1 q0.6,-0.5 1.2,0.3`, 0.5));
  if (det >= 2) for (let i = 0; i < 12; i++) face.push(ellp(-8 + hash(90 + i) * 17, -9 + hash(110 + i) * 19, 1 + hash(130 + i) * 1.5, 0.8 + hash(150 + i), TK.mott, `opacity="0.9"`));
  const br = st.brow ?? -0.6, bi = -br * 1.6, bo = br < 0 ? br * 0.6 : 0;
  face.push(lineP(`M${f(ex - 7)},${f(-7 + bo)} Q${f(ex - 4.5)},${f(-9 + (bi + bo) / 2)} ${f(ex - 2)},${f(-7.2 + bi)}`, INK, 0.6) + lineP(`M${f(ex + 2)},${f(-7.2 + bi)} Q${f(ex + 4.5)},${f(-9 + (bi + bo) / 2)} ${f(ex + 7)},${f(-7 + bo)}`, INK, 0.6));
  const eo = { open, look: st.look ?? 0.4, lookY: st.lookY ?? 1, detail: det, pupil: st.pupil, iris: st.iris ?? 2.6, lamp: st.lamp };
  face.push(eyeN(ex - 4.4, -1.5, 2.6 * (fx > 0.3 ? 0.85 : 1), -1, eo) + eyeN(ex + 4.4, -1.5, 2.6, 1, eo));
  face.push(laughLines(ex, smile, TK.shade));
  face.push(circ(ex - 6.6, 3.4, 0.7, SELA.mark));
  face.push(lineP(`M${f(ex + 0.6)},1 Q${f(ex + 2.4)},4.2 ${f(ex + 0.2)},4.9`, TK.shade, 0.8));
  if (st.wetLock) face.push(lineP(`M${f(ex - 9)},-5 C${f(ex - 7)},-2 ${f(ex - 6)},0.5 ${f(ex - 4)},3`, TK.hair, 0.7));
  const mo = nightMouth(ex * 0.8, 8.3, fx, lens, smile, det), cid = uid("h");
  const clipPaths = `<clipPath id="${cid}"><path d="${hd}"/>${jd ? `<path d="${jd}"/>` : ""}</clipPath>`;
  s += clipPaths + `<g clip-path="url(#${cid})">${face.join("")}${mo.lens}</g>`;
  if (st.tongueOpts) { const hr = st.headRot ?? 0, mxp = ex * 0.8; s += `<g transform="translate(${f(mxp)},9.6) rotate(${f(-hr)})">${tongue({ ...st.tongueOpts, root: [0, 0] })}</g>`; }
  s += `<g clip-path="url(#${cid})">${mo.teeth}</g>`;
  // lamp rim (held face only): 3 short pieces of the forehead's lowest edge
  if (st.lamp) s += [0.22, 0.5, 0.78].map((u, i) => { const k = Math.floor(u * (HAIRLINE.length - 1)); return lineP(`M${pt(HAIRLINE[k])} L${pt(HAIRLINE[k + 2 + (i % 2)])}`, TK.warm, 0.5); }).join("");
  if (st.hair !== false) s += body([{ pts: crownPoly(), fill: TK.hair }], { rim: st.rim !== false && !st.lamp, ink: 1.4, dir: st.moonDir }) + lineP("M-6,-14 Q-1,-17 4,-15.5 M-7,-9 Q-4,-14 0,-13.2", TK.strand, 0.5);
  if (st.flower !== false && fx > 0.05) s += wilted(-7, -9, st.gravRot ?? 0, det);
  return s;
}
// ---- locks of matted hair, hanging straight down the screen from the mass's lower edge
function lockPoly(r, o = {}) {
  const t = o.t || 0, sd = r.seed ?? 70, N = 9, sw = (o.sway ?? 0.5) * Math.sin(2 * Math.PI * 0.45 * (t - 0.12 * (r.i % 3)) + (r.i || 0)), P = [], W = [], ph = hash(sd) * 6, fl = r.flare ?? 0;
  if (r.path) { const Q = r.path, m = Q.length; for (let k = 0; k <= N; k++) { const u = k / N * (m - 1), i0 = Math.min(m - 2, Math.floor(u)), v = u - i0, a = Q[i0], b = Q[i0 + 1], uu = k / N; P.push([lerp(a[0], b[0], v) + Math.sin(uu * Math.PI * 4 + ph) * (r.amp ?? 1.5) * 0.7 * Math.min(1, uu * 3), lerp(a[1], b[1], v)]); W.push(lerp(r.w ?? 5, 0.4, uu ** 0.8)); } return { poly: taperPoly(P, W, { n: 3 }), P, W }; }
  // wet hair: hangs straight down, one slight bend, tapers to a ragged point (no curls)
  for (let k = 0; k <= N; k++) { const u = k / N; P.push([r.x + Math.sin(u * Math.PI * 1.4 + ph) * (r.amp ?? 0.3) * Math.min(1, u * 2) + sw * 0.6 * u * u + fl * u ** 1.2, r.y + r.L * u]); W.push(lerp(r.w ?? 5, 0.12, u ** 1.25)); }
  return { poly: taperPoly(P, W, { n: 3 }), P, W };
}
function strandLines(L, n, col, wd) {
  let s = "";
  for (let k = 0; k < n; k++) { const l = L[k % L.length], off = (hash(200 + k) - 0.5) * 0.5; const P = l.P.slice(1, 8).map((p, i) => [p[0] + off * l.W[i + 1], p[1]]); s += lineP(lineD(crDense(P, 3)), col, wd); }
  return s;
}
// ---- one wing blade (near wing numbers of the spec; mirrored / moved for the others)
function wing(o) {
  const { dx = 0, dy = 0, mir = false, wi = 0, moon = null, backlit = 1, detail = 1, t = 0, shiver = 0, bg = "#fff0cc", sky = "#2a1450", flex = 0 } = o;
  const T = ([x, y]) => [(mir ? -x : x) + dx, y + dy], sh = (k) => shiver * Math.sin(2 * Math.PI * 14 * t + k * 1.7);
  const R = T([2, -68]), c1 = T([-8, -100]), P = T([-22, -124]), a1 = T([-40, -96]), a2 = T([-46, -50]), V0 = T([-44, -10]);
  const q1 = T([-36, -16 + sh(1)]), V1 = T([-30, -8 + sh(2)]), q2 = T([-22, -14 + sh(3)]), V2 = T([-16, -8 + sh(4)]), q3 = T([-10, -13 + sh(5)]), V3 = T([-6, -20]);
  const poly = [R, ...qb(R, c1, P, 10), ...cb(P, a1, a2, V0, 14), ...qb(V0, q1, V1, 6), ...qb(V1, q2, V2, 6), ...qb(V2, q3, V3, 6)];
  const d = polyD(poly), wid = uid("w");
  let s = body([{ pts: poly, fill: TK.wing, shade: TK.wingS, frac: 0.35 }], { rim: o.rim !== false, dir: o.dir });
  const panels = [`M${pt(P)} L${pt(V0)} Q${pt(q1)} ${pt(V1)} Z`, `M${pt(P)} L${pt(V1)} Q${pt(q2)} ${pt(V2)} Z`];
  const mid = (A, B, u) => [lerp(A[0], B[0], u), lerp(A[1], B[1], u)], spars = [V0, V1, V2];
  s += `<clipPath id="${wid}"><path d="${d}"/></clipPath><g clip-path="url(#${wid})">`;
  if (moon && backlit > 0) {
    const cid = uid("m"); s += `<clipPath id="${cid}"><circle cx="${moon.cx}" cy="${moon.cy}" r="${moon.r}"/></clipPath><g clip-path="url(#${cid})">` + panels.map((p) => fillP(p, TK.red, `opacity="${f(0.85 * backlit)}"`)).join("") + `</g>`;
  }
  // 3 u dark border along every spar and the leading edge: the red is what is left of each panel
  s += spars.map((v) => lineP(`M${pt(P)} L${pt(v)}`, TK.wing, 3)).join("") + lineP(`M${pt(R)} Q${pt(c1)} ${pt(P)} C${pt(a1)} ${pt(a2)} ${pt(V0)}`, TK.wing, 6) + `</g>`;
  if (detail >= 1) {
    let veins = "";
    spars.forEach((v, i) => {
      const dxv = v[0] - P[0], dyv = v[1] - P[1], L = Math.hypot(dxv, dyv), nx = -dyv / L * (mir ? -1 : 1), ny = dxv / L * (mir ? -1 : 1), A = [P[0] + dxv * 0.1 + nx * 2.4, P[1] + dyv * 0.1 + ny * 2.4], B = [P[0] + dxv * 0.9 + nx * 2.4, P[1] + dyv * 0.9 + ny * 2.4];
      veins += lineP(`M${pt(A)} L${pt(B)}`, "#0b0710", 0.7);
      const nb = 4 + (hash(40 + wi * 10 + i) > 0.5 ? 1 : 0);
      for (let j = 0; j < nb; j++) { const u = 0.2 + j * 0.16, p = mid(A, B, u), a = Math.atan2(dyv, dxv) + (j % 2 ? 1 : -1) * rad(35 + 15 * hash(40 + wi * 10 + i * 5 + j)), Lb = 4 + 5 * hash(40 + wi * 10 + i + j * 3); veins += lineP(`M${pt(p)} l${f(Math.cos(a) * Lb)},${f(Math.sin(a) * Lb)}`, "#0b0710", 0.5); }
    });
    s += veins;
    const H = []; [[V0, q1, V1], [V1, q2, V2], [V2, q3, V3]].forEach(([a, c, b]) => { for (let k = 0; k < 8; k++) { const u = k / 8, w = 1 - u; H.push([w * w * a[0] + 2 * w * u * c[0] + u * u * b[0], w * w * a[1] + 2 * w * u * c[1] + u * u * b[1]]); } }); H.push(V3);
    const lens_ = [0]; for (let i = 1; i < H.length; i++) lens_.push(lens_[i - 1] + Math.hypot(H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]));
    const at_ = (u) => { const target = u * lens_[lens_.length - 1]; let i = 1; while (i < H.length - 1 && lens_[i] < target) i++; const k = (target - lens_[i - 1]) / Math.max(1e-6, lens_[i] - lens_[i - 1]); return { p: [lerp(H[i - 1][0], H[i][0], k), lerp(H[i - 1][1], H[i][1], k)], t: [H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]] }; };
    const inMoon = (p) => moon && Math.hypot(p[0] - moon.cx, p[1] - moon.cy) < moon.r, col = (p) => inMoon(p) ? bg : sky;
    (wi === 0 ? [0.22, 0.55, 0.81] : [0.3, 0.62, 0.9]).forEach((u, i) => {
      const { p, t: tg } = at_(u), l = Math.hypot(tg[0], tg[1]) || 1, tx = tg[0] / l, ty = tg[1] / l; let nx = -ty, ny = tx; if (ny > 0) { nx = -nx; ny = -ny; }
      const dep = 2.5 + 2.5 * hash(40 + wi * 10 + i), wd = 1.5 + 1.5 * hash(60 + wi * 10 + i);
      s += fillP(`M${f(p[0] - tx * wd / 2)},${f(p[1] - ty * wd / 2 + 0.6)} L${f(p[0] + nx * dep)},${f(p[1] + ny * dep)} L${f(p[0] + tx * wd / 2)},${f(p[1] + ty * wd / 2 + 0.6)} Z`, col(p));
    });
    if (wi === 0) { const { p } = at_(0.4), hp = [p[0], p[1] - 9]; s += `<ellipse cx="${f(hp[0])}" cy="${f(hp[1])}" rx="2.4" ry="1.4" fill="${col(hp)}" stroke="${INK}" stroke-width="0.5"/>`; }
    s += lineP(`M${H.map(pt).join(" L")}`, TK.bone, 0.5);
  }
  s += claw(P[0], P[1], mir ? -80 : -100, 12, 3.2, 80 + flex * 10, mir ? -1 : 1, { rim: o.rim });
  return s;
}

// ---- the tongue: a taut wet thread hanging straight down (spec 5c; width per shot: item 3)
export function tongue(o = {}) {
  const { root = [0, 0], len = 0, sway = 0.4, curl = 0, hl = 0, drop = 0, fall = 0, t = 0, w0 = 2.0, w1 = 0.9, ink = 0.6, px = 4.3, wave = 0, waveL = 11, col = TK.tongue, wetc = TK.wet } = o, Lc = len * 150;
  if (Lc < 0.5 && drop <= 0) return "";
  const N = 48, P = [[root[0], root[1]]], Wd = []; let x = root[0], y = root[1];
  const clamp1 = (v) => Math.max(0, Math.min(1, v));
  for (let i = 1; i <= N; i++) {
    const s = Lc * i / N, v = clamp1((s - (Lc - 10)) / 10), th = rad(90 + sway * 4 * (s / Math.max(1, Lc)) * Math.sin(2 * Math.PI * s / 90 - 1.1 * t) + curl * 25 * v * v);
    x += Math.cos(th) * Lc / N; y += Math.sin(th) * Lc / N; P.push([x + wave * Math.sin(2 * Math.PI * s / waveL + 1.3 * t) * Math.min(1, s / 4), y]);
  }
  for (let i = 0; i <= N; i++) Wd.push(lerp(w0, w1, (i / N) ** 0.6));
  let s = "";
  if (Lc >= 0.5) {
    s += `<path d="${polyD(taperPoly(P, Wd, { n: 1 }))}" fill="${col}" stroke="${INK}" stroke-width="${f(ink)}" stroke-linejoin="round"/>`;
    // ONE wet line on the left third of the width (34 u dashes, 2 u gaps), gloss dots
    const side = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (-(b[1] - a[1]) / l) * Wd[i] * -0.25, p[1] + ((b[0] - a[0]) / l) * Wd[i] * -0.25]; });
    s += `<path d="${lineD(side)}" fill="none" stroke="${wetc}" stroke-width="${f(0.14 * w0)}" stroke-dasharray="34 2" stroke-dashoffset="${f(-hl)}" opacity="0.8" stroke-linecap="round"/>`;
    for (let i = 0; i < 3; i++) { const u = (((t * 18 / Math.max(10, Lc)) + hash(130 + i)) % 1), k = Math.min(N, Math.floor(u * N)); s += circ(P[k][0] + 0.2 * w0 / 2, P[k][1], 0.26 * w0, wetc, `opacity="0.9"`); }
  }
  const tip = P[N];
  if (drop > 0) {
    // the drop (one drop in three places): body #dfeeff at 0.85, shade crescent #9fb8e8, highlight #ffffff, 2 px rim #ffc9c9
    const r = lerp(0.9, 1.9, drop) * (w0 / 2.0 > 0.5 ? 1 : 0.9), fy = fall * 40, dy = tip[1] + r + (drop >= 1 ? 3 + fy : 0), id = uid("d");
    s += lineP(`M${pt(tip)} L${f(tip[0])},${f(tip[1] + (drop >= 1 ? 3 + fy : 0))}`, TK.wet, 0.14 * w0, `opacity="${drop >= 1 ? 0.9 : 0}"`);
    const d = `M${f(tip[0])},${f(dy - r - 2.2 * drop)} C${f(tip[0] + r)},${f(dy - r * 0.4)} ${f(tip[0] + r)},${f(dy + r)} ${f(tip[0])},${f(dy + r)} C${f(tip[0] - r)},${f(dy + r)} ${f(tip[0] - r)},${f(dy - r * 0.4)} ${f(tip[0])},${f(dy - r - 2.2 * drop)} Z`;
    s += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${TK.wet}" stroke="${TK.wet}" stroke-width="${f(2 / px)}" stroke-linejoin="round"/><path d="${d}" fill="#dfeeff" opacity="0.85"/><g clip-path="url(#${id})"><circle cx="${f(tip[0] - r * 0.55)}" cy="${f(dy - r * 0.35)}" r="${f(r * 1.05)}" fill="none" stroke="#9fb8e8" stroke-width="${f(r * 0.7)}"/></g>` + circ(tip[0] + r * 0.35, dy - r * 0.2, r * 0.22, "#ffffff");
  }
  return s;
}
export function tikEnv(ts, vol = 1) {
  if (ts < 0 || ts > 0.5) return { bob: 0, throat: 0, slip: 0, shiver: 0, tap: 0, hit: 0 };
  const up = clamp(ts / 0.067), dn = ts < 0.067 ? 1 : clamp(1 - (ts - 0.067) / 0.2);
  return { bob: (1 + 2 * vol) * up * dn, throat: ts < 0.067 ? 0.8 : 0, slip: ts < 0.1 ? 3 : 0, shiver: ts < 0.25 ? 1.2 * (1 - ts / 0.25) : 0, tap: ts < 0.067 ? 3 * ts / 0.067 : ts < 0.1 ? 3 : 0, hit: ts >= 0.1 && ts < 0.134 ? 1 : 0 };
}
// ---- hair: ONE matted mass 3 u proud of the skull (6 lumps of 1-2 u, widest 34 u) falling in screen space past both sides of the face, its lower edge the 9 locks
function lumpy(P, count, amp, seed) {
  const N = P.length; let A = 0;
  for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N]; A += a[0] * b[1] - b[0] * a[1]; }
  const sg = A > 0 ? 1 : -1;
  return P.map((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], t = nrm([b[0] - a[0], b[1] - a[1]]), u = i / N * count, k = Math.floor(u), bump = amp * (0.5 + 0.5 * hash(seed + k)) * Math.sin(Math.PI * (u - k)) ** 2; return [p[0] + t[1] * sg * bump, p[1] - t[0] * sg * bump]; });
}
function hairMass(hc, hs, view, t, S, o = {}) {
  const X = (x, y) => [hc[0] + x * hs, hc[1] + y * hs];
  const base = crDense([[-13, -12], [-16.2, -3], [-17, 6], [-15.8, 13.5], [-9, 16.4], [0, 17], [9, 16.4], [15.8, 13.5], [17, 6], [16.2, -3], [13, -12], [6, -19.5], [-6, -19.5]].map(([x, y]) => X(x, y)), 5, true);
  const mass = lumpy(base, 6, 1.6 * hs, 300);
  const xs = view === "b" ? [-15, -12.5, -10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10, 12.5, 15] : [-16.4, -14.8, -13.2, -11.6, -10.0, -8.6, 8.6, 10.0, 11.6, 13.2, 14.8, 16.4];
  const floorTip = o.floorY ?? -4, roots = xs.map((x, i) => {
    const ry = hc[1] + hs * (view === "b" ? 12 : 12), tipY = floorTip - 4 * hash(80 + i), L = Math.max(8, Math.min(46, tipY - ry) + (i % 3) * 1.5);
    const n = xs.length, Lr = L * (0.78 + 0.3 * hash(75 + i));
    return { x: hc[0] + x * hs, y: ry, L: o.lockLen ? o.lockLen * (0.8 + 0.4 * hash(70 + i)) : Lr, w: 3.8 + 1.4 * hash(90 + i), amp: 0.25 + 0.2 * hash(95 + i), seed: 70 + i, i, flare: (i === 0 ? -1.6 : i === n - 1 ? 1.6 : 0) };
  });
  const locks = roots.map((r) => lockPoly(r, { t, sway: o.sway ?? 0.5 }));
  return { mass: body([{ pts: mass, fill: TK.hair }], { rim: o.rim !== false, ink: 1.4 }) + (o.lines === false ? "" : lineStrands(hc, hs)), locks, lockSvg: () => body(locks.map((l) => ({ pts: l.poly, fill: TK.hair })), { rim: o.rim !== false, ink: 1.2, others: [mass] }) + strandLines(locks, 14, TK.strand, 0.5) };
}
function lineStrands(hc, hs) {   // 5 strand lines across the mass
  let s = ""; for (let i = 0; i < 5; i++) s += lineP(`M${f(hc[0] + (-14 + i * 7) * hs)},${f(hc[1] + (-8 + hash(210 + i) * 3) * hs)} q${f((hash(220 + i) - 0.5) * 3)},${f(8 * hs)} ${f((hash(230 + i) - 0.5) * 3)},${f(18 * hs)}`, TK.strand, 0.5);
  return s;
}
// ---- the rig of each view (O units); sink slings the chest and head down between the planted shoulder blades
function rig(view, S) {
  let R;
  if (view === "q" || view === "s") {
    R = { SN: [10, -62], SF: [22, -60], EN: [12, -28], EF: [36, -29], WN: [38, -3], WF: [62, -4], K1: [-32, -40], K2: [6, -38], F1: [-22, 0], F2: [-4, 0], Hn: [-5, -19 - 6 * S], Hf: [-2, -20 - 6 * S], hip: [-14, -22 - 6 * S], H: [4, -70], C: [20 + 6 * S, -58 + 12 * S], Hc: [36 + 8 * S, -50 + 30 * S], tilt: 24 + 28 * S, fx: view === "s" ? 0.95 : 0.75, wF: [26, 8], mir: false, ln: [36, 36], lf: null };
    if (view === "s") { R.SF = [R.SN[0] + 4, R.SN[1] + 1]; R.EF = [R.EN[0] + 4, R.EN[1]]; R.WF = [R.WN[0] + 4, R.WN[1]]; R.wF = [5, 1]; R.K2 = [R.K1[0] + 4, R.K1[1] + 1]; R.F2 = [R.F1[0] + 4, 0]; R.Hf = [R.Hn[0] + 3, R.Hn[1]]; }
    const A2 = [R.F2[0] + 1, -6.4]; R.lf = view === "s" ? [36, 36] : [Math.hypot(R.Hf[0] - R.K2[0], R.Hf[1] - R.K2[1]), Math.hypot(R.K2[0] - A2[0], R.K2[1] - A2[1])];
  } else {
    const wx = view === "f" ? 31 : 32;
    R = { SN: [-12, -62], SF: [12, -62], EN: [-wx, view === "f" ? -35 : -36], EF: [wx, view === "f" ? -35 : -36], WN: [view === "f" ? -24 : -26, 0], WF: [view === "f" ? 24 : 26, 0], K1: [view === "f" ? -21 : -22, view === "f" ? -34 : -36], K2: [view === "f" ? 21 : 22, view === "f" ? -34 : -36], F1: [view === "f" ? -13 : -14, 0], F2: [view === "f" ? 13 : 14, 0], Hn: [-7, -19 - 6 * S], Hf: [7, -19 - 6 * S], hip: [0, -22 - 6 * S], H: [0, -70], C: [0, -58 + 12 * S], Hc: view === "f" ? [0, -40 + 28 * S] : [0, -50 + 24 * S], tilt: view === "f" ? 8 + 14 * S : 0, fx: 0, wF: null, mir: true };
    const ln = (H, K, F) => [Math.hypot(H[0] - K[0], H[1] - K[1]), Math.hypot(K[0] - (F[0] + 1), K[1] + 6.4)];
    R.ln = ln([-7, -19], R.K1, R.F1); R.lf = ln([7, -19], R.K2, R.F2);
  }
  return R;
}
// ---- the torso of the 3/4 views: back line with 11 bumps in ONE outline, two shoulder-blade ridges, 7 rib bars on dark gaps, concave belly, hip knob
function torsoQ(R, S, det, br) {
  const spine = [[-16, -24 - 6 * S], [-12, -44 - 2 * S], [-4, -62], [4, -70], [12 + 3 * S, -67 + 5 * S], R.C], n = 18, B = crDense(spine, n), N = B.length;
  const tgs = B.map((_, i) => nrm([B[Math.min(N - 1, i + 1)][0] - B[Math.max(0, i - 1)][0], B[Math.min(N - 1, i + 1)][1] - B[Math.max(0, i - 1)][1]])), disp = new Array(N).fill(0);
  for (let v = 0; v < 11; v++) {
    const c = Math.round((0.08 + 0.84 * v / 10) * (N - 1)), h = 1.3 * (0.72 + 0.28 * Math.sin(Math.PI * (v + 0.5) / 11));
    for (let j = -2; j <= 2; j++) if (c + j >= 0 && c + j < N) disp[c + j] = Math.max(disp[c + j], h * Math.cos(Math.PI / 2 * j / 2.2) ** 2);
  }
  const back = B.map((p, i) => [p[0] + tgs[i][1] * disp[i], p[1] - tgs[i][0] * disp[i]]);
  const cx = R.C[0], cy = R.C[1], k8 = 8 * S, front = crDense([[cx + 4, cy + 6], [cx + 1 + 0.5 * S, cy + 14 + k8 * 0.2], [14 + 3 * S, -39.5 + k8 * 0.5], [6, -37.5 + k8 * 0.3], [-3, -37.5], [-9, -35.5], [-12.5, -30], [-15.5, -26 - 6 * S]], 6);
  const poly = [...back, ...front.slice(0, -1)];
  const parts = [{ pts: poly, fill: TK.skin, shade: TK.shade, frac: 0.42 }, { pts: ellipsePoly([-14, -27 - 5 * S], 3.2, 3, 0), fill: TK.skin }];
  // shoulder blades: two rounded ridges 12 u x 3 u proud of the back line, sheen streak on the moon side
  let sheen = "";
  [0.5, 0.67].forEach((u, k) => { const i = Math.round(u * (N - 1)), c = [B[i][0] + tgs[i][1] * 1.0, B[i][1] - tgs[i][0] * 1.0], ang = Math.atan2(tgs[i][1], tgs[i][0]) * 180 / Math.PI; parts.push({ pts: ellipsePoly(c, 6, 1.6, ang, 16), fill: TK.skin }); const nv = [tgs[i][1], -tgs[i][0]]; sheen += lineP(lineD([[c[0] - tgs[i][0] * 4 + nv[0] * 1.2, c[1] - tgs[i][1] * 4 + nv[1] * 1.2], [c[0] + tgs[i][0] * 3.5 + nv[0] * 1.2, c[1] + tgs[i][1] * 3.5 + nv[1] * 1.2]]), TK.sheen, 0.5, `opacity="0.8"`); });
  let s = body(parts);
  if (det >= 1) {
    // 7 rib bars (light, 2.0 u) on dark gaps (1.6 u), 12/14/16/18/18/16/13 u, curving down and forward from the spine between (-10,-50) and (12,-67); the lowest two end free
    const A0 = [-10, -50 - 0.8 * S], A1 = [12, -67 + 2 * S], Ls = [12, 14, 16, 18, 18, 16, 13], tcid = uid("t"), rib = (i) => {
      const r0 = lerp2(A0, A1, i / 6 * 0.8), L = Ls[i] + (i < 2 ? 2.5 : 0) + br * 0.8, P = [r0]; let x = r0[0], y = r0[1];
      for (let k = 1; k <= 10; k++) { const a = 48 + 36 * (k / 10) ** 1.1 - i * 1.5; x += Math.cos(rad(a)) * L / 10; y += Math.sin(rad(a)) * L / 10; P.push([x, y]); }
      return P;
    };
    const ribs = [0, 1, 2, 3, 4, 5, 6].map(rib);
    s += `<clipPath id="${tcid}"><path d="${polyD(poly)}"/></clipPath><g clip-path="url(#${tcid})">` + ribs.map((P) => lineP(lineD(crDense(P, 3)), TK.socket, 3.6)).join("") + ribs.map((P) => `<path d="${polyD(taperPoly(P, [2.0, 2.0, 1.9, 1.8, 1.7, 1.6, 1.6, 1.5, 1.5, 1.4, 1.3], { n: 3 }))}" fill="${TK.skin}"/>`).join("") + `</g>`;
    [0, 1].forEach((i) => { s += `<path d="${polyD(taperPoly(ribs[i], [2.0, 2.0, 1.9, 1.8, 1.7, 1.6, 1.6, 1.5, 1.5, 1.4, 1.3], { n: 3 }))}" fill="${TK.skin}" stroke="${INK}" stroke-width="${f(0.8 * LWS)}" stroke-linejoin="round"/>`; });
    s += ribs.map((P) => lineP(lineD(crDense(P.slice(0, 8).map((p) => [p[0] + 0.1, p[1] - 0.8]), 3)), TK.sheen, 0.5, `opacity="0.8"`)).join("");
    s += sheen + lineP(`M${f(cx + 1)},${f(cy + 4)} l7,3 M${f(cx - 1)},${f(cy + 5)} l6,5`, TK.shade, 0.7);
    for (let v = 0; v < 11; v++) { const i = Math.round((0.08 + 0.84 * v / 10) * (N - 1)), p = back[i], nv = [tgs[i][1], -tgs[i][0]]; s += lineP(lineD([[p[0] - nv[0] * 0.5, p[1] - nv[1] * 0.5], [p[0] - nv[0] * 1.3 - tgs[i][0] * 0.4, p[1] - nv[1] * 1.3 - tgs[i][1] * 0.4]]), TK.shade, 0.6); }
  }
  return { svg: s, back, poly };
}
function torsoFB(R, view, S, det) {
  const poly = crDense([[-12, -62], [-5, -69], [0, -70], [5, -69], [12, -62], [9.5, -44], [8, -26], [-8, -26], [-9.5, -44]], 6, true);
  let s = body([{ pts: poly, fill: TK.skin, shade: TK.shade, frac: 0.4 }, { pts: ellipsePoly([-11.5, -62], 3, 2, 0), fill: TK.skin }, { pts: ellipsePoly([11.5, -62], 3, 2, 0), fill: TK.skin }]);
  if (det >= 1) {
    const id = uid("t"); s += `<clipPath id="${id}"><path d="${polyD(poly)}"/></clipPath><g clip-path="url(#${id})">`;
    for (let i = 0; i < 7; i++) { const y = -58 + i * 4.2 + R.C[1] + 58, L = [12, 14, 16, 18, 18, 16, 13][i] * 0.42; const a = `M-1.2,${f(y)} q${f(-L * 0.5)},0.4 ${f(-L)},${f(3.2)}`, b = `M1.2,${f(y)} q${f(L * 0.5)},0.4 ${f(L)},${f(3.2)}`; if (view === "f") s += lineP(a, TK.socket, 3.2) + lineP(b, TK.socket, 3.2) + lineP(a, TK.skin, 1.8) + lineP(b, TK.skin, 1.8); }
    s += `</g>`;
    if (view === "b") for (let i = 0; i < 11; i++) { const y = -66 + i * 4; s += `<path d="${polyD(ellipsePoly([0, y], 1.4, 0.8))}" fill="${TK.skin}" stroke="${INK}" stroke-width="0.0"/>` + lineP(`M0,${f(y + 0.8)} l0,1.1`, TK.shade, 0.5); }
  }
  return { svg: s, poly };
}

export function crouch(st = {}) {
  const view = st.view ?? "q", t = st.t || 0, S = st.sink || 0, det = st.detail ?? 1, moon = st.moon ?? null, backlit = st.backlit ?? 1, R = rig(view, S), rim = st.rim !== false;
  const bg = st.bg ?? "#fff0cc", br = (st.breath ?? 1) * (0.5 + 0.5 * Math.sin(2 * Math.PI * t / 5)), bob = st.bob || 0, hs = 1.15, qv = view === "q" || view === "s";
  const G = st.ground ?? {}, gs = (k) => (G[k] ?? 1.5) - 1.5;   // a ground value is the height of the claw TIPS (+ = lower; default 1.5 = 1.5 u inside the ridge line)
  CONTACTS = {};
  const wopt = { moon, backlit, detail: det, t, shiver: st.shiver || 0, bg, sky: st.sky, flex: 0.5 + 0.5 * Math.sin(t * 2), rim };
  let s = "";
  if (qv) s += wing({ ...wopt, dx: R.wF[0], dy: R.wF[1], wi: 1 }) + wing({ ...wopt, wi: 0 });
  else s += wing({ ...wopt, wi: 0 }) + wing({ ...wopt, mir: true, wi: 1 });
  const ang = qv ? 35 : undefined;
  const farArm = crArm(R.SF, R.EF, [R.WF[0], R.WF[1] + gs("WF")], gs("WF"), { name: "WF", far: true, det, rim, ang, tap: st.tap || 0 });
  const nearArm = crArm(R.SN, R.EN, [R.WN[0], R.WN[1] + gs("W")], gs("W"), { name: "W", det, rim, ang });
  const legFar = crLeg(R.Hf, R.K2, R.F2[0], gs("F2"), view, { name: "F2", l1: R.lf[0], l2: R.lf[1], det, rim });
  const legNear = crLeg(R.Hn, R.K1, R.F1[0], gs("F1"), view, { name: "F1", l1: R.ln[0], l2: R.ln[1], det, rim });
  const tor = qv ? torsoQ(R, S, det, br) : torsoFB(R, view, S, det);
  // snapped nipa strands bent up beside the claw tips (3 slivers 6 x 1 u + a 2 u contact shadow)
  const strandsAt = (c, g, k) => strands(c.lowX + 2, g, k);
  const hands = qv ? strandsAt(nearArm.tip, gs("W"), 0) + strandsAt(farArm.tip, gs("WF"), 1) : "";
  // ---- neck, head, hair
  const hc = [R.Hc[0], R.Hc[1]], tilt = R.tilt + bob, a = rad(tilt), jaw = [hc[0] - Math.sin(a) * 11 * hs, hc[1] + Math.cos(a) * 11 * hs];
  const neckPoly = taperPoly([R.C, lerp2(R.C, jaw, 0.5), jaw], [7.5, 5.2, 8.5], { n: 6 });
  let neck = body([{ pts: neckPoly, fill: TK.skin, shade: TK.shade, frac: 0.4 }], { rim: false }) + lineP(lineD([add2(lerp2(R.C, jaw, 0.1), [1, 0], -1.4), add2(lerp2(R.C, jaw, 0.8), [1, 0], -1.0)]), TK.shade, 0.5) + lineP(lineD([add2(lerp2(R.C, jaw, 0.1), [1, 0], 1.4), add2(lerp2(R.C, jaw, 0.8), [1, 0], 1.2)]), TK.shade, 0.5);
  const tp = st.tongue > 0 || st.slip > 0 || st.drop > 0 ? { len: st.tongue || (st.slip || 0) / 150, drop: st.drop || 0, t, hl: t * 18, sway: 0.4, w0: 2.0, w1: 0.9 } : null;
  const hair = hairMass([hc[0], hc[1]], hs, view, t, S, { sway: 0.5, rim, floorY: -4 });
  let head = "";
  if (view === "b") head = `<g transform="translate(${f(hc[0])},${f(hc[1])}) scale(${hs})">${wilted(11, -4, 0, det)}</g>`;
  else head = `<g transform="translate(${f(hc[0])},${f(hc[1])}) rotate(${f(tilt)}) scale(${hs})">${nightHead({ fx: R.fx, sink: S, detail: det, gravRot: -tilt, smile: st.smile ?? 1, lens: st.lens, open: st.open, look: st.look, lookY: st.lookY ?? 1, blink: st.blink, shadowSide: 1, rim, moonDir: rotv(MOONV, -tilt), tongueOpts: tp, headRot: tilt, iris: st.iris ?? 2.6 })}</g>`;
  const throat = st.throat ? ellp(lerp(R.C[0], hc[0], 0.55) + 1, lerp(R.C[1], hc[1], 0.55) + 1.4, 0.8 * st.throat + 0.2, 0.8 * st.throat + 0.2, TK.shade, `opacity="0.9"`) : "";
  // far side first, near side after the torso; hair mass behind the head, locks over the chest
  s += farArm.svg + legFar.svg + tor.svg + legNear.svg + nearArm.svg + hands + neck + throat + hair.mass + head + hair.lockSvg();
  return s;
}

// ---- flight: hunched, long arms hanging 40 u below the body; origin = body centre, span 192 u; head r 10, hands at scale 0.28 (palm 9.8 u)
export function flyer(st = {}) {
  const flap = st.flap ?? 0, fl = { L: st.flapL ?? flap, R: st.flapR ?? flap }, rot = st.rot ?? 0, t = st.t || 0, bank = st.bank || 0;
  let moon = st.moon ?? null; const bg = st.bg ?? "#fff0cc";
  if (moon && st.moonWorld) { const a = rad(-rot); moon = { cx: moon.cx * Math.cos(a) - moon.cy * Math.sin(a), cy: moon.cx * Math.sin(a) + moon.cy * Math.cos(a), r: moon.r }; }
  const lag = (k) => Math.sin(t * 6.5 - k), DK = "#160a14";
  let s = "";
  const wingSide = (side) => {
    const F = fl[side], sx = 1 - 0.25 * Math.abs(F), a = rad(F * 28), sg = side === "L" ? -1 : 1;
    const Q = ([x, y], fixed) => { if (fixed) return [sg * x, y]; const px = (x - 6) * sx, py = y + 4, an = -a, rx = px * Math.cos(an) - py * Math.sin(an), ry = px * Math.sin(an) + py * Math.cos(an); return [sg * (rx + 6), ry - 4]; };
    const S0 = Q([6, -4], true), El = Q([38, -22]), Wr = Q([70, -12]), T1 = Q([96, -4]), T2 = Q([86, 22]), T3 = Q([62, 34]), Rt = Q([6, 22], true), c1 = Q([84, 6]), c2 = Q([70, 18]), c3 = Q([36, 18]);
    const poly = [S0, El, Wr, T1, ...qb(T1, c1, T2, 8), ...qb(T2, c2, T3, 8), ...qb(T3, c3, Rt, 8)], d = polyD(poly), wid = uid("w");
    let w = body([{ pts: poly, fill: TK.wing }], { ink: 1.4 });
    const panels = [`M${pt(Wr)} L${pt(T1)} Q${pt(c1)} ${pt(T2)} Z`, `M${pt(Wr)} L${pt(T2)} Q${pt(c2)} ${pt(T3)} Z`, `M${pt(Wr)} L${pt(T3)} Q${pt(c3)} ${pt(Rt)} Z`];
    w += `<clipPath id="${wid}"><path d="${d}"/></clipPath><g clip-path="url(#${wid})">`;
    if (moon) { const cid = uid("m"); w += `<clipPath id="${cid}"><circle cx="${f(moon.cx)}" cy="${f(moon.cy)}" r="${f(moon.r)}"/></clipPath><g clip-path="url(#${cid})">${panels.map((p) => fillP(p, TK.red, `opacity="0.85"`)).join("")}</g>`; }
    w += [T1, T2, T3].map((p) => lineP(`M${pt(Wr)} L${pt(p)}`, TK.wing, 3)).join("") + lineP(`M${pt(S0)} L${pt(El)} L${pt(Wr)}`, TK.wing, 6) + `</g>`;
    [T1, T2, T3].forEach((p, i) => { const dxv = p[0] - Wr[0], dyv = p[1] - Wr[1]; const A = [Wr[0] + dxv * 0.12, Wr[1] + dyv * 0.12 + 2], B = [Wr[0] + dxv * 0.85, Wr[1] + dyv * 0.85 + 2]; w += lineP(`M${pt(A)} L${pt(B)}`, "#0b0710", 0.6); for (let j = 0; j < 4; j++) { const u = 0.25 + j * 0.18, an = Math.atan2(dyv, dxv) + (j % 2 ? 1 : -1) * rad(35 + 12 * hash(40 + i * 5 + j)), Lb = 4 + 5 * hash(41 + i + j); w += lineP(`M${f(lerp(A[0], B[0], u))},${f(lerp(A[1], B[1], u))} l${f(Math.cos(an) * Lb)},${f(Math.sin(an) * Lb)}`, "#0b0710", 0.45); } });
    [[T2, T3, 0.3], [T3, Rt, 0.55], [T1, T2, 0.5]].forEach(([a_, b_, u], i) => { const p = [lerp(a_[0], b_[0], u), lerp(a_[1], b_[1], u)], inM = moon && Math.hypot(p[0] - moon.cx, p[1] - moon.cy) < moon.r; w += fillP(`M${f(p[0] - 1.4)},${f(p[1] - 0.8)} L${f(p[0] - sg * 3.4)},${f(p[1] - 3.6)} L${f(p[0] + 1.4)},${f(p[1] + 0.2)} Z`, inM ? bg : (st.sky ?? "#2a1450")); });
    w += claw(Wr[0], Wr[1], sg > 0 ? -95 : -85, 12, 3.2, 70, sg);
    return w;
  };
  s += wingSide("L") + wingSide("R");
  // body: low head r 10, bent teardrop, folded legs, long arms with real hands hanging
  const bobY = 4 * Math.max(0, lag(0)), parts = [], claws = [];
  for (const sg of [-1, 1]) {
    const sw = 6 * lag(1 + sg), P = [[sg * 5, -2], [sg * 8 + sw * 0.3, 14], [sg * 7 + sw, 36]];
    parts.push({ pts: taperPoly(P, [3.2, 3.2, 2.6], { n: 6 }), fill: DK });
    const hp = crHandParts(P[2], 90, { skin: DK }); parts.push(...hp.parts); claws.push(crClaws(hp.anchors, { cl: 8, rw: 2.8, rim: true }).svg);
  }
  for (const P of [[[-3, 14], [-5, 24], [-6, 34]], [[3, 14], [5, 24], [6, 33]]]) parts.push({ pts: taperPoly(P, [3, 2.4, 1.6], { n: 6 }), fill: DK });
  parts.push({ pts: crDense([[-6, -6], [-8, 6], [0, 26], [8, 6], [6, -6], [0, -9]], 6, true), fill: DK });
  parts.push({ pts: ellipsePoly([0, -12], 10, 10, 0, 22), fill: DK });
  for (let i = 0; i < 4; i++) { const P = [[-6 + i * 1.8, -16 + i * 2], [-13 - i * 2 + 2 * lag(i), -11 + i * 3], [-24 - i * 2 + 3 * lag(i + 1), -6 + i * 4]]; parts.push({ pts: taperPoly(P, [2.4, 1.6, 0.3], { n: 5 }), fill: DK, rim: false }); }
  let b = `<g transform="translate(0,${f(bobY)})">` + body(parts, { ink: 1.4 }) + claws.join("");
  b += circ(3.2, -13, 1.1, TK.iris) + circ(7.2, -13.2, 1.1, TK.iris) + lineP("M0.6,-6.6 Q4.4,-5 8.4,-7.4", TK.teeth, 0.9) + `</g>`;
  s += b;
  if (st.salt) for (let i = 0; i < 14; i++) s += circ(-8 - hash(i + 200) * 40 - i * 1.5, -8 + (hash(i + 230) - 0.5) * 30 + i * 0.6, 0.5, "#ffffff");
  return `<g transform="rotate(${f(rot + bank)})">${s}</g>`;
}

// ---- HELD MOMENT (shot 20) in screen px, 1080 x 1920 at 24 px/u: Sela's face hanging upside down through the roof gap (v3: Sol's sheet).
// Head centre (540, 1010), eyes y 1046, face 523 px wide (48 %), chin y 667, gap edge y 266 (HF_GY u above the centre); thatch across the top 15 %.
// Layers: [bg: room + roof underside + sky in the gap] <g figure: hair mass, neck, face, tongue, cheek strands, flower> [roof: front thatch + 2 poles]
// <g hand>. The face is drawn upright in head space (chin +y) and turned 180 deg; hair, tongue, hand and roof are in screen space.
export const CAPS = { crouchGround: true, heldScale: 24 };
const HF = { hair: "#1a1020", strand: "#3a2a44", strandL: "#4c3a58", lip: "#6a1424", lipS: "#4a0e1a", lipHi: "#a2404e", nost: "#1e1418", glow: "#f2c230", crease: "#343b30", creaseS: "#262b23", amber: "#ffb45a", sky: "#5a46c0", room: "#2a0f38" };
const HF_GY = -31;
const q2 = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
const q2t = (a, c, b, u) => nrm([2 * (1 - u) * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (b[1] - c[1])]);
const HF_OUT = crDense([[0, -14.2], [-7.6, -12.6], [-10.5, -8], [-10.9, -3], [-10.7, 1.2], [-9.8, 4.8], [-9.1, 8.1], [-6.8, 11.4], [-3.6, 13.6], [0, 14.3], [3.6, 13.6], [6.8, 11.4], [9.1, 8.1], [9.8, 4.8], [10.7, 1.2], [10.9, -3], [10.5, -8], [7.6, -12.6]], 5, true);
const HF_SHADE = [[-0.5, -17], [-0.4, -6.2], [-0.9, -3.4], [-1.4, 1.6], [-2.9, 4.2], [-2.2, 5.9], [-0.6, 6.5], [-0.3, 8.6], [-0.4, 11.4], [-1.0, 13.2], [-1.4, 16], [-14, 16], [-14, -17]];
// one smiling, half-closed eye (head space): ex centre x, dir = +1 / -1 toward the outer corner
function hfEye(ex, dir, o) {
  const open = o.open, ey = -1.5, inn = [ex - dir * 2.9, -1.2], out = [ex + dir * 3.1, -1.85], cu = [ex - dir * 0.3, -1.2 - 3.0 * open], cl = [ex + dir * 0.2, -0.15], id = uid("he"), shade = dir < 0;
  let s = ellp(ex, -1.3, 3.4, 1.9, TK.socket) + fillP(`M${f(ex - 3.2)},-3.3 Q${f(ex)},-5.2 ${f(ex + 3.2)},-3.3 Q${f(ex)},-4.1 ${f(ex - 3.2)},-3.3 Z`, TK.shade, `opacity="0.9"`);
  s += ellp(ex, -1.35, 3.3, 0.95, HF.glow, `opacity="0.16"`);
  // laugh lines: 3 curved creases fanning from the outer corner (Sela's, the same in the day)
  [[-32, 2.0], [-2, 2.5], [28, 1.9]].forEach(([a, L]) => { const b = [out[0] + dir * 0.35, out[1] + 0.1], v = [dir * Math.cos(rad(a)), Math.sin(rad(a))], e = add2(b, v, L), m = add2(lerp2(b, e, 0.5), [-v[1] * dir, v[0] * dir], 0.32); s += lineP(`M${pt(b)} Q${pt(m)} ${pt(e)}`, shade ? HF.creaseS : HF.crease, 0.32); });
  s += lineP(`M${f(ex - dir * 2.2)},0.25 Q${f(ex + dir * 0.3)},1.15 ${f(ex + dir * 2.6)},0.1`, shade ? HF.creaseS : HF.crease, 0.2, `opacity="0.75"`);   // the cheek pushed up under the eye (smiling)
  s += lineP(`M${f(inn[0] + dir * 0.3)},-2.1 Q${f(ex)},${f(-3.4 - open * 0.4)} ${f(out[0] - dir * 0.4)},-2.65`, "#454c48", 0.18);   // lid crease
  if (open < 0.08) return s + inkP(`M${pt(inn)} Q${f(ex)},-0.6 ${pt(out)}`, 0.4);
  const shape = `M${pt(inn)} Q${pt(cu)} ${pt(out)} Q${pt(cl)} ${pt(inn)} Z`, ix = ex + (o.look ?? 0) * 1.0, iy = -1.45 + (o.lookY ?? 0) * 0.35;
  s += `<clipPath id="${id}"><path d="${shape}"/></clipPath>` + fillP(shape, TK.rim) + `<g clip-path="url(#${id})">` + circ(ix, iy, 2.3, TK.iris) + `<circle cx="${f(ix)}" cy="${f(iy)}" r="2.1" fill="none" stroke="${TK.ring}" stroke-width="0.22"/>`;
  for (let i = 0; i < 8; i++) { const a = rad(i * 45 + 11); s += lineP(`M${f(ix + Math.cos(a) * 0.6)},${f(iy + Math.sin(a) * 0.6)} L${f(ix + Math.cos(a) * 1.8)},${f(iy + Math.sin(a) * 1.8)}`, TK.ring, 0.12); }
  s += circ(ix, iy, 0.3, "#0b0710") + circ(ix + 0.5 * dir, iy - 0.4, 0.2, TK.glint) + lineP(`M${pt(inn)} Q${pt(cu)} ${pt(out)}`, "#5a4a18", 0.7, `opacity="0.55"`) + `</g>`;
  return s + inkP(`M${pt(inn)} Q${pt(cu)} ${pt(out)}`, 0.42) + lineP(`M${pt(inn)} Q${pt(cl)} ${pt(out)}`, "#3a3020", 0.16, `opacity="0.8"`);
}
// the face, head space (upright; the caller turns it 180 deg). Returns { face, upperTeeth, root } so the tongue can go between the lips and the upper teeth.
function hfFace(o) {
  const open = o.open, lens = Math.min(3.4, Math.max(0.4, o.lens)), od = polyD(HF_OUT), cid = uid("hf"), sid = uid("hs");
  let s = `<path d="${od}" fill="${TK.skin}" stroke="${INK}" stroke-width="0.34" stroke-linejoin="round"/>`;
  let k = polyD(HF_SHADE.map(([x, y]) => [x, y]));
  let inner = fillP(k, TK.shade);
  // gaunt modelling: cheekbone sheen + hollow under it, temple veins, mottling, jaw line; the lamp's amber wedge on the lit jaw and chin (the upper face edge on screen)
  for (const d of [1, -1]) {
    const lit = d > 0;
    inner += fillP(`M${f(d * 10.1)},1.9 Q${f(d * 7.7)},3.0 ${f(d * 5.6)},3.7 Q${f(d * 7.9)},4.2 ${f(d * 9.7)},4.9 Z`, lit ? TK.shade : TK.socket, `opacity="0.9"`);
    if (lit) inner += lineP(`M${f(d * 5.2)},2.3 Q${f(d * 7.8)},1.3 ${f(d * 10.1)},0.6`, TK.sheen, 0.34, `opacity="0.75"`);
    inner += lineP(`M${f(d * 8.7)},-8.2 Q${f(d * 9.5)},-6.2 ${f(d * 9.0)},-4.3 M${f(d * 9.6)},-7.2 l${f(d * 0.5)},1.4`, TK.vein, 0.2, `opacity="0.8"`);
    inner += lineP(`M${f(d * 2.9)},4.3 Q${f(d * 5.4)},4.6 ${f(d * 7.3)},5.0`, lit ? TK.shade : HF.creaseS, 0.24, `opacity="0.8"`);   // nasolabial fold to the mouth corner
    inner += lineP(`M${f(d * 10.0)},4.6 Q${f(d * 9.0)},10.2 ${f(d * 3.2)},13.0`, lit ? TK.shade : TK.socket, lit ? 0.3 : 0.9, `opacity="${lit ? 0.85 : 0.6}"`);   // jaw line
  }
  [[-6.5, -9.5], [5.5, -10.2], [-1.5, -11.6], [2.2, -8.2], [-8.6, -5.4], [8.2, -6.2], [-2.6, 12.4], [3.4, 12.0], [6.4, 9.4], [-5.8, 8.8]].forEach(([x, y], i) => { inner += ellp(x, y, 0.7 + hash(90 + i) * 0.9, 0.5 + hash(110 + i) * 0.5, TK.mott, `opacity="0.55"`); });
  { const J = HF_OUT.filter(([x, y]) => x > 0.6 && y > 0.6).sort((a, b) => a[1] - b[1]), n = J.length, inw = J.map((p, i) => { const u = i / (n - 1), w = 1.3 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.1, c = nrm([-p[0], -p[1] * 0.6]); return add2(p, c, w); });
    inner += fillP(polyD([...J, ...inw.reverse()]), HF.amber, `opacity="0.5"`) + lineP(lineD(J.map((p) => add2(p, nrm([-p[0], -p[1]]), 0.3))), HF.amber, 0.28, `opacity="0.95"`); }
  inner += fillP("M-1.6,12.5 Q0,13.3 1.6,12.5 Q0,12.9 -1.6,12.5 Z", TK.shade);   // chin
  // eyes, brows, nose, mole
  const eo = { open, look: o.look, lookY: o.lookY };
  inner += hfEye(4.4, 1, eo) + hfEye(-4.4, -1, eo);
  for (const d of [1, -1]) inner += lineP(`M${f(d * 2.3)},-5.0 Q${f(d * 5.0)},-7.5 ${f(d * 8.1)},-5.3`, INK, 0.36);
  inner += lineP("M0.6,-3.2 Q0.9,0.8 1.0,3.4", TK.sheen, 0.3, `opacity="0.7"`) + ellp(0.5, 4.6, 1.0, 0.65, "#949b96", `opacity="0.7"`);
  inner += inkP("M2.8,4.2 C3.3,5.0 2.8,5.8 1.8,5.9 M-2.8,4.2 C-3.3,5.0 -2.8,5.8 -1.8,5.9", 0.18) + lineP("M-1.0,6.0 Q0,6.5 1.0,6.0", TK.shade, 0.2);
  inner += `<ellipse cx="1.25" cy="5.6" rx="0.66" ry="0.3" transform="rotate(18 1.25 5.6)" fill="${HF.nost}"/><ellipse cx="-1.25" cy="5.6" rx="0.66" ry="0.3" transform="rotate(-18 -1.25 5.6)" fill="${HF.nost}"/>`;
  inner += fillP("M-0.5,6.5 L0.5,6.5 L0,7.2 Z", TK.shade);
  inner += circ(-6.6, 3.4, 0.55, SELA.mark);
  // the mouth: wider than human (corners 2 u inside the face edge, turned 2 u toward the eyes), real lips, needle teeth in dark gums
  const A = [-8, 5.4], B = [8, 5.4], CU = [0, 10.6], CL = [0, 10.6 + 2 * 0.9 * lens], lensD = `M${pt(A)} Q${pt(CU)} ${pt(B)} Q${pt(CL)} ${pt(A)} Z`, lid = uid("hl");
  let m = fillP(lensD, TK.mouth) + `<clipPath id="${lid}"><path d="${lensD}"/></clipPath><g clip-path="url(#${lid})">` + lineP(`M${pt(A)} Q${pt(CU)} ${pt(B)}`, TK.gums, 1.1) + lineP(`M${pt(A)} Q${pt(CL)} ${pt(B)}`, TK.gums, 1.1);
  const needle = (p, n_, L, wd, col) => { const tg = [-n_[1], n_[0]]; return fillP(`M${f(p[0] - tg[0] * wd / 2)},${f(p[1] - tg[1] * wd / 2)} L${f(p[0] + n_[0] * L)},${f(p[1] + n_[1] * L)} L${f(p[0] + tg[0] * wd / 2)},${f(p[1] + tg[1] * wd / 2)} Z`, col); };
  const gap = (u) => 2 * u * (1 - u) * (CL[1] - CU[1]), nIn = (c, u, sg) => { const t_ = q2t(A, c, B, u); let n_ = [-t_[1], t_[0]]; if (n_[1] * sg < 0) n_ = [-n_[0], -n_[1]]; return n_; };
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, p = q2(A, CL, B, u), n_ = nIn(CL, u, -1); if (gap(u) > 0.5) m += needle(add2(p, n_, 0.3), n_, 0.35 * gap(u), 0.5, TK.back); }
  for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, p = q2(A, CL, B, u), n_ = nIn(CL, u, -1), L = (0.58 + 0.1 * hash(120 + i)) * gap(u) + 0.1; if (L > 0.3) m += needle(add2(p, n_, 0.25), n_, L, 0.4, TK.teeth); }
  m += `</g>`;
  let up = `<g clip-path="url(#${lid})">`;
  for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17, p = q2(A, CU, B, u), n_ = nIn(CU, u, 1), L = (0.58 + 0.1 * hash(140 + i)) * gap(u) + 0.1; if (L > 0.3) up += needle(add2(p, n_, 0.25), n_, L, 0.42, TK.teeth); }
  up += `</g>`;
  const upperLip = `M${pt(A)} C-5.4,6.1 -2.7,6.4 -1.1,6.5 Q-0.5,6.5 0,7.0 Q0.5,6.5 1.1,6.5 C2.7,6.4 5.4,6.1 ${pt(B)} Q${pt(CU)} ${pt(A)} Z`;
  const lb = (A[1] + 2 * CL[1] + B[1]) / 4 + 1.25, lowerLip = `M${pt(A)} Q${pt(CL)} ${pt(B)} C5.6,${f(lb - 1.0)} 2.4,${f(lb)} 0,${f(lb)} C-2.4,${f(lb)} -5.6,${f(lb - 1.0)} ${pt(A)} Z`;
  const lips = fillP(upperLip, HF.lip) + fillP(lowerLip, HF.lip) + `<g clip-path="url(#${sid})">${fillP(upperLip, HF.lipS)}${fillP(lowerLip, HF.lipS)}</g>` + lineP(`M0.9,${f(lb - 0.5)} Q2.4,${f(lb - 0.7)} 3.6,${f(lb - 1.2)}`, HF.lipHi, 0.26, `opacity="0.8"`) + inkP(`M${pt(A)} Q${pt(CU)} ${pt(B)} M${pt(A)} Q${pt(CL)} ${pt(B)}`, 0.12) + lineP("M-8,5.4 Q-8.8,4.9 -9.2,4.0 M8,5.4 Q8.8,4.9 9.2,4.0", TK.shade, 0.24);
  m += lips;
  if (o.mw != null && o.mw !== 1) m = `<g transform="scale(${f(o.mw)},1)">${m}</g>`;   // SOL R1 FIX 19: mouth width (0.6 = the 'Shh' purse); the root of the tongue stays on x 0
  s += `<clipPath id="${cid}"><path d="${od}"/></clipPath><clipPath id="${sid}"><path d="${k}"/></clipPath><g clip-path="url(#${cid})">${inner}${m}</g>`;
  const root = [0, (q2(A, CU, B, 0.5)[1] + q2(A, CL, B, 0.5)[1]) / 2];
  return { face: s, upperTeeth: up, root };
}
// the scalp hair in front of the skull above the hairline (head space, no ink: it joins the hanging mass)
const HF_CROWN = () => [...HAIRLINE, [11.4, -3.4], [11.7, -8.6], [8.2, -15.4], [0, -16.8], [-8.2, -15.4], [-11.7, -8.6], [-11.4, -3.4]];
// wet hair hanging straight down from the head (screen space, u from the head centre): one mass wider than the face, ragged pointed ends, thin strands
function hfHairBack(t) {
  const sideL = [[-8.4, -9.6], [-11.6, -7.6], [-13.7, -4.2], [-15.3, 0.6], [-16.7, 6.6], [-17.9, 13], [-18.9, 20], [-19.6, 26]];
  const sideR = sideL.map(([x, y], i) => [-x + (hash(330 + i) - 0.5) * 0.8, y + (hash(340 + i) - 0.5) * 0.8]).reverse();
  const bottom = [], NT = 12;
  for (let i = 0; i < NT; i++) {
    const x = -19 + i * 38 / (NT - 1), edge = i === 0 || i === NT - 1, sw = 0.6 * Math.sin(2 * Math.PI * 0.4 * t + i);
    if (i > 0) bottom.push([x - 38 / (NT - 1) / 2 + (hash(420 + i) - 0.5) * 0.8, 23.5 + 3 * hash(430 + i)]);
    bottom.push([x + (hash(400 + i) - 0.5) * 1.6 + sw * 0.4, (edge ? 28.5 : 30) + 6 * hash(410 + i)]);
  }
  const L = crDense(sideL, 4), R = crDense(sideR, 4), P = [...L, ...bottom, ...R, [0, -5.5]];
  const mid = uid("hm");
  let s = `<path d="${polyD(P)}" fill="${HF.hair}" stroke="${INK}" stroke-width="0.3" stroke-linejoin="round"/><clipPath id="${mid}"><path d="${polyD(P)}"/></clipPath>`;
  // loose pointed wisps past the ends, 16 strand lines with a slight wave, the amber lamp rim on 5 strand edges of the lit (left) side only
  for (let i = 0; i < 6; i++) { const x = -15 + i * 6 + (hash(450 + i) - 0.5) * 2, y0 = 22, y1 = 33 + 4 * hash(460 + i), Q = [[x, y0], [x + 0.4, (y0 + y1) / 2], [x + (hash(470 + i) - 0.5) * 1.6, y1]]; s += fillP(polyD(taperPoly(Q, [0.9, 0.6, 0.06], { n: 5 })), HF.hair); }
  const strands = [];
  s += `<g clip-path="url(#${mid})">`;
  for (let i = 0; i < 16; i++) {
    const x0 = -16.5 + i * 33 / 15 + (hash(480 + i) - 0.5) * 1.2, ax = Math.abs(x0), y0 = ax < 10.6 ? 3.2 + 7.3 * (1 - (ax / 10.8) ** 2) + 0.8 : -4 + (16.5 - ax) * 0.6, y1 = 24 + 6 * hash(490 + i), lean = x0 * 0.004, ph = hash(500 + i) * 6;
    const Q = []; for (let k = 0; k <= 10; k++) { const u = k / 10, y = lerp(y0, y1, u); Q.push([x0 + lean * (y - y0) + 0.38 * Math.sin(u * Math.PI * 2.2 + ph) * Math.min(1, u * 4), y]); }
    strands.push(Q); s += lineP(lineD(Q), i % 4 === 1 ? HF.strandL : HF.strand, 0.2);
  }
  strands.forEach((Q, i) => { if (i < 6 && i !== 3) s += lineP(lineD(Q.slice(5).map(([x, y]) => [x - 0.22, y])), HF.amber, 0.2, `opacity="0.85"`); });
  s += `</g>` + lineP(lineD(L.filter(([, y]) => y > 14).map(([x, y]) => [x + 0.25, y])), HF.amber, 0.24, `opacity="0.8"`);
  return s;
}
// wet strands stuck across the cheek edges (screen space)
function hfCheekStrands() {
  const st = (Q, w0) => fillP(polyD(taperPoly(Q, [w0, w0 * 0.8, w0 * 0.55, 0.08], { n: 6 })), HF.hair, `stroke="${INK}" stroke-width="0.1"`);
  return st([[-11.6, -6.6], [-10.2, -2.4], [-10.25, 2.4], [-11.0, 8.6]], 0.55) + st([[11.4, -6.9], [10.1, -2.2], [10.15, 2.6], [10.7, 9.0]], 0.5) + st([[11.0, -8.4], [9.8, -5.6], [9.65, -3.4], [9.95, -1.4]], 0.42) + lineP("M-10.6,-3.2 Q-10.35,-0.6 -10.45,1.6", HF.strandL, 0.12);
}
// the neck: a human neck stretched too long, about half the face's width, flaring into the jaw; two tendon wedges, the shadow side darker, no knob
function hfNeck() {
  const Lh = [[-4.9, -46], [-4.8, -33], [-4.5, -27], [-4.6, -22], [-5.3, -18], [-6.5, -14.6], [-8.1, -11.6], [-9.6, -8.6], [-9.6, -5.5]];
  const P = [...crDense(Lh, 4), ...crDense(Lh.map(([x, y]) => [-x, y]).reverse(), 4)], id = uid("hn");
  let s = `<path d="${polyD(P)}" fill="${TK.skin}" stroke="${INK}" stroke-width="0.34" stroke-linejoin="round"/><clipPath id="${id}"><path d="${polyD(P)}"/></clipPath><g clip-path="url(#${id})">`;
  s += fillP("M1.3,-46 Q1.0,-34 1.6,-26 Q2.4,-19 4.0,-14 Q5.4,-10.5 7.4,-8 L12,-8 L12,-46 Z", TK.shade);
  // two tendons (shade wedges) from behind the jaw corners, converging toward the gap
  s += fillP("M-6.9,-12.2 Q-4.2,-19 -1.5,-29 L-0.7,-29 Q-3.4,-18.6 -6.2,-11.6 Z", TK.shade, `opacity="0.95"`) + fillP("M6.9,-12.2 Q4.2,-19 1.5,-29 L0.7,-29 Q3.4,-18.6 6.2,-11.6 Z", TK.socket, `opacity="0.75"`);
  s += lineP("M-0.1,-27 Q0.1,-22 -0.5,-17", TK.sheen, 0.28, `opacity="0.5"`) + lineP("M-3.5,-44 Q-3.4,-36 -3.7,-29", TK.sheen, 0.2, `opacity="0.45"`);
  [[-2.8, -40], [-3.4, -24], [3.0, -33]].forEach(([x, y], i) => { s += ellp(x, y, 0.7 + hash(600 + i) * 0.5, 0.9, TK.mott, `opacity="0.6"`); });
  return s + `</g>`;
}
// a hooked claw (head-free version of claw(): lit by the lamp from below, amber rim on the lower side)
function hfClaw(x, y, dir, L, rw, hook, turn) {
  const P = clawPts(x, y, dir, L, hook, turn), W = P.map((_, i) => lerp(rw, 0.1, (i / (P.length - 1)) ** 0.9)), poly = taperPoly(P, W, { n: 1 });
  return `<path d="${polyD(poly)}" fill="${TK.claw}" stroke="${INK}" stroke-width="0.12" stroke-linejoin="round"/>` + rimRuns(poly, [], { w: 0.16, off: 0.12, color: HF.amber, dir: nrm([-0.4, 1]), cos: 0.2 });
}
// the hand gripping the eave pole: a thin long grey hand (palm + 4 finger lobes with knuckle bumps + thumb), long hooked black claws over the edge
function hfHand(t, o = {}) {
  // o (clawHand only; heldFace calls hfHand(t) and draws exactly as before): grip 0..1 (0.5 = the held-face hand), arm = extra forearm length in u
  const fl = 0.5 + 0.5 * Math.sin(t * 2), parts = [], G = o.grip ?? 0.5;
  const splay = 1 + (0.5 - G) * 0.8, lenK = 1 - (G - 0.5) * 0.4, curl = Math.max(0, G - 0.5) * 60, hookAdd = (G - 0.5) * 44;
  parts.push({ pts: o.arm ? taperPoly([[0.7, -16 - o.arm], [0.4, -16], [0.1, -11], [0, -7.2]], [4.2, 3.9, 3.5, 3.3], { n: 6 }) : taperPoly([[0.4, -16], [0.1, -11], [0, -7.2]], [3.9, 3.5, 3.3], { n: 6 }), fill: TK.skin });
  parts.push({ pts: crDense([[-1.8, -7.6], [1.8, -7.6], [2.7, -4.2], [3.5, -0.9], [2.6, 0.5], [0, 0.7], [-2.6, 0.5], [-3.6, -0.9], [-2.8, -4.2]], 5, true), fill: TK.skin, shade: TK.shade, frac: 0.36 });
  const fingers = [[-2.55, 0.86, -7], [-0.85, 1, -2], [0.85, 0.96, 3], [2.55, 0.78, 8]], tips = [];
  fingers.forEach(([x0, k, a0]) => {
    const a = a0 * splay, kk = k * lenK, v = [Math.sin(rad(a)), Math.cos(rad(a))], v2 = [Math.sin(rad(a - curl * 0.5)), Math.cos(rad(a - curl * 0.5))], v3 = [Math.sin(rad(a - curl)), Math.cos(rad(a - curl))];
    const j1 = [x0 + v[0] * 1.9 * kk, -0.4 + v[1] * 1.9 * kk], j2 = [j1[0] + v2[0] * 1.5 * kk, j1[1] + v2[1] * 1.5 * kk], tp = [j2[0] + v3[0] * 1.1 * kk, j2[1] + v3[1] * 1.1 * kk];
    parts.push({ pts: taperPoly([[x0, -1.2], [x0 + v[0] * 0.8, -0.2 + v[1] * 0.8], j1, lerp2(j1, j2, 0.5), j2, tp], [1.5, 1.32, 1.42, 1.22, 1.3, 1.05], { n: 5 }), fill: TK.skin });
    tips.push({ p: add2(tp, v3, 0.35), a: 90 - (a - curl), j1, j2, v, v2 });
  });
  parts.push({ pts: taperPoly([[-2.4, -5.0], [-3.9, -3.2], [-4.7, -1.2]], [2.0, 1.5, 1.15], { n: 5 }), fill: TK.skin });
  let deco = "";
  tips.forEach(({ j1, j2, v, v2 }) => { for (const [j, w] of [[j1, v], [j2, v2]]) { const n_ = [-w[1], w[0]]; deco += lineP(lineD([add2(j, n_, -0.45), add2(add2(j, n_, 0.45), w, 0.15)]), TK.shade, 0.12); } });
  fingers.forEach(([x0]) => { deco += ellp(x0, -1.0, 0.5, 0.3, TK.sheen, `opacity="0.6"`); });
  deco += lineP("M-1.7,-6.4 L-2.5,-1.6 M-0.4,-6.6 L-0.85,-1.6 M0.9,-6.6 L0.85,-1.6", TK.shade, 0.12, `opacity="0.55"`);
  parts[1].deco = deco;
  let s = body(parts, { rim: false, ink: 0.3 });
  tips.forEach(({ p, a }, i) => { s += hfClaw(p[0], p[1], a, 4.2, 1.0, 85 + fl * 6 + hookAdd, 1); });
  s += hfClaw(-4.9, -0.8, 115, 3.4, 1.0, 70 + hookAdd, -1);
  return s;
}
// ---- MISSING 1: the held-face hand as a free-standing hand (same drawing). Origin = the wrist (palm top), fingers +y, the forearm runs up (-y) arm u (22) so it can
// pass through the gap. st { t (claw flex 0.32 Hz), grip 0..1 (0.5 = the held-face hand; 0 open: fingers fanned and long, claws near straight; 1 hooked: fingers
// short, curled, claws hooked), rot deg about the wrist (0; + clockwise on screen), arm u (22) }. Size: palm 6.5 u wide, fingers 4.5 u, claws 4.2 u (K = 12: hand 150 px long).
export function clawHand(st = {}) {
  const prev = LWS; setLineScale(1);
  const g = `<g transform="rotate(${f(st.rot || 0)}) translate(0,7.4)">${hfHand(st.t || 0, { grip: clamp(st.grip ?? 0.5, 0, 1), arm: st.arm ?? 22 })}</g>`;
  setLineScale(prev);
  return g;
}
// stand-in roof (SET 1 `silence` replaces it): back = roof underside + the sky in the gap; front = the torn thatch edge with the gap, two poles
function hfRoofBack() {
  let s = `<rect width="1080" height="1920" fill="${HF.room}"/><rect y="1150" width="1080" height="770" fill="#ff9a3a" opacity="0.07"/><rect y="1560" width="1080" height="360" fill="#ff9a3a" opacity="0.07"/>`;
  s += `<rect width="1080" height="330" fill="#3a1448"/><path d="M405,0 L680,0 L665,190 L600,262 L540,250 L470,268 L415,200 Z" fill="${HF.sky}"/>`;
  return s;
}
function hfRoofFront() {
  const LC = ["#4a1c58", "#5e2468", "#3a1448", "#6a2a70"], edge = (x) => x < 400 ? 196 - x * 0.06 : x > 690 ? 168 + (x - 690) * 0.02 : 60;
  let s = `<path d="M0,0 L405,0 L405,${f(edge(399))} L0,${f(edge(0))} Z" fill="#4a1c58"/><path d="M690,0 L1080,0 L1080,${f(edge(1080))} L690,${f(edge(690))} Z" fill="#4a1c58"/>`;
  for (let i = 0; i < 46; i++) {
    const x = i * 25 - 20 + (hash(i + 520) - 0.5) * 10; if (x > 395 && x < 695) continue;
    const y0 = edge(x) - 120, L = 150 + hash(i + 500) * 80, w = 28 + hash(i + 700) * 16, tx = x + 18 + (hash(i + 900) - 0.5) * 16, ty = y0 + L;
    s += `<path d="M${f(x - w / 2)},${f(y0)} L${f(x + w / 2)},${f(y0)} L${f(tx)},${f(ty)} Z" fill="${LC[i % 4]}"/>`;
    if (i % 3 === 0) s += lineP(`M${f(x - w / 2 + 6)},${f(y0 + L * 0.55)} L${f(tx)},${f(ty)}`, HF.amber, 3, `opacity="0.75"`);
  }
  // torn leaves at the gap's edge, hanging over the neck's sides; the gap's top edge
  [[408, 40, 270, 34, 1], [432, 70, 248, 26, 3], [462, 30, 140, 22, 2], [688, 40, 262, 34, 1], [662, 70, 240, 26, 0], [622, 26, 128, 22, 2]].forEach(([x, y0, y1, w, c], i) => { const tx = x + (i < 3 ? 14 : -14); s += `<path d="M${f(x - w / 2)},${f(y0)} L${f(x + w / 2)},${f(y0)} L${f(tx + 4)},${f(y1 - 30)} L${f(tx)},${f(y1)} L${f(tx - 6)},${f(y1 - 40)} Z" fill="${LC[c]}"/>` + (i % 3 === 0 ? lineP(`M${f(tx - 6)},${f(y1 - 40)} L${f(tx)},${f(y1)}`, HF.amber, 3, `opacity="0.7"`) : ""); });
  s += `<path d="M400,0 L690,0 L690,104 L660,96 L632,122 L604,98 L572,118 L540,96 L508,120 L478,98 L446,124 L420,100 L400,110 Z" fill="#4a1c58"/>`;
  // the gap's torn near edge: a fringe of broken leaf ends hanging in front of the neck (y 150-290), some missing
  for (let i = 0; i < 10; i++) { if (i === 3 || i === 7) continue; const x = 418 + i * 25 + (hash(i + 560) - 0.5) * 8, w = 20 + hash(i + 570) * 12, y0 = 96 + hash(i + 580) * 14, y1 = 226 + hash(i + 590) * 62, tx = x + 10 + (hash(i + 600) - 0.5) * 14;
    s += `<path d="M${f(x - w / 2)},${f(y0)} L${f(x + w / 2)},${f(y0)} L${f(tx + 3)},${f(y1 - 24)} L${f(tx)},${f(y1)} L${f(tx - 5)},${f(y1 - 34)} Z" fill="${LC[(i + 1) % 4]}"/>` + (i % 3 === 1 ? lineP(`M${f(tx - 5)},${f(y1 - 34)} L${f(tx)},${f(y1)}`, HF.amber, 3, `opacity="0.7"`) : ""); }
  const pole = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, L = Math.hypot(x1 - x0, y1 - y0); let p = `<g transform="translate(${f(x0)},${f(y0)}) rotate(${f(a)})"><rect x="0" y="${-w / 2}" width="${f(L)}" height="${w}" rx="${w / 2}" fill="#6a2a5e" stroke="${INK}" stroke-width="5"/><rect x="8" y="${f(-w / 2 + 6)}" width="${f(L - 16)}" height="6" fill="#a8508a" opacity="0.8"/><rect x="8" y="${f(w / 2 - 12)}" width="${f(L - 16)}" height="6" fill="${HF.amber}" opacity="0.55"/>`; for (let k = 1; k < 4; k++) p += `<rect x="${f(L * k / 4)}" y="${-w / 2}" width="9" height="${w}" fill="#4a1c48"/>`; return p + `<ellipse cx="${f(L)}" cy="0" rx="9" ry="${w / 2}" fill="#8a4a6a" stroke="${INK}" stroke-width="4"/></g>`; };
  return s + pole(-40, 330, 425, 226, 46) + pole(1120, 150, 700, 236, 40);
}
export function heldFace(st = {}) {
  // st.k (MISSING 11): px per u. Given, it returns the face group ALONE (hair mass, neck, face, tongue, flower), no back / roof / hand, origin = the face centre
  // (the point the swing turns about; the face hangs upside down, the neck runs up (-y), the hair mass down (+y): neck top y -46 u, hair end +36 u). Default 24, full frame.
  const t = st.t || 0, K = st.k ?? 24, YC = st.yc ?? 1010, swing = 2.5 * Math.sin(2 * Math.PI * (t - 0.2) / 2.2), swingH = 2.5 * Math.sin(2 * Math.PI * t / 2.2), lift = st.lift || 0, salt = st.salt || 0;
  const blink = st.blink ?? (t > 1.2 && t < 1.5 ? Math.sin((t - 1.2) / 0.3 * Math.PI) : 0), lens = Math.max(st.lens ?? 2.6, 3.4 * salt), open = (st.open ?? 0.62) * (1 - blink) * (1 - salt), GY = HF_GY;
  const alone = st.k != null, roof = !alone && st.bg !== false && st.roof !== false, y0 = f(YC - lift * K);
  setLineScale(1);
  let g = alone ? `<g transform="scale(${f(K)})">` : `<g transform="translate(540,${y0}) scale(${K})">`;
  g += `<g transform="rotate(${f(swingH)} 0 ${GY}) rotate(${f(swing - swingH)} 0 0)">${hfHairBack(t)}</g>`;
  g += `<g transform="rotate(${f(swingH)} 0 ${GY})">${hfNeck()}</g>`;
  const fc = hfFace({ open, lens, look: st.look ?? 0.15, lookY: st.lookY ?? 0, mw: st.mw });
  const len = Math.min(st.tongue ?? 0.14, st.tongueMax ?? 0.14);
  const tg = tongue({ root: [0, 0], len, sway: 0.2, hl: t * 18, t, drop: st.drop ?? 0.85, w0: 0.7, w1: 0.4, ink: 0.12, px: K, wave: 0.24, waveL: 12 });
  g += `<g transform="rotate(${f(swingH)} 0 ${GY}) rotate(180)">${fc.face}${fillP(polyD(HF_CROWN()), HF.hair)}` + [[0.6, 0.9]].map(([a, b]) => lineP(lineD(HAIRLINE.slice(Math.round(a * (HAIRLINE.length - 1)), Math.round(b * (HAIRLINE.length - 1)) + 1).map(([x, y]) => [x, y + 0.25])), HF.amber, 0.24, `opacity="0.9"`)).join("");
  g += `<g transform="translate(${pt(fc.root)}) rotate(${f(-(180 + swingH))})">${tg}</g>${fc.upperTeeth}</g>`;
  g += `<g transform="rotate(${f(swingH)} 0 ${GY}) rotate(${f(swing - swingH)} 0 0)">${hfCheekStrands()}${wilted(14.0, -1.2, -24, 2, 1.3, 0.55)}</g>`;
  g += `</g>`;
  if (alone) return g;
  const hand = `<g transform="translate(192,${f(250 - lift * K)}) rotate(-13) scale(${K})">${hfHand(t)}</g>`;
  return (st.bg !== false ? hfRoofBack() : "") + g + (roof ? hfRoofFront() : "") + hand;
}
