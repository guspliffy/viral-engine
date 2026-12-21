// The Changeling: OUTSIDE views (T2b, 4 Dec 2026). CSO = the views seen from, through or at the cottage walls. Colours: Sol only (LK.M after LK.mood).
// Screen space 1080x1920. 1 u = 1 cm. No people, no creature, no cradle code: the interior cradle comes from CS through a callback.
//
// USAGE   import * as CSO from "./legend-changeling-sets-out.mjs";
//   CSO.resetIds();  r = CSO.rath(c, t, o) | CSO.ratWindow(c, t, o) | CSO.halfDoor(c, t, o) | CSO.doorstep(c, t, o);   each calls LK.mood(...) itself.
//   then ONE <svg> with LK.defs():  r.back -> [people / baby / creature] -> r.front -> r.light (screen blend) -> LK.grade() -> LK.vignette() -> LK.grain(seed).
//   c = { zoom 1, dx 0, dy 0 }: slow push about (540,1000), applied by the board to the whole <g> (the sets only ever draw the still picture + life from t).
//   o.threat overrides the mood; o.seed. t = seconds into the shot; EVERY view lives as a pure function of t (lights drift, frost glints, clouds, smoke, grass).
//
// rath(c, t, o)         the field + the rath at night, FULL FRAME (shot 14 R-reverse, 10 opt.). State FH (.7). Dome of the rath with one wind-bent hawthorn, a drystone wall
//                       with a gap, 6 cold lights (core #d9e7d0, halo #829ddf) walking a ring round the mound base (ang = f(t)), moon + 3 cloud streaks drifting, 5 twinkle stars.
//                       returns { back, front, light, at: { rath [x0,y0,x1,y1], hawthorn {x,y}, horizon y, lights: [{x,y,r}] (this t), gap [x0,x1] } }
// rathInWindow(box, t, o)   the SAME picture scaled into box [x0,y0,x1,y1] and clipped to it (the view through W1; the board / ratWindow call it). returns { back, light, at } (at in px of the page)
// ratWindow(c, t, o)    shot 14: camera R behind the mother at W1 looking out at the rath. 11 px/u (o.k): W1 opening 660 x 770 px at VIEW [210,330,870,1100]; splayed reveal
//                       (left lit #428be0, top lit, right shade), frosted stone sill (inner sill at y 1100 = 100 u... see at.sillY), 2x2 casement + lift latch on the right stile at 135 u,
//                       frost ferns in the corners, dado band left and right of the opening, hearth warm cut on the left wall. The mother is the board's: her back sits in front of this.
//                       o.cradle = (box:[x0,y0,x1,y1]) => svg   the CS cradle hood, drawn into r.front (dark, lower foreground, box [0,1330,660,1920]); no callback = a flat dark hood placeholder.
//                       returns { back, front, light, at: { view, opening, sillY, latch {x,y}, cradle [box], k } }
// halfDoor(c, t, o)     shots 20-21, state WW (0): the half door seen from inside (camera E), the upper leaf open INWARD (edge-on strip on the hearth side, left), day field beyond, the lower
//                       leaf closed. 8.5 px/u: opening x 200-880 (80 u), top y 250, floor y 1822, lower leaf top edge = THE EDGE: at.edgeY (972 px = 100 u) where the wise woman leans (her elbows
//                       on the worn pale rail). Horseshoe points-up on the lintel (12 u, #707086), Brigid's rush cross to its right. returns { back, front, light, at: { edgeY, rail [x0,y0,x1,y1],
//                       opening [..], lintelY, horseshoe {x,y,r}, cross {x,y}, cradle [box], k } }.  Paint order: back -> WISE WOMAN (behind the lower leaf) -> front (lower leaf, upper leaf strip, cradle) -> light.
//                       o.cradle same callback as ratWindow (box [0,1380,420,1920]).
//                       M7 (4 Dec, shot 31): o.lower 0..1, o.upper 0..1 (0 = closed, 1 = swung INWARD to the edge-on strip, 70 px wide, on the hearth side, camera-left, hinge on the left jamb). Neither given =
//                       as before (upper 1, lower 0). Only `lower` given = upper 0 (both leaves start closed: planks, two straps, bolt on the upper leaf at 86 % height, bolt on the lower).
//                       At o.threat < -0.3 (use -0.8) the leaves are DARK planks (room side in shade) and the picture beyond is the DAWN field: M.skyDawn0 sky, indigo top, rose bands, hill, frosted field + blades,
//                       the picture reaches the floor; opening the lower leaf also spills M.spill over the floor. at as before.
// doorstep(c, t, o)     shots 31-32, state DS (-.8): Sol ref 5, drawn in ref px (941 x 1672) and scaled x1.1477 to 1080. Thatch lip, dawn sky (deep indigo up to rose bands, hill, grass), frost ferns in two rows,
//                       flagstone step, teal plank door with straps + bolt on the left, pale stone wall right, warm spill (#e5a060) from the open door on the door strip + the step (edge drift <= 7 px).
//                       Life: rose bands warm with t, spill edge breathes, frost glints, a thin smoke line from a far chimney on the hill, thatch icicle tips.
//                       SLOTS (px of the 1080 page, empty here): at.baby [x0,y0,x1,y1] the swaddle bundle (head left) · at.babyHead [83,1100,308,300 as x,y,w,h] · at.contact {x:532,y:1118} · at.hand [516,690,792,1125]
//                       · at.arm {x0,x1 at y 150} the mother's sleeve comes in from the top edge. o.slots = true draws the slot boxes (sheet only).
//                       returns { back, front, light, at }
// 4 Dec Fable 6-7: doorstep sky = flat M.skyDawn0 (colKeep() pre-compensates the relief grade's warm screen so it lands as the key) + 4 rose M.skyDawn1 bands, step M.stoneTread, spill = two soft blurred steps (M.spill, M.fireSpill)
// painted into BACK (the baby lies in it), thatch = a fringe of single strands (no icicles). ratWindow: view 660 x 770 (>= 560 x 620), lights = 14 px core + ~60 px halo, ferns only in the lower corners (<= 180 px).
import * as LK from "./legend-changeling-look.mjs";
import * as CS from "./legend-changeling-sets.mjs";
const { M, W, H, n, lerp, clamp, hash, mix, INK } = LK;

let ID = 0;
export const resetIds = () => { ID = 0; };
const nid = (p) => `cso${p}${ID++}`;
const f1 = (v) => n(v);
const D = (pts) => "M" + pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L") + "Z";
const cut = (pts, seed, amp = 3, per = 50) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
// the interior cradle IS the CS wicker cradle (one design in every shot), seen dark in the lower foreground: no callback = CS.prop("cradle"); o.cradle === false = the flat placeholder
const csCradle = (box, k0, topY) => { const cx = (box[0] + box[2]) / 2, id = nid("cb"); return `<clipPath id="${id}"><rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}"/></clipPath><g clip-path="url(#${id})">` + CS.prop("cradle", cx, topY + 86 * k0, k0, { thread: false }, 0) + `<rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}" fill="${M.cradleSh}" opacity=".5"/></g>`; };
const RECT = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// a colour key at another stop of the mood scale (a light of the film is never re-coloured, only read at another beat)
const stopOf = (key, th) => { const old = LK.threat(); LK.mood(th); const v = M[key]; LK.mood(old); return v; };
// LK.grade() at a relief mood screens M.spill over the whole picture at alpha -threat * .2: that lightens the sky. A colour drawn through colKeep() lands on the grade as exactly its own key.
const hex2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const colKeep = (hex) => { const th = LK.threat(); if (th > -0.02) return hex; const a = -th * 0.2, sp = hex2(M.spill), c = hex2(hex);
  return "#" + c.map((v, i) => { const as = a * sp[i], o = clamp((v - as) / (1 - as), 0, 1); return Math.round(o * 255).toString(16).padStart(2, "0"); }).join(""); };
const ease = (u) => u * u * (3 - 2 * u);
const wave = (t, per, ph = 0) => Math.sin((t / per + ph) * Math.PI * 2);
// painted flat form: wobbled outline, shade offset, tone patches, swelling ink (LK.paint). o { fill shade rim side off rimW cols np pa ink wob per ten seed extra }
function shape(pts, fill, o = {}) {
  const sd = o.seed ?? 1, q = o.wob ? cut(pts, sd, o.wob, o.per ?? 60) : pts;
  return LK.paint(q, { id: nid("p"), fill, shade: o.shade, rim: o.rim, rimW: o.rimW ?? 0, side: o.side ?? 1, off: o.off ?? 3, cols: o.cols, np: o.np ?? 2, pa: o.pa ?? 0.3, seed: sd, ink: o.ink ?? 0, kd: o.kd ?? 0.25, ten: o.ten ?? 0, extra: o.extra });
}
const clipG = (pts, inner) => { const id = nid("k"); return `<clipPath id="${id}"><path d="${D(pts)}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
const sparkle = (x, y, r, col, a) => `<path d="M${f1(x)},${f1(y - r)}L${f1(x + r * 0.22)},${f1(y - r * 0.22)}L${f1(x + r)},${f1(y)}L${f1(x + r * 0.22)},${f1(y + r * 0.22)}L${f1(x)},${f1(y + r)}L${f1(x - r * 0.22)},${f1(y + r * 0.22)}L${f1(x - r)},${f1(y)}L${f1(x - r * 0.22)},${f1(y - r * 0.22)}Z" fill="${col}" opacity="${n(a)}"/>`;
// leaf: pointed blade from (x,y), length len at angle ang (rad), width wid
const leaf = (x, y, len, ang, wid) => { const ca = Math.cos(ang), sa = Math.sin(ang), mx = x + ca * len * 0.45, my = y + sa * len * 0.45, nx = -sa * wid, ny = ca * wid; return `M${f1(x)},${f1(y)}Q${f1(mx + nx)},${f1(my + ny)} ${f1(x + ca * len)},${f1(y + sa * len)}Q${f1(mx - nx)},${f1(my - ny)} ${f1(x)},${f1(y)}Z`; };
// frost fern (Sol ref 2 / 5): a curved stem, leaflet pairs shrinking to a tip. Pale lavender flat shapes, no ink.
function fern(x, y, h, lean, seed, col, hi) {
  const N = 9, qx = (u) => x + lean * h * u * u * 1.2 + Math.sin(u * 3 + seed) * h * 0.03 * u, qy = (u) => y - h * u;
  let s = "", d = `M${f1(x)},${f1(y)}`; for (let i = 1; i <= 10; i++) d += `L${f1(qx(i / 10))},${f1(qy(i / 10))}`;
  s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(2, h * 0.035))}" stroke-linecap="round"/>`;
  for (let i = 0; i < N; i++) {
    const u = 0.1 + 0.82 * i / N, px = qx(u), py = qy(u), len = h * 0.36 * (1 - u * 0.72) * (0.88 + 0.25 * hash(seed + i * 3)), wid = len * 0.2;
    for (const sd of [-1, 1]) { const ang = -Math.PI / 2 + sd * (1.0 - u * 0.35) + lean * 0.4; s += `<path d="${leaf(px, py, len, ang, wid)}" fill="${(i + (sd > 0 ? 1 : 0)) % 3 === 0 ? hi : col}"/>`; }
  }
  s += `<path d="${leaf(qx(1), qy(1), h * 0.16, -Math.PI / 2 + lean * 0.3, h * 0.035)}" fill="${hi}"/>`;
  return s;
}
// frost row: pale rows of ferns along y with seeded size and lean; glints (t) on random leaf tips
function fernRow(xs, y, h, seed, t, col, hi, glint, lean0 = 0) {
  let s = "", g = "";
  xs.forEach((x, i) => { const hh = h * (0.8 + 0.4 * hash(seed + i * 5)), ln = lean0 + (hash(seed + i * 7 + 1) - 0.5) * 0.5; s += fern(x, y + (hash(seed + i * 11) - 0.5) * h * 0.1, hh, ln, seed + i * 13, col, hi);
    const ph = hash(seed + i * 17), a = Math.max(0, wave(t, 2.6, ph)) ** 6; if (a > 0.02) g += sparkle(x + ln * hh * 0.4 + (hash(seed + i) - 0.5) * hh * 0.3, y - hh * (0.45 + 0.4 * hash(seed + i * 19)), hh * 0.09, glint, a * 0.9); });
  return s + g;
}
const cloudStreak = (x, y, w, h, col, a) => `<path d="M${f1(x)},${f1(y)}Q${f1(x + w * 0.12)},${f1(y - h)} ${f1(x + w * 0.5)},${f1(y - h * 0.8)}Q${f1(x + w * 0.9)},${f1(y - h * 0.9)} ${f1(x + w)},${f1(y)}Q${f1(x + w * 0.6)},${f1(y + h * 0.6)} ${f1(x + w * 0.3)},${f1(y + h * 0.5)}Z" fill="${col}" opacity="${n(a)}"/>`;
const prep = (c, o, st) => { LK.mood(o.threat ?? LK.STATE[st]); return { sd: o.seed ?? 1, cm: { zoom: 1, dx: 0, dy: 0, ...(c ?? {}) } }; };

// ================================================================ the rath (field at night, cold lights)
// design for any box (w x h local px, origin 0,0): everything in fractions so rath() and rathInWindow() are the same picture
function rathScene(w, h, t, sd) {
  const k = w / 1080, lk = w / 660, hz = h * 0.5, cx = w * 0.47, base = hz + h * 0.07, top = hz - h * 0.085, hw = w * 0.42;
  let B = "", B2 = "", L = "";
  // night sky: flat bands, each lighter toward the horizon (hand-cut edges)
  for (let i = 0; i < 7; i++) { const y0 = i === 0 ? -20 : lerp(0, hz, i / 7); B += `<path d="${D(cut(RECT(-20, y0, w + 20, hz + h * 0.12), sd + i, 4 * k + 1, 120 * k + 20))}" fill="${mix(M.skyNight, M.skyDawn0, 0.02 + 0.3 * (i / 6) ** 1.6)}"/>`; }
  // stars: five twinkles
  for (let i = 0; i < 5; i++) { const a = 0.35 + 0.5 * Math.max(0, wave(t, 2.2 + hash(sd + i), hash(sd + i * 3))); B += `<circle cx="${f1(w * (0.1 + 0.55 * hash(sd + i * 9)))}" cy="${f1(hz * (0.08 + 0.55 * hash(sd + i * 9 + 1)))}" r="${f1(2.2 * k + 0.8)}" fill="${M.moonS}" opacity="${n(a)}"/>`; }
  // the moon + its glow, three drifting cloud streaks (they slide along the sky, wrapping)
  const mx = w * 0.75, my = hz * 0.42, mr = w * 0.1;
  L += LK.lightBlobs(mx, my, [mr * 3.4, mr * 2.3, mr * 1.5], M.moonsq, [0.06, 0.1, 0.14], sd + 5, 1);
  B += `<circle cx="${f1(mx)}" cy="${f1(my)}" r="${f1(mr)}" fill="${M.moonS}"/><circle cx="${f1(mx - mr * 0.07)}" cy="${f1(my)}" r="${f1(mr * 0.95)}" fill="${M.moon}"/>`;
  for (let i = 0; i < 5; i++) B += `<ellipse cx="${f1(mx + (hash(sd + i * 4) - 0.5) * mr * 1.1)}" cy="${f1(my + (hash(sd + i * 4 + 1) - 0.5) * mr * 1.1)}" rx="${f1(mr * (0.1 + 0.08 * hash(sd + i)))}" ry="${f1(mr * (0.09 + 0.07 * hash(sd + i + 2)))}" fill="${mix(M.moon, M.moonS, 0.55)}" opacity=".75"/>`;
  const cc = mix(M.skyNight, M.skyDawn0, 0.5);
  [[0.1, 0.2, 0.34, 3], [0.55, 0.52, 0.42, 5], [0.2, 0.4, 0.3, 4]].forEach(([fx, fy, fw, sp], i) => { const span = w * 1.4, x = ((fx * w + t * sp * k + w * 0.3) % span + span) % span - w * 0.3; B += cloudStreak(x, hz * fy + hz * 0.1, w * fw, 7 * k + 2, cc, 0.7); });
  // far ridge + the rath: a low dome, rim-lit on the moon side (right), lights grazing its foot
  const ridge = [[-30, hz + 6], [w * 0.2, hz - h * 0.018], [w * 0.55, hz - h * 0.01], [w * 0.85, hz - h * 0.03], [w + 30, hz - h * 0.005], [w + 30, hz + h * 0.1], [-30, hz + h * 0.1]];
  B += shape(ridge, mix(M.skyNight, M.skyDawn2, 0.55), { wob: 5 * k + 1, per: 140 * k + 20, seed: sd + 20, ten: 0.4 });
  const mound = [[cx - hw, base + 8], [cx - hw * 0.72, base - h * 0.035], [cx - hw * 0.38, top + h * 0.03], [cx - hw * 0.05, top], [cx + hw * 0.32, top + h * 0.025], [cx + hw * 0.72, base - h * 0.04], [cx + hw, base + 8]];
  const NL = 6, ring = [], rx = hw * 0.8, ry = h * 0.026, by = base - h * 0.004;
  for (let i = 0; i < NL; i++) {
    const ang = Math.PI * 2 * (i / NL) + hash(sd + i) * 0.35 + t * (0.32 + 0.1 * hash(sd + i * 5)) * (i % 2 ? 1 : 0.85), s = Math.sin(ang), bob = (0.5 + 0.5 * wave(t, 3.1 + hash(sd + i * 9), hash(sd + i * 4))) * h * 0.022 + h * 0.006;
    ring.push({ x: cx + rx * Math.cos(ang), y: by + ry * s - bob + (s < 0 ? -h * 0.016 : 0), front: s >= 0, r: (s >= 0 ? 44 : 32) * k + 4, a: clamp(0.62 + 0.38 * wave(t, 1.3 + 0.4 * hash(sd + i * 2), hash(sd + i * 6))) });
  }
  const bl = ring.filter((l) => !l.front);
  for (const l of bl) { B += `<circle cx="${f1(l.x)}" cy="${f1(l.y)}" r="${f1(5 * lk)}" fill="${M.moon}" opacity="${n(l.a * 0.8)}"/>`; L += LK.lightBlobs(l.x, l.y, [22 * lk, 13 * lk], M.moonsq, [0.1 * l.a, 0.2 * l.a], sd + 77, 0.8); }
  B += shape(mound, M.skyDawn2, { shade: mix(M.skyDawn2, M.skyNight, 0.5), side: 1, off: hw * 0.22, rim: mix(M.skyDawn2, M.moonS, 0.4), rimW: 3 * k + 1, ink: 2.4 * k + 0.8, seed: sd + 21, ten: 0.5, cols: [mix(M.wallS, M.skyDawn2, 0.5), M.skyDawn2], np: 3, pa: 0.3, extra: LK.dabs([cx - hw, top, cx + hw, base], 30, sd + 22, [mix(M.skyDawn2, M.skyNight, 0.4), mix(M.skyDawn2, M.moonsq, 0.15)], 40 * k + 6, 5 * k + 1, 0.3) });
  // the lone wind-bent hawthorn on the crown (bent right, away from the sea wind): trunk, two limbs, a flat-topped crown of dabs
  const hx = cx + hw * 0.02, hy = top + h * 0.006, hh = h * 0.115, ph = M.woodS, pl = mix(M.woodS, M.skyDawn2, 0.45);
  const lean = (u) => hw * 0.16 * u * u + Math.sin(t * 0.7 + u * 2) * 1.5 * k * u;
  B += `<path d="${LK.taper([[hx, hy], [hx + lean(0.33), hy - hh * 0.33], [hx + lean(0.66), hy - hh * 0.66], [hx + lean(1), hy - hh]], 16 * k + 3, 7 * k + 2, 3 * k, sd + 30)}" fill="${ph}"/>`;
  B += `<path d="${LK.taper([[hx + lean(0.5), hy - hh * 0.5], [hx + lean(0.6) + hw * 0.05, hy - hh * 0.62], [hx + lean(0.8) + hw * 0.14, hy - hh * 0.72]], 8 * k + 2, 3 * k + 1, 0, sd + 31)}" fill="${ph}"/><path d="${LK.taper([[hx + lean(0.6), hy - hh * 0.6], [hx + lean(0.6) - hw * 0.05, hy - hh * 0.8], [hx + lean(0.9) - hw * 0.07, hy - hh * 0.98]], 7 * k + 2, 2 * k + 1, 0, sd + 32)}" fill="${ph}"/>`;
  for (let i = 0; i < 14; i++) { const u = hash(sd + i * 3), x = hx + lean(1) + (u - 0.45) * hw * 0.34, y = hy - hh * (0.86 + 0.16 * hash(sd + i * 3 + 1)) + (hash(sd + i * 3 + 2) - 0.5) * hh * 0.1; B += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1((24 + 20 * hash(sd + i)) * k + 3)}" ry="${f1((13 + 9 * hash(sd + i + 1)) * k + 2)}" fill="${i % 3 ? ph : pl}"/>`; }
  // the field: dark ground with grass dabs, fading light toward the foreground
  const g0 = base - h * 0.01;
  B2 += shape(RECT(-20, g0, w + 20, h + 20), mix(M.skyDawn3, INK, 0.3), { wob: 5 * k + 1, per: 130 * k + 20, seed: sd + 40, cols: [mix(M.skyDawn3, M.grassS, 0.35), M.skyDawn3], np: 4, pa: 0.35, extra: LK.dabs([0, g0, w, h], 60, sd + 41, [mix(M.skyDawn3, M.grass, 0.4), mix(M.skyDawn3, M.skyDawn2, 0.5)], 50 * k + 8, 6 * k + 1, 0.3) });
  // drystone wall across the field with a gap (x 0.28-0.38 w) the lights could walk through; courses of dark stones, top ones rim-lit
  const wy0 = h * 0.71, wy1 = h * 0.8, gap0 = w * 0.28, gap1 = w * 0.38, wc = mix(M.wallS, M.skyDawn2, 0.55), wl = mix(wc, M.moonS, 0.22);
  for (let r = 0; r < 3; r++) { const ya = lerp(wy0, wy1, r / 3), yb = lerp(wy0, wy1, (r + 1) / 3); let x = -10 + hash(sd + r * 3) * 30 * k;
    while (x < w + 10) { const sw = (50 + 60 * hash(sd + r * 77 + x)) * k + 8, x1 = Math.min(x + sw, w + 10); if (!(x1 > gap0 && x < gap1)) B2 += shape(RECT(x + 1, ya + 1, x1 - 1, yb - 1), r === 0 ? wl : wc, { wob: 1.6 * k + 0.3, per: 20, seed: sd + r * 31 + Math.floor(x), ink: 2 * k + 0.7, ten: 0.25, shade: mix(wc, M.skyNight, 0.45), side: 1, off: 3 * k + 1 }); x = x1; } }
  B2 += `<path d="${D(RECT(0, wy0 - 3 * k, gap0, wy0))}" fill="${M.moonS}" opacity=".18"/><path d="${D(RECT(gap1, wy0 - 3 * k, w, wy0))}" fill="${M.moonS}" opacity=".18"/>`;
  // the front blades + a few big ones at the foot of the frame
  B2 += LK.blades(0, w, h + 4, h * 0.05, 40, sd + 50, [M.grassS, mix(M.grassS, M.skyDawn3, 0.5), M.grass], 0.02 * wave(t, 4.3));
  for (const l of ring.filter((l) => l.front)) { B2 += `<circle cx="${f1(l.x)}" cy="${f1(l.y)}" r="${f1(7 * lk)}" fill="${M.moon}" opacity="${n(l.a)}"/><circle cx="${f1(l.x)}" cy="${f1(l.y)}" r="${f1(3 * lk)}" fill="#ffffff" opacity="${n(l.a * 0.55)}"/>`; L += LK.lightBlobs(l.x, l.y, [30 * lk, 19 * lk, 11 * lk], M.moonsq, [0.1 * l.a, 0.18 * l.a, 0.28 * l.a], sd + 99, 0.8); }
  // the lights graze the mound foot (screen): one wide cold wash that breathes with the average
  const av = ring.reduce((s, l) => s + l.a, 0) / NL; L += LK.lightBlobs(cx, base - h * 0.01, [hw * 1.0, hw * 0.7], M.moonsq, [0.05 * av, 0.08 * av], sd + 8, 0.12);
  return { back: B + B2, light: L, at: { rath: [cx - hw, top - hh, cx + hw, base], hawthorn: { x: hx + lean(1), y: hy - hh }, horizon: hz, gap: [gap0, gap1], lights: ring.map((l) => ({ x: f1(l.x), y: f1(l.y), r: f1(l.r) })) } };
}
export function rath(c, t, o = {}) {
  const { sd } = prep(c, o, "FH"), r = rathScene(W, H, t, sd + 7);
  return { back: r.back, front: "", light: r.light, at: r.at };
}
export function rathInWindow(box, t, o = {}) {
  const { sd } = prep(null, o, "FH"), [x0, y0, x1, y1] = box, bw = x1 - x0, bh = y1 - y0, r = rathScene(bw, bh, t, sd + 7), id = nid("w");
  const wrap = (s) => `<g clip-path="url(#${id})"><g transform="translate(${f1(x0)} ${f1(y0)})">${s}</g></g>`;
  const mv = (l) => ({ x: f1(l.x + x0), y: f1(l.y + y0), r: l.r });
  return { back: `<clipPath id="${id}"><path d="${D(RECT(x0, y0, x1, y1))}"/></clipPath>` + wrap(r.back), light: wrap(r.light), at: { ...r.at, lights: r.at.lights.map(mv), box } };
}

// ================================================================ ratWindow: shot 14, the mother at W1, the rath beyond
export function ratWindow(c, t, o = {}) {
  const { sd } = prep(c, o, "FH"), k = o.k ?? 11, vw = 60 * k, vh = 70 * k;
  const VB = [540 - vw / 2, 330, 540 + vw / 2, 330 + vh], sp = 0.1 * 60 * k / 1.2, IB = [VB[0] - sp * 1.2, VB[1] - sp * 1.0, VB[2] + sp * 1.2, VB[3] + sp * 1.0 + k * 3];
  const [vx0, vy0, vx1, vy1] = VB, [ix0, iy0, ix1, iy1] = IB;
  let B = "", Fr = "", L = "";
  const cold = (0.7 + 0.3 * wave(t, 2.4)), cradleBox = [0, 1330, 660, 1920];
  // the wall around: limewash with patches and dabs, a crack, the dado band left + right of the opening, flagstone floor in the foreground
  let wi = LK.patches([0, 0, W, 1500], [M.wallS, M.wallHi, M.wall], sd + 3, 6, 0.3) + LK.dabs([0, 0, W, 1500], 80, sd + 4, [M.wallS, M.wallHi], 70, 8, 0.25);
  wi += `<path d="${LK.smoothPath([[40, 190], [80, 300], [60, 420], [120, 560]], false, 0.5)}" fill="none" stroke="${M.wallS}" stroke-width="5"/>`;
  B += shape(RECT(-20, -20, W + 20, 1560), M.wall, { seed: sd + 2, extra: wi });
  const dy0 = iy1 + 6, dy1 = dy0 + 88, band = (xa, xb) => { let s = `<path d="${D(RECT(xa, dy0, xb, dy1))}" fill="${M.dadoBand}"/><path d="${D(RECT(xa, dy0, xb, dy0 + 10))}" fill="${M.dadoStrip}"/><path d="${D(RECT(xa, dy1 - 8, xb, dy1))}" fill="${M.dadoStrip}"/>`;
    for (let x = xa + 34; x < xb; x += 68) s += `<path d="M${f1(x - 30)},${f1(dy0 + 10)}A30,34 0 0 0 ${f1(x + 30)},${f1(dy0 + 10)}Z" fill="${M.dadoScallop}"/><circle cx="${f1(x)}" cy="${f1(dy0 + 62)}" r="9" fill="${M.dadoDrop}"/>`; return s; };
  B += clipG(RECT(-20, dy0, ix0 - 4, dy1), band(-20, ix0 - 4)) + clipG(RECT(ix1 + 4, dy0, W + 20, dy1), band(ix1 + 4, W + 20));
  B += `<path d="${D(RECT(-20, dy1, W + 20, 1560))}" fill="${M.wallHi}" opacity=".55"/>`;
  B += LK.lightBlobs(-30, 1100, [520, 380, 250], M.fireGlow, [0.06, 0.08, 0.1], sd + 6, 1.1);   // the hearth's warm cut on the left wall (fire is behind her)
  B += `<path d="${D(RECT(-20, 1560, W + 20, 1940))}" fill="${M.floor}"/>`;
  for (const [yy, jj] of [[1640, 0], [1790, 1]]) B += `<path d="M-20,${yy}H${W + 20}" stroke="${M.floorS}" stroke-width="6"/>` + [180, 520, 860].map((x, i) => `<path d="M${x + jj * 90 + i * 10},${yy}V${yy + 150}" stroke="${M.floorS}" stroke-width="5"/>`).join("");
  // the splayed reveal: opening widens toward the room. Left lit (reveal), top lit, right in shade, plastered in strokes
  const rv = (pts, fill, sd2, ex) => shape(pts, fill, { seed: sd2, ink: 3.2, wob: 1.8, per: 50, extra: ex });
  B += rv([[ix0, iy0], [vx0, vy0], [vx0, vy1], [ix0, iy1]], M.reveal, sd + 11, LK.dabs([ix0, iy0, vx0, iy1], 40, sd + 12, [M.revealS, M.moonsq], 36, 5, 0.3));
  B += rv([[ix0, iy0], [ix1, iy0], [vx1, vy0], [vx0, vy0]], mix(M.reveal, M.moonsq, 0.35), sd + 13, LK.dabs([ix0, iy0, ix1, vy0], 30, sd + 14, [M.revealS, M.moonsq], 36, 5, 0.3));
  B += rv([[ix1, iy0], [vx1, vy0], [vx1, vy1], [ix1, iy1]], M.revealS, sd + 15, LK.dabs([vx1, iy0, ix1, iy1], 40, sd + 16, [M.wallS, M.revealS], 36, 5, 0.3));
  // the view through the opening: the rath, from the real scene (the same picture as rath())
  const rw = rathInWindow(VB, t, { threat: o.threat, seed: o.seed });
  B += rw.back;
  // the window sill (inner, stone, frosted): top face trapezoid + front face, cold patch of the lights on it (breathes), frost line + glints
  B += shape([[vx0, vy1], [vx1, vy1], [ix1, iy1], [ix0, iy1]], M.sill, { seed: sd + 17, ink: 3.2, wob: 1.2, per: 60, shade: mix(M.sill, M.wallS, 0.5), off: 6, extra: LK.dabs([ix0, vy1, ix1, iy1], 40, sd + 18, [M.wallS, M.fern], 30, 5, 0.3) });
  B += `<path d="${D([[vx0 + 30, vy1 - 2], [vx1 - 30, vy1 - 2], [ix1 - 30, iy1 - 10], [ix0 + 30, iy1 - 10]])}" fill="${M.moonsq}" opacity="${n(0.2 * cold)}"/>`;
  let frost = ""; const fy = (u) => lerp(vy1, iy1, u), fxs = (u) => [lerp(vx0, ix0, u), lerp(vx1, ix1, u)];
  frost += `<path d="${D(cut([[vx0 - 4, vy1 - 6], [vx1 + 4, vy1 - 6], [vx1 + 8, vy1 + 12], [vx0 - 8, vy1 + 12]], sd + 19, 3, 40))}" fill="${M.frost}" opacity=".9"/>`;
  for (let i = 0; i < 26; i++) { const u = hash(sd + i * 3 + 1), [xa, xb] = fxs(u); frost += `<ellipse cx="${f1(lerp(xa, xb, hash(sd + i * 3)))}" cy="${f1(fy(u))}" rx="${f1(10 + 22 * hash(sd + i))}" ry="3.4" fill="${i % 2 ? M.frost : M.frostG}" opacity=".85"/>`; }
  for (let i = 0; i < 6; i++) { const u = 0.1 + 0.8 * hash(sd + i * 5), [xa, xb] = fxs(u), a = Math.max(0, wave(t, 2.2, hash(sd + i))) ** 5; frost += sparkle(lerp(xa, xb, hash(sd + i * 5 + 2)), fy(u), 15, M.frost, a); }
  B += frost;
  B += `<path d="${D(RECT(ix0 - 8, iy1, ix1 + 8, iy1 + 26))}" fill="${M.sill}"/><path d="${D(RECT(ix0 - 8, iy1 + 22, ix1 + 8, iy1 + 38))}" fill="${M.wallS}" opacity=".7"/>`;
  // the casement: 2x2 panes in a timber frame on the near face of the opening, open glass (no highlight), muntins thin; iron lift latch on the right stile at 135 u
  const fw = 14, fx = (a) => a, wc = M.woodS;
  Fr += `<path d="${D(RECT(vx0 - fw, vy0 - fw, vx0 + 2, vy1 + 4))}" fill="${wc}"/><path d="${D(RECT(vx1 - 2, vy0 - fw, vx1 + fw, vy1 + 4))}" fill="${wc}"/><path d="${D(RECT(vx0 - fw, vy0 - fw, vx1 + fw, vy0 + 2))}" fill="${wc}"/>`;
  Fr += `<path d="${D(RECT((vx0 + vx1) / 2 - 4, vy0, (vx0 + vx1) / 2 + 4, vy1))}" fill="${wc}"/><path d="${D(RECT(vx0, (vy0 + vy1) / 2 - 4, vx1, (vy0 + vy1) / 2 + 4))}" fill="${wc}"/>`;
  Fr += LK.ink(`M${f1(vx0)},${f1(vy0)}H${f1(vx1)}V${f1(vy1)}H${f1(vx0)}Z`, 3.4, sd + 20, 0.4) + LK.ink(`M${f1((vx0 + vx1) / 2)},${f1(vy0)}V${f1(vy1)}M${f1(vx0)},${f1((vy0 + vy1) / 2)}H${f1(vx1)}`, 2.4, sd + 21, 0.4);
  const ly = vy1 - (135 - 100) * k, lx = vx1 - 6;
  Fr += `<path d="${D(RECT(lx - 78, ly - 7, lx + 4, ly + 7))}" fill="${M.ironCold}"/><path d="${D(RECT(lx - 78, ly + 2, lx + 4, ly + 7))}" fill="${M.ironColdS}"/>` + LK.ink(D(RECT(lx - 78, ly - 7, lx + 4, ly + 7)), 2.4, sd + 22, 0.3) + `<circle cx="${f1(lx - 70)}" cy="${f1(ly)}" r="9" fill="${M.ironColdS}" stroke="${INK}" stroke-width="2.4"/>`;
  Fr += `<path d="${leaf(lx - 36, ly + 5, 40, Math.PI * 0.45, 8)}" fill="${M.ironCold}" stroke="${INK}" stroke-width="2.2"/>`;
  // frost ferns on the casement corners + the wall left and right of the opening (ref 2)
  const fcol = M.fern, fhi = mix(M.fern, M.frost, 0.45);
  Fr += fernRow([vx0 + 34, vx1 - 40], vy1 - 6, 150, sd + 25, t, fcol, fhi, M.frost, 0.0);
  B += fernRow([ix0 - 70, ix1 + 74], iy1 + 4 - 40, 140, sd + 30, t, fcol, fhi, M.frost, 0.05);
  // the foreground: the cradle hood, dark, from CS (callback) or a flat placeholder
  let F = "";
  if (typeof o.cradle === "function") F += o.cradle(cradleBox);
  else if (o.cradle !== false) F += csCradle(cradleBox, 12, 1380);
  else F += shape([[0, 1920], [0, 1700], [90, 1480], [270, 1370], [470, 1400], [600, 1560], [660, 1920]], M.cradleSh, { seed: sd + 40, ink: 5, ten: 0.5, shade: M.wickerS, off: 12, extra: LK.dabs([0, 1370, 660, 1920], 50, sd + 41, [M.wickerS, M.cradleSh], 60, 8, 0.4) });
  L += rw.light + LK.lightBlobs((vx0 + vx1) / 2, vy1 + 60, [420, 280], M.moonsq, [0.05 * cold, 0.08 * cold], sd + 45, 0.35) + LK.lightBlobs(150, 1500, [320, 200], M.fireGlow, [0.07, 0.09], sd + 46, 0.8);
  return { back: B + Fr, front: F, light: L, at: { view: VB, opening: IB, sillY: vy1, latch: { x: f1(lx - 70), y: f1(ly) }, cradle: cradleBox, k, lights: rw.at.lights } };
}

// ================================================================ halfDoor: shots 20-21 (WW, day)
export function halfDoor(c, t, o = {}) {
  const { sd } = prep(c, o, "WW"), k = 8.5, ox0 = 200, ox1 = 880, oy0 = 250, oy1 = 1822, edgeY = oy1 - 100 * k;
  // M7 (shot 31): o.lower / o.upper 0..1 (0 = closed, 1 = swung inward = the edge-on strip on the hearth side). Neither given = as before (upper open, lower closed). Only `lower` given = upper closed.
  // At threat < -0.3 the view is the DAWN one: dark leaf planks, dawn sky + frosted field beyond.
  const dw = LK.threat() < -0.3, legacy = o.lower == null && o.upper == null, lo = clamp(o.lower ?? 0, 0, 1), up = clamp(o.upper ?? (legacy ? 1 : 0), 0, 1);
  const dc = stopOf("door", -1), dcS = stopOf("doorS", -1), tipc = stopOf("thatchTip", -1);   // day teal door (Sol's ref 5 leaf), read at the relief stop
  let B = "", F = "", L = "";
  // the wall: limewash, the plank-and-stone jambs, the lintel (timber) above the opening
  B += shape(RECT(-20, -20, W + 20, H + 20), M.wall, { seed: sd + 2, extra: LK.patches([0, 0, W, H], [M.wallS, M.wallHi, M.wall], sd + 3, 6, 0.3) + LK.dabs([0, 0, W, H], 90, sd + 4, [M.wallS, M.wallHi], 70, 8, 0.25) });
  // the day outside, seen through the opened upper leaf: sky (Sol reveal blue) with soft streaks, far ridge, the rath with its hawthorn, a field of grass, the drystone wall
  const VB = [ox0, oy0, ox1, edgeY + 60], vw = ox1 - ox0, vh = VB[3] - oy0, hz = oy0 + vh * 0.55;
  const VBc = legacy ? VB[3] : oy1;   // the picture reaches the floor when the lower leaf can open
  let V = `<path d="${D(RECT(ox0 - 4, oy0 - 4, ox1 + 4, VBc + 4))}" fill="${dw ? colKeep(M.skyDawn0) : M.reveal}"/>`;
  V += `<path d="${D(cut(RECT(ox0, oy0, ox1, oy0 + vh * 0.3), sd + 5, 4, 90))}" fill="${dw ? mix(M.skyDawn0, M.skyDawn3, 0.55) : mix(M.reveal, M.moonS, 0.1)}" opacity="${dw ? 0.9 : 0.7}"/>`;
  if (dw) for (const [a0, a1, al] of [[0.34, 0.2, 0.5], [0.2, 0.08, 0.8]]) V += `<path d="${D(cut(RECT(ox0, hz - vh * a0, ox1, hz + 10), sd + 60 + a1 * 50, 4, 90))}" fill="${colKeep(M.skyDawn1)}" opacity="${al}"/>`;
  [[0.1, 0.18, 0.5, 6], [0.5, 0.3, 0.42, 9], [0.2, 0.42, 0.34, 7]].forEach(([fx, fy, fw, sp], i) => { const span = vw * 1.5, x = ox0 + ((fx * vw + t * sp) % span + span) % span - vw * 0.3; V += cloudStreak(x, oy0 + vh * fy, vw * fw, 14, dw ? mix(M.skyDawn1, M.skyDawn0, 0.45) : mix(M.reveal, M.moonS, 0.72), dw ? 0.7 : 0.85); });
  V += `<path d="${D(cut([[ox0 - 4, hz + 6], [ox0 + vw * 0.3, hz - 24], [ox0 + vw * 0.7, hz - 14], [ox1 + 4, hz - 34], [ox1 + 4, hz + 80], [ox0 - 4, hz + 80]], sd + 6, 3, 70))}" fill="${dw ? M.skyDawn2 : mix(M.grass, M.reveal, 0.55)}"/>`;
  const rcx = ox0 + vw * 0.62, rtop = hz - 76;
  V += shape([[rcx - 230, hz + 40], [rcx - 120, hz - 30], [rcx, rtop], [rcx + 140, hz - 28], [rcx + 250, hz + 40]], dw ? mix(M.skyDawn2, M.skyDawn3, 0.5) : mix(M.grassS, M.reveal, 0.3), { seed: sd + 7, ink: 2.4, ten: 0.5, shade: mix(M.grass, M.revealS, 0.4), off: -30, side: 1, extra: LK.dabs([rcx - 230, rtop, rcx + 250, hz + 40], 20, sd + 8, [M.grass, mix(M.grass, M.reveal, 0.4)], 30, 5, 0.35) });
  V += `<path d="${LK.taper([[rcx + 20, rtop + 4], [rcx + 34, rtop - 26], [rcx + 56, rtop - 48]], 9, 4, 1, sd + 9)}" fill="${M.woodS}"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${f1(rcx + 52 + (hash(sd + i) - 0.4) * 56)}" cy="${f1(rtop - 50 + (hash(sd + i + 3) - 0.5) * 12)}" rx="${f1(22 + 12 * hash(sd + i + 5))}" ry="${f1(12 + 6 * hash(sd + i + 6))}" fill="${i % 3 ? M.woodS : mix(M.woodS, M.grass, 0.35)}"/>`).join("");
  // a neighbour's chimney smoke over the ridge: a thin grey line, a slow sway (t)
  const sx = ox0 + vw * 0.2; let sm = `M${f1(sx)},${f1(hz - 20)}`; for (let i = 1; i <= 12; i++) sm += `L${f1(sx + 5 * i + 9 * Math.sin(i * 0.7 + t * 0.9) * (i / 12))},${f1(hz - 20 - 22 * i)}`;
  V += `<path d="${sm}" fill="none" stroke="${mix(M.moonS, M.reveal, 0.3)}" stroke-width="6" stroke-linecap="round" opacity=".55"/>`;
  V += shape(cut(RECT(ox0 - 4, hz + 40, ox1 + 4, VBc + 4), sd + 10, 4, 100), dw ? M.skyDawn3 : M.grass, { seed: sd + 10, cols: dw ? [M.skyDawn2, mix(M.skyDawn3, M.frostG, 0.2)] : [M.grassS, mix(M.grass, M.reveal, 0.3)], np: 4, pa: 0.4, extra: LK.dabs([ox0, hz + 40, ox1, VBc], 70, sd + 11, dw ? [M.skyDawn2, mix(M.skyDawn3, M.frostG, 0.3)] : [M.grassS, mix(M.grassS, M.reveal, 0.35)], 36, 6, 0.4) + (dw ? LK.dabs([ox0, hz + 50, ox1, VBc], 160, sd + 61, [M.frost, M.frostG], 12, 3, 0.4) : "") });
  const wy = hz + vh * 0.2; let ws = "";
  for (let r = 0; r < 2; r++) { let x = ox0 - 10; while (x < ox1 + 10) { const sw = 40 + 60 * hash(sd + r * 91 + x), x1 = Math.min(x + sw, ox1 + 10); if (!(x1 > ox0 + vw * 0.45 && x < ox0 + vw * 0.52)) ws += shape(RECT(x + 1, wy + r * 34, x1 - 1, wy + r * 34 + 33), r ? M.wallStone : mix(M.wallStone, M.moonS, 0.2), { seed: sd + r * 17 + Math.floor(x), wob: 1.4, per: 20, ink: 2.2, shade: mix(M.wallStone, M.wallS, 0.5), off: 5, ten: 0.25 }); x = x1; } }
  V += ws + LK.blades(ox0, ox1, VBc + 6, 90, 60, sd + 12, dw ? [M.skyDawn2, M.frostG, mix(M.skyDawn3, M.frost, 0.4)] : [M.grassS, M.grass, mix(M.grass, M.reveal, 0.35)], 0.05 * wave(t, 3.7));
  V += LK.blades(ox0, ox1, wy + 4, 38, 30, sd + 13, dw ? [M.skyDawn2, M.frostG] : [M.grass, M.grassS], 0.06 * wave(t, 3.2, 0.3));
  B += clipG(RECT(ox0, oy0, ox1, VBc), V);
  // jamb stones (both sides), lintel timber, worn sill step at the floor
  const jw = 46; B += shape(RECT(ox0 - jw, oy0 - 70, ox0, oy1), M.jamb, { seed: sd + 14, ink: 3.4, wob: 1.4, per: 90, shade: M.wallS, off: 8, cols: [M.wallStone, M.stoneTread], np: 3, pa: 0.3 }) + shape(RECT(ox1, oy0 - 70, ox1 + jw, oy1), M.jamb, { seed: sd + 15, ink: 3.4, wob: 1.4, per: 90, shade: M.wallS, off: -8, cols: [M.wallStone, M.stoneTread], np: 3, pa: 0.3 });
  for (let i = 0; i < 9; i++) { const y = lerp(oy0 - 40, oy1 - 40, i / 9); B += `<path d="M${ox0 - jw},${f1(y)}H${ox0}M${ox1},${f1(y + 40)}H${ox1 + jw}" stroke="${INK}" stroke-width="3" opacity=".55"/>`; }
  B += shape(RECT(ox0 - jw - 24, oy0 - 78, ox1 + jw + 24, oy0), M.wood, { seed: sd + 16, ink: 3.8, wob: 1.2, per: 100, shade: M.woodS, off: 9, cols: [M.woodS, M.wood], np: 3, pa: 0.4, extra: LK.dabs([ox0 - 70, oy0 - 78, ox1 + 70, oy0], 24, sd + 17, [M.woodS, M.tableLeg], 70, 5, 0.35) });
  B += shape(RECT(ox0 - jw - 24, oy1, ox1 + jw + 24, oy1 + 40), M.stoneTread, { seed: sd + 18, ink: 3.4, wob: 1.2, per: 100, shade: M.floorS, off: 8 });
  B += `<path d="${D(RECT(-20, oy1 + 38, W + 20, H + 20))}" fill="${M.floor}"/>` + `<path d="M-20,${oy1 + 130}H${W + 20}" stroke="${M.floorS}" stroke-width="6"/>`;
  // details of love: the horseshoe, points up, over the lintel (12 u, a nail in each hole); Brigid's rush cross to its right
  const hx = 540, hr = 6 * k * 0.9, hb = oy0 - 78 - 10, he = hb - hr * 1.15, hy = he, hsc = M.ironCold;   // U shape, points up; he = the tips' y, hb = the bottom
  const hp = `M${f1(hx - hr)},${f1(he)}A${f1(hr)},${f1(hr * 1.15)} 0 1 0 ${f1(hx + hr)},${f1(he)}`;
  const hs = `<path d="${hp}" fill="none" stroke="${INK}" stroke-width="${f1(hr * 0.5 + 5)}" stroke-linecap="round"/><path d="${hp}" fill="none" stroke="${hsc}" stroke-width="${f1(hr * 0.5)}" stroke-linecap="round"/><path d="M${f1(hx - hr * 0.55)},${f1(hb - hr * 0.3)}A${f1(hr * 0.9)},${f1(hr * 0.9)} 0 0 0 ${f1(hx + hr * 0.4)},${f1(hb - hr * 0.2)}" fill="none" stroke="${M.ironFacet}" stroke-width="3" stroke-linecap="round" opacity=".8"/>` + [0.18, 0.34, 0.66, 0.82].map((u) => `<circle cx="${f1(hx - hr * Math.cos(u * Math.PI))}" cy="${f1(he + hr * 1.15 * Math.sin(u * Math.PI))}" r="4.2" fill="${M.ironColdS}"/>`).join("");
  B += hs;
  const cxr = 780, cyr = oy0 - 36; let cr = ""; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.2; cr += `<path d="M${f1(cxr - Math.cos(a) * 42)},${f1(cyr - Math.sin(a) * 42)}L${f1(cxr + Math.cos(a) * 42)},${f1(cyr + Math.sin(a) * 42)}" stroke="${M.rush}" stroke-width="9" stroke-linecap="round"/>`; }
  B += `<circle cx="${cxr}" cy="${cyr}" r="8" fill="${M.rush}" stroke="${INK}" stroke-width="2"/>` + cr + `<circle cx="${cxr}" cy="${cyr}" r="6" fill="${M.wood}"/>`;
  if (legacy) {
  // the upper leaf swung open INWARD: seen nearly edge-on on the hearth side (left), in front of the jamb
  const ul = [[ox0 - 4, oy0 - 6], [ox0 + 70, oy0 + 34], [ox0 + 70, edgeY - 36], [ox0 - 4, edgeY - 6]];
  F += shape(ul, dc, { seed: sd + 20, ink: 4, wob: 1.2, per: 90, shade: dcS, off: 14, side: 1, cols: [dcS, dc], np: 3, pa: 0.3, extra: [0.25, 0.5, 0.75].map((u) => `<path d="M${f1(lerp(ox0 - 4, ox0 + 70, u))},${oy0 + 30 * u}V${f1(lerp(edgeY - 6, edgeY - 36, u))}" stroke="${dcS}" stroke-width="4"/>`).join("") + [oy0 + 120, edgeY - 120].map((y, i) => `<path d="${D(RECT(ox0 - 4, y - 14, ox0 + 70, y + 14))}" fill="${M.bolt}"/>`).join("") });
  // the lower leaf: teal planks (6 of 13 u), two straps, bolt; the worn pale top rail the wise woman leans on; a thumb latch
  const ll = RECT(ox0, edgeY, ox1, oy1);
  let pl = ""; for (let i = 1; i < 6; i++) pl += `<path d="M${f1(ox0 + i * (ox1 - ox0) / 6)},${edgeY}V${oy1}" stroke="${INK}" stroke-width="3.4" opacity=".8"/>`;
  pl += LK.dabs([ox0, edgeY, ox1, oy1], 70, sd + 21, [dcS, mix(dc, M.moonS, 0.2)], 90, 6, 0.4);
  for (const y of [edgeY + 150, oy1 - 190]) { pl += `<path d="${D(RECT(ox0, y - 30, ox1, y + 30))}" fill="${M.doorRing}" stroke="${INK}" stroke-width="3.4"/>` + [0.08, 0.3, 0.5, 0.7, 0.92].map((u) => `<circle cx="${f1(lerp(ox0, ox1, u))}" cy="${y}" r="7" fill="${M.shutterDot}"/>`).join(""); }
  F += shape(ll, dc, { seed: sd + 22, ink: 4.2, shade: dcS, off: 16, side: -1, cols: [dcS, dc], np: 4, pa: 0.3, extra: pl });
  F += `<path d="${D(RECT(ox0 + 4, edgeY - 3, ox1 - 4, edgeY + 22))}" fill="${mix(dc, M.moonS, 0.55)}"/>` + LK.ink(`M${ox0},${edgeY}H${ox1}`, 3.6, sd + 23, 0.3) + LK.dabs([ox0 + 120, edgeY, ox1 - 120, edgeY + 18], 14, sd + 24, [M.moonS], 50, 4, 0.5);
  F += `<path d="${D(RECT(ox1 - 160, edgeY + 340, ox1 - 70, edgeY + 360))}" fill="${M.bolt}" stroke="${INK}" stroke-width="2.4"/><circle cx="${ox1 - 80}" cy="${edgeY + 350}" r="12" fill="${M.bolt}" stroke="${INK}" stroke-width="2.4"/>`;
  } else {
    // M7: two leaves on hinges at the hearth side (left). u 0 = closed (full opening width), 1 = swung inward = an edge-on strip 70 px wide with the free edge shrunk like the legacy upper leaf.
    // Dark planks at dawn (the room side of the door is in shade), the day teal otherwise. (f, g) = fraction across (hinge -> free edge) and down the leaf.
    const lc = dw ? mix(dcS, INK, 0.38) : dc, lcS = dw ? mix(dcS, INK, 0.62) : dcS, lcH = dw ? mix(dcS, M.moonS, 0.12) : mix(dc, M.moonS, 0.2), strapC = dw ? mix(M.doorRing, INK, 0.4) : M.doorRing;
    const leafG = (yT, yB, u, tT, tB, id, straps, bolt) => {
      const th = u * 84.1 * Math.PI / 180, xh = ox0 - 4 * u, xf = ox0 + (ox1 - ox0) * Math.cos(th), top = (f) => yT + tT * u * f, bot = (f) => yB - tB * u * f;
      const P = (f, g) => [lerp(xh, xf, f), lerp(top(f), bot(f), g)], hh = yB - yT;
      const quad = (f0, f1_, g0, g1) => [P(f0, g0), P(f1_, g0), P(f1_, g1), P(f0, g1)];
      let ex = ""; for (let i = 1; i < 6; i++) { const a0 = P(i / 6, 0), a1 = P(i / 6, 1); ex += `<path d="M${f1(a0[0])},${f1(a0[1])}L${f1(a1[0])},${f1(a1[1])}" stroke="${INK}" stroke-width="${n(Math.max(1.6, 3.4 * Math.min(1, (xf - xh) / 300)))}" opacity=".8"/>`; }
      ex += LK.dabs([Math.min(xh, xf), Math.min(yT, yB), Math.max(xh, xf), Math.max(yT, yB)], 60, sd + id, [lcS, lcH], 90 * Math.max(0.2, 1 - 0.8 * u), 6, 0.4);
      for (const off of straps) { const g = (off < 0 ? hh + off : off) / hh, dg = 30 / hh; ex += `<path d="${D(quad(0, 1, g - dg, g + dg))}" fill="${strapC}" stroke="${INK}" stroke-width="3.4"/>`; for (const f of [0.08, 0.3, 0.5, 0.7, 0.92]) { const c = P(f, g); ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${n(7 * Math.max(0.35, 1 - 0.65 * u))}" fill="${dw ? mix(M.shutterDot, INK, 0.35) : M.shutterDot}"/>`; } }
      if (bolt) { ex += `<path d="${D(quad(0.765, 0.897, bolt - 10 / hh, bolt + 10 / hh))}" fill="${M.bolt}" stroke="${INK}" stroke-width="2.4"/>`; const c = P(0.882, bolt); ex += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${n(12 * Math.max(0.35, 1 - 0.65 * u))}" fill="${M.bolt}" stroke="${INK}" stroke-width="2.4"/>`; }
      return { svg: shape([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], lc, { seed: sd + id, ink: 4.2, wob: 1.2, per: 90, shade: lcS, off: 14, side: u > 0.5 ? 1 : -1, cols: [lcS, lc], np: 4, pa: 0.3, extra: ex }), P, quad };
    };
    const UL = leafG(oy0 - 6, edgeY - 6, up, 40, 30, 20, [120, -120], 0.86), LL = leafG(edgeY, oy1, lo, 34, 30, 22, [150, -190], 0.41);
    F += UL.svg + LL.svg;
    // the worn pale top rail of the lower leaf (the wise woman's rail) follows its top edge
    F += `<path d="${D(LL.quad(0.006, 0.994, -0.004, 25 / (oy1 - edgeY)))}" fill="${mix(lc, M.moonS, 0.55)}"/>` + LK.dabs([ox0 + 120, edgeY, ox1 - 120, edgeY + 18], Math.round(14 * (1 - lo)), sd + 24, [M.moonS], 50, 4, 0.5);
  }
  // the cradle at lower left (CS callback; a flat dark hood otherwise)
  const cradleBox = [0, 1380, 420, 1920];
  if (typeof o.cradle === "function") F += o.cradle(cradleBox);
  else if (o.cradle !== false) F += csCradle(cradleBox, 8, 1430);
  else F += shape([[0, 1930], [0, 1640], [60, 1480], [200, 1400], [340, 1440], [400, 1580], [420, 1930]], M.cradleSh, { seed: sd + 25, ink: 5, ten: 0.5, shade: M.wickerS, off: 10, extra: LK.dabs([0, 1400, 420, 1930], 40, sd + 26, [M.wickerS, M.cradleSh], 50, 8, 0.4) });
  // light: day through the opening onto the leaf rail + the floor, the relit fire (250 px, behind camera) warm at the left
  L += LK.lightBlobs((ox0 + ox1) / 2, oy1 + 90, [420, 280], M.moon, [0.05, 0.07], sd + 30, 0.25);
  L += LK.lightBlobs(60, 1700, [380, 260, 150], M.fireGlow, [0.08, 0.1, 0.12 + 0.02 * wave(t, 1.9)], sd + 31, 0.9);
  if (!legacy && lo > 0) L += LK.lightBlobs((ox0 + ox1) / 2, oy1 + 40, [560, 380, 220], M.spill, [0.06 * lo, 0.1 * lo, 0.14 * lo], sd + 32, 0.5);   // M7: the dawn spills in over the floor as the lower leaf opens
  return { back: B, front: F, light: L, at: { edgeY, rail: [ox0, edgeY - 3, ox1, edgeY + 22], opening: [ox0, oy0, ox1, oy1], lintelY: oy0, horseshoe: { x: hx, y: f1((he + hb) / 2), r: f1(hr) }, cross: { x: cxr, y: cyr }, cradle: cradleBox, k } };
}

// ================================================================ doorstep: shots 31-32 (DS), ref 5 in ref px x 1.1477
export function doorstep(c, t, o = {}) {
  const { sd } = prep(c, o, "DS"), S = 1080 / 941, warm = clamp(t / 9) * 0.25;
  const dc = M.door, dcS = M.doorS, drift = 4 * Math.sin(t * 1.3) + 2 * Math.sin(t * 2.9 + 1);   // spill edge drift <= 6 px
  let B = "", L = "", F = "";
  const R = (x0, y0, x1, y1) => RECT(x0, y0, x1, y1);
  // ---- sky (x 170-900): deep indigo up top, bands lighter toward the hill, rose streaks that warm with t, a thin warm band at the horizon
  const sk = R(170, 100, 900, 640);
  let sky = `<path d="${D(R(160, 100, 910, 650))}" fill="${colKeep(M.skyDawn0)}"/>`;
  const rose = colKeep(M.skyDawn1);
  [[205, 438, 420, 26, 0], [560, 478, 330, 30, 1], [235, 524, 505, 34, 2], [430, 396, 270, 24, 3]].forEach(([x, y, w, h, i]) => { sky += cloudStreak(x + 6 * Math.sin(t * 0.25 + i), y, w, h, rose, 1); });   // 4 flat rose bands, 26-39 ref px thick, 261-523 long (Fable 6)
  // far hill (the rath) + a neighbour's chimney with a thin smoke line, ground, grass
  sky += `<path d="${D(cut([[160, 612], [330, 566], [470, 584], [610, 560], [760, 580], [910, 590], [910, 650], [160, 650]], sd + 10, 3, 80))}" fill="${M.skyDawn2}"/>`;
  const smx = 330; let sm = `M${smx},572`; for (let i = 1; i <= 14; i++) sm += `L${f1(smx + 3 * i + 6 * Math.sin(i * 0.6 + t * 0.8) * (i / 14) + warm * 10)},${572 - 13 * i}`;
  sky += `<path d="${D(R(smx - 7, 566, smx + 5, 578))}" fill="${mix(M.skyDawn2, M.skyNight, 0.5)}"/><path d="${sm}" fill="none" stroke="${mix(stopOf("chSkin", 0.55), M.skyDawn0, 0.5)}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
  sky += `<path d="${D(cut(R(160, 625, 910, 900), sd + 11, 3, 90))}" fill="${M.skyDawn3}"/>`;
  sky += `<path d="${D(cut(R(160, 700, 910, 900), sd + 12, 3, 90))}" fill="${mix(M.skyDawn3, M.grass, 0.55)}"/>` + LK.blades(170, 900, 830, 70, 70, sd + 13, [M.grass, M.grassS, mix(M.grass, M.skyDawn3, 0.5)], 0.03 * wave(t, 3.4));
  B += clipG(R(160, 100, 910, 900), sky);
  // ---- frost row A (behind, on the verge) and the glint
  B += fernRow([235, 450, 740, 835], 805, 140, sd + 20, t, M.fern, mix(M.fern, M.frost, 0.5), M.frost, 0.05);
  // ---- the flagstone step (ref 5): a back slab, joints, two lower courses; frost row B along the front edge; a darker front face
  let st = LK.patches([0, 860, 941, 1672], [M.floorS, M.stoneTread, M.floor], sd + 21, 7, 0.28) + LK.dabs([0, 860, 941, 1672], 60, sd + 22, [M.floorS, mix(M.floor, M.skyDawn0, 0.3)], 80, 7, 0.28);
  const seams = [[868, 170, 900, 0], [1000, 120, 900, 0.5], [1240, 0, 941, 0], [1405, 0, 941, -0.012], [1512, 150, 941, 0]]; // y, x0, x1, sag
  seams.forEach(([y, x0, x1, sg]) => { st += `<path d="M${x0},${y}Q${(x0 + x1) / 2},${y + (sg || 0) * 120} ${x1},${y + (sg || 0) * 30}" fill="none" stroke="${INK}" stroke-width="4" opacity=".95"/>`; });
  [[790, 868, 1000], [330, 1000, 1240], [610, 1240, 1405], [495, 1405, 1512], [770, 1340, 1405], [255, 1512, 1620], [715, 1512, 1620]].forEach(([x, y0, y1]) => { st += `<path d="M${x},${y0}V${y1}" stroke="${INK}" stroke-width="3.6" opacity=".9"/>`; });
  B += shape(R(-10, 868, 951, 1690), M.stoneTread, { seed: sd + 23, extra: st });
  B += `<path d="${D(R(-10, 1616, 951, 1690))}" fill="${M.floorS}" opacity=".7"/>`;
  // ---- warm spill ON the step (two soft steps, painted into the back so the baby lies in it): hugs the door foot, reaches the baby's head + pillow
  const dr0 = drift;
  const sid1 = nid("sf"), sid2 = nid("sf");
  B += `<filter id="${sid1}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="${sid2}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>`;
  B += `<path d="${LK.smoothPath([[-10, 950], [176 + dr0, 940], [292 + dr0, 1010], [352 + dr0, 1120], [336 + dr0, 1250], [250 + dr0, 1335], [-10, 1360]], true, 0.4)}" fill="${M.spill}" opacity="${n(0.82 + 0.03 * wave(t, 2.3))}" filter="url(#${sid1})"/>`;   // step 1: M.spill, to the baby's head + pillow
  B += `<path d="${LK.smoothPath([[-10, 990], [120 + dr0, 985], [200 + dr0, 1048], [244 + dr0, 1140], [214 + dr0, 1220], [-10, 1250]], true, 0.4)}" fill="${M.fireSpill}" opacity="${n(0.8 + 0.03 * wave(t, 1.9))}" filter="url(#${sid2})"/>`;   // step 2: M.fireSpill core hugging the door foot
  B += fernRow([60, 255, 430, 640, 790, 920], 1655, 230, sd + 24, t, M.fern, mix(M.fern, M.frost, 0.5), M.frost, 0.0);
  B += LK.blades(20, 940, 1672, 70, 24, sd + 25, [M.grass, M.grassS], 0.02 * wave(t, 3.9));
  // ---- the pale stone wall on the right (ref 5): cracked limewash top, grey ashlar blocks below
  B += shape(R(860, 100, 960, 960), M.wallStone, { seed: sd + 26, ink: 3.2, wob: 2, per: 90, shade: mix(M.wallStone, M.wallS, 0.5), off: 10, side: -1, extra: `<path d="${LK.smoothPath([[930, 190], [892, 260], [926, 330], [888, 420], [912, 480]], false, 0.5)}" fill="none" stroke="${INK}" stroke-width="3" opacity=".75"/>` });
  [[540, 90], [640, 110], [745, 100], [850, 110]].forEach(([y, h], i) => { B += shape(R(852 + (i % 2) * 8, y, 944, y + h), M.stoneTread, { seed: sd + 30 + i, ink: 3, wob: 1.5, per: 40, shade: M.floorS, off: 6, side: -1 }); });
  // ---- the door on the left (teal planks, straps, bolt) + its jamb; the thatch lip above everything
  const dl = [[-10, 100], [172, 130], [176, 930], [-10, 1000]];
  let dp = ""; for (const x of [58, 112]) dp += `<path d="M${x},100V1000" stroke="${INK}" stroke-width="3" opacity=".75"/>`;
  dp += LK.dabs([0, 100, 175, 1000], 40, sd + 33, [dcS, mix(dc, M.moonS, 0.15)], 70, 6, 0.4);
  for (const [y0, y1] of [[200, 262], [676, 756]]) dp += `<path d="${D([[-10, y0], [160, y0 + 8], [160, y1 + 8], [-10, y1]])}" fill="${dc}" stroke="${INK}" stroke-width="3.6"/><path d="${D(R(-10, y1 - 12, 160, y1 + 8))}" fill="${dcS}" opacity=".55"/>` + [[20, 18], [88, 22], [146, 26]].map(([x, dy]) => `<circle cx="${x}" cy="${(y0 + y1) / 2 + 4 + dy * 0.1}" r="9" fill="${M.shutterDot}" stroke="${INK}" stroke-width="2.4"/>`).join("");
  dp += `<path d="${D(R(52, 454, 196, 496))}" fill="${M.bolt}" stroke="${INK}" stroke-width="3.6"/><path d="${D(R(52, 454, 196, 466))}" fill="${mix(M.bolt, M.moonS, 0.25)}" opacity=".6"/>`;
  B += shape(dl, dc, { seed: sd + 34, ink: 4.2, shade: dcS, off: 16, side: -1, cols: [dcS, dc], np: 3, pa: 0.3, extra: dp });
  B += `<path d="${LK.smoothPath([[172, 130], [180, 520], [178, 930]], false, 0.4)}" fill="none" stroke="${INK}" stroke-width="5"/>`;
  // thatch lip (Fable 6): a thin eave band + a fringe of SINGLE hanging straw strands, 10-17 ref px wide (12-20 px of the page), 78-148 long (90-170), uneven, dark gaps between; no icicles
  const gap = mix(M.thatchS, INK, 0.55), tl = [[-10, -10], [951, -10], [951, 52]]; for (let x = 930; x > -10; x -= 40) tl.push([x, 60 + 50 * hash(sd + x * 3)]); tl.push([-10, 52]);
  F += shape(tl, gap, { seed: sd + 41, ink: 0 });
  F += `<path d="${D(R(-10, -10, 951, 36))}" fill="${M.thatch}"/>` + LK.dabs([0, 0, 941, 40], 70, sd + 40, [M.thatchS, M.thatchTip, M.thatch], 60, 9, 0.7);
  const cols = [M.straw, M.thatch, M.thatchTip, M.straw, M.thatchS];
  for (let x = -6, i = 0; x < 950; i++) { const w = 10 + 7 * hash(sd + i * 3), L = 78 + 70 * Math.pow(hash(sd + i * 7 + 1), 0.8) * (x > 170 && x < 880 ? 1 : 0.85), y0 = 22, y1 = y0 + L, lean = (hash(sd + i * 5 + 2) - 0.5) * 8, c = cols[Math.floor(hash(sd + i * 11) * 5)];
    F += `<path d="M${f1(x)},${y0}L${f1(x + w)},${y0}L${f1(x + w * 0.86 + lean)},${f1(y1 - 6)}L${f1(x + w / 2 + lean)},${f1(y1)}L${f1(x + w * 0.14 + lean)},${f1(y1 - 6)}Z" fill="${c}" stroke="${INK}" stroke-width="1.6" stroke-opacity=".45"/><path d="M${f1(x + w * 0.3)},${y0 + 6}L${f1(x + w * 0.3 + lean * 0.7)},${f1(y1 - 10)}" stroke="${M.thatchS}" stroke-width="1.8" opacity=".5"/>`;
    x += w + 1 + 5 * hash(sd + i * 13 + 4); }
  F += `<path d="M-10,36H951" stroke="${INK}" stroke-width="3.6" opacity=".6"/>`;
  // ---- warm spill from the open door (screen): a yellow strip on the door, the orange wedge on the step, edge drifts <= 7 px, breathes
  const dr = drift;
  L += `<path d="${D([[-10, 790], [58 + dr, 820], [66 + dr, 950], [-10, 1004]])}" fill="${M.fireSpill}" opacity=".32"/>`;   // the strip on the door foot
  L += LK.lightBlobs(40, 1200, [380, 260, 140], M.fireSpill, [0.03, 0.05, 0.06], sd + 50, 1.1);
  // ---- slots: the baby bundle (head left, lying on the step) and the mother's hand + sleeve from the top-right. Nothing drawn unless o.slots (sheet check).
  const px = (v) => v * S, at = { baby: [px(20), px(1000), px(910), px(1340)].map(f1), babyHead: [83, 1100, 308, 300], contact: { x: 532, y: 1118 }, hand: [516, 690, 792, 1125], arm: { x0: f1(px(590)), x1: f1(px(830)), y: 150 }, spillEdgeDx: f1(dr), S };
  const slots = o.slots ? `<g fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 7"><rect x="${at.baby[0]}" y="${at.baby[1]}" width="${f1(at.baby[2] - at.baby[0])}" height="${f1(at.baby[3] - at.baby[1])}"/><rect x="${at.hand[0]}" y="${at.hand[1]}" width="${at.hand[2] - at.hand[0]}" height="${at.hand[3] - at.hand[1]}"/><rect x="${at.babyHead[0]}" y="${at.babyHead[1]}" width="${at.babyHead[2]}" height="${at.babyHead[3]}"/><circle cx="532" cy="1118" r="9" fill="#fff"/></g>` : "";
  const wrap = (s) => `<g transform="scale(${S.toFixed(4)})">${s}</g>`;
  return { back: wrap(B), front: wrap(F) + slots, light: wrap(L), at };
}
