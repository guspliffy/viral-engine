// Legend "The Drude" (Bavaria / Austria): the night spirit that comes through the keyhole and sits on your chest; by day
// she is a living woman you know. Design by Opus 5.5 (29 Nov 2026, Jonny: Opus designs in full detail with Fable's sets
// as reference, Fable reviews as creative head). Built on Fable's conventions (legend-sandman.mjs, legend-korea.mjs):
// hand-made, every wobble seeded with hash(), no Math.random, no clock; painted light = flat hand-cut blobs in screen blend.
// No lettering anywhere (the star is a carved sign, not text).
//
// SPACE  2D screen space (1080 x 1920). Sets are drawn in their own set px and framed by a camera cam = { x, y, z }
//        (the set point at the frame centre, z = zoom): frame(cam, svg). Characters are in cm, feet at 0, up = -y;
//        anni/oma/brandl(x, y, k, st) put the feet at (x, y) with k px per cm and return { svg, face {x,y,r} } in the
//        coordinates they were drawn in (the set's), so wrap faces with camPt(cam, p) for probe().
// LIGHT  every set takes night 0..1: colours are multiplied toward the cold moon tint (tone()); the moonbeam, lamp,
//        candle and the Drude's eye glints keep their own colour. Warm honey gold = the living house, cold blue = her.
// PLANTS Frau Brandl's iris is the Drude's iris (pale amber-grey, IRIS_D) and her loose hair is the Drude's hair
//        (HAIR_D), so the last shot pays off what frame 0 showed. The carved star (Drudenfuss) is on Anni's door from the
//        first daylight shot; the honey cake comes twice.
//
// API
//   resetIds()  defs()  vignette(a)  grade(night)  frame(cam, svg)  camPt(cam, p)  D = palette
//   CAST   anni(x, y, k, st)    st { dir 1|-1, night 0..1 (colour), gown 0|1 (nightgown, else day dress + cardigan),
//                               pillow 0|1 (hugs her pillow), brush 0..1 (right arm up, brush on the door), look, lookY,
//                               blink, mouth "smile"|"flat"|"worry"|"o"|"talk", talk 0..1, worry 0..1, shock 0..1, tilt deg,
//                               breathe (phase), sway (phase) }
//          oma(x, y, k, st)     st { dir, night, talk, stern 0..1, look, lookY, blink, reach 0..1 (hand forward, palm down),
//                               cup 0|1, nod deg, smile 0..1 }
//          brandl(x, y, k, st)  st { dir, night, hair "crown"|"loose", cake 0..1 (holds the honey cake at her chest),
//                               smile 0..1, talk, pale 0..1 (tired: grey skin, dark rings), look, lookY, blink, tilt deg,
//                               stare 0..1 (the smile freezes, eyes go pale) }
//          drudeHand(x, y, k, o) pale hand pressing down, seen from above; origin = the palm. o { rot deg, press 0..1,
//                               flex 0..1 (fingers curl into the quilt), arm {x,y} (where the forearm comes from), night }
//          strands(o)           hanging hair. o { x0, x1, y0 (root line), len, cnt, seed, t, sway, col, w, slide {i, u} }
//   CLOSE  chest(t, o)          FRAME 0: Anni in bed from above, two long pale hands press the quilt, hair hangs in.
//                               o { push 0..1, strand 0..1 (one strand slides onto her cheek), flex 0..1, eyes 0..1 (wide),
//                               tear 0..1, sink 0..1 (the quilt sinks), hands 0..1 (0 = gone, the quilt rises), hair 0..1 }
//                               -> { svg, faces }
//          face(t, o)           Anni's face on the pillow, tight. o { push, eyes 0..1 (0 = shut tight, 1 = wide), look, lookY,
//                               strand 0..1, tear 0..1, whisper 0..1 (lips move), tremble 0..1, shadow 0..1 (dark leans in
//                               from the top edge), breath 0..1, hairOn 0..1 (long hair lies across her face), calm 0..1 }
//          eyesAbove(t, o)      Anni's POV: the Drude leans over her, face in shadow, hair hanging down around it.
//                               o { near 0..1, blink 0..1, glint 0..1, push 0..1 }
//   SETS   bedroom(t, o)        o { cam, night 0..1, lamp 0..1, boxes 0|1, paint 0..1 (star painted over), door 0..1 (ajar),
//                               moon 0..1, anni st | null (in bed: bed 1), dawn 0..1 } -> { svg, faces }
//          door(t, o)           the bedroom door close. o { cam, night, paint 0..1, brush 0..1 (Anni's hand + brush),
//                               smoke 0..1 (dark hair threads out of the keyhole), click 0..1, star 0..1 (carving visible),
//                               look 0..1 (Grandma's daylight look: light rakes the painted patch) }
//          farmhouse(t, o)      day: the old farmhouse, Alps, boxes, the car; o { cam, anni st, oma st, glow }
//          gate(t, o)           day: the garden gate, Frau Brandl with the honey cake, Anni. o { cam, brandl st, anni st }
//          kitchen(t, o)        morning Stube: corner bench, tiled stove, Herrgottswinkel, breakfast. o { cam, oma st, anni st,
//                               steam 0..1 }
//          frontDoor(t, o)      inside the hall: front door, holy water font, coats. o { cam, knock 0..1 (shake), open 0..1,
//                               brandl st (outside in the sun), anni st (in the hall, from behind), light 0..1 }
//          modern(t, o)         o { view "ceiling" | "door", knock 0..1, dawn 0..1, push 0..1 } -> { svg, faces }
import { W, H, INK, n, lerp, clamp, hash, mix, headPath } from "./legend.mjs";

const TAU = Math.PI * 2;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
const SCR = `style="mix-blend-mode:screen"`, MUL = `style="mix-blend-mode:multiply"`;
const ik = (w = 1) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${extra}/>`;
const full = (fill, extra = "") => `<rect x="-2000" y="-2000" width="6000" height="6000" fill="${fill}" ${extra}/>`;
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ringPts = (x, y, rx, ry, seed, cnt = 12, amp = 0.1) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return { x: x + Math.cos(an) * rx * k, y: y + Math.sin(an) * ry * k }; });
const cut = (x, y, rx, ry, seed, fill, extra = "", cnt = 12, amp = 0.1) => `<path d="${blob(ringPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
const lightBlobs = (x, y, radii, col, alphas, seed, squash = 1) => radii.map((r, j) => cut(x, y, r, r * squash, seed + j * 31, col, `opacity="${op(alphas[j])}" ${SCR}`, 14)).join("");
let UID = 0;
const uid = (p) => `${p}${UID++}`;
export function resetIds() { UID = 0; }

// ---------------------------------------------------------------- palette + light
export const IRIS_D = "#b9a46c", HAIR_D = "#2b262c";
export const D = {
  moon: "#a9c2f0", moonHi: "#e6eeff", tint: "#2c3a78", deep: "#070912",
  honey: "#f2a93a", honeyHi: "#ffd77a", lamp: "#ffc46a",
  pine: "#c98f55", pineS: "#a06a3a", pineL: "#e0ac70", grain: "#8a5530", beam: "#6b4426", beamS: "#4a2d18",
  plaster: "#efe6d6", plasterS: "#d6c8b0", shutter: "#3f6e4a", shutterS: "#2c5236",
  check: "#c8343a", checkS: "#9c2228", linen: "#f5efe4", linenS: "#ddd2bf",
  blue: "#3f6c9c", blueS: "#2c5078", paint: "#e4e9e6", paintS: "#c3cbc8",
  skinD: "#d9d6c8", skinDS: "#9a988e", skinDL: "#f0eee4", nail: "#5e5a4c", nailS: "#2e2c26", sleeve: "#2a2630", sleeveS: "#15121a",
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
// the night: colours multiply toward the cold moon tint (u 0..1)
export const tone = (c, u = 0) => (u <= 0 ? c : mix(c, mul(c, D.tint), clamp(u) * 0.86));
const T = (obj, u) => { const o = {}; for (const k in obj) o[k] = tone(obj[k], u); return o; };

export function defs() {
  return `<defs>
  <radialGradient id="dvig" cx="0.5" cy="0.47" r="0.75"><stop offset="0.55" stop-color="#05040b" stop-opacity="0"/><stop offset="1" stop-color="#05040b" stop-opacity="0.78"/></radialGradient>
  <radialGradient id="dsoft"><stop offset="0" stop-color="#0a0812" stop-opacity="0.5"/><stop offset="1" stop-color="#0a0812" stop-opacity="0"/></radialGradient>
  <radialGradient id="dwarm"><stop offset="0" stop-color="#ffd890" stop-opacity="0.8"/><stop offset="0.35" stop-color="#ffb860" stop-opacity="0.3"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
  <radialGradient id="dcold"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fb8f0" stop-opacity="0"/></radialGradient>
  <linearGradient id="dbeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8d8ff" stop-opacity="0.42"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0.04"/></linearGradient>
  <linearGradient id="dsun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></linearGradient>
  <linearGradient id="dtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04050c" stop-opacity="0.95"/><stop offset="1" stop-color="#04050c" stop-opacity="0"/></linearGradient>
  <filter id="dblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="dblur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="dgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;
}
export const vignette = (a = 1) => `<rect width="${W}" height="${H}" fill="url(#dvig)" opacity="${op(a)}"/>`;
// a light paper grain over the whole frame (hand-made look), same every frame
export const grade = () => `<rect width="${W}" height="${H}" fill="#fff" filter="url(#dgrain)" opacity="0.6"/>`;
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), r: (p.r || 0) * (cam.z ?? 1) });

// ---------------------------------------------------------------- face parts (head space: cm, head centre 0,0)
// a big hand-drawn eye: almond, iris ring, pupil, two glints, a thick upper lid with lashes at the outer corner
function bigEye(x, y, r, o = {}) {
  const open = clamp(o.open ?? 1), side = o.side ?? 1, shock = clamp(o.shock || 0), h = r * (0.78 + shock * 0.28) * Math.max(0.06, open);
  const lid = o.lid ?? INK, lw = r * 0.2;
  if (open < 0.14) {   // shut: a lid curve + lashes down
    const sq = o.squeeze ? r * 0.18 : 0;
    return `<path d="M${n(x - r)},${n(y)} Q${n(x)},${n(y + r * 0.42 - sq)} ${n(x + r)},${n(y - r * 0.05)}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
      [0.35, 0.65, 0.9].map((u) => { const lx = x - r + u * 2 * r, ly = y + Math.sin(u * Math.PI) * r * 0.3; return `<path d="M${n(lx)},${n(ly)} l${n(side * r * 0.06)},${n(r * 0.26)}" stroke="${lid}" stroke-width="${n(lw * 0.45)}" stroke-linecap="round"/>`; }).join("") +
      (o.squeeze ? `<path d="M${n(x - r * 0.9)},${n(y - r * 0.5)} q${n(r * 0.9)},${n(-r * 0.25)} ${n(r * 1.8)},${n(r * 0.05)}" stroke="${o.crease || "#c99a80"}" stroke-width="${n(lw * 0.4)}" fill="none" stroke-linecap="round"/>` : "");
  }
  const id = uid("de"), top = `M${n(x - r)},${n(y + h * 0.12)} C${n(x - r * 0.6)},${n(y - h * 1.1)} ${n(x + r * 0.55)},${n(y - h * 1.15)} ${n(x + r)},${n(y - h * 0.1)}`;
  const shape = `${top} C${n(x + r * 0.6)},${n(y + h * 0.85)} ${n(x - r * 0.55)},${n(y + h * 0.9)} ${n(x - r)},${n(y + h * 0.12)} Z`;
  const ir = r * lerp(0.56, 0.43, shock) * (o.irisK ?? 1), ix = x + (o.look ?? 0) * r * 0.36, iy = y - h * 0.08 + (o.lookY ?? 0) * h * 0.3;
  const pu = ir * (o.pupil ?? 0.48), white = o.white ?? "#f6f1ea";
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${white}"/>` +
    `<g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="${o.iris || "#5f7a3a"}"/>` +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(ir)}" fill="none" stroke="${o.irisD || "#2f3f1c"}" stroke-width="${n(ir * 0.2)}"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * TAU + 0.2; return `<path d="M${n(ix + Math.cos(a) * pu * 1.1)},${n(iy + Math.sin(a) * pu * 1.1)} L${n(ix + Math.cos(a) * ir * 0.82)},${n(iy + Math.sin(a) * ir * 0.82)}" stroke="${o.irisD || "#2f3f1c"}" stroke-width="${n(ir * 0.07)}" opacity="0.5"/>`; }).join("") +
    `<circle cx="${n(ix)}" cy="${n(iy)}" r="${n(pu)}" fill="#0b0810"/>` +
    `<circle cx="${n(ix + ir * 0.36)}" cy="${n(iy - ir * 0.36)}" r="${n(ir * 0.27)}" fill="#fff" opacity="${op(o.glint ?? 1)}"/><circle cx="${n(ix - ir * 0.3)}" cy="${n(iy + ir * 0.34)}" r="${n(ir * 0.12)}" fill="#fff" opacity="${op((o.glint ?? 1) * 0.8)}"/>` +
    `<path d="${top}" stroke="#000" stroke-opacity="0.18" stroke-width="${n(h * 0.5)}" fill="none"/></g>` +
    `<path d="${top}" stroke="${lid}" stroke-width="${n(lw)}" fill="none" stroke-linecap="round"/>` +
    (o.lash === 0 ? "" : [0.72, 0.86, 1].map((u, i) => { const lx = x - r + u * 2 * r * side ** 0, ly = y - h * (1 - Math.abs(u - 0.5) * 1.6) * 0.85; const dx = side * (x + (u - 0.5) * 2 * r * side - x); return `<path d="M${n(x + (u - 0.5) * 2 * r * side)},${n(ly)} q${n(side * r * 0.22)},${n(-r * 0.12)} ${n(side * r * (0.3 + i * 0.06))},${n(-r * (0.32 - i * 0.08))}" stroke="${lid}" stroke-width="${n(lw * 0.5)}" fill="none" stroke-linecap="round"/>`; }).join("")) +
    `<path d="M${n(x - r * 0.7)},${n(y + h * 0.72)} Q${n(x)},${n(y + h * 0.98)} ${n(x + r * 0.75)},${n(y + h * 0.55)}" stroke="${o.under || "#b07a64"}" stroke-width="${n(lw * 0.35)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
}
const brow = (x, y, w, lift, worry, side, col, sw) => `<path d="M${n(x - w * side)},${n(y - worry * 1.3 - lift)} Q${n(x)},${n(y - 1.4 - lift - worry * 0.5)} ${n(x + w * side)},${n(y + 0.3 - lift + worry * 0.5)}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
function mouth(x, y, w, kind, o = {}) {
  const lip = o.lip || "#8a3a3e", t = o.t || 0;
  if (kind === "smile") return `<path d="M${n(x - w)},${n(y - 0.5)} Q${n(x)},${n(y + w * 0.75)} ${n(x + w)},${n(y - 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/><path d="M${n(x - w - 0.5)},${n(y - 0.9)} q0.4,0.6 0.9,0.4 M${n(x + w + 0.5)},${n(y - 0.9)} q-0.4,0.6 -0.9,0.4" stroke="${lip}" stroke-width="0.5" fill="none"/>`;
  if (kind === "grin") return `<path d="M${n(x - w)},${n(y - 0.6)} Q${n(x)},${n(y + w * 0.95)} ${n(x + w)},${n(y - 0.6)} Q${n(x)},${n(y + 0.1)} ${n(x - w)},${n(y - 0.6)} Z" fill="#6a2028" stroke="${INK}" stroke-width="0.5"/><path d="M${n(x - w * 0.8)},${n(y - 0.3)} Q${n(x)},${n(y + 0.7)} ${n(x + w * 0.8)},${n(y - 0.3)} L${n(x + w * 0.7)},${n(y + 0.5)} Q${n(x)},${n(y + 1.2)} ${n(x - w * 0.7)},${n(y + 0.5)} Z" fill="#f4efe6"/>`;
  if (kind === "worry") return `<path d="M${n(x - w * 0.8)},${n(y + 0.4)} Q${n(x)},${n(y - 0.7)} ${n(x + w * 0.8)},${n(y + 0.5)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
  if (kind === "tremble") { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return `${n(x - w * 0.8 + u * w * 1.6)},${n(y + Math.sin(u * 9 + t * 40) * 0.35 * (o.amt ?? 1))}`; }); return `<path d="M${p.join(" L")}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
  if (kind === "o" || kind === "talk") {
    const a = kind === "o" ? (o.open ?? 1) : (o.open ?? 0.5);
    if (a < 0.1) return `<path d="M${n(x - w * 0.7)},${n(y)} Q${n(x)},${n(y + 0.5)} ${n(x + w * 0.7)},${n(y)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
    const ww = kind === "o" ? w * 0.55 : w * 0.8, hh = kind === "o" ? 1.2 + a * 2.4 : 0.6 + a * 2.2;
    return `<path d="M${n(x - ww)},${n(y)} Q${n(x)},${n(y - hh * 0.45)} ${n(x + ww)},${n(y)} Q${n(x)},${n(y + hh)} ${n(x - ww)},${n(y)} Z" fill="${o.inner || "#5a1a22"}" stroke="${o.lip || INK}" stroke-width="0.6"/>` +
      (kind === "talk" && a > 0.4 ? `<path d="M${n(x - ww * 0.6)},${n(y + 0.05)} Q${n(x)},${n(y - hh * 0.3)} ${n(x + ww * 0.6)},${n(y + 0.05)}" stroke="#f4efe6" stroke-width="0.6" fill="none"/>` : "");
  }
  return `<path d="M${n(x - w * 0.75)},${n(y)} Q${n(x)},${n(y + 0.45)} ${n(x + w * 0.75)},${n(y - 0.1)}" stroke="${lip}" stroke-width="0.85" fill="none" stroke-linecap="round"/>`;
}
// a braid: overlapping lobes along a path, a ribbon at the end
function braid(pts, w, col, colS, colL, ribbon) {
  let s = "", L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  const cnt = Math.max(3, Math.round(L / (w * 0.95)));
  const at = (u) => { let d = u * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const v = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], v), lerp(pts[i][1], pts[i + 1][1], v), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; } d -= seg[i]; } };
  for (let i = 0; i < cnt; i++) {
    const [x, y, a] = at((i + 0.5) / cnt), ww = w * lerp(1, 0.7, i / cnt), side = i % 2 ? 1 : -1, deg = a * 180 / Math.PI;
    s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(deg + side * 22)})"><ellipse cx="0" cy="0" rx="${n(ww * 0.68)}" ry="${n(ww * 0.42)}" fill="${col}" ${ik(0.5)}/><path d="M${n(-ww * 0.4)},${n(-ww * 0.08)} Q0,${n(-ww * 0.3)} ${n(ww * 0.42)},${n(-ww * 0.04)}" stroke="${colL}" stroke-width="${n(ww * 0.12)}" fill="none" stroke-linecap="round"/><path d="M${n(-ww * 0.3)},${n(ww * 0.22)} Q0,${n(ww * 0.34)} ${n(ww * 0.36)},${n(ww * 0.18)}" stroke="${colS}" stroke-width="${n(ww * 0.1)}" fill="none"/></g>`;
  }
  const [ex, ey, ea] = at(1);
  if (ribbon) s += `<g transform="translate(${n(ex)},${n(ey)}) rotate(${n(ea * 180 / Math.PI - 90)})"><path d="M0,0 l-${n(w * 0.7)},-${n(w * 0.35)} l0,${n(w * 0.7)} Z M0,0 l${n(w * 0.7)},-${n(w * 0.35)} l0,${n(w * 0.7)} Z" fill="${ribbon}" ${ik(0.4)}/><circle r="${n(w * 0.18)}" fill="${ribbon}" ${ik(0.4)}/><path d="M${n(-w * 0.15)},${n(w * 0.1)} l-${n(w * 0.2)},${n(w * 0.9)} M${n(w * 0.15)},${n(w * 0.1)} l${n(w * 0.3)},${n(w * 0.85)}" stroke="${ribbon}" stroke-width="${n(w * 0.16)}"/><path d="M${n(-w * 0.15)},${n(w * 0.25)} q${n(w * 0.2)},${n(w * 0.4)} ${n(w * 0.1)},${n(w * 0.9)}" stroke="${INK}" stroke-width="0.3" fill="none"/></g>` +
    `<g transform="translate(${n(ex)},${n(ey)}) rotate(${n(ea * 180 / Math.PI - 90)})">${[-1, 0, 1].map((k) => `<path d="M${n(k * w * 0.18)},${n(w * 0.15)} l${n(k * w * 0.12)},${n(w * 0.7)}" stroke="${colS}" stroke-width="${n(w * 0.12)}" stroke-linecap="round"/>`).join("")}</g>`;
  return s;
}
// hanging hair strands (the Drude's, Frau Brandl's loose hair): cubic curls that sway with t
export function strands(o) {
  const { x0, x1, y0, len, cnt = 40, seed = 1, t = 0, sway = 1, col = HAIR_D, w = 3, op: alpha = 1 } = o;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = cnt > 1 ? i / (cnt - 1) : 0.5, x = lerp(x0, x1, u) + jit(seed + i * 7.1, (x1 - x0) / cnt * 0.6), L = len * (0.75 + hash(seed + i * 3.7) * 0.4);
    let dx = Math.sin(t * 0.9 + i * 0.7 + seed) * 9 * sway + jit(seed + i * 1.3, 14), y = y0 + (o.yJit ? jit(seed + i * 9.1, o.yJit) : 0);
    let ex = x + dx * 1.6 + (o.lean || 0) * L, ey = y + L;
    if (o.slide && o.slide.i === i) { const v = clamp(o.slide.u); ex = lerp(ex, o.slide.x, v); ey = lerp(ey, o.slide.y, v); }
    const c1x = x + dx * 0.4, c1y = y + L * 0.35, c2x = ex - dx * 0.5 + jit(seed + i * 5.3, 10), c2y = ey - L * 0.3;
    const sw = w * (0.6 + hash(seed + i * 2.9) * 0.8), shade = i % 4 === 0 ? (o.colL || mix(col, "#8a8a9a", 0.35)) : col;
    s += `<path d="M${n(x)},${n(y)} C${n(c1x)},${n(c1y)} ${n(c2x)},${n(c2y)} ${n(ex)},${n(ey)}" stroke="${shade}" stroke-width="${n(sw)}" fill="none" stroke-linecap="round" opacity="${op(alpha * (0.75 + hash(seed + i) * 0.25))}"/>`;
  }
  return s;
}

// hair as filled locks: each lock a tapered ribbon along an S-curve (w0 at the root, w1 at the tip), a sheen line on some
export function locks(o) {
  const { cnt = 20, seed = 1, t = 0, sway = 1, col = HAIR_D, colL = "#5c5866", w0 = 14, w1 = 2, wave = 1 } = o;
  let s = "";
  for (let i = 0; i < cnt; i++) {
    const u = cnt > 1 ? i / (cnt - 1) : 0.5;
    let x0, y0, x3, y3;
    if (o.ring) { const a = o.ring.a0 + (o.ring.a1 - o.ring.a0) * u + jit(seed + i * 2.2, 0.05), r0 = o.ring.r0 * (0.9 + hash(seed + i * 3.3) * 0.2), r1 = o.ring.r1 * (0.8 + hash(seed + i * 7.7) * 0.45); x0 = o.ring.x + Math.cos(a) * r0; y0 = o.ring.y + Math.sin(a) * r0 * (o.ring.sq ?? 1); x3 = o.ring.x + Math.cos(a) * r1; y3 = o.ring.y + Math.sin(a) * r1 * (o.ring.sq ?? 1); }
    else { x0 = lerp(o.x0, o.x1, u) + jit(seed + i * 7.1, (o.x1 - o.x0) / cnt * 0.5); y0 = o.y0 + (o.yJit ? jit(seed + i * 9.1, o.yJit) : 0); const L = o.len * (0.78 + hash(seed + i * 3.7) * 0.36); x3 = x0 + (o.lean || 0) * L + jit(seed + i * 1.3, L * 0.08); y3 = y0 + L; }
    const sw = Math.sin(t * 0.9 + i * 0.7 + seed) * 10 * sway;
    if (o.slide && o.slide.i === i) { x3 = lerp(x3, o.slide.x, clamp(o.slide.u)); y3 = lerp(y3, o.slide.y, clamp(o.slide.u)); }
    const dx = x3 - x0, dy = y3 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, wv = L * 0.12 * wave * (hash(seed + i * 5.3) > 0.5 ? 1 : -1);
    const p1 = { x: x0 + dx * 0.33 + nx * wv + sw * 0.4, y: y0 + dy * 0.33 + ny * wv }, p2 = { x: x0 + dx * 0.66 - nx * wv + sw, y: y0 + dy * 0.66 - ny * wv }, p3 = { x: x3 + sw * 1.4, y: y3 };
    const B = (v) => { const a = 1 - v; return { x: a * a * a * x0 + 3 * a * a * v * p1.x + 3 * a * v * v * p2.x + v * v * v * p3.x, y: a * a * a * y0 + 3 * a * a * v * p1.y + 3 * a * v * v * p2.y + v * v * v * p3.y }; };
    const N = 14, Lp = [], Rp = [], ww = (w0 + jit(seed + i * 4.4, w0 * 0.3));
    for (let j = 0; j <= N; j++) { const v = j / N, a = B(Math.max(0, v - 0.02)), b = B(Math.min(1, v + 0.02)), q = B(v), tl = Math.hypot(b.x - a.x, b.y - a.y) || 1, mx = -(b.y - a.y) / tl, my = (b.x - a.x) / tl, w = lerp(ww, w1, v) / 2; Lp.push({ x: q.x + mx * w, y: q.y + my * w }); Rp.push({ x: q.x - mx * w, y: q.y - my * w }); }
    const shade = hash(seed + i * 6.1) > 0.7 ? mix(col, colL, 0.35) : col;
    s += `<path d="M${Lp.map(pt).join(" L")} L${Rp.reverse().map(pt).join(" L")} Z" fill="${shade}" stroke="${o.ink ? INK : shade}" stroke-width="${o.ink ? 0.6 : 0.5}" opacity="${op(o.op ?? 1)}"/>`;
    if (i % 3 === 0) { const a = B(0.15), b = B(0.45), c = B(0.7); s += `<path d="M${pt(a)} Q${pt(b)} ${pt(c)}" stroke="${colL}" stroke-width="${n(Math.max(0.6, ww * 0.12))}" fill="none" stroke-linecap="round" opacity="0.55"/>`; }
  }
  return s;
}
// a tapered limb tube from a to b (screen px)
function tube(a, b, w0, w1, fill, lw = 2) {
  const ang = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(ang), ny = Math.cos(ang);
  return `<path d="M${n(a.x + nx * w0)},${n(a.y + ny * w0)} L${n(b.x + nx * w1)},${n(b.y + ny * w1)} A${n(w1)},${n(w1)} 0 0 1 ${n(b.x - nx * w1)},${n(b.y - ny * w1)} L${n(a.x - nx * w0)},${n(a.y - ny * w0)} Z" fill="${fill}" ${ik(lw)}/>`;
}

// ---------------------------------------------------------------- ANNI (10): chestnut braids, freckles, green eyes
const ANNI = { lip: "#c0767a", skin: "#f6d3b8", skinS: "#e2ad8e", blush: "#f08f8a", hair: "#7a4527", hairS: "#4f2a16", hairL: "#a5683c", iris: "#6b8a3c", irisD: "#34481a",
  dress: "#3f6c9c", dressS: "#2c5078", blouse: "#f8f3ea", cardi: "#e8b44a", cardiS: "#c48f2c", sock: "#f3efe6", shoe: "#b83a32", ribbon: "#d6444a",
  gown: "#f2eee6", gownS: "#d0c9bd", gownDot: "#7aa0cc", lace: "#ffffff", pillow: "#f5efe4", pillowS: "#d9cfbd" };
export function anniHead(st = {}, C = ANNI) {
  const fx = st.fx ?? 0, ex = fx * 2.2, open = (1 - (st.blink || 0)) * (st.eyes ?? 1), shock = clamp(st.shock || 0), worry = clamp(st.worry || 0), t = st.t || 0;
  let s = "";
  if (!st.lying) s += braid([[-8.5, 3], [-11, 12], [-11.5, 24], [-10.5, 33]], 4.6, C.hair, C.hairS, C.hairL, C.ribbon) + braid([[8.5, 3], [11, 12], [11.5, 24], [10.5, 33]], 4.6, C.hair, C.hairS, C.hairL, C.ribbon);
  s += `<path d="M-11.6,2 C-13.4,-12 -6,-15.4 0,-15.2 C6,-15.4 13.4,-12 11.6,2 Q10,6 7,5 L-7,5 Q-10,6 -11.6,2 Z" fill="${C.hair}" ${ik(0.6)}/>`;
  s += `<path d="${headPath(ex * 0.2, 0, 10, 11.2, fx * 0.35, 1)}" fill="${C.skin}" ${ik(0.6)}/>`;
  s += `<path d="M${n(-9.6 + ex * 0.2)},${n(1)} q-2.2,-0.4 -2,2.4 q0.4,2.4 2.6,1.6 Z M${n(9.6 + ex * 0.2)},${n(1)} q2.2,-0.4 2,2.4 q-0.4,2.4 -2.6,1.6 Z" fill="${C.skin}" ${ik(0.5)}/>`;
  s += `<path d="M${n(-8 + ex)},${n(7)} Q${n(ex)},${n(12.6)} ${n(8 + ex)},${n(7)} Q${n(ex)},${n(10.4)} ${n(-8 + ex)},${n(7)} Z" fill="${C.skinS}" opacity="0.35"/>`;
  // the fringe: a side part, soft rounded locks
  const fr = [[-10.8, -1.4], [-8.6, -5.8], [-5.2, -6.6], [-2.4, -7.6], [1, -6.8], [4.4, -7.4], [7.6, -5.8], [10.8, -1.6]];
  let fd = `M${n(fr[fr.length - 1][0] + ex * 0.3)},${n(fr[fr.length - 1][1])}`;
  for (let i = fr.length - 1; i > 0; i--) { const [ax, ay] = fr[i], [bx, by] = fr[i - 1]; fd += ` Q${n((ax + bx) / 2 + ex * 0.3)},${n(Math.max(ay, by) + 1.8)} ${n(bx + ex * 0.3)},${n(by)}`; }
  s += `<path d="M-11.2,-1 C-12,-12 -5,-15.6 1,-15.4 C7,-15.2 12.4,-11 11.2,-1 L${n(10.8 + ex * 0.3)},-1.6 ${fd.slice(1).replace(/^[^Q]*/, "")} Z" fill="${C.hair}" ${ik(0.6)}/>`;
  s += `<path d="M-3,-15 Q-6,-10 -8.4,-6 M2,-15.2 Q3,-11 4.6,-8 M-6.8,-13.4 Q-9.6,-9 -10.2,-4 M6.6,-13.8 Q9.4,-10 9.8,-5" stroke="${C.hairS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-6,-13.6 Q-1,-15.6 4.4,-14.2" stroke="${C.hairL}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  // eyes, brows
  const ey = 0.4, lk = st.look ?? 0, lky = st.lookY ?? 0;
  s += bigEye(ex - 4.3, ey, 2.85, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: -1, squeeze: st.squeeze });
  s += bigEye(ex + 4.3, ey, 2.85, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, shock, side: 1, squeeze: st.squeeze });
  const lift = shock * 1.6 + (st.lift || 0);
  s += brow(ex - 4.4, -3.6, 2.4, lift, worry, -1, C.hairS, 0.9) + brow(ex + 4.4, -3.6, 2.4, lift, worry, 1, C.hairS, 0.9);
  // nose, freckles, cheeks
  s += `<path d="M${n(ex + 0.2)},${n(2.6)} q${n(0.9 + fx * 0.6)},1.4 ${n(-0.2)},2.2" stroke="${C.skinS}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, x = ex + side * (1.8 + hash(i * 3.1) * 3.6), y = 2.8 + hash(i * 5.7) * 2.2; s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.22 + hash(i) * 0.14)}" fill="#c27a55" opacity="0.75"/>`; }
  s += `<ellipse cx="${n(ex - 6)}" cy="${n(4.8)}" rx="2.3" ry="1.5" fill="${C.blush}" opacity="${op(0.35 + (st.flush || 0) * 0.3)}"/><ellipse cx="${n(ex + 6)}" cy="${n(4.8)}" rx="2.3" ry="1.5" fill="${C.blush}" opacity="${op(0.35 + (st.flush || 0) * 0.3)}"/>`;
  const mk = st.mouth || (shock > 0.5 ? "o" : worry > 0.5 ? "worry" : "smile");
  s += mouth(ex, 7.4, 2.4, (st.talk || 0) > 0.1 ? "talk" : mk, { open: (st.talk || 0) > 0.1 ? st.talk : st.mouthOpen ?? 0.5, t, amt: st.tremble ?? 1, lip: C.lip || "#b06a68", inner: "#7a3a42" });
  if (st.tear) { const v = clamp(st.tear); s += `<path d="M${n(ex - 6.4)},${n(2.4 + v * 4)} q-0.2,0.8 ${n(-0.15)},1.6" stroke="#d8ecff" stroke-width="0.5" fill="none" stroke-linecap="round" opacity="0.3"/><circle cx="${n(ex - 6.6)}" cy="${n(5 + v * 4)}" r="0.75" fill="#e8f4ff" opacity="0.9"/>`; }
  return s;
}
// standing / sitting Anni. Body in cm: feet 0, hips -58, shoulders -92, head centre -110 (big cartoon head x1.25)
export function anni(x, y, k, st = {}) {
  const C = T(ANNI, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, br = Math.sin((st.breathe ?? 0) * TAU) * 0.6, sw = Math.sin((st.sway ?? 0) * TAU) * 1.2;
  const gown = !!st.gown, brush = clamp(st.brush || 0), pil = !!st.pillow, sit = clamp(st.sit || 0);
  let s = "";
  s += `<ellipse cx="0" cy="0" rx="17" ry="3.2" fill="url(#dsoft)"/>`;
  if (gown) {
    s += [-1, 1].map((g) => `<path d="M${g * 5},-8 L${g * 5.4},-1 Q${g * 6 + d * 3},1 ${g * 7.5 + d * 4},-0.4 L${g * 7.4},-8 Z" fill="${C.skin}" ${ik(0.6)}/>`).join("");
    s += `<path d="M-12,-92 Q-17,-50 -16,-8 Q0,-5 16,-8 Q17,-50 12,-92 Q0,-96 -12,-92 Z" fill="${C.gown}" ${ik(0.8)}/>`;
    s += `<path d="M${d * 4},-90 Q${d * 14},-50 ${d * 13},-9 Q${d * 15},-9 ${d * 15.6},-9.6 Q${d * 16.4},-50 ${d * 11.6},-91 Z" fill="${C.gownS}" opacity="0.7"/>`;
    for (let i = 0; i < 26; i++) { const px = -13 + hash(i * 2.3) * 26, py = -86 + hash(i * 4.1) * 74; s += `<circle cx="${n(px)}" cy="${n(py)}" r="0.9" fill="${C.gownDot}" opacity="0.8"/><circle cx="${n(px + 0.9)}" cy="${n(py - 0.6)}" r="0.45" fill="${C.gownDot}" opacity="0.6"/>`; }
    s += `<path d="M-15.6,-12 ${Array.from({ length: 12 }, (_, i) => `q1.3,${i % 2 ? -1.6 : 1.6} 2.6,0`).join(" ")}" stroke="${C.lace}" stroke-width="1.2" fill="none"/>`;
    s += `<path d="M-6,-93 Q0,-86 6,-93" fill="none" stroke="${C.lace}" stroke-width="2.6"/><path d="M-6.4,-93 ${Array.from({ length: 6 }, (_, i) => `q1.1,${2 + (i % 2)} 2.1,0`).join(" ")}" stroke="${INK}" stroke-width="0.4" fill="none"/>`;
  } else {
    s += [-1, 1].map((g) => `<path d="M${g * 3.4},-36 L${g * 3.6},-5 L${g * 8.2},-5 L${g * 8},-36 Z" fill="${C.sock}" ${ik(0.6)}/><path d="M${g * 3},-1 Q${g * 3},-6 ${g * 6},-6 Q${g * 9 + d * 4},-6 ${g * 9 + d * 5},-1.5 Q${g * 6},0.6 ${g * 3},-1 Z" fill="${C.shoe}" ${ik(0.6)}/><path d="M${g * 4},-4.6 l${g * 4},0" stroke="${INK}" stroke-width="0.4"/>`).join("");
    s += `<path d="M-11,-88 Q-15,-60 -17,-34 Q0,-29 17,-34 Q15,-60 11,-88 Z" fill="${C.dress}" ${ik(0.8)}/>`;
    s += `<path d="M-16.6,-36 Q0,-31 16.6,-36" stroke="${C.blouse}" stroke-width="1" fill="none"/><path d="M-15,-44 Q0,-40 15,-44" stroke="${C.dressS}" stroke-width="0.6" fill="none"/>`;
    s += [-9, -3, 3, 9].map((px) => `<path d="M${px},-60 Q${px * 1.2},-46 ${px * 1.5},-35" stroke="${C.dressS}" stroke-width="0.5" fill="none" opacity="0.7"/>`).join("");
    // the cardigan, open, knit ribs + wooden buttons
    s += [-1, 1].map((g) => `<path d="M${g * 3},-91 Q${g * 12},-92 ${g * 14},-86 Q${g * 16},-66 ${g * 14.6},-52 L${g * 5},-52 Q${g * 4},-70 ${g * 3},-91 Z" fill="${C.cardi}" ${ik(0.7)}/>` + Array.from({ length: 7 }, (_, i) => `<path d="M${g * (6 + i * 1.3)},-86 L${g * (5.4 + i * 1.4)},-53" stroke="${C.cardiS}" stroke-width="0.45" opacity="0.7"/>`).join("") + `<path d="M${g * 5},-53 L${g * 14.6},-53" stroke="${C.cardiS}" stroke-width="2"/>`).join("");
    s += [-80, -71, -62].map((py) => `<circle cx="${-4.4}" cy="${py}" r="1" fill="#8a5a2a" ${ik(0.4)}/>`).join("");
    s += `<path d="M-4,-92 L0,-86 L4,-92" fill="${C.blouse}" ${ik(0.5)}/>`;
  }
  // arms
  const sl = gown ? C.gown : C.cardi;
  const arm = (g) => {
    let J = [[g * 12.5, -88], [g * 15 + sw * 0.3, -70], [g * 13.5, -54]];
    if (pil) J = [[g * 12.5, -88], [g * 15, -72], [-g * 2, -66]];
    if (g === d && brush > 0) J = [[g * 12.5, -88], [lerp(g * 15, g * 20, brush), lerp(-70, -96, brush)], [lerp(g * 13.5, g * 24, brush), lerp(-54, -118, brush)]];
    if (st.reach && g === d) J = [[g * 12.5, -88], [g * 19, -80], [g * 26, -78]];
    const h = J[2], a = Math.atan2(h[1] - J[1][1], h[0] - J[1][0]);
    let o = `<path d="M${J.map((p) => p.map(n).join(",")).join(" L")}" stroke="${INK}" stroke-width="7.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${J.map((p) => p.map(n).join(",")).join(" L")}" stroke="${sl}" stroke-width="6.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `<g transform="translate(${n(h[0])},${n(h[1])}) rotate(${n(a * 180 / Math.PI - 90)})"><path d="M-2.6,0 Q-3,4.4 0,5 Q3,4.4 2.6,0 Z" fill="${C.skin}" ${ik(0.5)}/><path d="M${g * 2.4},1 q${g * 1.6},0.8 ${g * 1.2},2.6" stroke="${INK}" stroke-width="0.4" fill="${C.skin}"/></g>`;
    if (g === d && brush > 0) o += `<g transform="translate(${n(h[0])},${n(h[1])}) rotate(${n(d * 30)})"><rect x="-1" y="-13" width="2" height="12" fill="#a86a32" ${ik(0.4)}/><rect x="-2.4" y="-17" width="4.8" height="4.4" fill="#b8b8b0" ${ik(0.4)}/><path d="M-2.4,-17 L-2.6,-22 Q0,-23.4 2.6,-22 L2.4,-17 Z" fill="${C.pillow}" ${ik(0.4)}/><path d="M-2.6,-22 Q0,-23.4 2.6,-22 L2.4,-20.2 Q0,-21 -2.4,-20.2 Z" fill="${D.paint}"/></g>`;
    return o;
  };
  s += arm(-d);
  if (pil) s += `<g transform="translate(0,-70) rotate(${n(-d * 6)})"><path d="M-17,-11 Q0,-15 17,-11 Q20,0 17,11 Q0,15 -17,11 Q-20,0 -17,-11 Z" fill="${C.pillow}" ${ik(0.8)}/>${[-10, -4, 2, 8].map((px) => `<path d="M${px},-12 L${px},12" stroke="${D.check}" stroke-width="1.6" opacity="0.55"/>`).join("")}${[-6, 0, 6].map((py) => `<path d="M-17,${py} L17,${py}" stroke="${D.check}" stroke-width="1.6" opacity="0.55"/>`).join("")}<path d="M-16,8 Q0,12 16,8" stroke="${C.pillowS}" stroke-width="1.2" fill="none"/></g>`;
  s += arm(d);
  // neck + head (head scaled 1.25 about the neck)
  // the neck reaches up inside the chin so the head never floats off it (ink on the sides only)
  s += `<path d="M-3.1,-104 L-2.9,-90.4 Q0,-89.4 2.9,-90.4 L3.1,-104 Z" fill="${C.skinS}"/><path d="M-3.1,-99 L-2.9,-90.6 M3.1,-99 L2.9,-90.6" stroke="${INK}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  s += `<g transform="translate(${n(sw * 0.2)},${n(-111 + br)}) rotate(${n((st.tilt || 0) + sw * 0.6)}) scale(1.22)">${anniHead({ ...st, fx: st.fx ?? d * 0.35 }, C)}</g>`;
  const out = `<g transform="translate(${n(x)},${n(y)}) scale(${(k * (1 - sit * 0.12)).toFixed(4)})">${s}</g>`;
  return { svg: out, face: { x: x + sw * 0.2 * k, y: y + (-111 + br) * k, r: 15 * k } };
}

// ---------------------------------------------------------------- GRANDMA (Oma Resi): white bun, round glasses, green Janker
const OMA = { skin: "#efc9ac", skinS: "#d4a284", hair: "#eeeae4", hairS: "#bdb6aa", iris: "#5f7a94", irisD: "#2f4256", glass: "#b08a4a",
  jank: "#355a40", jankS: "#24412e", trim: "#a8343a", btn: "#d8d8d0", apron: "#3c5f92", apronS: "#2a4570", dot: "#e8eef6", skirt: "#2c2630", shoe: "#2a201c", cup: "#f1ece2" };
export function omaHead(st = {}, C = OMA) {
  const fx = st.fx ?? 0, ex = fx * 2, open = (1 - (st.blink || 0)) * 0.92, stern = clamp(st.stern ?? 0.3), t = st.t || 0;
  let s = `<ellipse cx="${n(-ex * 0.3)}" cy="-14.6" rx="6.4" ry="5" fill="${C.hair}" ${ik(0.6)}/><path d="M-4.6,-15.6 q4.6,-3 9.2,0 M-4,-13.4 q4,-2.4 8,0" stroke="${C.hairS}" stroke-width="0.6" fill="none"/><path d="M2,-19 l4.4,-2.4 M2.6,-18 l4.4,-2.4" stroke="#7a6a50" stroke-width="0.6"/>`;
  s += `<path d="${headPath(ex * 0.2, 0.6, 10.2, 11.8, fx * 0.35, 1.02)}" fill="${C.skin}" ${ik(0.6)}/>`;
  s += `<path d="M-10.6,0 C-11.6,-11 -5,-13.6 0,-13.4 C5,-13.6 11.6,-11 10.6,0 Q9.4,-4 8,-6.4 Q2,-10 -2,-8.6 Q-7,-8 -9.2,-4.4 Z" fill="${C.hair}" ${ik(0.6)}/>`;
  s += [-8, -5, -2, 1, 4, 7].map((px) => `<path d="M${px},-12.6 Q${px + 1.4},-9 ${px + 1},-7" stroke="${C.hairS}" stroke-width="0.5" fill="none"/>`).join("");
  s += `<path d="M${n(-9.6 + ex * 0.2)},2 q-2.4,-0.4 -2.2,2.6 q0.4,2.6 2.8,1.6 Z M${n(9.6 + ex * 0.2)},2 q2.4,-0.4 2.2,2.6 q-0.4,2.6 -2.8,1.6 Z" fill="${C.skin}" ${ik(0.5)}/><circle cx="${n(-10.6 + ex * 0.2)}" cy="6.8" r="0.7" fill="#d8b860" ${ik(0.3)}/><circle cx="${n(10.6 + ex * 0.2)}" cy="6.8" r="0.7" fill="#d8b860" ${ik(0.3)}/>`;
  const lk = st.look ?? 0, lky = st.lookY ?? 0;
  s += bigEye(ex - 4, 1, 2.1, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: -1, lash: 0 }) + bigEye(ex + 4, 1, 2.1, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: 1, lash: 0 });
  s += `<path d="M${n(ex - 6.4)},${n(-1.2)} Q${n(ex - 4)},${n(-2.8 + stern * 1.4)} ${n(ex - 1.8)},${n(-1.6 + stern * 0.8)}" stroke="${C.skinS}" stroke-width="0.7" fill="none"/><path d="M${n(ex + 6.4)},${n(-1.2)} Q${n(ex + 4)},${n(-2.8 + stern * 1.4)} ${n(ex + 1.8)},${n(-1.6 + stern * 0.8)}" stroke="${C.skinS}" stroke-width="0.7" fill="none"/>`;
  s += brow(ex - 4.2, -3.4, 2.4, 0, stern * 0.9, -1, C.hairS, 1.1) + brow(ex + 4.2, -3.4, 2.4, 0, stern * 0.9, 1, C.hairS, 1.1);
  // glasses
  s += `<circle cx="${n(ex - 4)}" cy="1" r="3.5" fill="#ffffff" fill-opacity="0.1" stroke="${C.glass}" stroke-width="0.7"/><circle cx="${n(ex + 4)}" cy="1" r="3.5" fill="#ffffff" fill-opacity="0.1" stroke="${C.glass}" stroke-width="0.7"/><path d="M${n(ex - 0.6)},0.4 q0.6,-0.6 1.2,0 M${n(ex - 7.5)},0.4 L${n(-10 + ex * 0.2)},-0.4 M${n(ex + 7.5)},0.4 L${n(10 + ex * 0.2)},-0.4" stroke="${C.glass}" stroke-width="0.7" fill="none"/><path d="M${n(ex - 5.8)},-1 l1.2,-1.2 M${n(ex + 2.2)},-1 l1.2,-1.2" stroke="#fff" stroke-width="0.5" opacity="0.7"/>`;
  // wrinkles, nose, mouth, chin
  s += `<path d="M${n(ex - 7.6)},${n(2.2)} l-1.4,0.6 M${n(ex - 7.6)},${n(3.2)} l-1.2,1.2 M${n(ex + 7.6)},${n(2.2)} l1.4,0.6 M${n(ex + 7.6)},${n(3.2)} l1.2,1.2 M${n(ex - 4)},-6.4 q4,-1 8,0 M${n(ex - 3)},-7.8 q3,-0.6 6,0" stroke="${C.skinS}" stroke-width="0.5" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex + 0.4)},${n(3.2)} q${n(1.4 + fx)},2 ${n(-0.4)},2.8 q-0.8,0.3 -1.6,-0.2" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${n(ex - 5.6)},${n(5)} q0.6,2.6 1.4,3.4 M${n(ex + 5.6)},${n(5)} q-0.6,2.6 -1.4,3.4" stroke="${C.skinS}" stroke-width="0.6" fill="none"/>`;
  s += mouth(ex, 8.4, 2.6, (st.talk || 0) > 0.1 ? "talk" : (st.smile || 0) > 0.4 ? "smile" : stern > 0.5 ? "worry" : "flat", { open: st.talk, lip: "#94504a", t });
  return s;
}
export function oma(x, y, k, st = {}) {
  const C = T(OMA, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, rc = clamp(st.reach || 0), br = Math.sin((st.breathe ?? 0) * TAU) * 0.5;
  let s = `<ellipse cx="0" cy="0" rx="22" ry="3.6" fill="url(#dsoft)"/>`;
  s += [-1, 1].map((g) => `<path d="M${g * 4},-6 L${g * 4},-1 Q${g * 6 + d * 4},1 ${g * 9 + d * 4},-1 L${g * 9},-6 Z" fill="${C.shoe}" ${ik(0.6)}/>`).join("");
  s += `<path d="M-15,-74 Q-20,-38 -19,-5 Q0,-2 19,-5 Q20,-38 15,-74 Z" fill="${C.skirt}" ${ik(0.8)}/>`;
  s += `<path d="M-11,-74 Q-13,-40 -12,-9 Q0,-7 12,-9 Q13,-40 11,-74 Z" fill="${C.apron}" ${ik(0.7)}/>`;
  for (let i = 0; i < 40; i++) { const px = -10 + hash(i * 1.9) * 20, py = -70 + hash(i * 3.3) * 58; s += `<circle cx="${n(px)}" cy="${n(py)}" r="0.55" fill="${C.dot}" opacity="0.85"/>`; }
  s += `<path d="M-11.6,-14 Q0,-11 11.6,-14" stroke="${C.dot}" stroke-width="0.8" fill="none" opacity="0.7"/>`;
  // the Janker
  s += `<path d="M-13,-118 Q-17,-96 -17,-72 Q0,-67 17,-72 Q17,-96 13,-118 Q0,-123 -13,-118 Z" fill="${C.jank}" ${ik(0.8)}/>`;
  s += `<path d="M${d * 5},-120 Q${d * 16},-96 ${d * 16},-73 L${d * 8},-71 Z" fill="${C.jankS}" opacity="0.6"/>`;
  s += `<path d="M-4.4,-120 L-4.4,-70 M4.4,-120 L4.4,-70" stroke="${C.trim}" stroke-width="1.2"/><path d="M-17,-73 Q0,-68 17,-73" stroke="${C.trim}" stroke-width="1.2" fill="none"/>`;
  s += [-112, -104, -96, -88, -80].map((py) => `<circle cx="-2" cy="${py}" r="1.1" fill="${C.btn}" ${ik(0.4)}/><circle cx="2" cy="${py}" r="1.1" fill="${C.btn}" ${ik(0.4)}/>`).join("");
  s += `<path d="M-5,-121 Q0,-116 5,-121" fill="#f4f0e8" ${ik(0.4)}/><path d="M0,-117 l0,4" stroke="#d8b860" stroke-width="0.6"/><path d="M-1.2,-114.4 l2.4,0" stroke="#d8b860" stroke-width="0.6"/>`;
  const arm = (g) => {
    let J = [[g * 14, -114], [g * 17, -94], [g * 13, -78]];
    if (st.cup && g === d) J = [[g * 14, -114], [g * 17, -96], [g * 8, -96]];
    if ((st.wave || 0) > 0 && g === d) { const wv = clamp(st.wave), sw = Math.sin((st.t || 0) * 9) * 3 * wv; J = [[g * 14, -114], [lerp(g * 17, g * 24, wv), lerp(-94, -108, wv)], [lerp(g * 13, g * 22 + sw, wv), lerp(-78, -130, wv)]]; }
    if (g === d && rc > 0) J = [[g * 14, -114], [lerp(g * 17, g * 26, rc), lerp(-94, -90, rc)], [lerp(g * 13, g * 46, rc), lerp(-78, -67, rc)]];
    const h = J[2], a = Math.atan2(h[1] - J[1][1], h[0] - J[1][0]);
    let o = `<path d="M${J.map((p) => p.map(n).join(",")).join(" L")}" stroke="${INK}" stroke-width="8.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${J.map((p) => p.map(n).join(",")).join(" L")}" stroke="${C.jank}" stroke-width="7.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `<g transform="translate(${n(h[0])},${n(h[1])}) rotate(${n(a * 180 / Math.PI - 90)})"><path d="M-3.4,-0.5 L3.4,-0.5" stroke="${C.trim}" stroke-width="1.4"/><path d="M-2.8,0 Q-3.4,5 0,5.8 Q3.4,5 2.8,0 Z" fill="${C.skin}" ${ik(0.5)}/><path d="M-1,2.6 l0,2.4 M1,2.6 l0,2.4" stroke="${C.skinS}" stroke-width="0.4"/></g>`;
    if (st.cup && g === d) o += `<g transform="translate(${n(h[0] - g * 2)},${n(h[1] - 5)})"><path d="M-3.6,-3 L3.6,-3 L3,3 Q0,4 -3,3 Z" fill="${C.cup}" ${ik(0.5)}/><path d="M-3.4,-1 L3.4,-1" stroke="${D.check}" stroke-width="0.6"/><path d="M${g * 3.6},-2 q${g * 2.4},0 ${g * 2},2.6 q-0.4,1 ${-g * 2},0.4" fill="none" ${ik(0.5)}/></g>`;
    return o;
  };
  s += arm(-d);
  s += `<path d="M-3,-122 L-3,-117 L3,-117 L3,-122 Z" fill="${C.skinS}" ${ik(0.5)}/>`;
  s += `<g transform="translate(0,${n(-136 + br)}) rotate(${n((st.nod || 0) + d * 2)}) scale(1.12)">${omaHead({ ...st, fx: st.fx ?? d * 0.3 }, C)}</g>`;
  s += arm(d);
  return { svg: `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(4)})">${s}</g>`, face: { x, y: y + (-136 + br) * k, r: 15 * k }, hand: { x: x + (d * lerp(13, 36, rc)) * k, y: y + lerp(-78, -92, rc) * k } };
}

// ---------------------------------------------------------------- FRAU BRANDL: round, rosy, wine dirndl, the honey cake
const BRANDL = { skin: "#f2c6a6", skinS: "#d89e7e", blush: "#ec7f78", hair: HAIR_D, hairS: "#16131a", hairL: "#5a545c", grey: "#8a8690", iris: IRIS_D, irisD: "#6f6038",
  bod: "#7a1f34", bodS: "#561424", blouse: "#faf5ec", blouseS: "#ddd4c6", apron: "#4e7a52", apronS: "#365a3a", skirt: "#2a2a3a", lace: "#e8c860", shoe: "#2a201c",
  plate: "#f3efe6", plateS: "#cfc6b6", cake: "#c8873a", cakeS: "#9a5e22", glaze: "#f2b84a", almond: "#f0dcb4", cloth: "#c8343a" };
export function brandlHead(st = {}, C = BRANDL) {
  const fx = st.fx ?? 0, ex = fx * 2, pale = clamp(st.pale || 0), stare = clamp(st.stare || 0), t = st.t || 0;
  const skin = mix(C.skin, "#d6d2c8", pale * 0.75), open = (1 - (st.blink || 0)) * lerp(0.8, 1, stare);
  let s = "";
  s += `<path d="${headPath(ex * 0.2, 0.4, 11.2, 11.6, fx * 0.35, 0.98)}" fill="${skin}" ${ik(0.6)}/>`;
  s += `<path d="M${n(-8 + ex)},${n(8)} Q${n(ex)},${n(13)} ${n(8 + ex)},${n(8)} Q${n(ex)},${n(10.8)} ${n(-8 + ex)},${n(8)} Z" fill="${C.skinS}" opacity="0.4"/>`;
  if (st.hair === "loose") {
    // centre parting: a smooth cap that frames the forehead and comes down over the temples; soft sheen on both sides
    s += `<path d="M-12.6,6 C-13.8,-10 -6,-16.8 0,-16.6 C6,-16.8 13.8,-10 12.6,6 C11.6,0 10.8,-5.6 7.2,-9.4 Q3.4,-12.4 0,-12.8 Q-3.4,-12.4 -7.2,-9.4 C-10.8,-5.6 -11.6,0 -12.6,6 Z" fill="${C.hair}" ${ik(0.6)}/>`;
    s += `<path d="M0,-16.4 L0,-12.9" stroke="${C.hairS}" stroke-width="0.7" stroke-linecap="round"/><path d="M-1.6,-15.8 Q-8,-14.6 -10.8,-5 M1.6,-15.8 Q8,-14.6 10.8,-5" stroke="${C.grey}" stroke-width="0.8" fill="none" opacity="0.45" stroke-linecap="round"/><path d="M-3,-14.4 Q-7.6,-12.6 -9.4,-6.4 M3,-14.4 Q7.6,-12.6 9.4,-6.4" stroke="${C.hairS}" stroke-width="0.45" fill="none" opacity="0.7"/>`;
  } else {
    s += `<path d="M-11.6,1 C-12.6,-12 -5,-15 0.4,-14.8 C6,-15 12.6,-12 11.6,1 Q10,-6 5,-8.6 Q0,-7.6 -5,-8.6 Q-10,-6 -11.6,1 Z" fill="${C.hair}" ${ik(0.6)}/>`;
    s += `<path d="M-5,-8.6 Q-7,-11 -8.6,-6 M5,-8.6 Q7,-11 8.6,-6 M0,-14.6 L0,-8" stroke="${C.hairL}" stroke-width="0.6" fill="none"/><path d="M-9,-11 Q-3,-14.6 4,-13.6" stroke="${C.grey}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    // the braid crown (Gretlfrisur) around the top of the head
    s += braid([[-11.6, -2], [-10.6, -11], [-4, -16.4], [4, -16.4], [10.6, -11], [11.6, -2]], 3.8, C.hair, C.hairS, C.hairL, null);
    s += `<path d="M9.4,-12 l2.6,-3.4 M10.4,-11.4 l3,-3" stroke="#d8b860" stroke-width="0.6"/>`;
  }
  s += `<path d="M${n(-10.8 + ex * 0.2)},2 q-2.2,-0.4 -2,2.4 q0.4,2.4 2.6,1.6 Z M${n(10.8 + ex * 0.2)},2 q2.2,-0.4 2,2.4 q-0.4,2.4 -2.6,1.6 Z" fill="${skin}" ${ik(0.5)}/>${st.hair === "loose" ? "" : `<circle cx="${n(-11.4 + ex * 0.2)}" cy="7.4" r="0.9" fill="${C.bod}" ${ik(0.3)}/><circle cx="${n(11.4 + ex * 0.2)}" cy="7.4" r="0.9" fill="${C.bod}" ${ik(0.3)}/>`}`;
  if (st.hair === "loose") {
    // two long front sections over the ears and shoulders, framing the face; they sway a little, never cross it
    const sw = Math.sin(t * 1.3) * 0.5;
    const lock = (g, len) => `<path d="M${g * 9.8},-7 C${g * 13},-4 ${g * 14},2 ${g * 14.4},10 C${g * 14.8},${n(18 + len * 0.1)} ${n(g * 16.4 + sw)},${n(len * 0.6)} ${n(g * 14 + sw)},${n(len)} Q${n(g * 13 + sw)},${n(len - 1.4)} ${n(g * 12.4 + sw)},${n(len - 3.6)} C${g * 11.6},${n(len * 0.6)} ${g * 11.2},16 ${g * 11.3},9 C${g * 11.3},3 ${g * 11},-2 ${g * 9.8},-7 Z" fill="${C.hair}" ${ik(0.6)}/>` +
      `<path d="M${g * 11.6},-2 C${g * 12.6},6 ${g * 12.8},16 ${n(g * 13.6 + sw)},${n(len - 4)}" stroke="${C.grey}" stroke-width="0.45" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M${g * 13.2},4 C${g * 13.8},12 ${g * 14.6},20 ${n(g * 14.6 + sw)},${n(len * 0.8)}" stroke="${C.hairS}" stroke-width="0.4" fill="none" opacity="0.7" stroke-linecap="round"/>`;
    s += lock(-1, 32) + lock(1, 27);
  }
  const lk = st.look ?? 0, lky = st.lookY ?? 0, smile = clamp(st.smile ?? 0.8);
  // the friendly half-moon smile eyes by day; when she looks straight at you (stare) the pale iris shows
  if (smile > 0.6 && stare < 0.3 && !(st.talk > 0.1 && st.eyesOpen)) {
    s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.4 - 2.6)},${n(1.4)} Q${n(ex + g * 4.4)},${n(-1.6)} ${n(ex + g * 4.4 + 2.6)},${n(1.4)}" stroke="${INK}" stroke-width="0.9" fill="none" stroke-linecap="round"/><path d="M${n(ex + g * 4.4 + g * 2.6)},${n(1.2)} l${n(g * 1)},-0.8" stroke="${INK}" stroke-width="0.6"/>`).join("");
  } else {
    s += bigEye(ex - 4.4, 0.8, 2.5, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: -1, pupil: lerp(0.48, 0.28, stare), irisK: lerp(1, 1.1, stare) }) + bigEye(ex + 4.4, 0.8, 2.5, { open, look: lk, lookY: lky, iris: C.iris, irisD: C.irisD, side: 1, pupil: lerp(0.48, 0.28, stare), irisK: lerp(1, 1.1, stare) });
  }
  if (pale > 0) s += [-1, 1].map((g) => `<path d="M${n(ex + g * 4.4 - 2.2)},${n(3.6)} Q${n(ex + g * 4.4)},${n(5.2)} ${n(ex + g * 4.4 + 2.2)},${n(3.4)}" stroke="#7a6a80" stroke-width="${n(0.9 * pale)}" fill="none" opacity="${op(pale * 0.8)}"/>`).join("");
  s += brow(ex - 4.4, -3.2, 2.6, smile * 0.6, 0, -1, C.hairS, 1) + brow(ex + 4.4, -3.2, 2.6, smile * 0.6, 0, 1, C.hairS, 1);
  s += `<path d="M${n(ex + 0.4)},${n(2.6)} q${n(1.6 + fx)},2.2 ${n(-0.2)},3 q-1,0.3 -1.8,-0.2" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${n(ex - 6.6)}" cy="5.6" rx="2.8" ry="1.9" fill="${C.blush}" opacity="${op(0.5 * (1 - pale))}"/><ellipse cx="${n(ex + 6.6)}" cy="5.6" rx="2.8" ry="1.9" fill="${C.blush}" opacity="${op(0.5 * (1 - pale))}"/>`;
  s += `<circle cx="${n(ex + 6.6)}" cy="${n(6.9)}" r="0.5" fill="#5a3426" opacity="0.85"/>`;   // a little mole: she is someone real
  s += mouth(ex, 8, stare > 0.5 ? 2.1 : 3, (st.talk || 0) > 0.1 ? "talk" : stare > 0.5 ? "smile" : smile > 0.5 ? "grin" : "flat", { open: st.talk, lip: stare > 0.5 ? "#7a4a4c" : "#9a3a40", t });
  return s;
}
export function brandl(x, y, k, st = {}) {
  const C = T(BRANDL, st.night || 0), d = (st.dir ?? 1) < 0 ? -1 : 1, ck = clamp(st.cake ?? 0), br = Math.sin((st.breathe ?? 0) * TAU) * 0.5, t = st.t || 0;
  let s = `<ellipse cx="0" cy="0" rx="25" ry="4" fill="url(#dsoft)"/>`;
  if (st.hair === "loose") {   // long dark hair behind the head and shoulders, a soft uneven hem at the chest
    const hw = Math.sin(t * 1.1) * 0.6;
    s += `<path d="M0,-162 C-16,-162 -22,-150 -21,-134 C-20,-120 -23,-106 -25,-92 Q${n(-23 + hw)},-87 -20,-90 Q${n(-17 + hw)},-85 -14,-89 L14,-89 Q${n(17 + hw)},-85 20,-90 Q${n(23 + hw)},-87 25,-92 C23,-106 20,-120 21,-134 C22,-150 16,-162 0,-162 Z" fill="${C.hair}" ${ik(0.8)}/>`;
    s += [[-18, -0.6], [-21, -0.3], [18, 0.6], [21, 0.3]].map(([hx, l]) => `<path d="M${hx},-132 C${hx + l * 2},-118 ${hx - l},-104 ${n(hx + l * 3 + hw)},-93" stroke="${C.grey}" stroke-width="0.6" fill="none" opacity="0.35" stroke-linecap="round"/>`).join("");
  }
  s += [-1, 1].map((g) => `<path d="M${g * 4},-6 L${g * 4},-1 Q${g * 6 + d * 4},1 ${g * 9 + d * 4},-1 L${g * 9},-6 Z" fill="${C.shoe}" ${ik(0.6)}/>`).join("");
  s += `<path d="M-18,-80 Q-25,-40 -23,-5 Q0,-1 23,-5 Q25,-40 18,-80 Z" fill="${C.skirt}" ${ik(0.8)}/>`;
  s += `<path d="M-13,-80 Q-16,-42 -14,-9 Q0,-7 14,-9 Q16,-42 13,-80 Z" fill="${C.apron}" ${ik(0.7)}/>`;
  s += [-7, 0, 7].map((px) => `<path d="M${px},-76 Q${px * 1.1},-44 ${px * 1.15},-10" stroke="${C.apronS}" stroke-width="0.7" fill="none"/>`).join("");
  s += `<path d="M-14,-13 Q0,-10 14,-13" stroke="${C.lace}" stroke-width="1" fill="none" stroke-dasharray="1.6 1"/>`;
  // bow of the apron on her left (= married), ribbon ends
  s += `<g transform="translate(${-d * 13},-80)"><path d="M0,0 l-5,-3 l0,6 Z M0,0 l5,-3 l0,6 Z" fill="${C.apron}" ${ik(0.5)}/><path d="M-1,1 l-2,12 M1,1 l2,11" stroke="${C.apron}" stroke-width="2"/></g>`;
  // bodice + blouse
  s += `<path d="M-16,-124 Q-20,-100 -19,-79 Q0,-75 19,-79 Q20,-100 16,-124 Q0,-128 -16,-124 Z" fill="${C.blouse}" ${ik(0.8)}/>`;
  s += `<path d="M-14,-114 Q-16,-96 -16,-80 Q0,-76 16,-80 Q16,-96 14,-114 Q8,-104 0,-104 Q-8,-104 -14,-114 Z" fill="${C.bod}" ${ik(0.7)}/>`;
  s += `<path d="M-14,-114 Q-8,-104 0,-104 Q8,-104 14,-114" stroke="${C.lace}" stroke-width="1" fill="none"/>`;
  s += [-100, -95, -90, -85].map((py, i) => `<path d="M-3,${py} L3,${py + 4.6} M3,${py} L-3,${py + 4.6}" stroke="${C.lace}" stroke-width="0.6"/>`).join("") + [-100, -94, -88, -82].map((py) => `<circle cx="-3.6" cy="${py}" r="0.7" fill="#d8d8d0"/><circle cx="3.6" cy="${py}" r="0.7" fill="#d8d8d0"/>`).join("");
  s += `<path d="M-6,-112 Q0,-108 6,-112" stroke="${C.blouseS}" stroke-width="0.6" fill="none"/>`;
  // a garnet necklace
  s += `<path d="M-5,-123 Q0,-118 5,-123" stroke="#7a1a2a" stroke-width="1.2" fill="none" stroke-dasharray="0.6 0.8"/><circle cx="0" cy="-119.6" r="1.2" fill="#a8243a" ${ik(0.3)}/>`;
  const arm = (g) => {
    let J = [[g * 17, -120], [g * 21, -100], [g * 17, -82]];
    if (ck > 0) J = [[g * 17, -120], [lerp(g * 21, g * 20, ck), lerp(-100, -100, ck)], [lerp(g * 17, g * 8, ck), lerp(-82, -97, ck)]];
    if (st.borrow && g === d) J = [[g * 17, -120], [g * 22, -104], [g * 28, -112]];
    const h = J[2], a = Math.atan2(h[1] - J[1][1], h[0] - J[1][0]);
    let o = `<path d="M${J[0].map(n).join(",")} L${J[1].map(n).join(",")}" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M${J[0].map(n).join(",")} L${J[1].map(n).join(",")}" stroke="${C.blouse}" stroke-width="10.6" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${J[1].map(n).join(",")} L${J[2].map(n).join(",")}" stroke="${INK}" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M${J[1].map(n).join(",")} L${J[2].map(n).join(",")}" stroke="${mix(C.skin, "#d6d2c8", clamp(st.pale || 0) * 0.7)}" stroke-width="6.2" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${n(J[1][0] - 4)},${n(J[1][1] + 1)} q4,2 8,0" stroke="${C.lace}" stroke-width="0.8" fill="none"/>`;
    o += `<g transform="translate(${n(h[0])},${n(h[1])}) rotate(${n(a * 180 / Math.PI - 90)})"><path d="M-3,-0.6 Q-3.8,5.4 0,6.2 Q3.8,5.4 3,-0.6 Z" fill="${mix(C.skin, "#d6d2c8", clamp(st.pale || 0) * 0.7)}" ${ik(0.5)}/></g>`;
    return o;
  };
  s += arm(-d) + arm(d);
  if (ck > 0) s += `<g transform="translate(0,${n(lerp(-82, -101, ck))})">` + honeyCake(0, 0, 1, { t, steam: st.steam ?? 0.6, C }) + `</g>`;
  s += `<path d="M-3.6,-131 Q-3.1,-125.6 -4.4,-121.4 Q0,-120 4.4,-121.4 Q3.1,-125.6 3.6,-131 Z" fill="${mix(C.skin, "#d6d2c8", clamp(st.pale || 0) * 0.7)}"/><path d="M-3.6,-131 Q-3.1,-125.6 -4.4,-121.4 M3.6,-131 Q3.1,-125.6 4.4,-121.4" stroke="${INK}" stroke-width="0.5" fill="none"/><path d="M-3.4,-128 Q0,-124.6 3.4,-128" stroke="${C.skinS}" stroke-width="1.6" fill="none" opacity="0.5"/><path d="M-3.4,-129 Q0,-125.6 3.4,-129 L3.4,-127 Q0,-124 -3.4,-127 Z" fill="#000" opacity="0.18"/>`;
  s += `<g transform="translate(0,${n(-142 + br)}) rotate(${n((st.tilt || 0) + d * 2)}) scale(1.14)">${brandlHead({ ...st, fx: st.fx ?? d * 0.3 }, C)}</g>`;
  return { svg: `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(4)})">${s}</g>`, face: { x, y: y + (-142 + br) * k, r: 15.5 * k }, cake: { x, y: y + lerp(-82, -101, ck) * k } };
}
// the honey cake (Honigkuchen in a Gugelhupf ring): honey glaze running down, almonds, on a plate with a red checked cloth
export function honeyCake(x, y, k, o = {}) {
  const C = o.C || BRANDL, t = o.t || 0;
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${k})">`;
  s += `<path d="M-15,3 Q-17,0 -15,-2 L15,-2 Q17,0 15,3 Q0,6 -15,3 Z" fill="${C.cloth}" ${ik(0.5)}/>` + [-10, -4, 2, 8].map((px) => `<path d="M${px},-2 l1,5" stroke="#f3efe6" stroke-width="1" opacity="0.7"/>`).join("");
  s += `<ellipse cx="0" cy="0" rx="14" ry="3" fill="${C.plate}" ${ik(0.6)}/><ellipse cx="0" cy="-0.4" rx="10" ry="1.8" fill="${C.plateS}" opacity="0.5"/>`;
  s += `<path d="M-11,-1 Q-12,-8 -9,-12 Q0,-15 9,-12 Q12,-8 11,-1 Q0,2 -11,-1 Z" fill="${C.cake}" ${ik(0.6)}/>`;
  s += [-8, -4, 0, 4, 8].map((px) => `<path d="M${px},-1 Q${px * 1.1},-7 ${px * 0.9},-12.6" stroke="${C.cakeS}" stroke-width="0.7" fill="none"/>`).join("");
  s += `<path d="M-9.6,-11.4 Q0,-15.6 9.6,-11.4 Q10.4,-9.6 9,-8.6 Q8,-6 7.4,-9 Q5,-10 4.4,-6.4 Q3.6,-9.4 1,-9.6 Q0,-7 -1.4,-9.6 Q-4,-10 -4.6,-7 Q-5.6,-9.6 -7.6,-9.2 Q-8.6,-6.6 -9.4,-9 Q-10.4,-10 -9.6,-11.4 Z" fill="${C.glaze}" ${ik(0.4)}/>`;
  s += `<ellipse cx="0" cy="-12.6" rx="3" ry="0.9" fill="${C.cakeS}" ${ik(0.4)}/>`;
  s += [[-6, -12.2, -20], [-2.6, -13.4, 10], [3, -13.2, -10], [6.6, -12, 25]].map(([ax, ay, r]) => `<ellipse cx="${ax}" cy="${ay}" rx="1.3" ry="0.6" transform="rotate(${r} ${ax} ${ay})" fill="${C.almond}" ${ik(0.3)}/>`).join("");
  s += `<path d="M-5,-13 q2,-0.8 4,-0.4" stroke="#fff6d0" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  if ((o.steam ?? 0) > 0) s += [-4, 0, 4].map((px, i) => `<path d="M${px},-16 q${n(2 * Math.sin(t * 1.4 + i))},-3 0,-6 q${n(-2 * Math.sin(t * 1.4 + i))},-3 0,-6" stroke="#ffffff" stroke-width="0.8" fill="none" stroke-linecap="round" opacity="${op(0.35 * o.steam)}"/>`).join("");
  return s + `</g>`;
}

// ---------------------------------------------------------------- THE DRUDE: hands, hair, eyes (never the whole face)
// a finger: 3 bones from the knuckle, bend curls toward the palm side (+y local), long cracked nail past the tip
function finger(x, y, ang, len, w, bend, C) {
  const segs = [0.42, 0.33, 0.25], pts = [[x, y]]; let a = ang, px = x, py = y;
  segs.forEach((f, i) => { a += bend * (0.25 + i * 0.3); px += Math.sin(a) * len * f; py += Math.cos(a) * len * f; pts.push([px, py]); });
  const d = "M" + pts.map((p) => p.map(n).join(",")).join(" L");
  let s = `<path d="${d}" stroke="${INK}" stroke-width="${n(w + 1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${C.skinD}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${C.skinDL}" stroke-width="${n(w * 0.3)}" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(-w * 0.18)},${n(-w * 0.12)})" opacity="0.7"/>`;
  s += `<ellipse cx="${n(pts[3][0])}" cy="${n(pts[3][1] + w * 0.6)}" rx="${n(w * 1.1)}" ry="${n(w * 0.6)}" fill="#000" opacity="0.35"/>`;
  // knuckle creases
  pts.slice(1, 3).forEach(([kx, ky], i) => { s += `<path d="M${n(kx - w * 0.32)},${n(ky - w * 0.1)} q${n(w * 0.32)},${n(-w * 0.22)} ${n(w * 0.64)},0 M${n(kx - w * 0.24)},${n(ky + w * 0.12)} q${n(w * 0.24)},${n(-w * 0.14)} ${n(w * 0.48)},0" stroke="${C.skinDS}" stroke-width="${n(w * 0.09)}" fill="none" stroke-linecap="round"/>`; });
  // the nail: long, yellowed, a crack
  const [tx, ty] = pts[3], na = a, nl = w * 0.75;
  s += `<g transform="translate(${n(tx)},${n(ty)}) rotate(${n(-na * 180 / Math.PI)})"><path d="M${n(-w * 0.36)},${n(-w * 0.5)} L${n(-w * 0.3)},${n(nl * 0.5)} Q0,${n(nl * 1.05)} ${n(w * 0.3)},${n(nl * 0.5)} L${n(w * 0.36)},${n(-w * 0.5)} Q0,${n(-w * 0.7)} ${n(-w * 0.36)},${n(-w * 0.5)} Z" fill="${C.nail}" stroke="${INK}" stroke-width="${n(w * 0.1)}"/><path d="M${n(w * 0.05)},${n(-w * 0.2)} l${n(-w * 0.1)},${n(nl * 0.5)}" stroke="${C.nailS}" stroke-width="${n(w * 0.07)}"/><path d="M${n(-w * 0.2)},${n(nl * 0.3)} l${n(w * 0.12)},${n(nl * 0.25)}" stroke="#f3eedc" stroke-width="${n(w * 0.06)}" opacity="0.6"/></g>`;
  return s;
}
// the hand, back side up, fingers pressing into the quilt along local +y; arm = where the forearm comes from (same space)
export function drudeHand(x, y, k, o = {}) {
  const C = T(D, (o.night ?? 1) * 0.25), rot = o.rot || 0, fl = clamp(o.flex ?? 0.3), pr = clamp(o.press ?? 1);
  const ra = rot * Math.PI / 180, wr = { x: x + Math.sin(ra) * 10.5 * k, y: y - Math.cos(ra) * 10.5 * k };
  let s = "";
  if (o.arm) {   // the forearm: thin, a bony wrist with an ulna bump, moon rim on one side, dark underside; dark ragged sleeve
    const ax = o.arm.x, ay = o.arm.y, ang = Math.atan2(wr.y - ay, wr.x - ax), nx = -Math.sin(ang), ny = Math.cos(ang), L = Math.hypot(wr.x - ax, wr.y - ay);
    const w0 = 4.2 * k, w1 = 2.9 * k, rim = o.rim ?? 1, P2 = (u, w) => ({ x: lerp(ax, wr.x, u) + nx * w, y: lerp(ay, wr.y, u) + ny * w });
    const bow = (o.bow || 0) * k, mid = (sg) => { const q = P2(0.5, sg * lerp(w0, w1, 0.5) * 0.92); return { x: q.x + nx * bow, y: q.y + ny * bow }; };
    const bump = P2(0.86, rim * (w1 + 0.9 * k));
    s += `<path d="M${pt(P2(0, w0))} Q${pt(mid(1))} ${pt(P2(0.8, w1 * 1.05))} Q${pt(bump)} ${pt(P2(1, w1 * 1.1))} L${pt(P2(1, -w1 * 1.1))} Q${pt(mid(-1))} ${pt(P2(0, -w0))} Z" fill="${C.skinD}" ${ik(Math.max(1, k * 0.4))}/>`;
    s += `<path d="M${pt(P2(0.1, -rim * w0 * 0.7))} Q${pt(mid(-rim))} ${pt(P2(0.95, -rim * w1 * 0.75))}" stroke="${C.skinDS}" stroke-width="${n(k * 1.1)}" fill="none" opacity="0.5" stroke-linecap="round"/>`;
    s += `<path d="M${pt(P2(0.1, rim * w0 * 0.8))} Q${pt(mid(rim))} ${pt(P2(0.92, rim * w1 * 0.85))}" stroke="${D.moonHi}" stroke-width="${n(k * 0.35)}" fill="none" opacity="0.6" stroke-linecap="round"/>`;
    s += `<path d="M${pt(P2(0.3, 0))} q${n(nx * k * 2)},${n(ny * k * 2 + k * 4)} ${n((wr.x - ax) * 0.3)},${n((wr.y - ay) * 0.3)}" stroke="#8a9aa8" stroke-width="${n(k * 0.4)}" fill="none" opacity="0.4"/>`;
    const sl = clamp(o.sleeve ?? 0.35), sw = w0 * 1.7, cuff = (g) => P2(sl + (g % 2 ? 0.05 : -0.02), 0);
    const S0 = { x: ax - Math.cos(ang) * 60 * k, y: ay - Math.sin(ang) * 60 * k }, Q = (p, w) => `${n(p.x + nx * w)},${n(p.y + ny * w)}`;
    s += `<path d="M${Q(S0, sw)} L${Q(P2(sl, 0), sw * 0.9)} ${[0.7, 0.35, 0, -0.35, -0.7].map((u, i) => Q(P2(sl + (i % 2 ? 0.07 : -0.01), 0), sw * u)).join(" ")} L${Q(P2(sl, 0), -sw * 0.9)} L${Q(S0, -sw)} Z" fill="${C.sleeve}" ${ik(Math.max(1, k * 0.4))}/>`;
    s += [0.5, -0.3, 0.1].map((u, i) => { const q = P2(sl + 0.03, sw * u); return `<path d="M${pt(q)} q${n(k * 1.4)},${n(k * 5)} ${n(k * (i ? -1 : 2))},${n(k * (8 + i * 3))}" stroke="${C.sleeve}" stroke-width="${n(k * 0.35)}" fill="none"/>`; }).join("");
    s += Array.from({ length: 4 }, (_, i) => { const q = P2(sl * (0.2 + i * 0.2), 0); return `<path d="M${Q(q, sw * 0.8)} Q${n(q.x + Math.cos(ang) * 5 * k)},${n(q.y + Math.sin(ang) * 5 * k)} ${Q(q, -sw * 0.7)}" stroke="${C.sleeveS}" stroke-width="${n(k * 0.5)}" fill="none" opacity="0.8"/>`; }).join("");
    s += `<path d="M${Q(S0, sw * 0.6)} L${Q(P2(sl * 0.9, 0), sw * 0.5)}" stroke="${D.moon}" stroke-width="${n(k * 0.5)}" opacity="0.35"/>`;
  }
  // the dent the hand makes in the quilt (drawn under the hand): a deep radial shadow, folds pulled toward the palm
  let h = `<ellipse cx="0" cy="10" rx="${n(18 * pr + 4)}" ry="${n(15 * pr + 3)}" fill="#000" opacity="${op(0.5 * pr)}" filter="url(#dblur2)"/>`;
  h += Array.from({ length: 8 }, (_, i) => { const a = -Math.PI * 0.1 + i / 7 * Math.PI * 1.2 + jit(i * 3, 0.1), r0 = 20, r1 = 34 + hash(i * 7) * 14; return `<path d="M${n(Math.cos(a) * r0)},${n(10 + Math.sin(a) * r0 * 0.8)} Q${n(Math.cos(a + 0.15) * (r0 + r1) / 2)},${n(10 + Math.sin(a + 0.15) * (r0 + r1) / 2 * 0.8)} ${n(Math.cos(a) * r1)},${n(10 + Math.sin(a) * r1 * 0.8)}" stroke="#000" stroke-width="1.3" fill="none" opacity="${op(0.38 * pr)}" stroke-linecap="round"/><path d="M${n(Math.cos(a) * r0 + 1.2)},${n(10 + Math.sin(a) * r0 * 0.8 + 1)} Q${n(Math.cos(a + 0.15) * (r0 + r1) / 2 + 1.2)},${n(10 + Math.sin(a + 0.15) * (r0 + r1) / 2 * 0.8 + 1)} ${n(Math.cos(a) * r1 + 1.2)},${n(10 + Math.sin(a) * r1 * 0.8 + 1)}" stroke="#fff" stroke-width="0.7" fill="none" opacity="${op(0.18 * pr)}"/>`; }).join("");
  // back of the hand
  h += finger(-5.6, -5, 0.62, 10.6, 3, fl * 0.5, C);
  h += `<path d="M-3.3,-11 C-3.8,-6 -7.6,-1 -7.6,5.4 Q-4,8.2 0,8.4 Q4,8.2 7.4,5.2 C7.6,-1 3.8,-6 3.3,-11 Z" fill="${C.skinD}" ${ik(0.7)}/><path d="M1.8,-10 C3.4,-5 6.6,-1 6.8,4.6 Q4.6,6.8 2.2,7.2 C4.2,0 3,-5 1.8,-10 Z" fill="${C.skinDS}" opacity="0.5"/>`;

  h += `<path d="M-1.4,-8 q-2,3.5 -0.6,6" stroke="#8a9aa8" stroke-width="0.45" fill="none" opacity="0.45"/>`;
  // the knuckles (bony), then four long fingers + thumb
  const sp = o.spread ?? 1, F = [[-5.4, 5, 0.34 * sp, 14.4, 2.7], [-1.8, 6.4, 0.11 * sp, 16.6, 2.9], [1.8, 6.4, -0.1 * sp, 16, 2.85], [5.2, 5.2, -0.3 * sp, 13.2, 2.5]];
  F.forEach(([fx, fy, a, L, w], i) => { h += finger(fx, fy, a + jit(i + 3, 0.04), L, w, fl * (1 + i * 0.1), C); });
  h += F.map(([fx, fy]) => `<ellipse cx="${n(fx)}" cy="${n(fy - 0.4)}" rx="1.5" ry="1" fill="${C.skinDL}" opacity="0.65"/>`).join("");
  if (o.arm) { const wl = 2.9 * k * 1.1 / k; h += `<path d="M-3.4,-6.5 Q-3.6,-9.4 ${n(-wl)},-10.8 A${n(wl)},${n(wl)} 0 0 1 ${n(wl)},-10.8 Q3.6,-9.4 3.4,-6.5 Z" fill="${C.skinD}"/><path d="M${n(wl)},-11 Q3.6,-9.4 3.4,-6.5 M${n(-wl)},-11 Q-3.6,-9.4 -3.4,-6.5" stroke="${INK}" stroke-width="0.6" fill="none" opacity="0.6"/>`; }
  s += `<g transform="translate(${n(x)},${n(y)}) rotate(${n(rot)}) scale(${k.toFixed(4)})">${h}</g>`;
  return s;
}
// pale eyes in a face that stays in shadow (eyesAbove + the keyhole); x, y = between the eyes, k px per cm
function drudeEyes(x, y, k, o = {}) {
  const open = 1 - clamp(o.blink || 0), g = o.glint ?? 1;
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(4)})">`;
  s += `<path d="M-12,-2 Q-6,-7 0,-5 Q6,-7 12,-2" stroke="#3a3a44" stroke-width="1.4" fill="none" opacity="0.6"/>`;
  s += `<path d="M-1,1 Q-1.6,7 0,10 Q1.6,7 1,1" stroke="#4a4e5c" stroke-width="0.9" fill="none" opacity="0.5"/><path d="M-11,6 Q-8,8 -5,7.4 M11,6 Q8,8 5,7.4" stroke="#4a4e5c" stroke-width="0.8" fill="none" opacity="0.45"/>`;
  s += bigEye(-5, 0, 3, { open, look: o.look ?? 0, lookY: o.lookY ?? 0.2, iris: IRIS_D, irisD: "#6f6038", side: -1, pupil: 0.24, irisK: 1.15, white: "#dfe4e0", lid: "#0c0b10", under: "#3a3440", glint: g, lash: 0 });
  s += bigEye(5, 0, 3, { open, look: o.look ?? 0, lookY: o.lookY ?? 0.2, iris: IRIS_D, irisD: "#6f6038", side: 1, pupil: 0.24, irisK: 1.15, white: "#dfe4e0", lid: "#0c0b10", under: "#3a3440", glint: g, lash: 0 });
  return s + `</g>`;
}

// ---------------------------------------------------------------- CLOSE: frame 0 (Anni in bed from above, the hands)
const BEDLINEN = (night) => ({ quilt: tone("#f4efe6", night), check: tone(D.check, night), checkS: tone(D.checkS, night), pillow: tone("#f6f1e8", night), pillowS: tone("#d8cfbe", night), lace: tone("#ffffff", night), wood: tone(D.pine, night), woodS: tone(D.pineS, night), grain: tone(D.grain, night), gown: tone(ANNI.gown, night) });
// a quilt in red-white gingham inside a region path, with soft folds
function gingham(id, x, y, w, h, cell, L, rot = 0) {
  let s = `<pattern id="${id}" width="${cell * 2}" height="${cell * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><rect width="${cell * 2}" height="${cell * 2}" fill="${L.quilt}"/><rect width="${cell}" height="${cell * 2}" fill="${L.check}" opacity="0.55"/><rect width="${cell * 2}" height="${cell}" fill="${L.check}" opacity="0.55"/><rect width="${cell}" height="${cell}" fill="${L.checkS}" opacity="0.6"/></pattern>`;
  return `<defs>${s}</defs>`;
}
function lacePillow(cx, cy, rx, ry, L, seed) {
  let s = `<path d="${blob(ringPts(cx, cy, rx, ry, seed, 16, 0.05))}" fill="${L.pillow}" ${ik(2)}/>`;
  s += `<path d="${blob(ringPts(cx, cy, rx * 0.86, ry * 0.8, seed + 5, 16, 0.04))}" fill="none" stroke="${L.pillowS}" stroke-width="3" stroke-dasharray="2 7"/>`;
  // scalloped lace edge
  const edge = blob(ringPts(cx, cy, rx * 1.035, ry * 1.05, seed, 16, 0.05));
  s = `<path d="${edge}" fill="none" stroke="${L.lace}" stroke-width="30" stroke-dasharray="1 15" stroke-linecap="round"/><path d="${edge}" fill="none" stroke="${L.lace}" stroke-width="16" opacity="0.9"/><path d="${edge}" fill="none" stroke="${L.pillowS}" stroke-width="5" stroke-dasharray="6 10" opacity="0.8"/>` + s;
  // embroidered edelweiss in two corners
  [[cx - rx * 0.72, cy - ry * 0.5], [cx + rx * 0.7, cy - ry * 0.52]].forEach(([ex, ey], j) => { s += Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return `<ellipse cx="${n(ex + Math.cos(a) * 10)}" cy="${n(ey + Math.sin(a) * 10)}" rx="9" ry="4" transform="rotate(${n(a * 180 / Math.PI)} ${n(ex + Math.cos(a) * 10)} ${n(ey + Math.sin(a) * 10)})" fill="${L.lace}" stroke="${L.pillowS}" stroke-width="1.2"/>`; }).join("") + `<circle cx="${n(ex)}" cy="${n(ey)}" r="5" fill="#e8d070" opacity="0.8"/>`; });
  return s;
}
export function chest(t = 0, o = {}) {
  const push = clamp(o.push ?? 0), cam = { x: 540, y: lerp(900, 830, push), z: 1.3 + push * 0.2 }, L = BEDLINEN(0.7), sink = clamp(o.sink ?? 1), hands = clamp(o.hands ?? 1), hair = clamp(o.hair ?? 1);
  const gid = uid("gq"), br = Math.sin(t * 2.2) * 2 * (1 - sink * 0.7);
  let s = full("#0d1226");
  // the carved headboard (mostly under her hair)
  s += `<path d="M-40,120 L1120,120 L1120,330 L-40,330 Z" fill="${L.wood}" ${ik(3)}/>` + Array.from({ length: 14 }, (_, i) => `<path d="M${-40 + i * 90},126 q${n(jit(i, 8))},100 ${n(jit(i + 5, 6))},200" stroke="${L.grain}" stroke-width="2" fill="none" opacity="0.5"/>`).join("");
  s += [[260, 250], [820, 250]].map(([fx, fy]) => flower(fx, fy, 16, tone("#d24a4a", 0.6), tone("#f2c84a", 0.6), tone("#4a8a4a", 0.6))).join("") + `<path d="M-40,330 L1120,330 L1120,350 L-40,350 Z" fill="${L.woodS}"/>`;
  // pillow + braids
  s += lacePillow(540, 720, 400, 250, L, 3);
  s += `<path d="M380,600 Q540,560 700,600 Q620,660 540,650 Q460,660 380,600 Z" fill="${L.pillowS}" opacity="0.5"/>`;
  const HC = T(ANNI, 0.4), AH = T(ANNI, 0.22);
  s += braid([[455, 790], [330, 810], [230, 870], [170, 950]], 48, HC.hair, HC.hairS, HC.hairL, tone(ANNI.ribbon, 0.4)) + braid([[625, 790], [750, 810], [850, 870], [905, 955]], 48, HC.hair, HC.hairS, HC.hairL, tone(ANNI.ribbon, 0.4));
  // neck, nightgown collar, then the quilt pulled up to her chin over two shoulder bumps
  s += `<path d="M500,880 L500,930 L580,930 L580,880 Z" fill="${AH.skinS}" ${ik(2.4)}/><path d="M400,${n(930 + br)} Q540,${n(890 + br)} 680,${n(930 + br)} L700,990 L380,990 Z" fill="${tone(ANNI.gown, 0.3)}" ${ik(2.4)}/>` +
    `<path d="M440,${n(918 + br)} ${Array.from({ length: 10 }, (_, i) => `q10,${i % 2 ? -9 : 9} 20,0`).join(" ")}" stroke="${L.lace}" stroke-width="5" fill="none"/>`;
  s += gingham(gid, 0, 0, 0, 0, 46, L, 4);
  const qy = 955 + sink * 14 * hands, qe = (y) => `M-60,${n(y + 40)} Q140,${n(y - 30)} 330,${n(y - 30 + br)} Q540,${n(y + 14 + br)} 750,${n(y - 30 + br)} Q940,${n(y - 30)} 1140,${n(y + 40)}`;
  s += `<path d="${qe(qy)} L1140,2100 L-60,2100 Z" fill="url(#${gid})" ${ik(3)}/>`;
  s += `<path d="${qe(qy)} L1140,${n(qy + 80)} Q540,${n(qy + 40 + br)} -60,${n(qy + 80)} Z" fill="${L.quilt}" ${ik(3)}/><path d="M-60,${n(qy + 62)} Q540,${n(qy + 24 + br)} 1140,${n(qy + 62)}" stroke="${L.pillowS}" stroke-width="3" fill="none" stroke-dasharray="10 8"/>`;
  const HL = { x: 375, y: 1175 + sink * 10 }, HR = { x: 712, y: 1150 + sink * 10 };
  s += [[60, 1600], [220, 1800], [-40, 1350], [960, 1650], [1100, 1400], [600, 1900], [480, 1500]].map(([fx, fy], i) => { const h = i < 3 || i === 6 ? HL : HR; return `<path d="M${fx},${fy} Q${n(lerp(fx, h.x, 0.5) + 40)},${n(lerp(fy, h.y, 0.5) + 30)} ${n(h.x + jit(i, 20))},${n(h.y + 70)}" stroke="#000" stroke-width="7" fill="none" opacity="${op(0.3 * hands * sink)}" stroke-linecap="round"/>`; }).join("");
  // her hands stay under the quilt: two small bumps where they grip it from below
  s += [[440, -1], [640, 1]].map(([hx]) => `<ellipse cx="${hx}" cy="${n(qy + 70)}" rx="62" ry="26" fill="${L.quilt}" opacity="0.5"/><path d="M${hx - 50},${n(qy + 86)} Q${hx},${n(qy + 60)} ${hx + 50},${n(qy + 86)}" stroke="${L.pillowS}" stroke-width="4" fill="none" opacity="0.8"/>`).join("");
  // the head on the pillow: eyes wide on the thing above, the face the brightest, warmest thing; a blue shadow on one side
  const eyes = clamp(o.eyes ?? 1), hid = uid("hc");
  s += `<g transform="translate(540,${n(768 + br * 0.3)}) scale(12.4)">${anniHead({ lying: 1, eyes: o.shut ? 0 : lerp(0.35, 1, eyes), squeeze: o.shut ? 0.4 : 0, shock: o.shut ? 0 : eyes, lookY: -1, look: 0.15, mouth: "tremble", tremble: 0.5, worry: 1, tear: o.tear ?? 0.4, t }, AH)}` +
    `<clipPath id="${hid}"><path d="${headPath(0, 0, 10, 11.2, 0, 1)}"/></clipPath><g clip-path="url(#${hid})"><ellipse cx="-12" cy="2" rx="9" ry="16" fill="#2c3a78" opacity="0.38" filter="url(#dblur2)" ${MUL}/></g></g>`;
  // the moon shaft: soft edges, the window cross in it
  s += `<g ${SCR} filter="url(#dblur)"><path d="M1180,360 L1180,1760 L420,1900 L300,700 Z" fill="url(#dbeam)" opacity="0.32"/></g><g ${MUL} opacity="0.5" filter="url(#dblur)"><path d="M760,520 L860,1820" stroke="#05070d" stroke-width="34"/><path d="M320,1180 L1180,1060" stroke="#05070d" stroke-width="30"/></g>`;
  // the Drude's arms come down from the top, by her hair: dark ragged sleeves, bony elbows held out, thin forearms
  if (hands > 0.01) {
    const fl = clamp(o.flex ?? 0.35) + Math.max(0, Math.sin(t * 1.7)) * 0.08, off = 1 - hands;
    const arm = (sh, el, hp, rot, g) => {
      const E = { x: el.x + g * off * 160, y: el.y - off * 1100 }, Hh = { x: hp.x + g * off * 200, y: hp.y - off * 1500 }, Sx = T(D, 0.1);
      return tube(sh, E, 66, 62, Sx.sleeve, 3) + Array.from({ length: 5 }, (_, i) => { const u = 0.25 + i * 0.15, x = lerp(sh.x, E.x, u), y = lerp(sh.y, E.y, u); return `<path d="M${n(x - 52)},${n(y + g * 6)} q52,${n(22)} 104,${n(-6)}" stroke="${Sx.sleeveS}" stroke-width="4" fill="none"/>`; }).join("") +
        `<path d="M${n(sh.x - g * 58)},${n(sh.y)} L${n(E.x - g * 54)},${n(E.y)}" stroke="${D.moon}" stroke-width="3" opacity="0.35"/>` +
        drudeHand(Hh.x, Hh.y, 8.8, { rot, arm: E, flex: fl, press: sink * clamp((hands - 0.75) / 0.25), sleeve: 0.8, bow: g * 2, rim: -g, spread: 1.15 });
    };
    s += `<g>` + arm({ x: 330, y: -220 }, { x: 250, y: 380 }, HL, 22, -1) + arm({ x: 760, y: -220 }, { x: 840, y: 370 }, HR, -20, 1) + `</g>`;
  }
  // her hair: one heavy dark curtain over the top, breaking into strands at its hem; one strand slides onto Anni's cheek
  if (hair > 0.01) {
    const hem = lerp(-80, 420, hair), sl = clamp(o.strand ?? 0), HD = "#15121a";
    s += `<path d="M-120,-300 L1200,-300 L1200,${n(hem - 40)} ${Array.from({ length: 22 }, (_, i) => { const x = 1200 - (i + 1) * 60; return `C${n(x + 50)},${n(hem + 40 + jit(i * 5, 26) + Math.sin(t + i) * 6)} ${n(x + 10)},${n(hem + 40 + jit(i * 7, 26))} ${n(x)},${n(hem - 10 + jit(i * 3, 20))}`; }).join(" ")} Z" fill="${HD}"/>`;
    s += locks({ x0: -60, x1: 1140, y0: hem - 60, len: 170, cnt: 46, seed: 5, t, sway: 0.5, col: HD, colL: "#3a3846", w0: 16, w1: 1.5, wave: 0.9, yJit: 30 });
    s += [[300, 0.2], [560, -0.1], [760, 0.15], [900, -0.2]].map(([x, l], i) => `<path d="M${x},${n(hem - 380)} q${n(l * 200)},${n(160)} ${n(l * 90 + 10)},${n(330 + jit(i, 30))}" stroke="${D.moonHi}" stroke-width="3" fill="none" opacity="0.45" stroke-linecap="round"/>`).join("");
    // the sliding strand: thick, split at the tip, a soft shadow on her cheek
    const sx = lerp(520, 430, sl), sy = lerp(hem + 220, 850, sl), path = `M560,${n(hem - 60)} C545,${n(hem + 120)} ${n(lerp(500, 450, sl))},${n(lerp(hem + 200, 700, sl))} ${n(sx)},${n(sy)}`;
    s += `<path d="${path}" stroke="#000" stroke-width="12" fill="none" opacity="0.35" transform="translate(10,12)" filter="url(#dblur2)"/>`;
    s += `<path d="${path}" stroke="${HD}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="${path}" stroke="#4a4652" stroke-width="2.4" fill="none" stroke-linecap="round" transform="translate(-2,0)" opacity="0.8"/>`;
    s += [-14, -4, 8].map((dx, i) => `<path d="M${n(sx)},${n(sy - 10)} q${n(dx * 0.4)},14 ${n(dx)},${n(24 + i * 6)}" stroke="${HD}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join("");
  }
  const svg = frame(cam, s);
  return { svg, faces: [camPt(cam, { x: 540, y: 768, r: 150 })], hands: [camPt(cam, HL), camPt(cam, HR)] };
}

// ---------------------------------------------------------------- CLOSE: Anni's face on the pillow
export function face(t = 0, o = {}) {
  const push = clamp(o.push ?? 0), cam = { x: 540, y: 940, z: 1 + push * 0.12 }, night = o.night ?? 0.62, L = BEDLINEN(night), AH = T(ANNI, night * 0.35);
  const eyes = clamp(o.eyes ?? 1), calm = clamp(o.calm || 0), shadow = clamp(o.shadow || 0), br = Math.sin(t * 2.4) * 4 * (1 - eyes * 0.6);
  let s = full(L.pillowS);
  s += lacePillow(540, 900, 760, 560, L, 9);
  s += braid([[380, 1180], [200, 1240], [60, 1380], [-40, 1560]], 110, AH.hair, AH.hairS, AH.hairL, tone(ANNI.ribbon, night)) + braid([[700, 1180], [880, 1240], [1020, 1380], [1120, 1560]], 110, AH.hair, AH.hairS, AH.hairL, tone(ANNI.ribbon, night));
  const gid = uid("gq"); s += gingham(gid, 0, 0, 0, 0, 90, L, 4);
  s += `<path d="M-80,${n(1600 + br)} Q540,${n(1530 + br)} 1160,${n(1600 + br)} L1160,2100 L-80,2100 Z" fill="url(#${gid})" ${ik(4)}/><path d="M-80,${n(1600 + br)} Q540,${n(1530 + br)} 1160,${n(1600 + br)} L1160,${n(1700 + br)} Q540,${n(1640 + br)} -80,${n(1700 + br)} Z" fill="${L.quilt}" ${ik(4)}/>`;
  const mk = (o.whisper || 0) > 0.05 ? "talk" : calm > 0.5 ? "flat" : "tremble";
  const talk = (o.whisper || 0) > 0.05 ? (0.25 + 0.35 * Math.abs(Math.sin(t * 9))) * o.whisper : 0;
  s += `<g transform="translate(540,${n(960 + br * 0.2)}) scale(30)">${anniHead({ lying: 1, eyes: eyes < 0.1 ? 0 : lerp(0.3, 1, eyes), squeeze: eyes < 0.1 ? 1 : 0, shock: eyes * (1 - calm), look: o.look ?? 0.1, lookY: o.lookY ?? -1, mouth: mk, talk, tremble: o.tremble ?? 0.6, worry: 1 - calm, tear: o.tear ?? 0, t }, AH)}</g>`;
  if ((o.strand || 0) > 0) s += locks({ x0: 600, x1: 600, y0: -60, len: 700, cnt: 1, seed: 8, t, sway: 0.2, col: HAIR_D, colL: "#5c5866", w0: 40, w1: 4, wave: 0.6, ink: 1, slide: { i: 0, u: clamp(o.strand), x: 330, y: 1080 } });
  if ((o.hairOn || 0) > 0) { const v = clamp(o.hairOn); s += [[620, -60, 600, 500, 530, 860, 560, 1320], [700, -60, 660, 520, 560, 900, 500, 1260], [460, -60, 380, 500, 270, 860, 240, 1180], [820, -60, 860, 600, 830, 980, 860, 1420], [400, -60, 320, 460, 230, 760, 160, 1060], [900, -60, 930, 700, 860, 1100, 820, 1500]].map(([x0, y0, a, b, c, d, x1, y1], i) => { const e = { x: lerp(x0, x1, v), y: lerp(y0, y1, v) }; return `<path d="M${x0},${y0} C${n(lerp(x0, a, v))},${n(lerp(y0, b, v))} ${n(lerp(x0, c, v))},${n(lerp(y0, d, v))} ${pt(e)}" stroke="#000" stroke-width="${10 + i % 3 * 4}" fill="none" opacity="0.3" transform="translate(8,10)" filter="url(#dblur2)"/><path d="M${x0},${y0} C${n(lerp(x0, a, v))},${n(lerp(y0, b, v))} ${n(lerp(x0, c, v))},${n(lerp(y0, d, v))} ${pt(e)}" stroke="${i % 3 ? HAIR_D : "#3a3644"}" stroke-width="${8 + i % 3 * 4}" fill="none" stroke-linecap="round"/>`; }).join(""); }
  if (shadow > 0) s += `<path d="M-100,-100 L1180,-100 L1180,${n(lerp(-100, 700, shadow))} Q540,${n(lerp(-100, 960, shadow))} -100,${n(lerp(-100, 700, shadow))} Z" fill="#05050a" opacity="${op(0.82 * shadow)}" filter="url(#dblur)"/>`;
  if ((o.breath || 0) > 0) s += `<g ${SCR}>${[0, 1, 2].map((i) => cut(540 + jit(i, 30), 1240 - i * 50 - ((t * 60) % 50), 60 + i * 30, 30 + i * 12, 300 + i, "#c8d8ff", `opacity="${op(0.12 * o.breath)}"`)).join("")}</g>`;
  s += `<g ${SCR}><path d="M1200,-100 L1200,2100 L400,2100 L-100,600 L200,-100 Z" fill="url(#dbeam)" opacity="${op(0.45 * (night > 0.3 ? 1 : 0))}"/></g>`;
  s += lightBlobs(540, 920, [420, 280], night > 0.3 ? D.moon : "#fff0d0", [0.06, 0.08], 91, 1.1);
  return { svg: frame(cam, s), faces: [camPt(cam, { x: 540, y: 960, r: 360 })] };
}

// ---------------------------------------------------------------- CLOSE: what Anni sees above her
export function eyesAbove(t = 0, o = {}) {
  const near = clamp(o.near ?? 0.5), push = clamp(o.push ?? 0), cam = { x: 540, y: 880, z: 1 + push * 0.14 }, k = lerp(19, 33, near), blink = clamp(o.blink || 0);
  let s = full("#07080e");
  s += Array.from({ length: 12 }, (_, i) => `<path d="M${-200 + i * 130},-200 L${-120 + i * 130},2200" stroke="#0e1220" stroke-width="4"/>`).join("") + `<path d="M-200,240 L1300,300 L1300,400 L-200,340 Z" fill="#0c0f1a"/>`;
  const hx = 540, hy = 880;
  // fine hair hanging toward the camera on every side: hundreds of thin strands, a few catch the moon
  let hr = "";
  for (let i = 0; i < 170; i++) {
    const a = i / 170 * TAU + jit(i, 0.03), r0 = k * (9.5 + hash(i * 3.3) * 4), r1 = lerp(800, 1300, hash(i * 7.7)) * lerp(0.9, 1.15, near);
    const x0 = hx + Math.cos(a) * r0, y0 = hy + Math.sin(a) * r0 * 1.2, sw = Math.sin(t * 0.7 + i * 0.3) * 14, x1 = hx + Math.cos(a) * r1 + sw, y1 = hy + Math.sin(a) * r1 * 1.1;
    const c1 = { x: lerp(x0, x1, 0.4) + jit(i * 2.1, 30), y: lerp(y0, y1, 0.4) + jit(i * 4.3, 30) }, c2 = { x: lerp(x0, x1, 0.75) + jit(i * 5.1, 50), y: lerp(y0, y1, 0.75) + jit(i * 6.7, 50) };
    const lit = hash(i * 9.3) > 0.88 && Math.cos(a) > -0.2;
    hr += `<path d="M${n(x0)},${n(y0)} C${pt(c1)} ${pt(c2)} ${n(x1)},${n(y1)}" stroke="${lit ? "#5a6078" : i % 3 ? "#0a090e" : "#14131c"}" stroke-width="${n(lerp(2, 7, hash(i * 1.7)) * lerp(1, 1.6, near))}" fill="none" stroke-linecap="round"/>`;
  }
  s += `<ellipse cx="${hx}" cy="${hy}" rx="${n(k * 14)}" ry="${n(k * 17)}" fill="#08070c"/>` + hr;
  // a long face that comes out of the dark: lit from one side by the moon, the edges sink into the hair (no hard mask edge)
  const sk = "#4a4e4c", skL = "#7e8682", skD = "#121216", fg = uid("dfg"), fd = `M${n(hx - k * 8.6)},${n(hy - k * 10)} C${n(hx - k * 10.4)},${n(hy + k * 3)} ${n(hx - k * 6)},${n(hy + k * 13)} ${n(hx)},${n(hy + k * 15.5)} C${n(hx + k * 6)},${n(hy + k * 13)} ${n(hx + k * 10.4)},${n(hy + k * 3)} ${n(hx + k * 8.6)},${n(hy - k * 10)} C${n(hx + k * 6)},${n(hy - k * 15)} ${n(hx - k * 6)},${n(hy - k * 15)} ${n(hx - k * 8.6)},${n(hy - k * 10)} Z`;
  s += `<radialGradient id="${fg}" gradientUnits="userSpaceOnUse" cx="${n(hx + k * 2.4)}" cy="${n(hy - k * 2)}" r="${n(k * 17)}"><stop offset="0" stop-color="${skL}"/><stop offset="0.38" stop-color="${sk}"/><stop offset="0.8" stop-color="#1a1c20"/><stop offset="1" stop-color="#08070c"/></radialGradient>`;
  s += `<path d="${fd}" fill="#08070c" filter="url(#dblur)"/><path d="${fd}" fill="url(#${fg})" filter="url(#dblur2)"/>`;
  s += `<g ${SCR} filter="url(#dblur)" opacity="0.35"><path d="M${n(hx + k * 6.6)},${n(hy + k * 1.6)} Q${n(hx + k * 8.4)},${n(hy + k * 6)} ${n(hx + k * 4)},${n(hy + k * 12)}" stroke="#9aa6c0" stroke-width="${n(k * 0.9)}" fill="none" stroke-linecap="round"/><path d="M${n(hx + k * 0.6)},${n(hy + k * 1.4)} L${n(hx + k * 0.9)},${n(hy + k * 6.2)}" stroke="#9aa6c0" stroke-width="${n(k * 0.7)}" stroke-linecap="round"/></g>`;
  // sunken sockets, hollow cheeks, a dark open mouth
  s += [-1, 1].map((g) => `<ellipse cx="${n(hx + g * k * 6)}" cy="${n(hy - k * 0.6)}" rx="${n(k * 4.6)}" ry="${n(k * 3.8)}" fill="${skD}" opacity="0.75" filter="url(#dblur)"/><path d="M${n(hx + g * k * 7.8)},${n(hy + k * 3)} Q${n(hx + g * k * 5.6)},${n(hy + k * 8)} ${n(hx + g * k * 2.6)},${n(hy + k * 9)}" stroke="${skD}" stroke-width="${n(k * 1.4)}" fill="none" opacity="0.55" stroke-linecap="round"/>`).join("");
  const mo = 0.6 + (o.mouth ?? 0.4);
  s += `<path d="M${n(hx - k * 2.6)},${n(hy + k * 10.2)} Q${n(hx)},${n(hy + k * (9.6 - mo * 0.6))} ${n(hx + k * 2.6)},${n(hy + k * 10.1)} Q${n(hx)},${n(hy + k * (10.6 + mo * 1.4))} ${n(hx - k * 2.6)},${n(hy + k * 10.2)} Z" fill="#050406"/>`;
  // the eyes: too far apart, wide open, pale amber-grey, pinprick pupils, one pin of light; the only colour in the frame
  s += `<g ${SCR}>${lightBlobs(hx - k * 6.4, hy - k, [k * 5, k * 3], "#d8c890", [0.05, 0.07], 21)}${lightBlobs(hx + k * 6.4, hy - k, [k * 5, k * 3], "#d8c890", [0.05, 0.07], 27)}</g>`;
  [-1, 1].forEach((g) => {
    const ex = hx + g * k * 6.4, ey = hy - k, r = k * 2.9, h = r * 0.86 * Math.max(0.05, 1 - blink), id = uid("dx");
    const shape = `M${n(ex - r)},${n(ey)} C${n(ex - r * 0.6)},${n(ey - h * 1.2)} ${n(ex + r * 0.6)},${n(ey - h * 1.2)} ${n(ex + r)},${n(ey)} C${n(ex + r * 0.6)},${n(ey + h * 1.1)} ${n(ex - r * 0.6)},${n(ey + h * 1.1)} ${n(ex - r)},${n(ey)} Z`;
    if (blink > 0.9) { s += `<path d="M${n(ex - r)},${n(ey)} Q${n(ex)},${n(ey + r * 0.3)} ${n(ex + r)},${n(ey)}" stroke="#000" stroke-width="${n(k * 0.5)}" fill="none"/>`; return; }
    s += `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#c4c8be"/><g clip-path="url(#${id})"><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 0.66)}" fill="#b9a878"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 0.66)}" fill="none" stroke="#3a3020" stroke-width="${n(r * 0.12)}"/>` +
      Array.from({ length: 12 }, (_, j) => { const a = j / 12 * TAU; return `<path d="M${n(ex + Math.cos(a) * r * 0.12)},${n(ey + Math.sin(a) * r * 0.12)} L${n(ex + Math.cos(a) * r * 0.56)},${n(ey + Math.sin(a) * r * 0.56)}" stroke="#8a7a50" stroke-width="${n(r * 0.04)}"/>`; }).join("") +
      `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 0.09)}" fill="#000"/><circle cx="${n(ex + r * 0.22)}" cy="${n(ey - r * 0.24)}" r="${n(r * 0.06)}" fill="#fff"/><path d="M${n(ex - r)},${n(ey - h * 0.6)} Q${n(ex)},${n(ey - h * 1.3)} ${n(ex + r)},${n(ey - h * 0.6)}" stroke="#000" stroke-width="${n(h * 0.5)}" fill="none" opacity="0.5"/></g>` +
      `<path d="M${n(ex - r)},${n(ey)} C${n(ex - r * 0.6)},${n(ey - h * 1.2)} ${n(ex + r * 0.6)},${n(ey - h * 1.2)} ${n(ex + r)},${n(ey)}" stroke="#000" stroke-width="${n(k * 0.35)}" fill="none"/>` + `<path d="M${n(ex - r * 0.8)},${n(ey - h * 0.95)} C${n(ex - r * 0.4)},${n(ey - h * 1.35)} ${n(ex + r * 0.5)},${n(ey - h * 1.35)} ${n(ex + r * 0.95)},${n(ey - h * 0.7)}" stroke="#9aa6c0" stroke-width="${n(k * 0.22)}" fill="none" opacity="0.7" stroke-linecap="round"/>`;
  });
  // two curtains of hair over the sides of the face, a few strands across the brow
  s += locks({ x0: hx - k * 14.2, x1: hx - k * 10, y0: hy - k * 16, len: k * 36, cnt: 8, seed: 81, t, sway: 0.25, col: "#08070c", colL: "#2a2a36", w0: k * 2.6, w1: k * 1.6, lean: 0.02, wave: 0.35 });
  s += locks({ x0: hx + k * 10, x1: hx + k * 14.2, y0: hy - k * 16, len: k * 36, cnt: 8, seed: 87, t, sway: 0.25, col: "#08070c", colL: "#2a2a36", w0: k * 2.6, w1: k * 1.6, lean: -0.02, wave: 0.35 });
  s += strands({ x0: hx - k * 3, x1: hx + k * 3, y0: hy - k * 15, len: k * 10.5, cnt: 8, seed: 71, t, sway: 0.2, col: "#08070c", w: k * 0.35 });
  return { svg: frame(cam, s), faces: [camPt(cam, { x: hx, y: hy, r: k * 12 })] };
}

// ---------------------------------------------------------------- SET PARTS
// pine boards with grain (x0..x1, y0..y1), vertical
function boards(x0, x1, y0, y1, bw, col, colS, grain, seed) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, col);
  for (let x = x0, i = 0; x < x1; x += bw, i++) {
    s += rect(x, y0, bw, y1 - y0, mix(col, colS, hash(seed + i) * 0.35));
    s += `<path d="M${n(x)},${n(y0)} L${n(x)},${n(y1)}" stroke="${colS}" stroke-width="3"/>`;
    for (let g = 0; g < 3; g++) { const gx = x + bw * (0.25 + g * 0.25) + jit(seed + i * 5 + g, 6); s += `<path d="M${n(gx)},${n(y0)} C${n(gx + jit(seed + i + g * 7, 8))},${n(lerp(y0, y1, 0.3))} ${n(gx + jit(seed + i * 3 + g, 10))},${n(lerp(y0, y1, 0.7))} ${n(gx)},${n(y1)}" stroke="${grain}" stroke-width="1.6" fill="none" opacity="0.4"/>`; }
    if (hash(seed + i * 9) > 0.55) { const ky = lerp(y0, y1, hash(seed + i * 13)); s += `<ellipse cx="${n(x + bw * 0.5)}" cy="${n(ky)}" rx="${n(bw * 0.12)}" ry="${n(bw * 0.2)}" fill="none" stroke="${grain}" stroke-width="2" opacity="0.5"/><ellipse cx="${n(x + bw * 0.5)}" cy="${n(ky)}" rx="${n(bw * 0.05)}" ry="${n(bw * 0.09)}" fill="${grain}" opacity="0.5"/>`; }
  }
  return s;
}
function plank(x0, x1, y0, y1, bh, col, colS, seed) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, col);
  for (let y = y0, i = 0; y < y1; y += bh, i++) { s += rect(x0, y, x1 - x0, bh, mix(col, colS, hash(seed + i) * 0.4)) + `<path d="M${n(x0)},${n(y)} L${n(x1)},${n(y)}" stroke="${colS}" stroke-width="3"/>`; for (let j = 0; j < 4; j++) { const jx = x0 + hash(seed + i * 7 + j) * (x1 - x0); s += `<path d="M${n(jx)},${n(y)} l0,${n(bh)}" stroke="${colS}" stroke-width="2"/>`; } }
  return s;
}
// a painted flower (Bauernmalerei): petals, centre, two leaves
function flower(x, y, r, col, C2 = "#f2c84a", leaf = "#4a7a4a", rot = 0) {
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${rot})"><path d="M${n(-r * 2.6)},${n(r * 0.6)} q${n(r)},${n(-r * 1.4)} ${n(r * 1.8)},${n(-r * 0.4)} M${n(r * 2.6)},${n(r * 0.6)} q${n(-r)},${n(-r * 1.4)} ${n(-r * 1.8)},${n(-r * 0.4)}" stroke="${leaf}" stroke-width="${n(r * 0.5)}" fill="none" stroke-linecap="round"/>` +
    Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU; return `<ellipse cx="${n(Math.cos(a) * r)}" cy="${n(Math.sin(a) * r)}" rx="${n(r * 0.9)}" ry="${n(r * 0.55)}" transform="rotate(${n(a * 180 / Math.PI)} ${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)})" fill="${col}" stroke="${INK}" stroke-width="${n(r * 0.08)}"/>`; }).join("") + `<circle r="${n(r * 0.5)}" fill="${C2}" stroke="${INK}" stroke-width="${n(r * 0.08)}"/></g>`;
}
// the Drudenfuss: a five-pointed star in one line
function starPath(x, y, r, rot = -90) {
  const p = Array.from({ length: 5 }, (_, i) => { const a = (rot + i * 144) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  return "M" + p.map((q) => q.map(n).join(",")).join(" L") + " Z";
}
function carvedStar(x, y, r, col, colS, colL, paint = 0) {
  const d = starPath(x, y, r), vis = 1 - paint * 0.85;
  return `<g opacity="${op(vis)}"><path d="${d}" fill="none" stroke="${colS}" stroke-width="${n(r * 0.11)}" stroke-linejoin="miter"/><path d="${d}" fill="none" stroke="#1a0d06" stroke-width="${n(r * 0.05)}" stroke-linejoin="miter" transform="translate(${n(-r * 0.012)},${n(-r * 0.012)})"/><path d="${d}" fill="none" stroke="${colL}" stroke-width="${n(r * 0.02)}" stroke-linejoin="miter" transform="translate(${n(r * 0.03)},${n(r * 0.03)})" opacity="0.8"/></g>`;
}
// a window: deep niche, four panes, half lace curtain, a geranium pot; outside = night (moon + Alps) or day
function windowNiche(x, y, w, h, night, t, o = {}) {
  const fr = tone("#f2ead8", night), frS = tone("#c9bda4", night), id = uid("wn");
  let s = `<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/></clipPath>`;
  s += rect(x - 30, y - 30, w + 60, h + 60, tone(D.plaster, night), ik(3)) + `<path d="M${n(x - 30)},${n(y + h + 30)} L${n(x)},${n(y + h)} L${n(x + w)},${n(y + h)} L${n(x + w + 30)},${n(y + h + 30)} Z" fill="${tone(D.plasterS, night)}" ${ik(2)}/>`;
  s += `<g clip-path="url(#${id})">`;
  if (night > 0.5) { s += rect(x, y, w, h, "#0d1630") + `<path d="M${n(x)},${n(y + h)} L${n(x)},${n(y + h * 0.6)} L${n(x + w * 0.2)},${n(y + h * 0.42)} L${n(x + w * 0.35)},${n(y + h * 0.55)} L${n(x + w * 0.55)},${n(y + h * 0.3)} L${n(x + w * 0.72)},${n(y + h * 0.5)} L${n(x + w * 0.9)},${n(y + h * 0.4)} L${n(x + w)},${n(y + h * 0.5)} L${n(x + w)},${n(y + h)} Z" fill="#1a2440"/><path d="M${n(x + w * 0.5)},${n(y + h * 0.33)} l${n(w * 0.05)},${n(h * 0.06)} l${n(-w * 0.09)},0 Z" fill="#cfd8ea"/>` + `<circle cx="${n(x + w * 0.7)}" cy="${n(y + h * 0.2)}" r="${n(w * 0.11)}" fill="${D.moonHi}"/><circle cx="${n(x + w * 0.7)}" cy="${n(y + h * 0.2)}" r="${n(w * 0.2)}" fill="${D.moon}" opacity="0.25"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${n(x + hash(i * 3) * w)}" cy="${n(y + hash(i * 7) * h * 0.4)}" r="1.6" fill="#fff" opacity="0.7"/>`).join(""); }
  else { s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="#9cc6ea"/>` + `<path d="M${n(x)},${n(y + h)} L${n(x)},${n(y + h * 0.62)} L${n(x + w * 0.2)},${n(y + h * 0.45)} L${n(x + w * 0.35)},${n(y + h * 0.58)} L${n(x + w * 0.55)},${n(y + h * 0.36)} L${n(x + w * 0.72)},${n(y + h * 0.52)} L${n(x + w * 0.9)},${n(y + h * 0.43)} L${n(x + w)},${n(y + h * 0.52)} L${n(x + w)},${n(y + h)} Z" fill="#8aa0c0"/><path d="M${n(x + w * 0.47)},${n(y + h * 0.39)} L${n(x + w * 0.55)},${n(y + h * 0.36)} L${n(x + w * 0.62)},${n(y + h * 0.42)} L${n(x + w * 0.55)},${n(y + h * 0.41)} Z" fill="#fff"/>` + rect(x, y + h * 0.75, w, h * 0.25, "#7aa860") + cut(x + w * 0.3, y + h * 0.18, w * 0.16, h * 0.05, 4, "#fff", `opacity="0.9"`); }
  s += `</g>`;
  s += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${fr}" stroke-width="16"/><path d="M${n(x + w / 2)},${n(y)} L${n(x + w / 2)},${n(y + h)} M${n(x)},${n(y + h * 0.48)} L${n(x + w)},${n(y + h * 0.48)}" stroke="${fr}" stroke-width="12"/><rect x="${n(x - 8)}" y="${n(y - 8)}" width="${n(w + 16)}" height="${n(h + 16)}" fill="none" ${ik(2.4)}/>`;
  s += `<path d="M${n(x + w / 2 + 14)},${n(y + h * 0.48 + 20)} l0,30" stroke="${frS}" stroke-width="4"/>`;
  // the half curtain (lace, scalloped hem) on a rod
  const cy = y + h * 0.5, sway = Math.sin(t * 0.7) * 3;
  s += `<path d="M${n(x - 10)},${n(cy - 6)} L${n(x + w + 10)},${n(cy - 6)}" stroke="#8a6a3a" stroke-width="6"/>`;
  s += `<path d="M${n(x)},${n(cy)} L${n(x + w)},${n(cy)} L${n(x + w + sway)},${n(y + h - 6)} ${Array.from({ length: 10 }, (_, i) => `Q${n(x + w - (i + 0.5) * w / 10 + sway)},${n(y + h + 12)} ${n(x + w - (i + 1) * w / 10 + sway)},${n(y + h - 6)}`).join(" ")} Z" fill="${tone("#ffffff", night)}" opacity="0.82" ${ik(1.4)}/>`;
  s += Array.from({ length: 5 }, (_, i) => `<path d="M${n(x + (i + 0.5) * w / 5)},${n(cy + 6)} l${n(sway * 0.6)},${n(h * 0.5 - 20)}" stroke="${tone("#d9d3c6", night)}" stroke-width="3"/>`).join("") + Array.from({ length: 6 }, (_, i) => flower(x + (i + 0.5) * w / 6 + sway * 0.4, y + h - 34, 6, tone("#ffffff", night), tone("#ece6d8", night), tone("#d9d3c6", night))).join("");
  // geraniums on the sill
  if (o.flowers !== 0) { const gx = x + w * 0.22, gy = y + h + 12; s += `<path d="M${n(gx - 34)},${n(gy - 40)} L${n(gx + 34)},${n(gy - 40)} L${n(gx + 26)},${n(gy + 6)} L${n(gx - 26)},${n(gy + 6)} Z" fill="${tone("#b8643a", night)}" ${ik(2)}/>` + [[-30, -70], [0, -84], [28, -66], [-12, -98], [18, -102]].map(([dx, dy], i) => cut(gx + dx, gy + dy, 22, 18, 50 + i, tone("#4a7a40", night), ik(1.4))).join("") + [[-22, -96], [10, -112], [30, -90], [-4, -76]].map(([dx, dy], i) => Array.from({ length: 5 }, (_, j) => cut(gx + dx + Math.cos(j * 1.26) * 9, gy + dy + Math.sin(j * 1.26) * 9, 8, 8, 70 + i * 5 + j, tone("#d83a3a", night), ik(1))).join("")).join(""); }
  return s;
}
// the moonbeam from a window onto the floor (screen blend) with the window cross in it
function moonbeam(wx, wy, ww, wh, fx, fy, a = 1) {
  const poly = `M${n(wx)},${n(wy)} L${n(wx + ww)},${n(wy)} L${n(fx + ww * 1.6)},${n(fy)} L${n(fx - ww * 0.4)},${n(fy + 80)} Z`;
  const mx = (u, v) => ({ x: lerp(lerp(wx, wx + ww, u), lerp(fx - ww * 0.4, fx + ww * 1.6, u), v), y: lerp(wy, lerp(fy + 80, fy, u), v) });
  const bar = (a0, a1) => `M${pt(a0)} L${pt(a1)}`;
  return `<g ${SCR} filter="url(#dblur)"><path d="${poly}" fill="url(#dbeam)" opacity="${op(0.75 * a)}"/></g>` +
    `<g ${MUL} filter="url(#dblur2)" opacity="${op(0.55 * a)}"><path d="${bar(mx(0.5, 0.15), mx(0.5, 1))}" stroke="#05070d" stroke-width="22"/><path d="${bar(mx(0.05, 0.6), mx(0.95, 0.6))}" stroke="#05070d" stroke-width="18"/></g>`;
}
// moving boxes (cardboard, tape, a scribble that is not a word)
function box(x, y, w, h, night = 0, seed = 1) {
  const c = tone("#c89a62", night), cS = tone("#a87a44", night), tp = tone("#d8c49a", night);
  return `<path d="M${n(x)},${n(y)} L${n(x + w)},${n(y)} L${n(x + w + w * 0.18)},${n(y - h * 0.2)} L${n(x + w * 0.18)},${n(y - h * 0.2)} Z" fill="${tone("#d8ad74", night)}" ${ik(2)}/>` + rect(x, y, w, h, c, ik(2)) + `<path d="M${n(x + w)},${n(y)} L${n(x + w * 1.18)},${n(y - h * 0.2)} L${n(x + w * 1.18)},${n(y + h * 0.8)} L${n(x + w)},${n(y + h)} Z" fill="${cS}" ${ik(2)}/>` +
    `<path d="M${n(x + w * 0.5)},${n(y)} L${n(x + w * 0.5)},${n(y + h * 0.3)} M${n(x + w * 0.09)},${n(y - h * 0.1)} L${n(x + w * 1.09)},${n(y - h * 0.1)}" stroke="${tp}" stroke-width="${n(w * 0.08)}"/>` + `<path d="M${n(x + w * 0.2)},${n(y + h * 0.6)} q${n(w * 0.1)},${n(-h * 0.1)} ${n(w * 0.2)},0 t${n(w * 0.2)},0" stroke="${tone("#4a3a5a", night)}" stroke-width="3" fill="none"/>` + `<path d="M${n(x + w * 0.62)},${n(y + h * 0.45)} l${n(w * 0.1)},${n(-h * 0.12)} l${n(w * 0.1)},${n(h * 0.12)} M${n(x + w * 0.72)},${n(y + h * 0.33)} l0,${n(h * 0.22)}" stroke="${tone("#4a3a5a", night)}" stroke-width="3" fill="none"/>`;
}

// ---------------------------------------------------------------- SET: Anni's bedroom in the old farmhouse
export const ROOM = { cam: { wide: { x: 880, y: 1080, z: 0.66 }, bed: { x: 430, y: 1130, z: 1.25 }, door: { x: 1510, y: 1020, z: 1.0 }, window: { x: 1130, y: 860, z: 1.3 } }, door: { x: 1380, y: 600, w: 260, h: 880 }, pillow: { x: 300, y: 1110 } };
export function bedroom(t = 0, o = {}) {
  const night = clamp(o.night ?? 1), cam = o.cam || ROOM.cam.wide, Dr = ROOM.door;
  const P = { pine: tone(D.pine, night), pineS: tone(D.pineS, night), grain: tone(D.grain, night), beam: tone(D.beam, night), beamS: tone(D.beamS, night), pl: tone(D.plaster, night) };
  let s = full(P.beamS);
  s += boards(-200, 2000, -200, 260, 90, tone("#b88050", night), P.pineS, P.grain, 3);
  s += rect(-200, 230, 2200, 70, P.beam, ik(3)) + `<path d="M-200,290 L2000,290" stroke="${P.beamS}" stroke-width="10"/>`;
  s += boards(-200, 2000, 300, 1480, 76, P.pine, P.pineS, P.grain, 11);
  s += rect(-200, 1060, 2200, 26, P.pineS, ik(2)) + rect(-200, 1440, 2200, 44, P.beamS, ik(2));
  s += plank(-200, 2000, 1484, 2200, 90, tone("#8a5a34", night), tone("#5e3a20", night), 5);
  // the rag rug
  s += `<ellipse cx="760" cy="1640" rx="420" ry="90" fill="${tone("#a84a4a", night)}" ${ik(2.4)}/>` + [0.8, 0.6, 0.4].map((u, i) => `<ellipse cx="760" cy="1640" rx="${n(420 * u)}" ry="${n(90 * u)}" fill="none" stroke="${tone(["#e8d8b0", "#4a6a9a", "#e8d8b0"][i], night)}" stroke-width="12"/>`).join("");
  // window + painted chest + lamp
  s += windowNiche(1000, 500, 280, 380, night, t);
  s += rect(960, 1240, 340, 220, tone("#3e6a96", night), ik(3)) + rect(960, 1225, 340, 22, tone("#2c4f74", night), ik(2)) + flower(1130, 1350, 22, tone("#d84a4a", night), tone("#f2c84a", night), tone("#5a8a4a", night)) + [[1010, 1300], [1250, 1300]].map(([fx, fy]) => flower(fx, fy, 10, tone("#f2e8d0", night), tone("#d84a4a", night), tone("#5a8a4a", night))).join("") + `<path d="M975,1260 L1285,1260 L1285,1445 L975,1445 Z" fill="none" stroke="${tone("#f2e8d0", night)}" stroke-width="4"/>`;
  const lamp = clamp(o.lamp || 0);
  s += `<path d="M1060,1225 L1060,1150" stroke="${tone("#6a4a2a", night)}" stroke-width="8"/><path d="M1020,1150 L1100,1150 L1086,1100 L1034,1100 Z" fill="${lamp > 0.1 ? "#ffd890" : tone("#e8d8b0", night)}" ${ik(2)}/><ellipse cx="1060" cy="1225" rx="30" ry="8" fill="${tone("#6a4a2a", night)}" ${ik(2)}/>`;
  s += `<rect x="1150" y="1185" width="50" height="40" rx="8" fill="${tone("#c84a3a", night)}" ${ik(2)}/><circle cx="1175" cy="1203" r="13" fill="${tone("#f4efe6", night)}" ${ik(1.4)}/><path d="M1175,1203 l0,-9 M1175,1203 l7,3" stroke="${INK}" stroke-width="2"/><circle cx="1158" cy="1182" r="7" fill="${tone("#d8b860", night)}" ${ik(1)}/><circle cx="1192" cy="1182" r="7" fill="${tone("#d8b860", night)}" ${ik(1)}/>`;
  // a small wooden cross above the bed, a sprig of dried flowers
  s += `<path d="M520,560 L520,720 M480,600 L560,600" stroke="${tone("#4a2d18", night)}" stroke-width="16" stroke-linecap="square"/><path d="M520,560 L520,720 M480,600 L560,600" stroke="${tone("#7a5030", night)}" stroke-width="10" stroke-linecap="square"/><path d="M540,620 q30,30 50,80 M545,630 q10,40 0,80" stroke="${tone("#8a7a4a", night)}" stroke-width="4" fill="none"/>` + [[588, 698], [546, 708], [572, 660]].map(([fx, fy]) => `<circle cx="${fx}" cy="${fy}" r="7" fill="${tone("#c8a0c0", night)}"/>`).join("");
  // the door (+ the star, + the paint)
  s += doorPanel(Dr.x, Dr.y, Dr.w, Dr.h, night, t, { paint: o.paint ?? 0, ajar: o.door || 0, star: 1, k: Dr.w / 760 });
  if (o.boxes) s += box(1120, 1500, 150, 120, night, 1) + box(1600, 1420, 170, 140, night, 2) + box(1640, 1300, 130, 110, night, 3);
  // the bed: carved headboard (heart), gingham quilt, pillow, footboard
  const bedTop = 1150, L = BEDLINEN(night), gid = uid("gq");
  s += gingham(gid, 0, 0, 0, 0, 34, L, 0);
  s += `<path d="M80,860 Q140,800 200,860 L200,1470 L80,1470 Z" fill="${tone("#a46a3a", night)}" ${ik(3)}/><path d="M140,930 C125,905 100,930 140,970 C180,930 155,905 140,930 Z" fill="${P.beamS}" ${ik(2)}/>` + flower(140, 1080, 14, tone("#d84a4a", night), tone("#f2c84a", night), tone("#5a8a4a", night));
  s += lacePillow(300, 1110, 120, 60, L, 21);
  s += rect(200, 1300, 680, 170, tone("#a46a3a", night), ik(3)) + [330, 540, 750].map((fx) => flower(fx, 1385, 18, tone("#d84a4a", night), tone("#f2c84a", night), tone("#5a8a4a", night))).join("");
  const br = Math.sin(t * 1.6) * 3;
  if (o.anni) s += `<g transform="translate(${ROOM.pillow.x},${ROOM.pillow.y - 6}) rotate(-78) scale(5.6)">${anniHead({ lying: 1, ...o.anni, t }, T(ANNI, night * 0.8))}</g>`;
  s += `<path d="M${o.anni ? 330 : 360},${n(bedTop - 10 + br)} Q560,${n(bedTop - 60 + br)} 860,${n(bedTop - 10)} L880,1310 L200,1310 L210,${n(bedTop + 20)} Q260,${n(bedTop - 20)} ${o.anni ? 330 : 360},${n(bedTop - 10 + br)} Z" fill="url(#${gid})" ${ik(3)}/>`;
  s += `<path d="M360,${n(bedTop + 30)} Q560,${n(bedTop - 10 + br)} 840,${n(bedTop + 40)}" stroke="#000" stroke-width="4" fill="none" opacity="0.18"/>`;
  s += `<path d="M840,1000 Q870,975 900,1000 L900,1470 L840,1470 Z" fill="${tone("#a46a3a", night)}" ${ik(3)}/>`;
  // light
  if (night > 0.4) s += moonbeam(1000, 520, 260, 340, 420, 1560, o.moon ?? 1);
  else s += `<g ${SCR}><path d="M1000,520 L1260,520 L760,1600 L300,1600 Z" fill="url(#dsun)" opacity="0.6"/></g>`;
  if (lamp > 0) s += lightBlobs(1060, 1140, [420, 260, 140], D.lamp, [0.08 * lamp, 0.1 * lamp, 0.14 * lamp], 33, 0.9);
  const gap = night > 0.5 ? (o.gap ?? 1) : 0;
  if (gap > 0) s += `<path d="M${Dr.x + 6},${Dr.y + Dr.h - 8} L${Dr.x + Dr.w - 6},${Dr.y + Dr.h - 8} L${Dr.x + Dr.w + 40},${Dr.y + Dr.h + 6} L${Dr.x - 40},${Dr.y + Dr.h + 6} Z" fill="#ffb050" opacity="${op(0.9 * gap)}"/>` + `<g ${SCR}>${lightBlobs(Dr.x + Dr.w / 2, Dr.y + Dr.h + 40, [300, 180, 90], "#ff9a40", [0.09 * gap, 0.12 * gap, 0.18 * gap], 71, 0.35)}${lightBlobs(Dr.x + Dr.w / 2, Dr.y + Dr.h - 40, [260, 140], "#ffb060", [0.05 * gap, 0.07 * gap], 73, 0.6)}</g>`;
  const faces = o.anni ? [camPt(cam, { x: ROOM.pillow.x, y: ROOM.pillow.y - 6, r: 75 })] : [];
  return { svg: frame(cam, s), faces };
}
// the bedroom door: frame, two panels, the carved star in the upper panel, the iron lock plate with the keyhole
function doorPanel(x, y, w, h, night, t, o = {}) {
  const k = o.k ?? 1, wood = tone("#9a6234", night), woodS = tone("#6e4220", night), woodL = tone("#c08450", night), grain = tone(D.grain, night);
  let s = rect(x - 30 * k, y - 34 * k, w + 60 * k, h + 34 * k, tone("#6e4220", night), ik(3)) + rect(x, y, w, h, wood, ik(2));
  const aj = clamp(o.ajar || 0);
  if (aj > 0) s += rect(x + w - aj * w * 0.3, y, aj * w * 0.3, h, "#05060c");
  s += boards(x + 8 * k, x + w - 8 * k - aj * w * 0.3, y + 6 * k, y + h, 190 * k, wood, woodS, grain, 41);
  const px0 = x + w * 0.12, pw = w * 0.76 - aj * w * 0.3, p1 = [y + h * 0.07, h * 0.4], p2 = [y + h * 0.55, h * 0.38];
  [p1, p2].forEach(([py, ph]) => { s += rect(px0, py, pw, ph, mix(wood, woodS, 0.2), ik(2)) + `<path d="M${n(px0)},${n(py + ph)} L${n(px0)},${n(py)} L${n(px0 + pw)},${n(py)}" stroke="${woodS}" stroke-width="${n(16 * k)}" fill="none" opacity="0.7"/><path d="M${n(px0 + pw)},${n(py)} L${n(px0 + pw)},${n(py + ph)} L${n(px0)},${n(py + ph)}" stroke="${woodL}" stroke-width="${n(12 * k)}" fill="none" opacity="0.6"/>`; });
  if (aj < 0.2 && o.star) {
    const sx = px0 + pw / 2, sy = p1[0] + p1[1] * 0.5, r = Math.min(pw, p1[1]) * 0.38, paint = clamp(o.paint || 0);
    s += carvedStar(sx, sy, r, wood, "#2a1408", woodL, 0);
    if (paint > 0) s += paintPatch(sx, sy, r * 1.35, paint, night, t);
  }
  const lx = x + w * 0.83 - aj * w * 0.3, ly = y + h * 0.5;
  s += rect(lx - 26 * k, ly - 70 * k, 52 * k, 150 * k, tone("#2a2a2e", night), ik(2)) + [[-16, -58], [16, -58], [-16, 68], [16, 68]].map(([dx, dy]) => `<circle cx="${n(lx + dx * k)}" cy="${n(ly + dy * k)}" r="${n(4 * k)}" fill="${tone("#5a5a60", night)}"/>`).join("");
  s += `<path d="M${n(lx)},${n(ly - 30 * k)} L${n(lx - 70 * k)},${n(ly - 24 * k)}" stroke="${INK}" stroke-width="${n(16 * k)}" stroke-linecap="round"/><path d="M${n(lx)},${n(ly - 30 * k)} L${n(lx - 70 * k)},${n(ly - 24 * k)}" stroke="${tone("#4a4a50", night)}" stroke-width="${n(11 * k)}" stroke-linecap="round"/><circle cx="${n(lx)}" cy="${n(ly - 30 * k)}" r="${n(12 * k)}" fill="${tone("#3a3a40", night)}" ${ik(1.4)}/>`;
  s += `<circle cx="${n(lx)}" cy="${n(ly + 22 * k)}" r="${n(8 * k)}" fill="#030305"/><path d="M${n(lx - 5 * k)},${n(ly + 24 * k)} L${n(lx - 7 * k)},${n(ly + 46 * k)} L${n(lx + 7 * k)},${n(ly + 46 * k)} L${n(lx + 5 * k)},${n(ly + 24 * k)} Z" fill="#030305"/>`;
  return s;
}
// pale blue-white paint brushed over the star in rows (paint 0..1 = rows done); the grooves still show a little
function paintPatch(x, y, r, paint, night, t) {
  const cols = 7, c = mix(tone(D.paint, night), "#3e4660", 0.5 * night), cS = tone(D.paintS, night), cw = 2 * r / cols, id = uid("pp");
  let s = "", clip = "";
  for (let i = 0; i < cols; i++) {
    const u = clamp(paint * cols - i); if (u <= 0) break;
    const up = i % 2 === 1, yt = y - r + jit(i * 3, cw * 0.3), yb = y + r + jit(i * 5, cw * 0.4), xx = x - r + (i + 0.5) * cw, y0 = up ? yb : yt, y1 = lerp(y0, up ? yt : yb, u);
    clip += `<rect x="${n(xx - cw * 0.65)}" y="${n(Math.min(y0, y1) - cw * 0.3)}" width="${n(cw * 1.3)}" height="${n(Math.abs(y1 - y0) + cw * 0.6)}"/>`;
    s += `<path d="M${n(xx)},${n(y0)} L${n(xx + jit(i, 3))},${n(y1)}" stroke="${c}" stroke-width="${n(cw * 1.2)}" stroke-linecap="round" opacity="0.95"/>`;
    s += [0.25, 0.5, 0.78].map((v, j) => `<path d="M${n(xx + (v - 0.5) * cw)},${n(y0 + 8)} L${n(xx + (v - 0.5) * cw + jit(i * 7 + j, 2))},${n(y1 - 8)}" stroke="${cS}" stroke-width="1.6" opacity="0.5"/>`).join("");
    if (hash(i * 13) > 0.4) { const ty = lerp(y0, y1, 0.3 + hash(i * 17) * 0.4); s += `<path d="M${n(xx - cw * 0.3)},${n(ty)} l${n(cw * 0.5)},${n(cw * 0.6)}" stroke="${tone("#9a6234", night)}" stroke-width="${n(cw * 0.18)}" opacity="0.45" stroke-linecap="round"/>`; }
    if (u >= 1 && hash(i * 19) > 0.35) { const dl = cw * (0.6 + hash(i * 23) * 1.4), y1 = yb; s += `<path d="M${n(xx + jit(i * 29, cw * 0.3))},${n(y1)} l0,${n(dl)}" stroke="${c}" stroke-width="${n(cw * 0.14)}" stroke-linecap="round"/><circle cx="${n(xx + jit(i * 29, cw * 0.3))}" cy="${n(y1 + dl)}" r="${n(cw * 0.12)}" fill="${c}"/>`; }
  }
  if (clip) s += `<clipPath id="${id}">${clip}</clipPath><path d="${starPath(x, y, r / 1.35)}" fill="none" stroke="${cS}" stroke-width="${n(r * 0.07)}" opacity="${op(0.38 * (1 - 0.6 * night))}" clip-path="url(#${id})"/><path d="${starPath(x, y, r / 1.35)}" fill="none" stroke="#fff" stroke-width="${n(r * 0.02)}" opacity="${op(0.4 * (1 - 0.85 * night))}" transform="translate(3,3)" clip-path="url(#${id})"/>`;
  return s;
}
// ---------------------------------------------------------------- CLOSE SET: the door (star, paint, keyhole)
export function door(t = 0, o = {}) {
  const night = clamp(o.night ?? 0), cam = o.cam || { x: 540, y: 960, z: 1 };
  const wood = tone("#9a6234", night), woodS = tone("#6e4220", night), woodL = tone("#c08450", night), grain = tone(D.grain, night);
  let s = full(tone(D.pine, night)) + boards(-300, 1400, -300, 2300, 80, tone(D.pine, night), tone(D.pineS, night), grain, 61);
  const shake = clamp(o.click || 0) * Math.sin(t * 90) * 3;
  let dd = rect(140, -200, 800, 2500, woodS, ik(4)) + boards(160, 920, -200, 2300, 190, wood, woodS, grain, 41);
  [[220, 180, 640, 760], [220, 1200, 640, 760]].forEach(([px, py, pw, ph]) => { dd += rect(px, py, pw, ph, mix(wood, woodS, 0.2), ik(3)) + `<path d="M${px},${py + ph} L${px},${py} L${px + pw},${py}" stroke="${woodS}" stroke-width="22" fill="none" opacity="0.7"/><path d="M${px + pw},${py} L${px + pw},${py + ph} L${px},${py + ph}" stroke="${woodL}" stroke-width="16" fill="none" opacity="0.6"/>`; });
  const sx = 540, sy = 560, r = 250, paint = clamp(o.paint || 0);
  if ((o.star ?? 1) > 0) dd += carvedStar(sx, sy, r, wood, "#2a1408", woodL, 0);
  if (paint > 0) dd += paintPatch(sx, sy, r * 1.35, paint, night, t);
  if ((o.look || 0) > 0) { const v = clamp(o.look), lx = lerp(150, 950, v); const cid = uid("lk"); dd += `<clipPath id="${cid}"><rect x="160" y="-200" width="760" height="2500"/></clipPath><g ${SCR} clip-path="url(#${cid})"><path d="M${n(lx - 120)},150 L${n(lx + 40)},150 L${n(lx + 160)},960 L${n(lx)},960 Z" fill="#fff2c8" opacity="0.28" filter="url(#dblur)"/></g><path d="${starPath(sx, sy, r)}" fill="none" stroke="#5a4a40" stroke-width="10" opacity="${op(0.35 * Math.sin(v * Math.PI))}"/>`; }
  // the lock plate, the keyhole
  const lx = 860, ly = 1150;
  dd += `<g transform="translate(${n(shake)},0)">` + `<path d="M${lx - 50},${ly - 160} L${lx + 50},${ly - 160} L${lx + 50},${ly + 170} L${lx - 50},${ly + 170} Z" fill="${tone("#2a2a2e", night)}" ${ik(3)}/>` + [[-34, -140], [34, -140], [-34, 150], [34, 150]].map(([dx, dy]) => `<circle cx="${lx + dx}" cy="${ly + dy}" r="8" fill="${tone("#5a5a60", night)}" ${ik(1)}/>`).join("") +
    `<path d="M${lx},${ly - 60} L${lx - 150},${ly - 48}" stroke="${INK}" stroke-width="34" stroke-linecap="round"/><path d="M${lx},${ly - 60} L${lx - 150},${ly - 48}" stroke="${tone("#4a4a50", night)}" stroke-width="24" stroke-linecap="round"/><circle cx="${lx}" cy="${ly - 60}" r="26" fill="${tone("#3a3a40", night)}" ${ik(2)}/>` +
    `<circle cx="${lx}" cy="${ly + 50}" r="17" fill="#020203"/><path d="M${lx - 10},${ly + 54} L${lx - 15},${ly + 100} L${lx + 15},${ly + 100} L${lx + 10},${ly + 54} Z" fill="#020203"/>` + `<path d="M${lx - 30},${ly - 150} L${lx - 30},${ly + 160}" stroke="${tone("#6a6a72", night)}" stroke-width="3" opacity="0.6"/></g>`;
  // the Drude comes through: dark hair-smoke curls out of the keyhole
  const sm = clamp(o.smoke || 0);
  if (sm > 0) {
    let sk = "";
    for (let i = 0; i < 3; i++) {
      const x0 = lx + jit(i, 6), y0 = ly + 60 + jit(i * 3, 10), reach = (180 + hash(i * 3) * 520) * sm, drop = (50 + hash(i * 7) * 240) * sm * sm;
      const x3 = x0 - reach * (0.4 + hash(i * 5) * 0.8) + Math.sin(t * 0.9 + i) * 20, y3 = y0 + drop, cl = (i % 2 ? 1 : -1) * (40 + hash(i) * 30);
      const dpath = `M${n(x0)},${n(y0)} C${n(x0 - reach * 0.35)},${n(y0 - 30 + Math.sin(t + i) * 12)} ${n(x3 + reach * 0.2)},${n(lerp(y0, y3, 0.35))} ${n(x3)},${n(y3)} q${n(cl)},${n(cl * 0.4)} ${n(cl * 0.2)},${n(Math.abs(cl))}`;
      const Lp = reach + drop; sk += `<path d="${dpath}" stroke="#14121a" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="${n(Lp * 0.3)} 9000" opacity="0.55" filter="url(#dblur2)"/>` + [[11, 0.45], [7, 0.75], [3.5, 1.2]].map(([w, f]) => `<path d="${dpath}" stroke="#0c0b12" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-dasharray="${n(Lp * f)} 9000" opacity="0.8"/>`).join("") + `<path d="${dpath}" stroke="#8a96b8" stroke-width="1.6" fill="none" stroke-dasharray="${n(Lp * 0.9)} 9000" opacity="0.5" transform="translate(-3,-3)"/>`;
    }
    dd += sk + `<circle cx="${n(lx + 4)}" cy="${n(ly + 48)}" r="5" fill="#e8b860"/><circle cx="${n(lx + 4)}" cy="${n(ly + 48)}" r="2" fill="#2a1a08"/>`;
  }
  // Anni's hand with the brush (painting)
  if ((o.brush || 0) > 0) {
    const col = Math.min(6, Math.floor(paint * 7)), u = clamp(paint * 7 - col), R = r * 1.35, bx = sx - R + (col + 0.5) * (2 * R / 7), yy = col % 2 ? lerp(sy + R, sy - R, u) : lerp(sy - R, sy + R, u), AC = T(ANNI, night);
    dd += `<g transform="translate(${n(bx)},${n(yy)}) rotate(-35)"><rect x="-9" y="-6" width="18" height="70" rx="3" fill="#bdbdb5" ${ik(2)}/><path d="M-12,-6 L-14,-40 Q0,-48 14,-40 L12,-6 Z" fill="${D.paint}" ${ik(2)}/><rect x="-7" y="64" width="14" height="130" rx="6" fill="#a86a32" ${ik(2)}/>` +
      `<path d="M-40,120 Q-46,90 -22,78 Q10,70 30,90 Q44,110 30,140 L60,320 L-30,320 L-40,150 Z" fill="${AC.skin}" ${ik(2.4)}/>` + [0, 1, 2].map((i) => `<path d="M${-22 + i * 16},86 q4,-24 12,-26" stroke="${INK}" stroke-width="2" fill="none"/>`).join("") + `<path d="M-46,260 L70,250 L130,1100 L-70,1100 Z" fill="${AC.cardi}" ${ik(2.4)}/>` + Array.from({ length: 6 }, (_, i) => `<path d="M${-40 + i * 20},265 l${n(-4 + i * 3)},120" stroke="${AC.cardiS}" stroke-width="3"/>`).join("") + `</g>`;
  }
  s += `<g transform="translate(0,0)">${dd}</g>`;
  if (night > 0.4) s += `<g ${SCR}><path d="M-200,-200 L700,-200 L1300,2300 L300,2300 Z" fill="url(#dbeam)" opacity="0.35"/></g>`;
  else s += `<g ${SCR}><path d="M-200,-200 L800,-200 L400,2300 L-200,2300 Z" fill="url(#dsun)" opacity="0.4"/></g>`;
  return { svg: frame(cam, s), faces: [], keyhole: camPt(cam, { x: lx, y: ly + 50 }), star: camPt(cam, { x: sx, y: sy, r }) };
}

// ---------------------------------------------------------------- OUTSIDE: sky, Alps, meadow
function alps(t, warm = 0) {
  let s = `<linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6ea6dc"/><stop offset="0.6" stop-color="#bcd8ee"/><stop offset="1" stop-color="${mix("#eef4f0", "#ffe6b8", warm)}"/></linearGradient>`;
  s = `<defs>${s}</defs>` + `<rect x="-300" y="-300" width="1700" height="1400" fill="url(#dsky)"/>`;
  s += [[180, 260, 120], [760, 190, 150], [520, 340, 90]].map(([cx, cy, r], i) => { const dx = (t * 6 + i * 40) % 60; return cut(cx + dx, cy, r, r * 0.38, 90 + i, "#ffffff", `opacity="0.92"`) + cut(cx + dx + r * 0.5, cy - r * 0.15, r * 0.6, r * 0.32, 95 + i, "#ffffff") + cut(cx + dx - r * 0.2, cy + r * 0.12, r * 0.9, r * 0.18, 99 + i, "#dfe8f2"); }).join("");
  const ridge = (pts, col, snow) => { let r = `<path d="M-300,1200 ${pts.map(([x, y]) => `L${x},${y}`).join(" ")} L1400,1200 Z" fill="${col}"/>`; if (snow) pts.forEach(([x, y], i) => { if (i % 2 === 1) r += `<path d="M${x},${y} l-${n(46 + hash(i) * 20)},${n(70 + hash(i * 3) * 30)} l22,-14 l18,20 l20,-26 l20,22 l${n(18 + hash(i) * 10)},-${n(60 + hash(i * 5) * 20)} Z" fill="#f4f8fc"/>`; }); return r; };
  s += ridge([[-300, 760], [-120, 640], [40, 720], [220, 540], [360, 680], [520, 600], [640, 700], [820, 520], [960, 660], [1120, 580], [1400, 700]], "#8aa2c4", true);
  s += ridge([[-300, 860], [-60, 800], [160, 860], [380, 770], [600, 860], [820, 790], [1060, 850], [1400, 800]], "#6f8ab0", false);
  s += `<path d="M-300,980 Q200,880 600,950 Q900,1000 1400,920 L1400,1600 L-300,1600 Z" fill="#7aa860"/>`;
  s += Array.from({ length: 26 }, (_, i) => { const x = -200 + i * 62 + jit(i, 20), y = 930 + jit(i * 3, 20) + Math.abs(x - 500) * 0.02; return `<path d="M${n(x)},${n(y - 60)} L${n(x - 18)},${n(y)} L${n(x + 18)},${n(y)} Z" fill="#3e6a48"/>`; }).join("");
  return s;
}
function meadow(y0, t, seed = 1) {
  let s = `<path d="M-300,${y0} Q540,${y0 - 40} 1400,${y0} L1400,2400 L-300,2400 Z" fill="#82b05a"/>`;
  s += Array.from({ length: 90 }, (_, i) => { const x = -200 + hash(seed + i * 3.1) * 1500, y = y0 + 30 + hash(seed + i * 5.7) * 900, c = ["#f4f0e0", "#f2c84a", "#d86a8a", "#9a7ad8"][i % 4]; return `<path d="M${n(x)},${n(y)} q${n(Math.sin(t + i) * 3)},-18 ${n(Math.sin(t + i) * 4)},-30" stroke="#5a8a3a" stroke-width="3" fill="none"/><circle cx="${n(x + Math.sin(t + i) * 4)}" cy="${n(y - 30)}" r="${n(5 + hash(i) * 4)}" fill="${c}"/>`; }).join("");
  return s;
}
// the old farmhouse (white ground floor, wooden upper floor, balcony with geraniums, wide low roof)
function farmhouseHouse(x, y, k, t) {
  let s = `<g transform="translate(${n(x)},${n(y)}) scale(${k})">`;
  s += `<path d="M-420,-380 L0,-620 L420,-380 Z" fill="#8a5a34" ${ik(3)}/>` + boards(-380, 380, -560, -380, 46, "#9a6234", "#6e4220", D.grain, 71).replace(/<rect/g, `<rect clip-path="url(#gable)"`).replace(/<path d="M/g, `<path clip-path="url(#gable)" d="M`);
  s = s.replace(`<g transform`, `<defs><clipPath id="gable"><path d="M-400,-380 L0,-600 L400,-380 Z"/></clipPath></defs><g transform`);
  s += rect(-380, -380, 760, 230, "#8a5530", ik(3)) + boards(-380, 380, -380, -150, 40, "#9a6234", "#6e4220", D.grain, 73);
  s += [-250, -90, 90, 250].map((wx) => rect(wx - 42, -330, 84, 110, "#2a3a4a", ik(2.4)) + `<path d="M${wx},-330 L${wx},-220 M${wx - 42},-275 L${wx + 42},-275" stroke="#f2ead8" stroke-width="7"/>` + rect(wx - 74, -334, 30, 118, D.shutter, ik(2)) + rect(wx + 44, -334, 30, 118, D.shutter, ik(2))).join("");
  // the balcony: carved balusters + red geraniums spilling over
  s += rect(-430, -200, 860, 16, "#6e4220", ik(2)) + rect(-430, -130, 860, 12, "#6e4220", ik(2));
  s += Array.from({ length: 34 }, (_, i) => { const bx = -420 + i * 25.5; return `<path d="M${n(bx)},-184 Q${n(bx + 8)},-160 ${n(bx)},-130 L${n(bx + 16)},-130 Q${n(bx + 8)},-160 ${n(bx + 16)},-184 Z" fill="#9a6234" ${ik(1)}/>`; }).join("");
  s += Array.from({ length: 30 }, (_, i) => { const fx = -420 + i * 29 + jit(i, 8), fy = -206 + jit(i * 3, 8); return cut(fx, fy, 20, 14, 200 + i, "#4a7a40", ik(1)) + cut(fx + 4, fy - 8, 10, 10, 300 + i, ["#e03a3a", "#f05a6a", "#d02a3a"][i % 3], ik(0.8)) + `<path d="M${n(fx)},${n(fy + 10)} q${n(jit(i, 6))},${n(30 + hash(i) * 30)} ${n(jit(i * 2, 10))},${n(50 + hash(i * 5) * 40)}" stroke="#4a7a40" stroke-width="5" fill="none"/>` + (i % 2 ? cut(fx + jit(i * 2, 10), fy + 50 + hash(i * 5) * 40, 8, 8, 400 + i, "#e03a3a", ik(0.6)) : ""); }).join("");
  // ground floor: white plaster, small windows with shutters + flower boxes, the arched front door, a painted garland
  s += rect(-380, -118, 760, 340, "#f2ece0", ik(3)) + Array.from({ length: 14 }, (_, i) => cut(-340 + hash(i * 7) * 680, -90 + hash(i * 11) * 290, 20 + hash(i) * 20, 8, 500 + i, "#e0d8c8", `opacity="0.7"`)).join("");
  s += [-260, -130, 150, 280].map((wx) => rect(wx - 34, -60, 68, 90, "#2a3a4a", ik(2.4)) + `<path d="M${wx},-60 L${wx},30 M${wx - 34},-15 L${wx + 34},-15" stroke="#f2ead8" stroke-width="6"/>` + rect(wx - 62, -64, 26, 98, D.shutter, ik(2)) + rect(wx + 36, -64, 26, 98, D.shutter, ik(2)) + rect(wx - 42, 30, 84, 20, "#8a5a34", ik(1.6)) + [-24, 0, 24].map((dx, j) => cut(wx + dx, 24, 13, 10, 600 + wx + j, "#e03a3a", ik(0.8))).join("")).join("");
  s += `<path d="M-60,222 L-60,40 Q0,-10 60,40 L60,222 Z" fill="#7a4a26" ${ik(3)}/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M-60,${60 + i * 30} L0,${40 + i * 30} L60,${60 + i * 30}" stroke="#5a3418" stroke-width="5" fill="none"/>`).join("") + `<circle cx="38" cy="140" r="7" fill="#2a2a2e"/>`;
  s += `<path d="M-80,28 Q0,-36 80,28" stroke="#4a7a40" stroke-width="10" fill="none"/>` + [-60, -30, 0, 30, 60].map((dx, i) => flower(dx, 18 - Math.cos(dx / 80) * 30 + 18, 8, ["#d84a4a", "#3e6a96", "#f2c84a"][i % 3])).join("");
  s += `<path d="M-200,170 L-100,170 L-100,180 L-200,180 Z M-190,180 l0,40 M-110,180 l0,40" stroke="#5a3418" stroke-width="10" fill="#8a5a34"/>`;   // the bench
  s += `<path d="M-460,-370 L0,-640 L460,-370" stroke="#4a2d18" stroke-width="34" fill="none" stroke-linejoin="round"/><path d="M-460,-370 L0,-640 L460,-370" stroke="#6e4220" stroke-width="22" fill="none" stroke-linejoin="round"/>`;
  s += Array.from({ length: 16 }, (_, i) => `<path d="M${-440 + i * 58},${-376 + Math.abs(-440 + i * 58) * 0} l0,26" stroke="#4a2d18" stroke-width="10"/>`).join("");
  return s + `</g>`;
}
export function farmhouse(t = 0, o = {}) {
  const cam = o.cam || { x: 540, y: 960, z: 1 };
  let s = alps(t, o.glow || 0);
  s += farmhouseHouse(540, 1180, 0.86, t);
  s += meadow(1360, t, 5);
  s += `<path d="M420,1360 Q480,1600 300,2400 L760,2400 Q620,1600 660,1360 Z" fill="#c8b898"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${n(380 + hash(i * 3) * 340 + (hash(i * 5) - 0.5) * (i * 6))}" cy="${n(1380 + i * 25)}" r="${n(3 + hash(i) * 4)}" fill="#a8987a"/>`).join("");
  // the car with the tailgate up, boxes
  s += `<g transform="translate(850,1520)"><path d="M-170,0 L-170,-90 Q-150,-150 -60,-160 L120,-160 L170,-90 L180,0 Z" fill="#4a7a6a" ${ik(3)}/><path d="M-130,-96 L-110,-140 L-30,-146 L-30,-96 Z M-10,-96 L-10,-146 L100,-146 L140,-96 Z" fill="#a8c8d8" ${ik(2)}/><circle cx="-100" cy="0" r="38" fill="#1a1a20" ${ik(2)}/><circle cx="-100" cy="0" r="16" fill="#9a9aa0"/><circle cx="110" cy="0" r="38" fill="#1a1a20" ${ik(2)}/><circle cx="110" cy="0" r="16" fill="#9a9aa0"/><path d="M-170,-60 L180,-60" stroke="#3a5a4a" stroke-width="6"/></g>`;
  s += box(600, 1540, 120, 96, 0, 1) + box(630, 1450, 90, 80, 0, 2) + box(1000, 1560, 110, 90, 0, 3);
  let faces = [];
  if (o.oma) { const r = oma(540 + (o.oma.dx || 0), 1386, 2.2, { ...o.oma }); s += r.svg; faces.push(camPt(cam, r.face)); }
  if (o.anni) { const r = anni(o.anni.x ?? 330, o.anni.y ?? 1840, o.anni.k ?? 6.6, { pillow: 1, ...o.anni, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  s += `<g ${SCR}>${lightBlobs(900, 300, [600, 380], "#fff0c0", [0.08, 0.1], 7)}</g>`;
  return { svg: frame(cam, s), faces };
}

// ---------------------------------------------------------------- OUTSIDE: Frau Brandl's garden gate
export function gate(t = 0, o = {}) {
  const cam = o.cam || { x: 540, y: 960, z: 1 };
  let s = alps(t, 0.5);
  // her house wall behind: pink plaster, green shutters, a window with lace, a bench, a cat-shaped wooden stand? no: a woodpile
  s += rect(-300, 520, 1700, 820, "#f2d8c8", ik(3)) + Array.from({ length: 10 }, (_, i) => cut(-200 + hash(i * 7) * 1400, 600 + hash(i * 11) * 600, 30, 10, 700 + i, "#e6c6b4", `opacity="0.8"`)).join("");
  s += `<path d="M-320,520 L1400,520 L1400,470 L-320,470 Z" fill="#6e4220" ${ik(3)}/>`;
  s += windowNiche(140, 700, 220, 260, 0, t) + windowNiche(760, 700, 220, 260, 0, t, { flowers: 0 });
  s += [140, 760].map((wx) => rect(wx - 100, 680, 70, 300, D.shutter, ik(2)) + rect(wx + 250, 680, 70, 300, D.shutter, ik(2)) + Array.from({ length: 6 }, (_, i) => `<path d="M${wx - 96},${710 + i * 44} l62,0 M${wx + 254},${710 + i * 44} l62,0" stroke="${D.shutterS}" stroke-width="5"/>`).join("")).join("");
  s += Array.from({ length: 9 }, (_, i) => `<circle cx="${980 + (i % 3) * 52}" cy="${1250 - Math.floor(i / 3) * 46}" r="26" fill="#a8783e" ${ik(2)}/><circle cx="${980 + (i % 3) * 52}" cy="${1250 - Math.floor(i / 3) * 46}" r="14" fill="none" stroke="#7a4a20" stroke-width="3"/>`).join("");
  // flowers in her garden: hollyhocks + sunflowers behind the fence
  s += `<path d="M-300,1340 L1400,1340 L1400,1520 L-300,1520 Z" fill="#6a9a4a"/>`;
  s += [[60, 1000], [200, 1060], [900, 980], [1020, 1050]].map(([hx, hy], i) => `<path d="M${hx},1400 L${hx},${hy}" stroke="#4a7a3a" stroke-width="8"/>` + Array.from({ length: 6 }, (_, j) => cut(hx + jit(i * 9 + j, 12), hy + j * 52, 22, 20, 800 + i * 9 + j, ["#e86a9a", "#f2f0e8", "#c83a6a", "#f0a0c0"][i], ik(1.2))).join("")).join("");
  s += [[330, 1080], [760, 1040]].map(([sx, sy], i) => `<path d="M${sx},1420 Q${sx + 10},${sy + 160} ${sx},${sy}" stroke="#4a7a3a" stroke-width="10" fill="none"/>` + cut(sx - 30, sy + 140, 34, 16, 900 + i, "#4a7a3a", ik(1)) + Array.from({ length: 14 }, (_, j) => { const a = j / 14 * TAU + Math.sin(t * 0.6) * 0.04; return `<ellipse cx="${n(sx + Math.cos(a) * 44)}" cy="${n(sy + Math.sin(a) * 44)}" rx="26" ry="10" transform="rotate(${n(a * 180 / Math.PI)} ${n(sx + Math.cos(a) * 44)} ${n(sy + Math.sin(a) * 44)})" fill="#f2c02a" ${ik(1.2)}/>`; }).join("") + `<circle cx="${sx}" cy="${sy}" r="32" fill="#5a3418" ${ik(1.4)}/>` + Array.from({ length: 12 }, (_, j) => `<circle cx="${n(sx + jit(j * 3 + i, 22))}" cy="${n(sy + jit(j * 5 + i, 22))}" r="3" fill="#3a2010"/>`).join("")).join("");
  // the picket fence + the open gate
  const pk = (x0, x1, y) => Array.from({ length: Math.round((x1 - x0) / 54) }, (_, i) => { const px = x0 + i * 54; return `<path d="M${px},${y} L${px},${y - 220} L${px + 19},${y - 250} L${px + 38},${y - 220} L${px + 38},${y} Z" fill="#e8dcc0" ${ik(2)}/><path d="M${px + 30},${y - 210} L${px + 30},${y - 10}" stroke="#c8b898" stroke-width="5"/>`; }).join("");
  s += rect(-300, 1260, 640, 18, "#c8b898", ik(2)) + rect(740, 1260, 700, 18, "#c8b898", ik(2)) + rect(-300, 1380, 640, 18, "#c8b898", ik(2)) + rect(740, 1260 + 120, 700, 18, "#c8b898", ik(2));
  s += pk(-300, 340, 1460) + pk(746, 1400, 1460);
  s += `<path d="M340,1460 L340,1200 M740,1460 L740,1200" stroke="${INK}" stroke-width="24"/><path d="M340,1460 L340,1200 M740,1460 L740,1200" stroke="#8a5a34" stroke-width="18"/>`;
  s += `<g transform="translate(740,1460) skewY(-8) scale(-0.45,1)">${pk(0, 380, 0)}${rect(0, -200, 380, 16, "#c8b898", ik(2))}${rect(0, -80, 380, 16, "#c8b898", ik(2))}</g>`;
  s += `<path d="M330,1460 L750,1460 L900,2400 L180,2400 Z" fill="#cbb994"/>` + Array.from({ length: 60 }, (_, i) => `<circle cx="${n(260 + hash(i * 3) * 560)}" cy="${n(1480 + hash(i * 7) * 900)}" r="${n(3 + hash(i) * 5)}" fill="${["#a8987a", "#e0d4b8", "#8a7a5a"][i % 3]}"/>`).join("");
  s += `<path d="M-300,1520 L330,1460 L180,2400 L-300,2400 Z M750,1460 L1400,1520 L1400,2400 L900,2400 Z" fill="#82b05a"/>` + meadow(1520, t, 9).replace(/^<path[^>]*>/, "");
  let faces = [];
  if (o.brandl) { const r = brandl(o.brandl.x ?? 540, o.brandl.y ?? 1560, o.brandl.k ?? 5.4, { cake: 1, ...o.brandl, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  if (o.anni) { const r = anni(o.anni.x ?? 930, o.anni.y ?? 1900, o.anni.k ?? 6.4, { dir: -1, ...o.anni, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  s += `<g ${SCR}>${lightBlobs(200, 400, [700, 420], "#ffe0a0", [0.08, 0.1], 17)}</g>`;
  return { svg: frame(cam, s), faces };
}

// ---------------------------------------------------------------- INSIDE: the Stube at breakfast
export function kitchen(t = 0, o = {}) {
  const cam = o.cam || { x: 540, y: 1000, z: 1 };
  let s = full(D.beamS) + boards(-300, 1400, -300, 300, 90, "#b88050", D.pineS, D.grain, 81) + rect(-300, 260, 1700, 56, D.beam, ik(3));
  s += rect(-300, 316, 1700, 560, D.plaster) + boards(-300, 1400, 876, 1500, 70, D.pine, D.pineS, D.grain, 83) + rect(-300, 862, 1700, 22, D.pineS, ik(2));
  s += plank(-300, 1400, 1500, 2400, 96, "#8a5a34", "#5e3a20", 9);
  // window, morning
  s += windowNiche(420, 420, 300, 330, 0, t);
  s += `<g ${SCR}><path d="M420,420 L720,420 L980,1500 L520,1500 Z" fill="url(#dsun)" opacity="0.7"/></g>`;
  // the Herrgottswinkel: a corner shelf with the crucifix, dried flowers, a little candle (top right)
  s += `<path d="M880,600 L1080,600 L1060,622 L900,622 Z" fill="#7a5030" ${ik(2)}/><path d="M980,360 L980,590 M930,420 L1030,420" stroke="#4a2d18" stroke-width="22" stroke-linecap="square"/><path d="M980,360 L980,590 M930,420 L1030,420" stroke="#8a5a34" stroke-width="14" stroke-linecap="square"/><path d="M972,436 q8,40 0,90 q12,-40 16,-90 Z" fill="#e6d0b0" ${ik(1)}/><circle cx="980" cy="430" r="9" fill="#e6d0b0" ${ik(1)}/>`;
  s += [[915, 560], [1045, 560]].map(([fx, fy], i) => `<path d="M${fx},600 Q${fx + (i ? 20 : -20)},${fy - 60} ${fx + (i ? 30 : -30)},${fy - 110}" stroke="#8a7a4a" stroke-width="4" fill="none"/>` + [0, 1, 2, 3].map((j) => `<circle cx="${fx + (i ? 1 : -1) * (6 + j * 7)}" cy="${fy - 30 - j * 22}" r="7" fill="${["#c8a0c0", "#e8c060", "#d88080", "#b0a0d8"][j]}"/>`).join("")).join("");
  s += `<rect x="1030" y="566" width="14" height="34" fill="#f2ead8" ${ik(1)}/><path d="M1037,566 q-6,-10 0,-20 q6,10 0,20 Z" fill="#ffc46a"/>` + lightBlobs(1037, 556, [60, 30], D.lamp, [0.15, 0.2], 3);
  // the green tiled stove with its bench (left)
  s += rect(-120, 640, 380, 860, "#4f8a6a", ik(3));
  for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const tx = -110 + c * 92, ty = 650 + r * 92; s += `<rect x="${tx}" y="${ty}" width="86" height="86" rx="6" fill="${mix("#5f9a7a", "#3e7a5a", hash(r * 7 + c))}" ${ik(1.4)}/><path d="M${tx + 12},${ty + 43} q31,-30 62,0 q-31,30 -62,0 Z" fill="none" stroke="#a8d4b8" stroke-width="2.4" opacity="0.7"/><path d="M${tx + 6},${ty + 10} l20,0" stroke="#d8f0e0" stroke-width="3" opacity="0.6"/>`; }
  s += rect(-130, 620, 400, 30, "#3e6a54", ik(2)) + rect(-160, 1300, 460, 40, "#7a5030", ik(2));
  // the corner bench (right) with red checked cushions
  s += rect(780, 1100, 700, 50, "#8a5a34", ik(2)) + rect(780, 1150, 700, 350, "#9a6234", ik(2)) + Array.from({ length: 7 }, (_, i) => `<path d="M${800 + i * 100},1170 l0,320" stroke="#6e4220" stroke-width="4"/>`).join("");
  const gid = uid("gq"); s += gingham(gid, 0, 0, 0, 0, 22, BEDLINEN(0), 0) + `<rect x="790" y="1060" width="680" height="50" rx="20" fill="url(#${gid})" ${ik(2)}/>`;
  let faces = [];
  if (o.oma) { const r = oma(o.oma.x ?? 300, o.oma.y ?? 1640, o.oma.k ?? 5.2, { dir: 1, ...o.oma, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  if (o.anni) { const r = anni(o.anni.x ?? 820, o.anni.y ?? 1640, o.anni.k ?? 5.6, { dir: -1, ...o.anni, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  // the table (blue checked cloth), breakfast
  const gb = uid("gb"); s += `<defs><pattern id="${gb}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f4f0e6"/><rect width="20" height="40" fill="#3f6c9c" opacity="0.5"/><rect width="40" height="20" fill="#3f6c9c" opacity="0.5"/></pattern></defs>`;
  s += `<path d="M120,1260 L960,1260 L1040,1400 L40,1400 Z" fill="url(#${gb})" ${ik(3)}/><path d="M40,1400 L1040,1400 L1040,1560 L40,1560 Z" fill="url(#${gb})" ${ik(3)}/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${60 + i * 100},1400 q20,80 -6,160" stroke="#2c5078" stroke-width="3" fill="none" opacity="0.4"/>`).join("") + rect(60, 1560, 40, 400, "#6e4220", ik(2)) + rect(980, 1560, 40, 400, "#6e4220", ik(2));
  s += `<path d="M260,1300 Q330,1240 400,1300 Q330,1330 260,1300 Z" fill="#c88a42" ${ik(2)}/>` + [0, 1, 2].map((i) => `<path d="M${290 + i * 30},1290 l14,-16" stroke="#8a5a20" stroke-width="3"/>`).join("");
  s += `<path d="M470,1250 q-30,-50 20,-60 q30,-6 40,30 q10,-36 40,-30 q50,10 20,60 q-30,30 -60,8 q-30,22 -60,-8 Z" fill="none" stroke="#a8642a" stroke-width="16" stroke-linecap="round"/>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${480 + hash(i) * 120}" cy="${1200 + hash(i * 3) * 50}" r="3" fill="#f4f0e6"/>`).join("");
  s += `<path d="M640,1180 L700,1180 L706,1290 L634,1290 Z" fill="#f2b84a" opacity="0.9" ${ik(2)}/><rect x="632" y="1166" width="76" height="20" rx="4" fill="#e8dcc0" ${ik(2)}/><path d="M690,1150 L700,1236" stroke="#a86a32" stroke-width="8"/><path d="M646,1200 l0,60" stroke="#fff6d0" stroke-width="5" opacity="0.6"/>`;
  const st = clamp(o.steam ?? 1);
  s += (o.oma?.cup ? [940] : [180, 940]).map((cx, i) => `<path d="M${cx - 34},1290 L${cx + 34},1290 L${cx + 28},1350 Q${cx},1360 ${cx - 28},1350 Z" fill="#f1ece2" ${ik(2)}/><path d="M${cx - 32},1302 L${cx + 32},1302" stroke="${D.check}" stroke-width="5"/>` + [0, 1].map((j) => `<path d="M${cx - 10 + j * 18},1280 q${n(10 * Math.sin(t * 1.3 + j + i))},-30 0,-60 q${n(-10 * Math.sin(t * 1.3 + j + i))},-30 0,-60" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity="${op(0.4 * st)}"/>`).join("")).join("");
  s += `<g ${SCR}>${lightBlobs(570, 1100, [520, 320], "#fff0c8", [0.07, 0.08], 41)}</g>`;
  return { svg: frame(cam, s), faces };
}

// ---------------------------------------------------------------- INSERT: Grandma's hand settles over Anni's hand on the breakfast cloth
// cover 0..1 (0 = Grandma's hand above, out of frame; 1 = resting on Anni's), t for the breath of the light
export function handsInsert(t = 0, o = {}) {
  const cv = clamp(o.cover ?? 1), cam = { x: 540, y: 960, z: 1 + cv * 0.06 }, AC = ANNI, OC = OMA;
  const gb = uid("gb");
  let s = `<defs><pattern id="${gb}" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)"><rect width="120" height="120" fill="#f4f0e6"/><rect width="60" height="120" fill="#3f6c9c" opacity="0.5"/><rect width="120" height="60" fill="#3f6c9c" opacity="0.5"/></pattern></defs>` + full("#f4f0e6") + `<rect x="-300" y="-300" width="1700" height="2600" fill="url(#${gb})"/>`;
  s += Array.from({ length: 7 }, (_, i) => `<path d="M${-100 + i * 200},-100 q${n(jit(i, 60))},1000 ${n(jit(i * 3, 80))},2200" stroke="#2c5078" stroke-width="5" fill="none" opacity="0.18"/>`).join("");
  // the bread board edge and a cup at the top, out of focus
  s += `<g filter="url(#dblur)" opacity="0.85"><path d="M-60,140 L520,90 L560,300 L-60,360 Z" fill="#b07a44"/><ellipse cx="840" cy="230" rx="120" ry="46" fill="#f1ece2"/><path d="M720,230 L740,400 Q840,440 940,400 L960,230 Z" fill="#f1ece2"/><path d="M724,280 L956,280" stroke="${D.check}" stroke-width="14"/></g>`;
  // Anni's small hand flat on the cloth, a yellow cardigan cuff from the bottom right
  const ah = (x, y) => `<g transform="translate(${x},${y}) rotate(-28) scale(9)">` + `<path d="M-9,140 L-7,8 Q-8,0 0,-1 Q8,0 7,8 L9,140 Z" fill="${AC.cardi}" ${ik(0.5)}/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${n(-6.4 + i * 3.1)},${n(8 + (i % 4 ? 0 : 1))} l${n(-0.4 + i * 0.2)},-1.6" stroke="${AC.cardiS}" stroke-width="0.5"/>`).join("") +
    `<path d="M-6,-1 Q-7.4,-9 -6.6,-15 Q-6,-17.6 -4.6,-15 L-4.2,-11 Q-3,-21 -1.4,-21 Q0.2,-21 0,-12 Q1.2,-22 3,-21.6 Q4.6,-21 3.6,-11.4 Q5.6,-18 7,-16.6 Q8,-15 6.6,-9 Q9.6,-12 10.6,-10.4 Q11,-8.6 7.4,-4 Q6,0 2,0.4 Q-3,1 -6,-1 Z" fill="${AC.skin}" ${ik(0.45)}/>` +
    `<path d="M-4.2,-11 l0.2,5 M0,-12 l0,6 M3.6,-11.4 l-0.4,5.6" stroke="${AC.skinS}" stroke-width="0.4" fill="none"/>` + [[-5.6, -15.6], [-1.4, -20], [2.6, -20.4], [6.4, -15.8]].map(([nx, ny]) => `<ellipse cx="${nx}" cy="${ny}" rx="0.7" ry="0.9" fill="#fbe8dc"/>`).join("") + `</g>`;
  s += `<ellipse cx="560" cy="1130" rx="220" ry="70" fill="#000" opacity="0.12" filter="url(#dblur)"/>` + ah(600, 1240);
  // Grandma's old hand comes down over it from the top left: green Janker sleeve with the red trim, veins, a thin gold ring
  const ec = cv * cv * (3 - 2 * cv), off = 1 - ec, ox = -260 * off, oy = -900 * off;
  s += `<ellipse cx="${n(540 + ox * 0.4)}" cy="${n(1080 + oy * 0.2)}" rx="${n(150 + off * 120)}" ry="${n(60 + off * 30)}" fill="#000" opacity="${op(0.22 * ec)}" filter="url(#dblur)"/>`;
  s += `<g transform="translate(${n(458 + ox)},${n(1123 + oy)}) rotate(135) scale(10.5)">` +
    `<path d="M-10,140 L-8,10 Q-9,1 0,0 Q9,1 8,10 L10,140 Z" fill="${OC.jank}" ${ik(0.5)}/><path d="M-8.4,12 Q0,9 8.4,12" stroke="${OC.trim}" stroke-width="1.4" fill="none"/><path d="M-8.6,15 Q0,12 8.6,15" stroke="${OC.jankS}" stroke-width="0.7" fill="none"/>` +
    `<path d="M-6.8,1 Q-8.4,-8 -7.6,-15 Q-7,-18.4 -5.2,-15.6 L-4.8,-12 Q-3.6,-23 -1.6,-23 Q0.4,-23 0.2,-13 Q1.4,-24 3.4,-23.6 Q5.4,-23 4.2,-12.6 Q6.4,-19.6 8,-18 Q9.2,-16.4 7.6,-10 Q11,-13 12.2,-11.2 Q12.6,-9.2 8.4,-4.2 Q6.8,0.6 2.4,1.2 Q-3.6,1.8 -6.8,1 Z" fill="${OC.skin}" ${ik(0.45)}/>` +
    `<path d="M-2,-4 q1,-4 -0.4,-8 M2,-4 q0.8,-4 1.6,-7.6 M-4.6,-3 q-0.6,-3 -0.2,-6" stroke="#9aa0c8" stroke-width="0.45" fill="none" opacity="0.7"/>` +
    [[-4.8, -12], [-1.4, -14.6], [2.6, -14.4], [6.4, -11]].map(([kx, ky]) => `<path d="M${kx - 1},${ky} q1,-0.8 2,0 M${kx - 0.8},${ky + 1.2} q0.8,-0.5 1.6,0" stroke="${OC.skinS}" stroke-width="0.35" fill="none"/>`).join("") +
    `<path d="M-0.6,-16.4 L2.2,-16.6" stroke="#d8b860" stroke-width="1.1" stroke-linecap="round"/>` + [[-6.2, -15.4], [-1.6, -21.8], [3, -22.2], [7.2, -16.4]].map(([nx, ny]) => `<ellipse cx="${nx}" cy="${ny}" rx="0.8" ry="1" fill="#f6e4d6"/>`).join("") + `</g>`;
  s += `<g ${SCR}>${lightBlobs(620, 900, [520, 360], "#fff0c8", [0.07, 0.09], 61)}</g>`;
  return { svg: frame(cam, s), faces: [] };
}
// ---------------------------------------------------------------- INSIDE: the hall and the front door
export function frontDoor(t = 0, o = {}) {
  const cam = o.cam || { x: 540, y: 1000, z: 1 }, kn = clamp(o.knock || 0), open = clamp(o.open || 0);
  const shake = kn * Math.sin(t * 70) * 4;
  let s = full(D.plaster) + Array.from({ length: 16 }, (_, i) => cut(-200 + hash(i * 7) * 1500, hash(i * 11) * 1800, 40, 12, 1000 + i, D.plasterS, `opacity="0.45"`)).join("");
  s += boards(-300, 1400, 1220, 1700, 70, D.pine, D.pineS, D.grain, 91) + rect(-300, 1200, 1700, 24, D.pineS, ik(2));
  s += plank(-300, 1400, 1700, 2400, 96, "#7a4e2c", "#5e3a20", 13);
  s += rect(-300, -300, 1700, 140, D.beam, ik(3));
  // the doorway, outside (bright morning) behind the door
  const dx0 = 290, dx1 = 790, dy0 = 520, dy1 = 1700;
  s += rect(dx0 - 50, dy0 - 50, dx1 - dx0 + 100, dy1 - dy0 + 50, "#6e4220", ik(3));
  const idD = uid("dw"); s += `<clipPath id="${idD}"><rect x="${dx0}" y="${dy0}" width="${dx1 - dx0}" height="${dy1 - dy0}"/></clipPath><g clip-path="url(#${idD})">${rect(dx0, dy0, dx1 - dx0, dy1 - dy0, "#fff6dc")}<g transform="translate(${dx0 - 80},${dy0 - 360}) scale(0.62)">${alps(t, 0.6)}${meadow(1500, t, 3)}</g>`;
  let faces = [];
  if (o.brandl && open > 0.05) { const r = brandl(o.brandl.x ?? 540, o.brandl.y ?? 1800, o.brandl.k ?? 6.4, { cake: 1, ...o.brandl, t }); s += r.svg; faces.push(camPt(cam, r.face)); }
  s += `</g>`;
  // the door: diagonal boards, small barred window, iron fittings; swings in to the left (hinge at dx0)
  const w = (dx1 - dx0) * (1 - open * 0.82), sk = open * 40;
  let dd = `<path d="M${dx0},${dy0} L${dx0 + w},${dy0 - sk} L${dx0 + w},${dy1 + sk} L${dx0},${dy1} Z" fill="#8a5a30" ${ik(3)}/>`;
  const idd = uid("dd"); dd = `<clipPath id="${idd}"><path d="M${dx0},${dy0} L${dx0 + w},${dy0 - sk} L${dx0 + w},${dy1 + sk} L${dx0},${dy1} Z"/></clipPath>` + dd + `<g clip-path="url(#${idd})">` + Array.from({ length: 22 }, (_, i) => `<path d="M${dx0 - 400},${dy0 + i * 80} L${dx0 + 600},${dy0 + i * 80 - 500}" stroke="#6e4220" stroke-width="6"/><path d="M${dx0 + 600},${dy0 + i * 80 - 400} L${dx0 - 400},${dy0 + i * 80 - 900}" stroke="#a46a3a" stroke-width="3" opacity="0.5"/>`).join("") + `</g>`;
  {
    dd += rect(dx0 + w * 0.3, dy0 + 120, w * 0.4, 200, "#fff0c8", ik(2.4)) + [0.43, 0.57].map((u) => `<path d="M${n(dx0 + w * u)},${dy0 + 120} l0,200" stroke="#2a2a2e" stroke-width="8"/>`).join("") + `<path d="M${n(dx0 + w * 0.3)},${dy0 + 220} l${n(w * 0.4)},0" stroke="#2a2a2e" stroke-width="8"/>`;
    dd += `<path d="M${dx0},${dy0 + 200} l${n(w * 0.45)},0 M${dx0},${dy1 - 200} l${n(w * 0.45)},0" stroke="#2a2a2e" stroke-width="22" stroke-linecap="round"/>` + [0.1, 0.25, 0.4].map((u) => `<circle cx="${n(dx0 + w * u)}" cy="${dy0 + 200}" r="6" fill="#5a5a60"/><circle cx="${n(dx0 + w * u)}" cy="${dy1 - 200}" r="6" fill="#5a5a60"/>`).join("");
    dd += `<rect x="${n(dx0 + w * 0.84)}" y="1040" width="${n(34 * w / (dx1 - dx0))}" height="120" rx="6" fill="#2a2a2e" ${ik(2)}/><path d="M${n(dx0 + w * 0.86)},1070 l-60,8" stroke="#2a2a2e" stroke-width="16" stroke-linecap="round"/>`;
  }
  s += `<g transform="translate(${n(shake)},0)">${dd}</g>`;
  // holy water font (left), coat hooks with a jacket + a hat with a feather (right), boots, umbrella
  s += `<path d="M150,980 L210,980 L210,1040 Q180,1080 150,1040 Z" fill="#d8d0c0" ${ik(2)}/><path d="M180,900 L180,975 M162,925 L198,925" stroke="#8a7a5a" stroke-width="8"/><ellipse cx="180" cy="1040" rx="24" ry="8" fill="#a8c0d0"/>`;
  s += rect(860, 700, 200, 24, "#7a5030", ik(2)) + [900, 980].map((hx) => `<circle cx="${hx}" cy="740" r="9" fill="#2a2a2e"/>`).join("");
  s += `<path d="M880,750 Q860,800 870,1050 L960,1060 Q980,800 940,750 Z" fill="#355a40" ${ik(2)}/><path d="M900,760 L900,1050" stroke="#a8343a" stroke-width="5"/>` + [800, 860, 920, 980].map((by) => `<circle cx="912" cy="${by}" r="5" fill="#d8d8d0"/>`).join("");
  s += `<path d="M950,690 Q990,650 1030,690 L1050,700 L930,700 Z" fill="#3a4a3a" ${ik(2)}/><path d="M960,688 L1022,688" stroke="#8a5a34" stroke-width="5"/><path d="M1020,686 q20,-60 50,-80" stroke="#f4f0e6" stroke-width="6" fill="none"/><path d="M1018,684 q14,-50 40,-70" stroke="#3a3a3a" stroke-width="3" fill="none"/>`;
  s += `<path d="M860,1760 L860,1640 L900,1640 L900,1740 L940,1760 Z M920,1760 L920,1650 L960,1650 L960,1740 L1000,1760 Z" fill="#3a2a1e" ${ik(2)}/><path d="M120,1780 L170,1300" stroke="#4a3a6a" stroke-width="14"/><path d="M110,1300 Q170,1250 230,1300 L170,1500 Z" fill="#6a3a5a" ${ik(2)}/>`;
  if (o.brandl && open > 0.5) s += `<path d="M${n(470)},1700 L${n(610)},1700 L${n(760)},2400 L${n(320)},2400 Z" fill="#000" opacity="${op(0.35 * (open - 0.5) * 2)}" filter="url(#dblur2)"/>`;
  // light: through the door window, then through the open door
  s += `<g ${SCR}>${lightBlobs(540, 620, [300, 160], "#fff0c8", [0.08 * (1 - open), 0.1 * (1 - open)], 51)}<path d="M${dx0},${dy0} L${dx1},${dy0} L${dx1 + 300 * open},2400 L${dx0 - 300 * open},2400 Z" fill="url(#dsun)" opacity="${op(0.6 * open)}"/></g>`;
  return { svg: frame(cam, s), faces };
}

// ---------------------------------------------------------------- TODAY: the narrator's ceiling, the narrator's door
export function modern(t = 0, o = {}) {
  const push = clamp(o.push ?? 0), cam = { x: 540, y: 960, z: 1 + push * 0.1 }, dawn = clamp(o.dawn ?? 0.3);
  let s = "";
  if ((o.view || "ceiling") === "ceiling") {
    // the narrator's bedroom ceiling at night: a corner, blind-slat stripes of streetlight, the lamp + its cord shadow, a phone's glow
    const c0 = mix("#1a2030", "#8a90a0", dawn), c1 = mix("#222a3c", "#a0a6b4", dawn);
    s += full(c0) + `<path d="M-200,-200 L1300,-200 L1300,1300 L760,1120 L-200,1500 Z" fill="${c1}"/><path d="M760,1120 L1300,1300 M760,1120 L-200,1500 M760,1120 L760,2400" stroke="#0c0f18" stroke-width="5" opacity="0.6"/>`;
    s += `<g ${SCR} filter="url(#dblur2)">${Array.from({ length: 8 }, (_, i) => `<path d="M${n(-100 + i * 26)},${n(240 + i * 78)} L${n(980 + i * 20)},${n(40 + i * 78)} L${n(990 + i * 20)},${n(72 + i * 78)} L${n(-90 + i * 26)},${n(272 + i * 78)} Z" fill="#ffcf8a" opacity="${op(0.2 - dawn * 0.06)}"/>`).join("")}</g>`;
    s += `<path d="M540,620 L560,880" stroke="#0a0c14" stroke-width="5" opacity="0.6" transform="translate(30,40)"/><path d="M540,560 L540,760" stroke="#1a1c24" stroke-width="5"/><ellipse cx="540" cy="560" rx="40" ry="14" fill="${mix("#2a3040", "#d8dce4", dawn)}" ${ik(2)}/>`;
    s += `<path d="M420,760 L660,760 L720,900 L360,900 Z" fill="${mix("#3a4458", "#eae6da", dawn)}" ${ik(3)}/><ellipse cx="540" cy="900" rx="180" ry="26" fill="${mix("#2a3244", "#d4d0c4", dawn)}" ${ik(2)}/><path d="M380,880 L700,880" stroke="${mix("#4a5468", "#f6f2e8", dawn)}" stroke-width="4"/><path d="M500,900 L470,1080 L430,1140" stroke="#000" stroke-width="40" opacity="0.2" filter="url(#dblur)"/>`;
    s += `<circle cx="900" cy="400" r="46" fill="${mix("#2e3648", "#eef0f2", dawn)}" ${ik(2.4)}/><circle cx="900" cy="400" r="26" fill="none" stroke="#1a1e28" stroke-width="4"/><circle cx="914" cy="386" r="6" fill="#ff3a3a" opacity="${op(Math.sin(t * 2) > 0.85 ? 1 : 0.25)}"/>`;
    s += `<path d="M120,1300 q60,-40 90,-120 q30,-60 20,-140" stroke="#000" stroke-width="3" fill="none" opacity="0.4"/>`;
    s += `<g ${SCR}><path d="M-200,2400 L1300,2400 L1300,1700 Q540,1500 -200,1700 Z" fill="#6a9aff" opacity="0.08" filter="url(#dblur)"/>${lightBlobs(540, 2000, [700, 420, 220], "#7aa8ff", [0.06, 0.08, 0.1], 61, 0.6)}</g>`;
  } else {
    // the narrator's front door in the morning: coat hooks, shoes, a key in the lock, the chain, the warm strip under the door
    const kn = clamp(o.knock || 0), shake = kn * Math.sin(t * 70) * 4, wall = mix("#3a4052", "#e6e0d6", dawn);
    s += full(wall) + Array.from({ length: 10 }, (_, i) => cut(-100 + hash(i * 7) * 1300, hash(i * 11) * 1700, 60, 18, 1100 + i, mix(wall, "#000", 0.05), `opacity="0.6"`)).join("");
    s += plank(-300, 1400, 1640, 2400, 70, mix("#4a3a2a", "#b08a64", dawn), mix("#2a2018", "#8a6a4a", dawn), 21);
    s += rect(240, 300, 600, 1360, mix("#1e222c", "#6a6458", dawn), ik(3));
    const dc = mix("#4a4e5a", "#efebe2", dawn), dl = mix("#3a3e48", "#d8d4ca", dawn);
    s += `<g transform="translate(${n(shake)},0)">` + rect(270, 330, 540, 1310, dc, ik(2)) + rect(330, 400, 420, 520, "none", `stroke="${dl}" stroke-width="8"`) + rect(330, 1000, 420, 560, "none", `stroke="${dl}" stroke-width="8"`) +
      `<circle cx="540" cy="640" r="13" fill="#1a1a20" ${ik(1.4)}/><circle cx="540" cy="640" r="5" fill="#8aa0c0"/>` +
      `<rect x="694" y="930" width="34" height="140" rx="8" fill="#a8a8ae" ${ik(2)}/><path d="M711,970 l-80,0" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M711,970 l-80,0" stroke="#b8b8be" stroke-width="14" stroke-linecap="round"/><circle cx="711" cy="1036" r="9" fill="#1a1a20"/>` +
      `<path d="M711,1036 l0,30 l-10,10 l20,0 Z" fill="#d8b860" ${ik(1)}/><circle cx="711" cy="1092" r="14" fill="none" stroke="#c8c8d0" stroke-width="4"/><path d="M700,1100 l-30,40 l10,6 l26,-34 Z" fill="#9aa0a8" ${ik(1)}/>` +
      `<rect x="690" y="760" width="40" height="22" rx="4" fill="#9a9aa0" ${ik(1.4)}/><path d="M690,772 ${Array.from({ length: 7 }, (_, i) => `a8,6 0 1 ${i % 2} -16,${i % 2 ? 4 : -2}`).join(" ")}" stroke="#a8a8ae" stroke-width="4" fill="none"/>` + `</g>`;
    s += `<path d="M280,1636 L800,1636 L800,1652 L280,1652 Z" fill="#ffb860" opacity="${op(0.7 + dawn * 0.3)}"/><g ${SCR}>${lightBlobs(540, 1680, [380, 200], "#ffb060", [0.08, 0.12], 81, 0.25)}</g>` + (o.feet ? `<path d="M414,1652 Q420,1630 452,1630 Q484,1630 490,1652 Z M570,1652 Q576,1632 606,1632 Q638,1632 644,1652 Z" fill="#050508"/><path d="M440,1652 L380,2400 L520,2400 L470,1652 Z M594,1652 L620,2400 L760,2400 L624,1652 Z" fill="#000" opacity="0.25"/>` : "");
    s += `<path d="M300,1720 L780,1720 L800,1800 L280,1800 Z" fill="${mix("#2a2a30", "#8a7a6a", dawn)}" ${ik(2)}/><path d="M360,1760 q40,-30 80,0 l-6,22 l-74,0 Z M480,1770 q40,-30 80,0 l-6,22 l-74,0 Z" fill="${mix("#1a1a22", "#3a5a8a", dawn)}" ${ik(1.4)}/><path d="M600,1756 q40,-26 76,0 l-4,20 l-72,0 Z" fill="${mix("#2a1a1a", "#a84a3a", dawn)}" ${ik(1.4)}/>`;
    s += rect(880, 760, 190, 22, mix("#3a2e24", "#8a6a4a", dawn), ik(2)) + [920, 1000, 1060].map((hx) => `<circle cx="${hx}" cy="790" r="9" fill="#1a1a20"/>`).join("");
    s += `<path d="M905,795 Q880,900 890,1220 L990,1230 Q1010,900 935,795 Z" fill="${mix("#1e2434", "#4a5a7a", dawn)}" ${ik(2)}/><path d="M985,795 Q1000,840 1040,1000 L1080,990 Q1050,860 1015,795 Z" fill="${mix("#3a2418", "#a8643a", dawn)}" ${ik(2)}/><path d="M1000,800 l20,90" stroke="${mix("#2a1a10", "#7a4a2a", dawn)}" stroke-width="4"/>`;
    s += rect(40, 1000, 160, 18, mix("#3a2e24", "#8a6a4a", dawn), ik(2)) + `<path d="M70,1000 Q90,960 130,962 Q170,960 180,1000 Z" fill="${mix("#2a2a34", "#c8c0b0", dawn)}" ${ik(2)}/><path d="M100,990 l20,-10 l14,6" stroke="#d8b860" stroke-width="4" fill="none"/>`;
    s += `<g ${SCR}><path d="M-200,-200 L300,-200 L700,2400 L-200,2400 Z" fill="url(#dsun)" opacity="${op(0.3 * dawn)}"/></g>`;
  }
  return { svg: frame(cam, s), faces: [] };
}
