// Legend "Strigoi" (Romania, Transylvania / Maramures): the dead grandmother who comes home and must count every seed
// spilled at the door. Design by Opus 5.5 (29 Nov 2026) from storyboards/series/legend/strigoi/DESIGN-BRIEF.md and
// STORY-v1.md, built on the Drude kit (legend-drude.mjs): hand-made, every wobble seeded with hash(), no Math.random,
// no clock; painted light = flat hand-cut blobs in screen blend. No lettering anywhere (the icon is a painted figure).
//
// SPACE  2D screen space (1080 x 1920). Sets are drawn in set px and framed by cam = { x, y, z } (set point at the frame
//        centre, z = zoom): frame(cam, svg). Characters are in cm, feet at 0, up = -y; ioana/bunicu/bunica/strigoi(x, y, k,
//        st) put the feet at (x, y) with k px per cm and return { svg, face {x,y,r}, hand {x,y} } in the caller's space.
// LIGHT  every set takes night 0..1: colours multiply toward the cold moon tint (tone()); warm(c, u) multiplies toward the
//        candle amber (the L04 memory), dawn(c, u) toward the rooster's gold. The candle is the one warm accent at night.
// PLANTS Grandma alive and Grandma strigoi are ONE head (bunicaHead / bunicaProfile, dead 0..1): same nose with the bump,
//        same mole on her right cheek, same brows and smile lines; dead changes only skin, eyes, scarf colour, cheeks.
//        The frame-0 nail (long, grey, a crack across it, a chipped corner) is the coffin nail of the last shot
//        (nail(): same crack). Her nails alive are short and clean (L04).
// HANDS  every hand is drawn at the end of an arm() tube that starts at a sleeve: no hand is ever drawn without its arm.
//
// API
//   resetIds()  defs()  vignette(a)  grade()  frame(cam, svg)  camPt(cam, p)  S = palette  tone(c,u) warm(c,u) dawn(c,u)
//   PARTS  arm(pts, o)          a jointed limb [shoulder, elbow, wrist] (any space) with a sleeve to o.cuff (0..1 along it).
//                               o { w [w0,w1,w2], skin, skinS, sleeve, sleeveS, cuff, style "ragged"|"stitch"|"shirt"|"knit"|
//                               "plain", lw (ink width), rim -1|0|1 (moon rim side), rimCol }
//          hand(x, y, k, o)     a hand at the wrist (x, y), fingers along rot deg (0 = down). o { rot, pose "point"|"flat"|
//                               "reach"|"claw"|"rest"|"count"|"open"|"pinch"|"fist", who "strigoi"|"bunica"|"ioana"|"bunicu",
//                               mirror, packed 0..1 (wheat under the nails), lw, night, lift (index lift for count) }
//          limbHand(pts, k, o)  arm() + hand() in one call, the hand turned to the forearm. o = arm o + { hand: hand o }
//          grains(list, o)      millet / wheat kernels: [{x,y,r,rot,kind "millet"|"wheat"|"raisin"|"sugar"}]
//   CAST   ioana(x, y, k, st)   st { dir 1|-1, pose "stand"|"sit"|"kneel"|"back", day 0|1 (cardigan), arms "down"|"mouth"|
//                               "pinch"|"throw"|"bowl"|"key"|"lap", expr "calm"|"sleep"|"awake"|"shock"|"relief"|"scared"|
//                               "breath", look, lookY, tilt, night, warm, dawn, t }
//          ioanaHead(st)        head space (cm, centre 0,0); st { fx, expr, look, lookY, lying, t }
//          bunicu(x, y, k, st)  st { dir, pose "stand"|"pour", talk 0..1, stern 0..1, finger 0|1 (raised warning finger),
//                               night, dusk, t }
//          bunicuHead(st)       st { fx, hat 0|1, talk, stern, sleep 0|1, pale 0..1 (grey and cold), breath 0..1 }
//          bunica(x, y, k, st)  Grandma alive. st { dir, pose "sit"|"stand", reach {x,y} (hand target, local cm), count 0..1
//                               (soft counting mouth), smile, look, lookY, tilt, warm }
//          bunicaHead(st)       THE head: st { dead 0..1, fx, look, lookY, blink, talk, smile, count, t }
//          bunicaProfile(st)    the same head facing right: st { dead, lookY, count, t }
//          strigoi(x, y, k, st) st { dir, pose "stand"|"crouch"|"back"|"kneel", reach {x,y} (hand target, local cm),
//                               count 0..1, tilt, night, t }
//   SHOTS  (every one returns { svg, faces })
//          threshold(t, o)      FRAME 0. o { push 0..1, macro 0..1 (grains roll, the nail stops each one), count n, press 0..1 }
//          porch(t, o)          the house door from the yard. o { night, dusk, bunicu st|null (pouring), strigoi st|null,
//                               leak 0..1 (the trail behind him), push }
//          kitchen(t, o)        o { cam "wide"|"bowl", candle 0..1, ioana st|null, push }
//          memory(t, o)         L04 warm memory: Grandma alive by Ioana's bed, her hand on the blanket. o { cam "wide"|"hand",
//                               count 0..1 }
//          bedroom(t, o)        o { cam "wide"|"bed"|"door", night, dawn 0..1, ioana st|null (+ in bed), gap 0..1, line 0..1
//                               (seed line), leakGap 0|1, door 0..1 (open), handle 0..1, hand 0..1 (the grey hand under the
//                               door), floorGrains 0..1, strigoi st|null (in the open door) }
//          doorClose(t, o)      the bedroom door close. o { ioana "peek"|"key"|null, handle 0..1, scratches 0|1, push }
//          keyholePOV(t, o)     o { push, count 0..1 (elbow moves), turn 0..1 (head begins to turn) }
//          underDoor(t, o)      floor level: the grey hand slides under the door. o { slide 0..1, stop 0|1 (frozen at three
//                               grains), count 0..2 (which finger touches) }
//          eyeKeyhole(t, o)     THE send moment. o { push 0..1, look, blink 0..1, wet 0..1 }
//          breath(t, o)         Ioana holding her breath, hands over her mouth, tight. o { push, tear }
//          grandpaRoom(t, o)    o { dawn 0..1 (colour back + breath), cam "wide"|"sack" }
//          doorway(t, o)        the door open, her hand an inch from Ioana's face. o { push, near 0..1 }
//          grainsAir(t, o)      the bowl thrown: thousands of grains in the air. o { u 0..1 (spread), push }
//          clawing(t, o)        on her knees counting the floor. o { t }
//          dawnRoom(t, o)       the bedroom at sunrise, grains everywhere, the rooster on the fence. o { ioana 0|1 }
//          graveyard(t, o)      dawn: crosses with roofs, mist, villagers with spades, the open grave. o { push, view "wide"|
//                               "coffin" (face down in the coffin, from above) }
//          coffinHand(t, o)     the last shot: her hand, wheat packed under every nail. o { push }
import { W, H, INK, n, lerp, clamp, hash, mix, headPath } from "./legend.mjs";

const TAU = Math.PI * 2;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const ik = (w = 1) => `stroke="${INK}" stroke-width="${n(w * 100) / 100}" stroke-linejoin="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-3000" y="-3000" width="8000" height="8000" fill="${fill}" ${extra}/>`;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
const P = (a) => "M" + a.map((p) => `${n(p[0])},${n(p[1])}`).join(" L");
let UID = 0;
const uid = (p) => `${p}${UID++}`;
export function resetIds() { UID = 0; }

// ---------------------------------------------------------------- palette + light
export const S = {
  moon: "#b4c8f0", moonHi: "#eef3ff", tint: "#34467f", deep: "#070912",
  candle: "#ffc46a", candleHi: "#fff0b8", amber: "#ffb45a",
  wall: "#efe8da", wallS: "#d4c9b2", wallD: "#b8ab92", blue: "#3d70b0", blueS: "#2a5288", blueL: "#6a9ad0",
  wood: "#8a5a34", woodS: "#5e3a20", woodL: "#b37c4a", woodG: "#4a2c16", pine: "#b98552", pineS: "#8d5f36",
  millet: "#efc443", milletS: "#b88a1e", milletL: "#fff3a6", wheat: "#c98f3e", wheatS: "#8a5620", wheatL: "#f2cc7c", sugar: "#f8f4ec", raisin: "#3a1c24",
  red: "#b5212b", redS: "#7f1820", redL: "#e0505a", black: "#1b1a21", ochre: "#d39a2e", green: "#3e6b3e", greenL: "#6a9a5a",
  stone: "#a3a39a", stoneS: "#6c6c68", stoneL: "#d2d2c8", iron: "#2c2b30", ironS: "#141318", ironL: "#5c5a62", rust: "#7a4a2e",
  garlic: "#f1eadb", garlicS: "#c9bba0", earth: "#5a4030", earthL: "#8a6a4a",
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
// night: colours multiply toward the cold moon tint; warm: toward candle amber; dawn: toward low gold
export const tone = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, S.tint), clamp(u) * 0.86));
export const warm = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, "#ffb86a"), clamp(u) * 0.55));
export const dawn = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, "#ffc890"), clamp(u) * 0.45));
// one light function for a whole set: L(c) = the colour under this set's light
const lightOf = (o) => (c) => { let v = c; if (o.warm) v = warm(v, o.warm); if (o.dawn) v = dawn(v, o.dawn); if (o.night) v = tone(v, o.night); return v; };
const Tc = (obj, f) => { const o = {}; for (const k in obj) o[k] = f(obj[k]); return o; };

export function defs() {
  return `<defs>
  <radialGradient id="svig" cx="0.5" cy="0.47" r="0.75"><stop offset="0.55" stop-color="#04050b" stop-opacity="0"/><stop offset="1" stop-color="#04050b" stop-opacity="0.72"/></radialGradient>
  <radialGradient id="ssoft"><stop offset="0" stop-color="#0a0812" stop-opacity="0.5"/><stop offset="1" stop-color="#0a0812" stop-opacity="0"/></radialGradient>
  <radialGradient id="swarm"><stop offset="0" stop-color="#ffd890" stop-opacity="0.85"/><stop offset="0.35" stop-color="#ffb860" stop-opacity="0.32"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
  <radialGradient id="scold"><stop offset="0" stop-color="#d4e2ff" stop-opacity="0.6"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
  <radialGradient id="sgold"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.8"/><stop offset="0.4" stop-color="#ffc870" stop-opacity="0.3"/><stop offset="1" stop-color="#ff9a50" stop-opacity="0"/></radialGradient>
  <linearGradient id="sbeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d8ff" stop-opacity="0.45"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="ssun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient>
  <linearGradient id="stop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c" stop-opacity="0.9"/><stop offset="1" stop-color="#04050c" stop-opacity="0"/></linearGradient>
  <linearGradient id="sbot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c" stop-opacity="0"/><stop offset="1" stop-color="#04050c" stop-opacity="0.85"/></linearGradient>
  <linearGradient id="smist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4ea" stop-opacity="0"/><stop offset="0.5" stop-color="#fff4ea" stop-opacity="0.55"/><stop offset="1" stop-color="#fff4ea" stop-opacity="0"/></linearGradient>
  <filter id="sblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="sblur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="sblur12" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="sgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;
}
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#svig)" opacity="${op(a)}"/>`;
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#sgrain)" opacity="0.6"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), r: (p.r || 0) * (cam.z ?? 1) });

// ---------------------------------------------------------------- face parts (head space: cm)
function bigEye(x, y, r, o = {}) {
  const open = clamp(o.open ?? 1), side = o.side ?? 1, shock = clamp(o.shock || 0), h = r * (0.78 + shock * 0.28) * Math.max(0.06, open);
  const lid = o.lid ?? INK, lw = r * (o.lidW ?? 0.2);
  if (open < 0.14) {
    return `<path d="M${n(x - r)},${n(y)} Q${n(x)},${n(y + r * 0.42)} ${n(x + r)},${n(y - r * 0.05)}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
      (o.lash === 0 ? "" : [0.35, 0.65, 0.9].map((u) => { const lx = x - r + u * 2 * r, ly = y + Math.sin(u * Math.PI) * r * 0.3; return `<path d="M${n(lx)},${n(ly)} l${n(side * r * 0.06)},${n(r * 0.26)}" stroke="${lid}" stroke-width="${n(lw * 0.45)}" stroke-linecap="round"/>`; }).join(""));
  }
  const id = uid("se"), top = `M${n(x - r)},${n(y + h * 0.12)} C${n(x - r * 0.6)},${n(y - h * 1.1)} ${n(x + r * 0.55)},${n(y - h * 1.15)} ${n(x + r)},${n(y - h * 0.1)}`;
  const shape = `${top} C${n(x + r * 0.6)},${n(y + h * 0.85)} ${n(x - r * 0.55)},${n(y + h * 0.9)} ${n(x - r)},${n(y + h * 0.12)} Z`;
  const ir = r * lerp(0.56, 0.43, shock) * (o.irisK ?? 1), ix = x + (o.look ?? 0) * r * 0.36, iy = y - h * 0.08 + (o.lookY ?? 0) * h * 0.3;
  const pu = ir * (o.pupil ?? 0.48), white = o.white ?? "#f6f1ea", irisD = o.irisD || "#2f1f12";
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${white}"/>` +
    `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#4a2e1a"}"/>` +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="none" stroke="${irisD}" stroke-width="${n(ir * (o.ring ?? 0.2))}" opacity="${op(o.ringOp ?? 1)}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU + 0.2; return `<path d="M${n(ix + Math.cos(a) * pu * 1.1)},${n(iy + Math.sin(a) * pu * 1.1)} L${n(ix + Math.cos(a) * ir * 0.82)},${n(iy + Math.sin(a) * ir * 0.82)}" stroke="${irisD}" stroke-width="${n(ir * 0.07)}" opacity="0.45"/>`; }).join("") +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(pu)}" fill="${o.pupilCol || "#0b0810"}"/>` +
    `<circle cx="${n(ix + ir * 0.36)}" cy="${n(iy - ir * 0.36)}" r="${n(ir * 0.27 * (o.glintK ?? 1))}" fill="#fff" opacity="${op(o.glint ?? 1)}"/><circle cx="${n(ix - ir * 0.3)}" cy="${n(iy + ir * 0.34)}" r="${n(ir * 0.12)}" fill="#fff" opacity="${op((o.glint ?? 1) * 0.8)}"/>` +
    `<path d="${top}" stroke="#000" stroke-opacity="0.2" stroke-width="${n(h * 0.5)}" fill="none"/></g>` +
    `<path d="${top}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    (o.lash === 0 ? "" : [0.72, 0.86, 1].map((u, i) => { const ly = y - h * (1 - Math.abs(u - 0.5) * 1.6) * 0.85; return `<path d="M${n(x + (u - 0.5) * 2 * r * side)},${n(ly)} q${n(side * r * 0.22)},${n(-r * 0.12)} ${n(side * r * (0.3 + i * 0.06))},${n(-r * (0.32 - i * 0.08))}" stroke="${lid}" stroke-width="${n(lw * 0.5)}" fill="none" stroke-linecap="round"/>`; }).join("")) +
    `<path d="M${n(x - r * 0.7)},${n(y + h * 0.72)} Q${n(x)},${n(y + h * 0.98)} ${n(x + r * 0.75)},${n(y + h * 0.55)}" stroke="${o.under || "#b07a64"}" stroke-width="${n(lw * 0.35)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
}
const brow = (x, y, w, lift, worry, side, col, sw) => `<path d="M${n(x - w * side)},${n(y - worry * 1.3 - lift)} Q${n(x)},${n(y - 1.4 - lift - worry * 0.5)} ${n(x + w * side)},${n(y + 0.3 - lift + worry * 0.5)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
function mouth(x, y, w, kind, o = {}) {
  const lip = o.lip || "#8a3a3e", t = o.t || 0;
  if (kind === "smile") return `<path d="M${n(x - w)},${n(y - 0.5)} Q${n(x)},${n(y + w * 0.75)} ${n(x + w)},${n(y - 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/><path d="M${n(x - w - 0.5)},${n(y - 0.9)} q0.4,0.6 0.9,0.4 M${n(x + w + 0.5)},${n(y - 0.9)} q-0.4,0.6 -0.9,0.4" stroke="${lip}" stroke-width="0.5" fill="none"/>`;
  if (kind === "thin") {   // the dead smile: closed, a little too wide, corners lifted, lips gone grey
    return `<path d="M${n(x - w)},${n(y - 0.9)} Q${n(x - w * 0.5)},${n(y + 0.35)} ${n(x)},${n(y + 0.3)} Q${n(x + w * 0.5)},${n(y + 0.35)} ${n(x + w)},${n(y - 0.9)}" stroke="${lip}" stroke-width="0.75" fill="none" stroke-linecap="round"/>` +
      `<path d="M${n(x - w * 0.55)},${n(y + 0.9)} Q${n(x)},${n(y + 1.5)} ${n(x + w * 0.55)},${n(y + 0.9)}" stroke="${lip}" stroke-width="0.45" fill="none" opacity="0.6" stroke-linecap="round"/>` +
      `<path d="M${n(x - w - 0.2)},${n(y - 1.3)} q-0.3,0.6 0.1,1 M${n(x + w + 0.2)},${n(y - 1.3)} q0.3,0.6 -0.1,1" stroke="${lip}" stroke-width="0.4" fill="none" opacity="0.7"/>`;
  }
  if (kind === "worry") return `<path d="M${n(x - w * 0.8)},${n(y + 0.4)} Q${n(x)},${n(y - 0.7)} ${n(x + w * 0.8)},${n(y + 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
  if (kind === "tight") return `<path d="M${n(x - w * 0.6)},${n(y)} L${n(x + w * 0.6)},${n(y)}" stroke="${lip}" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M${n(x - w * 0.5)},${n(y + 0.9)} Q${n(x)},${n(y + 1.3)} ${n(x + w * 0.5)},${n(y + 0.9)}" stroke="${lip}" stroke-width="0.4" fill="none" opacity="0.6"/>`;
  if (kind === "o" || kind === "talk") {
    const a = kind === "o" ? (o.open ?? 1) : (o.open ?? 0.5);
    if (a < 0.1) return `<path d="M${n(x - w * 0.7)},${n(y)} Q${n(x)},${n(y + 0.5)} ${n(x + w * 0.7)},${n(y)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
    const ww = kind === "o" ? w * 0.55 : w * 0.8, hh = kind === "o" ? 1.2 + a * 2.4 : 0.6 + a * 2.2;
    return `<path d="M${n(x - ww)},${n(y)} Q${n(x)},${n(y - hh * 0.45)} ${n(x + ww)},${n(y)} Q${n(x)},${n(y + hh)} ${n(x - ww)},${n(y)} Z" fill="${o.inner || "#5a1a22"}" stroke="${o.lip || INK}" stroke-width="0.6"/>` +
      (kind === "talk" && a > 0.4 ? `<path d="M${n(x - ww * 0.6)},${n(y + 0.05)} Q${n(x)},${n(y - hh * 0.3)} ${n(x + ww * 0.6)},${n(y + 0.05)}" stroke="#f4efe6" stroke-width="0.6" fill="none"/>` : "");
  }
  return `<path d="M${n(x - w * 0.75)},${n(y)} Q${n(x)},${n(y + 0.45)} ${n(x + w * 0.75)},${n(y - 0.1)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
}
// a braid: overlapping lobes along a path, a wool tie at the end
function braid(pts, w, col, colS, colL, tie, lw = 0.5) {
  let s = "", L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const cnt = Math.max(3, Math.round(L / (w * 0.95)));
  const at = (u) => { let d = u * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const v = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= seg[i]; } };
  for (let i = 0; i < cnt; i++) {
    const [x, y, a] = at((i + 0.5) / cnt), ww = w * lerp(1, 0.72, i / cnt), side = i % 2 ? 1 : -1, deg = a * 180 / Math.PI;
    s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(deg + side * 24)})"><ellipse cx="0" cy="0" rx="${n(ww * 0.7)}" ry="${n(ww * 0.42)}" fill="${col}" ${ik(lw)}/><path d="M${n(-ww * 0.4)},${n(-ww * 0.08)} Q0,${n(-ww * 0.3)} ${n(ww * 0.42)},${n(-ww * 0.04)}" stroke="${colL}" stroke-width="${n(ww * 0.12)}" fill="none" stroke-linecap="round"/><path d="M${n(-ww * 0.3)},${n(ww * 0.22)} Q0,${n(ww * 0.34)} ${n(ww * 0.36)},${n(ww * 0.18)}" stroke="${colS}" stroke-width="${n(ww * 0.1)}" fill="none"/></g>`;
  }
  const [ex, ey, ea] = at(1), r = ea * 180 / Math.PI - 90;
  if (tie) {   // red wool tie: a wound band, two short yarn ends with little pompoms, then the loose tuft
    s += `<g transform="translate(${n(ex)},${n(ey)}) rotate(${n(r)})">` +
      [-1, 0, 1].map((k) => `<path d="M${n(k * w * 0.16)},${n(w * 0.25)} l${n(k * w * 0.14)},${n(w * 0.75)}" stroke="${colS}" stroke-width="${n(w * 0.13)}" stroke-linecap="round"/>`).join("") +
      `<rect x="${n(-w * 0.36)}" y="${n(-w * 0.22)}" width="${n(w * 0.72)}" height="${n(w * 0.44)}" rx="${n(w * 0.12)}" fill="${tie}" ${ik(lw * 0.8)}/>` +
      [-0.18, 0, 0.18].map((v) => `<path d="M${n(-w * 0.34)},${n(v * w)} L${n(w * 0.34)},${n(v * w + w * 0.04)}" stroke="#6a0e14" stroke-width="${n(w * 0.04)}"/>`).join("") +
      `<path d="M${n(w * 0.2)},${n(w * 0.1)} q${n(w * 0.3)},${n(w * 0.5)} ${n(w * 0.5)},${n(w * 1.1)} M${n(w * 0.1)},${n(w * 0.15)} q${n(w * 0.05)},${n(w * 0.6)} ${n(-w * 0.1)},${n(w * 1.2)}" stroke="${tie}" stroke-width="${n(w * 0.1)}" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${n(w * 0.7)}" cy="${n(w * 1.25)}" r="${n(w * 0.2)}" fill="${tie}" ${ik(lw * 0.6)}/><circle cx="${n(-w * 0.1)}" cy="${n(w * 1.35)}" r="${n(w * 0.2)}" fill="${tie}" ${ik(lw * 0.6)}/></g>`;
  }
  return s;
}
// hanging hair / strands (her grey hair escaping the scarf)
export function strands(o) {
  const { x0, x1, y0, len, cnt = 10, seed = 1, t = 0, sway = 1, col = "#8a9098", w = 0.4, op: alpha = 1 } = o;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = cnt > 1 ? i / (cnt - 1) : 0.5, x = lerp(x0, x1, u) + jit(seed + i * 7.1, (x1 - x0) / cnt * 0.6), L = len * (0.7 + hash(seed + i * 3.7) * 0.5);
    const dx = Math.sin(t * 0.9 + i * 0.7 + seed) * 0.6 * sway + jit(seed + i * 1.3, len * 0.15), ex = x + dx * 1.6 + (o.lean || 0) * L, ey = y0 + L;
    s += `<path d="M${n(x)},${n(y0)} C${n(x + dx * 0.4)},${n(y0 + L * 0.35)} ${n(ex - dx * 0.5)},${n(ey - L * 0.3)} ${n(ex)},${n(ey)}" stroke="${col}" stroke-width="${n(w * (0.6 + hash(seed + i * 2.9) * 0.8))}" fill="none" stroke-linecap="round" opacity="${op(alpha * (0.6 + hash(seed + i) * 0.4))}"/>`;
  }
  return s;
}

// ---------------------------------------------------------------- limbs: a smoothed, tapered tube along joints
function chaikin(a, it = 2) {
  let p = a;
  for (let k = 0; k < it; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const A = p[i], B = p[i + 1]; q.push([lerp(A[0], B[0], 0.25), lerp(A[1], B[1], 0.25)], [lerp(A[0], B[0], 0.75), lerp(A[1], B[1], 0.75)]); }
    q.push(p[p.length - 1]); p = q;
  }
  return p;
}
// samples along a polyline: [{x,y,u (0..1 by length), nx, ny}]
function along(pts, w) {
  const sm = chaikin(pts, 3), L = [0];
  for (let i = 1; i < sm.length; i++) L.push(L[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
  const tot = L[L.length - 1] || 1, oL = [0];
  for (let i = 1; i < pts.length; i++) oL.push(oL[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const oT = oL[oL.length - 1] || 1;
  const wAt = (u) => { const d = u * oT; for (let i = 1; i < oL.length; i++) if (d <= oL[i] || i === oL.length - 1) return lerp(w[i - 1], w[i], clamp((d - oL[i - 1]) / Math.max(1e-6, oL[i] - oL[i - 1]))); return w[w.length - 1]; };
  return sm.map((p, i) => { const a = sm[Math.max(0, i - 1)], b = sm[Math.min(sm.length - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = L[i] / tot; return { x: p[0], y: p[1], u, nx: -(b[1] - a[1]) / tl, ny: (b[0] - a[0]) / tl, w: wAt(u) }; });
}
function tubeSides(sm, u0, u1, k = 1, flare = 0, flat = 0) {
  const seg = sm.filter((p) => p.u >= u0 - 1e-6 && p.u <= u1 + 1e-6);
  if (seg.length < 2) return { d: "", L: [], R: [] };
  const f = (i) => k * (1 + flare * (i / (seg.length - 1)));
  const Lp = seg.map((p, i) => ({ x: p.x + p.nx * p.w * f(i), y: p.y + p.ny * p.w * f(i) })), Rp = seg.map((p, i) => ({ x: p.x - p.nx * p.w * f(i), y: p.y - p.ny * p.w * f(i) }));
  const e = seg[seg.length - 1], r = e.w * f(seg.length - 1);
  const cap = flat ? "L" : `Q${n(e.x + e.ny * r * 2)},${n(e.y - e.nx * r * 2)} `;
  return { d: `M${Lp.map(pt).join(" L")} ${cap}${pt(Rp[Rp.length - 1])} L${Rp.slice().reverse().map(pt).join(" L")} Z`, L: Lp, R: Rp, seg };
}
const tubePath = (sm, u0, u1, k = 1, flare = 0) => tubeSides(sm, u0, u1, k, flare).d;
const inkLine = (a, lw, col = INK) => a.length > 1 ? `<path d="M${a.map(pt).join(" L")}" stroke="${col}" stroke-width="${n(lw * 100) / 100}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : "";
// arm(pts, o): skin tube (ink on the sides only, so the hand joins without a seam), the sleeve over it to o.cuff
export function arm(pts, o = {}) {
  const w = o.w || [3.4, 2.8, 2.2], lw = o.lw ?? 0.6, sm = along(pts, w), cuff = clamp(o.cuff ?? 0.8), skin = o.skin || "#e8c0a0", skinS = o.skinS || "#c99a7c";
  const tb = tubeSides(sm, 0, 1);
  let s = `<path d="${tb.d}" fill="${skin}"/>` + inkLine(tb.L, lw) + inkLine(tb.R, lw);
  const rimSide = o.rim ?? 0, fore = sm.filter((p) => p.u > cuff);
  s += `<path d="M${fore.map((p) => pt({ x: p.x - p.nx * p.w * 0.55 * (rimSide || 1), y: p.y - p.ny * p.w * 0.55 * (rimSide || 1) })).join(" L")}" stroke="${skinS}" stroke-width="${n(w[2] * 0.55)}" fill="none" opacity="0.4" stroke-linecap="round"/>`;
  if (rimSide) s += `<path d="M${fore.map((p) => pt({ x: p.x + p.nx * p.w * 0.7 * rimSide, y: p.y + p.ny * p.w * 0.7 * rimSide })).join(" L")}" stroke="${o.rimCol || S.moonHi}" stroke-width="${n(lw * 1.4)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
  if (o.bones) {   // a bony wrist: the ulna bump and two tendons
    const e = sm[sm.length - 1], q = sm[Math.floor(sm.length * 0.88)];
    s += `<path d="M${pt({ x: q.x + q.nx * q.w * 0.3, y: q.y + q.ny * q.w * 0.3 })} L${pt({ x: e.x + e.nx * e.w * 0.25, y: e.y + e.ny * e.w * 0.25 })} M${pt({ x: q.x - q.nx * q.w * 0.2, y: q.y - q.ny * q.w * 0.2 })} L${pt({ x: e.x - e.nx * e.w * 0.15, y: e.y - e.ny * e.w * 0.15 })}" stroke="${skinS}" stroke-width="${n(lw * 0.9)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
  }
  if (cuff > 0.01) {
    const sl = o.sleeve || S.black, slS = o.sleeveS || "#0c0b10", style = o.style || "plain";
    const st = tubeSides(sm, 0, cuff, style === "shirt" || style === "stitch" ? 1.45 : 1.32, style === "ragged" ? 0.16 : 0.08, 1), ws = st.seg;
    s += `<path d="${st.d}" fill="${sl}" ${ik(lw)}/>`;
    for (let i = 1; i < 6; i++) { const p = ws[Math.floor(ws.length * i / 6)]; if (!p) continue; const j = jit(i * 3.3 + (o.seed || 0), 0.3); s += `<path d="M${pt({ x: p.x + p.nx * p.w * 1.15, y: p.y + p.ny * p.w * 1.15 })} q${n(-p.ny * p.w * (0.5 + j))},${n(p.nx * p.w * (0.5 + j))} ${n(-p.nx * p.w * (1.3 + j))},${n(-p.ny * p.w * (1.3 + j))}" stroke="${slS}" stroke-width="${n(lw * 1.1)}" fill="none" opacity="0.75" stroke-linecap="round"/>`; }
    if (o.rim) s += inkLine(rimSide > 0 ? st.L.slice(0, -1) : st.R.slice(0, -1), lw * 1.6, o.rimCol || S.moon).replace("<path", `<path opacity="0.45"`);
    const c = ws[ws.length - 1], cw = c.w * (style === "shirt" || style === "stitch" ? 1.45 : 1.32) * (1 + (style === "ragged" ? 0.16 : 0.08)), fx = c.ny, fy = -c.nx;   // (fx, fy) = toward the hand
    const Pc = (v, f) => ({ x: c.x + c.nx * cw * v + fx * f, y: c.y + c.ny * cw * v + fy * f });
    if (style === "ragged") {   // a torn hem: a few uneven points toward the hand
      const pts2 = []; for (let i = 0; i <= 8; i++) { const v = 1 - i / 4; pts2.push(Pc(v, i % 2 ? c.w * (0.35 + hash(i * 7.7 + (o.seed || 0)) * 0.55) : -c.w * 0.05)); }
      s += `<path d="M${pts2.map(pt).join(" L")} L${pt(Pc(-1, -c.w * 0.6))} L${pt(Pc(1, -c.w * 0.6))} Z" fill="${sl}" ${ik(lw)}/>`;
    }
    if (style === "stitch") {   // the ie cuff: a red band with black cross-stitch
      s += `<path d="M${pt(Pc(1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.15))} L${pt(Pc(1, -c.w * 0.15))} Z" fill="${o.stitch || S.red}" ${ik(lw * 0.7)}/>`;
      s += Array.from({ length: 5 }, (_, i) => { const v = -0.8 + i * 0.4, q = Pc(v, -c.w * 0.45), d = c.w * 0.16; return `<path d="M${n(q.x - d)},${n(q.y - d)} L${n(q.x + d)},${n(q.y + d)} M${n(q.x + d)},${n(q.y - d)} L${n(q.x - d)},${n(q.y + d)}" stroke="#1a0c10" stroke-width="${n(lw * 0.7)}"/>`; }).join("");
    }
    if (style === "shirt") s += `<path d="M${pt(Pc(1, -c.w * 0.4))} L${pt(Pc(-1, -c.w * 0.4))}" stroke="${slS}" stroke-width="${n(lw * 1.1)}"/>`;
    if (style === "knit") s += Array.from({ length: 6 }, (_, i) => `<path d="M${pt(Pc(1 - i * 0.4, 0))} L${pt(Pc(1 - i * 0.4, -c.w * 0.7))}" stroke="${slS}" stroke-width="${n(lw * 0.9)}"/>`).join("") + `<path d="M${pt(Pc(1, -c.w * 0.75))} L${pt(Pc(-1, -c.w * 0.75))}" stroke="${slS}" stroke-width="${n(lw)}"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- hands (local: wrist at 0,0, fingers along +y)
const HANDC = {
  strigoi: { skin: "#a9b5b9", skinS: "#6c7c86", skinL: "#d6e0e2", nail: "#8d8f86", nailS: "#4a4c46", nailL: "#c9c9bc", vein: "#7a8aa0" },
  bunica: { skin: "#eec3a2", skinS: "#cf9a7a", skinL: "#fbe0c8", nail: "#f4d6c6", nailS: "#d8a898", nailL: "#ffffff", vein: "#b89aa8" },
  ioana: { skin: "#f6d3b8", skinS: "#e0aa8a", skinL: "#fff0e0", nail: "#f8dcd0", nailS: "#e0b0a0", nailL: "#ffffff", vein: "#e0b0a0" },
  bunicu: { skin: "#e2b08e", skinS: "#b98060", skinL: "#f6d0b0", nail: "#ecc8b0", nailS: "#c09080", nailL: "#ffffff", vein: "#b08878" },
};
export const handColors = (who, f = (c) => c) => Tc(HANDC[who] || HANDC.ioana, f);
// the strigoi nail: long, tapering, grey, ridged, one crack across it and a chipped corner (same nail in frame 0 + the coffin)
function nail(len, w, C, o = {}) {
  const hw = w * 0.42, L = len, curve = o.curve ?? 0.12;
  let s = `<path d="M${n(-hw)},0 L${n(-hw * 0.95)},${n(L * 0.45)} Q${n(-hw * 0.5 + curve * L)},${n(L * 0.98)} ${n(curve * L * 1.4)},${n(L)} L${n(hw * 0.25 + curve * L)},${n(L * 0.9)} L${n(hw * 0.55 + curve * L * 0.6)},${n(L * 0.82)} Q${n(hw * 0.9)},${n(L * 0.5)} ${n(hw)},0 Q0,${n(-w * 0.18)} ${n(-hw)},0 Z" fill="${C.nail}" stroke="${INK}" stroke-width="${n(o.lw ?? w * 0.08)}" stroke-linejoin="round"/>`;
  s += [-0.4, 0, 0.4].map((v) => `<path d="M${n(v * hw)},${n(L * 0.05)} Q${n(v * hw * 0.8 + curve * L * 0.4)},${n(L * 0.5)} ${n(v * hw * 0.4 + curve * L)},${n(L * 0.85)}" stroke="${C.nailS}" stroke-width="${n(w * 0.05)}" fill="none" opacity="0.55"/>`).join("");
  s += `<path d="M${n(-hw * 0.9)},${n(L * 0.36)} L${n(-hw * 0.2)},${n(L * 0.42)} L${n(hw * 0.1)},${n(L * 0.38)} L${n(hw * 0.75)},${n(L * 0.46)}" stroke="${C.nailS}" stroke-width="${n(w * 0.07)}" fill="none" stroke-linejoin="bevel"/>`;
  s += `<path d="M${n(-hw * 0.55)},${n(L * 0.08)} Q${n(-hw * 0.45)},${n(L * 0.3)} ${n(-hw * 0.3 + curve * L * 0.2)},${n(L * 0.32)}" stroke="${C.nailL}" stroke-width="${n(w * 0.1)}" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `<path d="M${n(-hw * 0.8)},${n(L * 0.62)} Q${n(curve * L * 0.6)},${n(L * 0.7)} ${n(hw * 0.7)},${n(L * 0.62)}" stroke="#3a3a30" stroke-width="${n(w * 0.12)}" fill="none" opacity="0.35"/>`;
  if ((o.packed || 0) > 0) {   // wheat kernels packed under the free edge
    const pk = clamp(o.packed);
    s += Array.from({ length: 3 }, (_, i) => { const x = lerp(-hw * 0.7, hw * 0.6, i / 2), y = L * (0.62 + jit(i * 5.3 + (o.seed || 0), 0.05)); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(w * 0.17 * pk)}" ry="${n(w * 0.26 * pk)}" transform="rotate(${n(jit(i * 3.1 + (o.seed || 0), 40))} ${n(x)} ${n(y)})" fill="${S.wheat}" stroke="${S.wheatS}" stroke-width="${n(w * 0.04)}"/><path d="M${n(x)},${n(y - w * 0.18 * pk)} l0,${n(w * 0.3 * pk)}" stroke="${S.wheatS}" stroke-width="${n(w * 0.03)}"/>`; }).join("");
    s += `<path d="M${n(-hw * 0.9)},${n(L * 0.56)} Q${n(0)},${n(L * 0.74)} ${n(hw * 0.8)},${n(L * 0.56)}" stroke="${S.earth}" stroke-width="${n(w * 0.12)}" fill="none" opacity="${op(0.7 * pk)}"/>`;
  }
  return s;
}
function shortNail(w, C) {
  return `<path d="M${n(-w * 0.3)},${n(-w * 0.15)} L${n(-w * 0.32)},${n(w * 0.3)} Q0,${n(w * 0.52)} ${n(w * 0.32)},${n(w * 0.3)} L${n(w * 0.3)},${n(-w * 0.15)} Q0,${n(-w * 0.28)} ${n(-w * 0.3)},${n(-w * 0.15)} Z" fill="${C.nail}" stroke="${C.nailS}" stroke-width="${n(w * 0.06)}"/><path d="M${n(-w * 0.26)},${n(w * 0.28)} Q0,${n(w * 0.46)} ${n(w * 0.26)},${n(w * 0.28)}" stroke="${C.nailL}" stroke-width="${n(w * 0.1)}" fill="none"/>`;
}
// one finger: 3 segments from the knuckle, angle a (0 = +y), bend per joint, fore = foreshortening of the outer two.
// Drawn as round-capped strokes (ink under skin), one per bone, thinner toward the tip: the joints read as knuckles.
function finger(x, y, a, len, w, bend, C, o = {}) {
  const segs = [0.44, 0.31, 0.25], fore = o.fore ?? 1, pts = [[x, y]]; let ang = a, px = x, py = y;
  segs.forEach((f, i) => { ang += bend * (0.3 + i * 0.35); const L = len * f * (i ? fore : 1); px += Math.sin(ang) * L; py += Math.cos(ang) * L; pts.push([px, py]); });
  const lw = o.lw ?? w * 0.12, ws = [w, w * 0.9, w * 0.8];
  let s = "", top = "";
  for (let i = 0; i < 3; i++) s += `<path d="${P([pts[i], pts[i + 1]])}" stroke="${INK}" stroke-width="${n((ws[i] + lw * 2) * 100) / 100}" stroke-linecap="round" fill="none"/>`;
  for (let i = 0; i < 3; i++) top += `<path d="${P([pts[i], pts[i + 1]])}" stroke="${C.skin}" stroke-width="${n(ws[i] * 100) / 100}" stroke-linecap="round" fill="none"/>`;
  top += `<path d="${P(pts)}" stroke="${C.skinS}" stroke-width="${n(w * 0.28)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(w * 0.2)},${n(w * 0.06)})" opacity="0.45"/>`;
  top += `<path d="${P(pts.slice(0, 3))}" stroke="${C.skinL}" stroke-width="${n(w * 0.18)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(-w * 0.2)},${n(-w * 0.05)})" opacity="0.55"/>`;
  pts.slice(1, 3).forEach(([kx, ky], i) => { top += `<path d="M${n(kx - w * 0.26)},${n(ky - w * 0.08)} q${n(w * 0.26)},${n(-w * 0.16)} ${n(w * 0.52)},0" stroke="${C.skinS}" stroke-width="${n(w * 0.07)}" fill="none" stroke-linecap="round"/>`; });
  const [tx, ty] = pts[3], deg = -ang * 180 / Math.PI;
  if (o.long) top += `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(deg)}) translate(0,${n(-w * 0.45)})">${nail(w * o.long, w * 0.82, C, { packed: o.packed, seed: o.seed, lw, curve: o.curve })}</g>`;
  else top += `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(deg)}) translate(0,${n(-w * 0.28)})">${shortNail(w * 0.8, C)}</g>`;
  const reach = o.long ? w * o.long - w * 0.45 : w * 0.2;
  return { s: s + top, ink: s, top, tip: { x: tx + Math.sin(ang) * reach, y: ty + Math.cos(ang) * reach } };
}
// hand(x, y, k, o) at the wrist; returns { svg, tip, tips } (tip = the index nail's point, in the caller's space)
export function hand(x, y, k, o = {}) {
  const who = o.who || "strigoi", C = o.C || handColors(who, o.light), dead = who === "strigoi", rot = o.rot || 0, mir = o.mirror ? -1 : 1;
  const sc = who === "ioana" ? 0.78 : who === "bunicu" ? 1.08 : 1, fl = dead ? 1.3 : 1, lw = (o.lw ?? 1.6) / (k * sc), nl = dead ? (o.nail ?? 2.6) : 0, pose = o.pose || "rest";
  const base = [[-2.75, 8.4], [-0.92, 9.1], [0.92, 9.0], [2.65, 8.3]], len = [6.9, 7.7, 7.4, 6.0].map((v) => v * fl), wd = [1.75, 1.8, 1.72, 1.52].map((v) => v * (dead ? 0.86 : 1));
  // per finger [angle, -, bend, fore]
  const POSE = {
    point: [[0.1, 1, 0.12, 1], [-0.05, 1, 0.95, 0.4], [-0.08, 1, 1, 0.36], [-0.12, 1, 1.05, 0.34]],
    flat: [[0.26, 1, 0.02, 1], [0.08, 1, 0.02, 1], [-0.08, 1, 0.02, 1], [-0.24, 1, 0.04, 1]],
    count: [[0.22, 1, 0.04, 1], [0.05, 1, -0.05, 0.75], [-0.08, 1, 0.03, 1], [-0.24, 1, 0.05, 1]],
    reach: [[0.3, 1, 0.2, 0.9], [0.1, 1, 0.24, 0.88], [-0.1, 1, 0.26, 0.86], [-0.3, 1, 0.3, 0.84]],
    open: [[0.34, 1, 0.08, 1], [0.12, 1, 0.06, 1], [-0.12, 1, 0.08, 1], [-0.34, 1, 0.1, 1]],
    claw: [[0.22, 1, 0.8, 0.55], [0.06, 1, 0.85, 0.5], [-0.08, 1, 0.85, 0.5], [-0.22, 1, 0.9, 0.5]],
    pinch: [[-0.42, 1, 0.55, 0.6], [-0.1, 1, 0.95, 0.4], [-0.05, 1, 1, 0.36], [-0.1, 1, 1.05, 0.34]],
    fist: [[0.0, 1, 1.25, 0.28], [0.0, 1, 1.3, 0.26], [0.0, 1, 1.3, 0.26], [0.0, 1, 1.35, 0.26]],
    rest: [[0.16, 1, 0.3, 0.85], [0.04, 1, 0.34, 0.83], [-0.08, 1, 0.36, 0.81], [-0.2, 1, 0.4, 0.8]],
  };
  const F = POSE[pose] || POSE.rest;
  const pw = 3.95;
  const thumbA = pose === "pinch" ? 0.15 : pose === "fist" ? 0.5 : pose === "point" ? 0.55 : pose === "flat" ? 1.05 : 0.85, thumbB = pose === "pinch" ? -0.35 : pose === "fist" ? -0.9 : pose === "flat" ? -0.15 : -0.3;
  const th = finger(-pw + 0.5, 3.4, thumbA, 5.4 * fl, 1.95 * (dead ? 0.88 : 1), thumbB, C, { lw, long: dead ? nl * 0.75 : 0, packed: o.packed, seed: 91, fore: pose === "fist" ? 0.6 : 0.95 });
  const fingers = F.map(([a, , b, fo], i) => finger(base[i][0], base[i][1], a + jit(i + 3, 0.03), len[i], wd[i], b, C, { lw, long: dead ? nl * (i === 1 ? 1.05 : 0.9) : 0, packed: o.packed, seed: i * 13, fore: fo, curve: 0.06 + i * 0.03 }));
  const ww = o.wrist ?? 2.5;   // half width of the wrist where the arm joins (cm)
  const palm = `M${-ww},-2.2 C${-ww - 0.3},1.6 ${-pw - 0.1},5 ${-pw + 0.5},8.6 Q-1.2,10.2 0,10 Q2,10.2 ${pw - 0.6},8.6 C${pw},5 ${ww + 0.4},1.6 ${ww},-2.2`;
  let h = th.ink + th.top;
  h += fingers.map((f) => f.ink).join("");
  h += `<path d="${palm} Z" fill="${C.skin}"/><path d="${palm}" fill="none" ${ik(lw)} stroke-linecap="round"/>`;
  h += `<path d="M1.1,0 C2.7,3 ${pw - 0.6},5.6 ${pw - 0.9},8.4 Q2.6,9.4 1.4,9.4 C2.3,6 2,3 1.1,0 Z" fill="${C.skinS}" opacity="0.4"/>`;
  if (dead || who === "bunica" || who === "bunicu") h += [[-1.8, 0.6, -2.6, 8.0], [-0.4, 1.1, -0.9, 8.4], [0.9, 0.9, 0.9, 8.2], [2.0, 0.6, 2.5, 7.6]].map(([a, b, c2, d2]) => `<path d="M${a},${b} Q${n((a + c2) / 2 + 0.35)},${n((b + d2) / 2)} ${c2},${d2}" stroke="${dead ? C.skinS : C.vein}" stroke-width="${dead ? 0.34 : 0.24}" fill="none" opacity="${dead ? 0.55 : 0.4}" stroke-linecap="round"/>`).join("");
  h += fingers.map((f) => f.top).join("");
  h += base.map(([bx, by]) => `<path d="M${n(bx - 0.55)},${n(by - 0.55)} q0.55,-0.35 1.1,0" stroke="${C.skinL}" stroke-width="0.32" fill="none" opacity="${dead ? 0.8 : 0.5}" stroke-linecap="round"/>`).join("");
  if (o.hold) h += o.hold;
  const kk = k * sc, tr = `translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${n(mir * kk * 1000) / 1000},${n(kk * 1000) / 1000})`;
  const a = rot * Math.PI / 180, toW = (q) => ({ x: x + (mir * q.x * Math.cos(a) - q.y * Math.sin(a)) * kk, y: y + (mir * q.x * Math.sin(a) + q.y * Math.cos(a)) * kk });
  return { svg: `<g transform="${tr}">${h}</g>`, tip: toW(fingers[1].tip), tips: fingers.map((f) => toW(f.tip)), thumb: toW(th.tip) };
}
// an arm ending in a hand, turned to the forearm (pts in the caller's space; k = px per cm of the hand)
export function limbHand(pts, k, o = {}) {
  const e = pts[pts.length - 1], b = pts[pts.length - 2], rot = Math.atan2(e[1] - b[1], e[0] - b[0]) * 180 / Math.PI - 90 + (o.hand?.twist || 0);
  const a = arm(pts, o), hd = hand(e[0], e[1], k, { wrist: (o.w ? o.w[o.w.length - 1] : 2.2) / k * 1.05, ...o.hand, rot });
  return { svg: a + hd.svg, tip: hd.tip, tips: hd.tips };
}
// millet / wheat kernels
export function grains(list, o = {}) {
  const f = o.light || ((c) => c), lw = o.lw ?? 0.8;
  return list.map((g, i) => {
    const r = g.r, kind = g.kind || "millet";
    if (kind === "millet") return `<circle cx="${n(g.x)}" cy="${n(g.y)}" r="${n(r)}" fill="${f(S.millet)}" stroke="${f(S.milletS)}" stroke-width="${n(lw)}"/><circle cx="${n(g.x - r * 0.3)}" cy="${n(g.y - r * 0.32)}" r="${n(r * 0.36)}" fill="${f(S.milletL)}" opacity="0.9"/>` + (r > 5 ? `<path d="M${n(g.x + r * 0.1)},${n(g.y + r * 0.2)} q${n(r * 0.3)},${n(r * 0.2)} ${n(r * 0.5)},${n(-r * 0.2)}" stroke="${f(S.milletS)}" stroke-width="${n(r * 0.12)}" fill="none" opacity="0.7"/>` : "");
    if (kind === "raisin") return `<ellipse cx="${n(g.x)}" cy="${n(g.y)}" rx="${n(r * 1.1)}" ry="${n(r * 0.8)}" transform="rotate(${n(g.rot || 0)} ${n(g.x)} ${n(g.y)})" fill="${f(S.raisin)}" stroke="#12080a" stroke-width="${n(lw)}"/><path d="M${n(g.x - r * 0.5)},${n(g.y - r * 0.1)} q${n(r * 0.5)},${n(-r * 0.4)} ${n(r * 0.9)},${n(r * 0.1)}" stroke="#7a4050" stroke-width="${n(r * 0.18)}" fill="none"/>`;
    if (kind === "sugar") return `<circle cx="${n(g.x)}" cy="${n(g.y)}" r="${n(r)}" fill="${f(S.sugar)}" opacity="${op(g.a ?? 0.8)}"/>`;
    // wheat: an oval kernel with the crease
    return `<g transform="translate(${n(g.x)},${n(g.y)}) rotate(${n(g.rot || 0)})"><ellipse rx="${n(r * 0.62)}" ry="${n(r)}" fill="${f(S.wheat)}" stroke="${f(S.wheatS)}" stroke-width="${n(lw)}"/><path d="M0,${n(-r * 0.8)} Q${n(r * 0.18)},0 0,${n(r * 0.8)}" stroke="${f(S.wheatS)}" stroke-width="${n(Math.max(0.4, r * 0.12))}" fill="none"/><ellipse cx="${n(-r * 0.22)}" cy="${n(-r * 0.3)}" rx="${n(r * 0.16)}" ry="${n(r * 0.36)}" fill="${f(S.wheatL)}" opacity="0.85"/></g>`;
  }).join("");
}
// a seeded scatter of kernels in a box (x0..x1, y0..y1), density cnt
function scatter(x0, x1, y0, y1, cnt, seed, r, kinds = ["millet"], o = {}) {
  return Array.from({ length: cnt }, (_, i) => ({ x: lerp(x0, x1, hash(seed + i * 1.37)), y: lerp(y0, y1, hash(seed + i * 2.71)), r: r * (0.75 + hash(seed + i * 3.3) * 0.5), rot: hash(seed + i * 4.4) * 360, kind: kinds[Math.floor(hash(seed + i * 5.9) * kinds.length)] }));
}

// ================================================================ GRANDMA: one head, alive (dead 0) and strigoi (dead 1)
// Alive: warm skin, rosy cheeks, warm brown eyes, red flowered headscarf (batic) tied under the chin, grey hair at the
// parting. Dead: the SAME lines (nose with the bump, mole on her right cheek, brows, smile lines, scarf shape and knot),
// grey-blue skin, hollow cheeks, sunken sockets, milky pale eyes with pinprick pupils, black burial scarf, the thin smile.
const BUNICA = { skin: "#efc6a6", skinS: "#d39f80", skinL: "#fbe2cc", blush: "#e8867a", lip: "#a8534e", iris: "#6a4428", irisD: "#3a2414",
  hair: "#e9e4dc", hairS: "#b8b0a4", scarf: "#a8232c", scarfS: "#76141c", scarfL: "#d84850", rose: "#f4d6c0", roseS: "#e89a8a", leaf: "#4d7a3e", mole: "#6a3e2e",
  blouse: "#f4efe4", blouseS: "#d8cfbe", vest: "#2a2630", vestS: "#16141a", skirt: "#262230", apron: "#1d1b22", apronS: "#9a2028", stitch: "#a8232c" };
const DEADC = { skin: "#a8b5ba", skinS: "#6e7f8a", skinL: "#d2dde0", blush: "#7a8a9a", lip: "#5d6878", iris: "#cdd6d4", irisD: "#8a9a9e",
  hair: "#9aa0a6", hairS: "#6a7078", scarf: "#141318", scarfS: "#050508", scarfL: "#3a3846", rose: "#22212a", roseS: "#1a1920", leaf: "#1a1a20", mole: "#3e4650",
  blouse: "#2a2832", blouseS: "#15141a", vest: "#1a1920", vestS: "#0a090e", skirt: "#1a1920", apron: "#121116", apronS: "#2a2830", stitch: "#3a3440" };
export const bunicaColors = (dead = 0, f = (c) => c) => { const o = {}; for (const k in BUNICA) o[k] = f(mix(BUNICA[k], DEADC[k], clamp(dead))); return o; };
// a little flowered pattern for the alive scarf (roses + leaves), clipped to a region path
function rosePattern(id, C, sc = 1) {
  const r = 2.2 * sc;
  return `<pattern id="${id}" width="${n(9 * sc)}" height="${n(9 * sc)}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="${n(9 * sc)}" height="${n(9 * sc)}" fill="${C.scarf}"/>` +
    [[2.2, 2.4], [6.8, 6.8]].map(([x, y], j) => `<path d="M${n(x * sc - r * 1.6)},${n(y * sc + r * 0.6)} q${n(r)},${n(-r * 1.2)} ${n(r * 1.4)},${n(-r * 0.3)} M${n(x * sc + r * 1.6)},${n(y * sc + r * 0.5)} q${n(-r)},${n(-r * 1.1)} ${n(-r * 1.4)},${n(-r * 0.2)}" stroke="${C.leaf}" stroke-width="${n(r * 0.42)}" fill="none" stroke-linecap="round"/>` +
      `<circle cx="${n(x * sc)}" cy="${n(y * sc)}" r="${n(r)}" fill="${C.rose}"/><path d="M${n(x * sc - r * 0.55)},${n(y * sc)} a${n(r * 0.55)},${n(r * 0.55)} 0 1 1 ${n(r * 0.55)},${n(r * 0.5)}" stroke="${C.roseS}" stroke-width="${n(r * 0.25)}" fill="none"/><circle cx="${n(x * sc + (j ? -2.6 : 2.6) * sc)}" cy="${n(y * sc + 2.8 * sc)}" r="${n(r * 0.3)}" fill="#f2c84a"/>`).join("") + `</pattern>`;
}
export function bunicaHead(st = {}, Cin) {
  const dead = clamp(st.dead || 0), C = Cin || bunicaColors(dead), fx = st.fx ?? 0, ex = fx * 2, t = st.t || 0;
  const pid = uid("bp"), lw = st.lw ?? 0.6;
  let s = "";
  if (dead < 0.5) s += `<defs>${rosePattern(pid, C, 1)}</defs>`;
  const sf = dead < 0.5 ? `url(#${pid})` : C.scarf;
  // scarf back: the whole head shape + the hang below the knot
  s += `<path d="M${n(-14.6 + ex * 0.2)},7 C${n(-16.4 + ex * 0.2)},-9 -10,-20 ${n(ex * 0.3)},-20.4 C10,-20 ${n(16.4 + ex * 0.2)},-9 ${n(14.6 + ex * 0.2)},7 Q12,14 6,15.6 L-6,15.6 Q-12,14 ${n(-14.6 + ex * 0.2)},7 Z" fill="${sf}" ${ik(lw)}/>`;
  // face
  const face = headPath(ex * 0.2, 0.8, 9.5, 12.2, fx * 0.35, 1.0);
  s += `<path d="${face}" fill="${C.skin}" ${ik(lw)}/>`;
  const fid = uid("bf");
  s += `<clipPath id="${fid}"><path d="${face}"/></clipPath><g clip-path="url(#${fid})">`;
  s += `<path d="M${n(-10 + ex)},${n(9)} Q${n(ex)},${n(15)} ${n(10 + ex)},${n(9)} L${n(10 + ex)},16 L${n(-10 + ex)},16 Z" fill="${C.skinS}" opacity="0.35"/>`;
  if (dead > 0) {   // hollow cheeks, sunken sockets, a cold shadow down one side
    s += [-1, 1].map((g) => `<path d="M${n(ex + g * 8.6)},${n(3.2)} Q${n(ex + g * 7.4)},${n(9)} ${n(ex + g * 4.4)},${n(10.6)} Q${n(ex + g * 7.8)},${n(6.4)} ${n(ex + g * 8.6)},${n(3.2)} Z" fill="${C.skinS}" opacity="${op(0.75 * dead)}"/>`).join("");
    s += [-1, 1].map((g) => `<ellipse cx="${n(ex + g * 4.2)}" cy="1.0" rx="3.7" ry="3.1" fill="#3a4656" opacity="${op(0.5 * dead)}" filter="url(#sblur2)"/>`).join("");
    s += `<ellipse cx="${n(-9 + ex * 0.2)}" cy="3" rx="4" ry="14" fill="#34467f" opacity="${op(0.3 * dead)}" ${MUL}/>`;
  }
  s += `</g>`;
  // the hair at the parting, under the scarf edge
  s += `<path d="M${n(-8.6 + ex * 0.3)},-4.4 Q${n(-6 + ex * 0.3)},-8.2 ${n(ex * 0.3)},-8.2 Q${n(6 + ex * 0.3)},-8.2 ${n(8.6 + ex * 0.3)},-4.4 Q${n(5 + ex * 0.3)},-6.2 ${n(ex * 0.3)},-6 Q${n(-5 + ex * 0.3)},-6.2 ${n(-8.6 + ex * 0.3)},-4.4 Z" fill="${C.hair}" ${ik(lw * 0.8)}/>`;
  s += `<path d="M${n(ex * 0.3)},-8.1 L${n(ex * 0.3)},-6.2 M${n(-3 + ex * 0.3)},-7.6 Q${n(-5.4 + ex * 0.3)},-6.6 ${n(-7 + ex * 0.3)},-5 M${n(3 + ex * 0.3)},-7.6 Q${n(5.4 + ex * 0.3)},-6.6 ${n(7 + ex * 0.3)},-5" stroke="${C.hairS}" stroke-width="0.4" fill="none"/>`;
  // the scarf brim over the forehead + temples (drawn over the face edge)
  s += `<path d="M${n(-10.2 + ex * 0.2)},4 C${n(-11.2 + ex * 0.2)},-5 ${n(-7.4 + ex * 0.3)},-9.4 ${n(ex * 0.3)},-9.6 C${n(7.4 + ex * 0.3)},-9.4 ${n(11.2 + ex * 0.2)},-5 ${n(10.2 + ex * 0.2)},4 L${n(13.8 + ex * 0.2)},6 C${n(15.6 + ex * 0.2)},-9 9,-19.2 ${n(ex * 0.3)},-19.4 C-9,-19.2 ${n(-15.6 + ex * 0.2)},-9 ${n(-13.8 + ex * 0.2)},6 Z" fill="${sf}" ${ik(lw)}/>`;
  s += `<path d="M${n(-9.6 + ex * 0.2)},2 C${n(-10.4 + ex * 0.2)},-5 ${n(-7 + ex * 0.3)},-8.6 ${n(ex * 0.3)},-8.8 C${n(7 + ex * 0.3)},-8.6 ${n(10.4 + ex * 0.2)},-5 ${n(9.6 + ex * 0.2)},2" stroke="${C.scarfS}" stroke-width="0.9" fill="none" opacity="0.7"/>`;
  s += `<path d="M-6,-16.6 Q${n(ex * 0.3)},-18.6 6,-16.6 M-9.6,-13 Q-6,-15 -3,-15.4" stroke="${C.scarfL}" stroke-width="0.9" fill="none" opacity="${dead > 0.5 ? 0.6 : 0.45}" stroke-linecap="round"/>`;
  s += `<path d="M${n(-12.6 + ex * 0.2)},-2 Q${n(-11.8 + ex * 0.2)},3 ${n(-12.8 + ex * 0.2)},6.6 M${n(12.6 + ex * 0.2)},-2 Q${n(11.8 + ex * 0.2)},3 ${n(12.8 + ex * 0.2)},6.6" stroke="${C.scarfS}" stroke-width="0.6" fill="none" opacity="0.8"/>`;
  if (dead > 0.5) s += strands({ x0: -9 + ex * 0.3, x1: -6.4 + ex * 0.3, y0: -5, len: 7, cnt: 3, seed: 31, t, sway: 0.4, col: C.hair, w: 0.32 }) + strands({ x0: 7 + ex * 0.3, x1: 8.4 + ex * 0.3, y0: -4.6, len: 5, cnt: 2, seed: 37, t, sway: 0.4, col: C.hair, w: 0.3 });
  // the knot under the chin + the two ends
  s += `<path d="M${n(-10.4 + ex * 0.2)},6 Q${n(-8 + ex * 0.6)},14.6 ${n(-1.6 + ex * 0.8)},14.8 L${n(1.6 + ex * 0.8)},14.8 Q${n(8 + ex * 0.6)},14.6 ${n(10.4 + ex * 0.2)},6 L${n(12.8 + ex * 0.2)},7.4 Q${n(10 + ex * 0.6)},17.4 ${n(1.6 + ex * 0.8)},17.8 L${n(-1.6 + ex * 0.8)},17.8 Q${n(-10 + ex * 0.6)},17.4 ${n(-12.8 + ex * 0.2)},7.4 Z" fill="${sf}" ${ik(lw)}/>`;
  const kx = ex * 0.8;
  s += `<path d="M${n(kx - 0.8)},17.6 L${n(kx - 5.4)},25.6 L${n(kx - 1.6)},24.6 L${n(kx + 0.6)},18 Z M${n(kx + 0.6)},17.6 L${n(kx + 3.6)},26.4 L${n(kx + 6)},23.8 L${n(kx + 1.8)},17.4 Z" fill="${sf}" ${ik(lw)}/>`;
  s += `<ellipse cx="${n(kx)}" cy="16.6" rx="2.4" ry="2" fill="${sf}" ${ik(lw)}/><path d="M${n(kx - 1.4)},16 q1.4,-1 2.8,0" stroke="${C.scarfS}" stroke-width="0.5" fill="none"/>`;
  if (dead > 0.5) s += [[-4.4, 24], [-2.6, 24.6], [4, 25.4]].map(([dx, dy]) => `<path d="M${n(kx + dx)},${n(dy)} l${n(jit(dx, 0.4))},1.4" stroke="${C.scarfL}" stroke-width="0.25"/>`).join("") + cut(kx - 3, 22.4, 1.4, 0.8, 7, S.earth, `opacity="0.7"`);
  // eyes
  const lk = st.look ?? 0, lky = st.lookY ?? 0, blink = clamp(st.blink || 0);
  const smileEyes = dead < 0.5 && (st.smile ?? 0) > 0.6;
  if (smileEyes) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.3)},${n(1.6)} Q${n(ex + g * 4.2)},${n(-1.2)} ${n(ex + g * 4.2 + 2.3)},${n(1.6)}" stroke="${INK}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`).join("");
  else {
    const open = (1 - blink) * lerp(st.soft ? 0.62 : 0.9, 1, dead);
    const eo = (g) => ({ open, look: lk, lookY: lky, side: g, lash: 0, iris: C.iris, irisD: C.irisD, pupil: lerp(0.5, 0.18, dead), irisK: lerp(1, 1.12, dead), white: mix("#f6f0e6", "#dfe4e0", dead), lid: mix(INK, "#0c0d12", dead), under: mix("#c08a70", "#4a5462", dead), ring: lerp(0.2, 0.12, dead), ringOp: lerp(1, 0.6, dead), glint: lerp(1, 0.75, dead), glintK: lerp(1, 0.6, dead), pupilCol: mix("#0b0810", "#2c323a", dead) });
    s += bigEye(ex - 4.2, 1.2, 2.25, eo(-1)) + bigEye(ex + 4.2, 1.2, 2.25, eo(1));
    // the lids sit heavy, a crease above each eye (her eyes, both lives)
    s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 2.4)},${n(-1.4)} Q${n(ex + g * 4.2)},${n(-2.9)} ${n(ex + g * 4.2 + 2.4)},${n(-1.2)}" stroke="${C.skinS}" stroke-width="0.5" fill="none" opacity="0.9"/>`).join("");
    if (dead > 0.5) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.2 - 1.8)},${n(3.6)} Q${n(ex + g * 4.2)},${n(4.5)} ${n(ex + g * 4.2 + 1.9)},${n(3.4)}" stroke="#d0dce0" stroke-width="0.3" fill="none" opacity="0.7"/>`).join("");
  }
  // brows (thin, grey, the left one a little higher: hers)
  s += brow(ex - 4.3, -3.2, 2.5, 0.3, dead * 0.2, -1, C.hairS, 0.75) + brow(ex + 4.3, -3.0, 2.5, 0, dead * 0.2, 1, C.hairS, 0.75);
  // crow's feet, nose with the bump, nostril, smile lines
  s += `<path d="M${n(ex - 7)},${n(1.6)} l-1.4,0.5 M${n(ex - 7)},${n(2.6)} l-1.2,1.1 M${n(ex + 7)},${n(1.6)} l1.4,0.5 M${n(ex + 7)},${n(2.6)} l1.2,1.1" stroke="${C.skinS}" stroke-width="0.45" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex - 0.2)},${n(1.6)} Q${n(ex + 0.9 + fx * 0.6)},${n(3)} ${n(ex + 0.6 + fx * 0.8)},${n(4.2)} Q${n(ex + 1.6 + fx)},${n(5.6)} ${n(ex + 0.6)},${n(6.4)} Q${n(ex - 0.6)},${n(6.8)} ${n(ex - 1.6)},${n(6.2)}" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex - 5.2)},${n(5.4)} Q${n(ex - 4.8)},${n(8.2)} ${n(ex - 3.8)},${n(9.6)} M${n(ex + 5.2)},${n(5.4)} Q${n(ex + 4.8)},${n(8.2)} ${n(ex + 3.8)},${n(9.6)}" stroke="${C.skinS}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(ex - 6.4)}" cy="5.4" rx="2.4" ry="1.5" fill="${C.blush}" opacity="${op(0.45 * (1 - dead))}"/><ellipse cx="${n(ex + 6.4)}" cy="5.4" rx="2.4" ry="1.5" fill="${C.blush}" opacity="${op(0.45 * (1 - dead))}"/>`;
  s += `<circle cx="${n(ex - 5.8)}" cy="${n(6.9)}" r="0.55" fill="${C.mole}" opacity="0.9"/>`;
  s += `<path d="M${n(ex - 2.4)},${n(12.2)} Q${n(ex)},${n(13.1)} ${n(ex + 2.4)},${n(12.2)}" stroke="${C.skinS}" stroke-width="0.4" fill="none" opacity="0.7"/>`;
  // mouth
  const talk = clamp(st.talk || 0) || ((st.count || 0) > 0 ? (0.2 + 0.25 * Math.abs(Math.sin(t * 7))) * st.count : 0);
  const mk = talk > 0.12 ? "talk" : dead > 0.5 ? "thin" : (st.smile ?? 0.6) > 0.3 ? "smile" : "flat";
  s += mouth(ex, 9, dead > 0.5 ? 2.9 : 2.4, mk, { open: talk, lip: C.lip, inner: dead > 0.5 ? "#1c1c26" : "#6a2a30", t });
  return s;
}
// the same head in profile, facing right (+x). Head centre 0,0; the nose tip at about x 12.
export function bunicaProfile(st = {}, Cin) {
  const dead = clamp(st.dead ?? 1), C = Cin || bunicaColors(dead), t = st.t || 0, lw = st.lw ?? 0.6, lky = st.lookY ?? 0.6;
  const pid = uid("bpp");
  let s = dead < 0.5 ? `<defs>${rosePattern(pid, C, 1)}</defs>` : "";
  const sf = dead < 0.5 ? `url(#${pid})` : C.scarf;
  // scarf: crown, back of the head, the cloth falling down the nape and back
  s += `<path d="M6.6,-9.4 C5.6,-16 0,-20.6 -6,-20 C-13.6,-19.2 -16.6,-11 -15.4,-3 C-14.6,4 -15.8,12 -18.4,22 L-10,24 C-8,18 -4,16 1.6,15.4 L3.4,13.6 C1.6,9 0.6,4 1.2,-1.4 C1.8,-5 3.8,-8.4 6.6,-9.4 Z" fill="${sf}" ${ik(lw)}/>`;
  s += `<path d="M-6,-18.6 C-12,-17.6 -14.4,-10 -13.6,-3 M-12.6,4 C-13,10 -14.6,15 -16.4,21" stroke="${C.scarfL}" stroke-width="0.9" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M-3,-14 C-7,-12 -9,-6 -9.6,0 M-8,8 Q-10,14 -12.4,20" stroke="${C.scarfS}" stroke-width="0.7" fill="none" opacity="0.8"/>`;
  // face in profile: forehead, brow ridge, socket, the nose with its bump, lips, chin, jaw
  const prof = `M6.4,-9.2 C8,-7.6 8.8,-5 9.0,-2.4 Q9.3,-1.2 8.7,-0.2 Q8.5,0.6 9.0,1.2 Q10.4,2.6 10.9,3.6 Q11.6,5.0 12.2,6.2 Q12.4,7.0 11.4,7.2 Q10.4,7.3 9.8,7.4 Q9.9,8.2 10.0,8.8 Q9.6,9.4 9.2,9.5 Q9.7,10.0 9.6,10.6 Q9.2,11.2 8.6,11.4 Q9.3,12.6 9.0,13.6 Q8.2,15.0 6.4,15.0 Q4.4,14.8 3.0,13.4 C1.4,9 0.6,4 1.2,-1.4 C1.8,-5 3.8,-8.2 6.4,-9.2 Z`;
  s += `<path d="${prof}" fill="${C.skin}" ${ik(lw)}/>`;
  const cid = uid("bpc");
  s += `<clipPath id="${cid}"><path d="${prof}"/></clipPath><g clip-path="url(#${cid})">`;
  s += `<path d="M1,-2 C3,3 3.6,9 3,15 L-2,15 L-2,-2 Z" fill="${C.skinS}" opacity="0.5"/>`;   // the side of the face away from the light
  if (dead > 0) s += `<path d="M3.4,4.6 Q6.6,6.8 8.4,11.6 Q5.2,10.6 3.6,9.4 Z" fill="${C.skinS}" opacity="${op(0.8 * dead)}"/><ellipse cx="6.8" cy="0.2" rx="2.8" ry="2.4" fill="#3a4656" opacity="${op(0.55 * dead)}" filter="url(#sblur2)"/>`;
  s += `<path d="M9.2,-6 Q9.6,-2 9.3,-1" stroke="${C.skinL}" stroke-width="0.8" fill="none" opacity="0.8" stroke-linecap="round"/><path d="M10.6,3 Q11.6,4.8 12.0,6" stroke="${C.skinL}" stroke-width="0.6" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `</g>`;
  // hair at the brim, the scarf brim over the forehead
  s += `<path d="M6.4,-9.2 Q4.4,-8.8 3.4,-7.4 Q5,-7.4 6.9,-8.4 Z" fill="${C.hair}" ${ik(lw * 0.7)}/>`;
  s += `<path d="M7.2,-9.6 C5.6,-11.2 3.2,-8.6 1.8,-4.6 C0.6,-1 0.8,4 1.8,9 C2.4,11.4 3.2,13 3.6,13.8 L1.2,15.4 C-0.4,10 -1.2,3 -0.4,-2.6 C0.4,-7.6 3,-11 6,-11.6 Z" fill="${sf}" ${ik(lw)}/>`;
  if (dead > 0.5) s += strands({ x0: 2.6, x1: 3.6, y0: -6, len: 6, cnt: 2, seed: 41, t, sway: 0.4, col: C.hair, w: 0.3, lean: 0.25 });
  // eye (side view): heavy lid, the iris shows as a pale crescent looking down at the grain
  const ex = 7.0, ey = 0.6, open = 1 - clamp(st.blink || 0);
  if (open > 0.15) {
    const eid = uid("bpe"), sh = `M${n(ex - 1.4)},${n(ey + 0.1)} Q${n(ex)},${n(ey - 1.3 * open)} ${n(ex + 1.5)},${n(ey + 0.3)} Q${n(ex + 0.1)},${n(ey + 1.0 * open)} ${n(ex - 1.4)},${n(ey + 0.1)} Z`;
    s += `<clipPath id="${eid}"><path d="${sh}"/></clipPath><path d="${sh}" fill="${mix("#f6f0e6", "#dfe4e0", dead)}"/><g clip-path="url(#${eid})"><circle cx="${n(ex + 0.7)}" cy="${n(ey + lky * 0.4)}" r="1.0" fill="${C.iris}"/><circle cx="${n(ex + 0.7)}" cy="${n(ey + lky * 0.4)}" r="1.0" fill="none" stroke="${C.irisD}" stroke-width="0.2"/><circle cx="${n(ex + 0.9)}" cy="${n(ey + lky * 0.4)}" r="${n(lerp(0.45, 0.18, dead))}" fill="${mix("#0b0810", "#2c323a", dead)}"/><circle cx="${n(ex + 1.1)}" cy="${n(ey - 0.3 + lky * 0.4)}" r="0.18" fill="#fff" opacity="0.9"/></g>`;
    s += `<path d="M${n(ex - 1.6)},${n(ey)} Q${n(ex)},${n(ey - 1.5 * open)} ${n(ex + 1.6)},${n(ey + 0.3)}" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/><path d="M${n(ex - 1.2)},${n(ey - 1.6)} Q${n(ex + 0.2)},${n(ey - 2.4)} ${n(ex + 1.4)},${n(ey - 1)}" stroke="${C.skinS}" stroke-width="0.4" fill="none"/>`;
  } else s += `<path d="M${n(ex - 1.5)},${n(ey)} Q${n(ex)},${n(ey + 0.6)} ${n(ex + 1.5)},${n(ey + 0.2)}" stroke="${INK}" stroke-width="0.5" fill="none"/>`;
  s += `<path d="M${n(ex - 1.4)},${n(ey - 2.8)} Q${n(ex + 0.6)},${n(ey - 3.6)} ${n(ex + 2.2)},${n(ey - 2.6)}" stroke="${C.hairS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  // crow's feet, nostril, smile line, mole (her right cheek: the side we see), mouth
  s += `<path d="M${n(ex - 2)},${n(ey + 0.2)} l-1.2,-0.3 M${n(ex - 2)},${n(ey + 0.9)} l-1.1,0.6" stroke="${C.skinS}" stroke-width="0.35" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M10.2,6.4 q0.6,0.4 1.2,0.2" stroke="${C.skinS}" stroke-width="0.5" fill="none"/><path d="M9.4,6.6 Q7.8,8.4 8.0,10.4" stroke="${C.skinS}" stroke-width="0.45" fill="none"/>`;
  s += `<circle cx="5.6" cy="6.4" r="0.5" fill="${C.mole}"/>`;
  const talk = (st.count || 0) > 0 ? (0.15 + 0.25 * Math.abs(Math.sin(t * 7))) * st.count : 0;
  if (talk > 0.12) s += `<path d="M9.9,8.7 Q8.8,${n(9 + talk * 1.4)} 8.0,${n(8.6 + talk * 0.4)} Q8.6,8.5 9.9,8.7 Z" fill="#1c1c26" stroke="${C.lip}" stroke-width="0.3"/>`;
  s += `<path d="M9.9,8.8 Q9.0,9.0 8.2,8.7 Q7.6,8.3 7.4,7.8" stroke="${C.lip}" stroke-width="0.55" fill="none" stroke-linecap="round"/>`;
  return s;
}
