// Erlking legend: SETS, PROPS, EFFECTS and LIGHT as a code-drawn SVG library (prefix ES; spec storyboards/series/legend/erlking/DESIGN-SETS.md, 3 Dec 2026).
// THE LOOK (T-L1, 3 Dec 2026): La Lechuza / Night Marchers, painted by a human hand (docs/rules/design-guide.md "The folklore look"). Every colour comes from LK.M
// (legend-erlking-look.mjs) after LK.mood(st.threat ?? LK.STATE[st.light]): a set takes st.threat to override its light state's default threat. Gradient sky with a hot
// rose-orange band low at the horizon, a big cream moon with a painted halo (LK.lightBlobs) and craters, clouds, star sparks; crooked painterly alders in 3 rows of value
// (treeFar / treeMid / bark) with tone patches, bark dabs, swelling ink, a moon rim on the left (the moon is behind-left), forks, twigs, catkins; road dirt with dabs, ruts and
// puddles that hold the moon and the lantern; verges of single grass blades with frost on the tips; fog tongues fogS / fog / fogL with lit tops; warm light as lightBlobs (screen).
// Same 2D screen-space convention as legend-krampus-sets.mjs: a set view is drawn in 1080 x 1920 px at the layout of its shot (the spec's y / x numbers) and framed by a camera
// cam = { x, y, z } (set point at the frame centre, z = zoom; CAM.<view> = the frame-0 camera). Deterministic: hash() seeds only, no Math.random, no clock; motion takes t (s) or st keys.
// People, the horse, the king, the daughters and the gift flower are NOT drawn here: grey placeholder silhouettes (flat #6a6a7a at 0.5, st.ph 1|0, default 1) of the right size sit
// where the spec puts them, and every set returns their places as SLOTS (set px) + screen (the same through camPt).
//
// USAGE   import * as E from "./legend-erlking-sets.mjs";  E.resetIds();
//   const r = E.forest(E.CAM.side, t, { light: "LF" });          // the set call sets LK.mood (its light state's threat, or st.threat)
//   svg = `${r.svg}${people...}${E.grade()}${E.vignette()}${E.defs()}`   (defs() = LK.defs() in the set's mood: put it AFTER the set call in the code (any place in the page);
//   grade() = light paper grain + LK.grade(); vignette() = LK.vignette (needs defs). The set's own sky gradient is inline, so the set also reads right without defs.)
//   a set returns { svg, slots, screen, layers } : slots = people / horse / king places in set px; layers { back, front } where a pass-by element must go IN FRONT of the people
//   (composite back + people + front; svg = back + placeholders + front). A prop returns an svg string in LOCAL CM (base at y 0, up = -y, unless the header line says origin = ...): prop(x, y, k, st), k = px per cm.
//
// EXPORTS  LIGHT  light(name, threat)  CAM  SETS  VIEWS  defs() vignette(a) grade() frame(cam,svg) camPt(cam,p) resetIds()  SPEED (gallop table)  gallopOffsets(speed,t)
//  LIGHT   thin map of the light states LF MM WF FD DK FL FC UC6 UC15 -> { poolOn, poolR, poolA, moonR, yardDim, name } (no colours). light(name, threat) sets LK.mood and returns
//          the palette object the sets draw with (sky[3], sky3, sky4, fog[lit, body], fogS, road, tree, rim, verge, grass, bank, water ... every value read from LK.M).
//  SETS    registry { forest, rig, meadow, willows, ford, farm } = { name, fn, states { key: st }, main (the state key list the sheet uses), mainView }.
//  SETS (cam, t, st)   every one: st.light (set default in brackets), st.threat (overrides LK.STATE[light]), st.view (the shot's layout, see VIEWS), st.ph 1|0 placeholders (1)
//   forest   SET 1 [LF]  alder wood road. views: side (shot 1, ground line 1500) | wide (7, horizon 1180, crown above the far treeline, wayside cross) | roadside (10, 3/4 fwd + gold carousel st.gold 0..1 wind) |
//            verge (11, st.flowers 0..1 roadside flowers open as the chest passes) | lowfront (44, V road to y 1100) | hooves (45, cart ruts + puddles) | legs (48).
//            st { speed m/s (8.8 gallop, 5 canter, 1.6 walk; the parallax of DESIGN-SETS), gust 0|1 (12 leaves, shot 14), swing deg (lantern, default 12 sin at 2.5 Hz), lantern 0|1 (pool + the saddle lantern slot), fogBoost,
//            scroll { speed m/s, t s } (views verge | roadside; default off): the road, verge, trees, flowers, fence, fog and foreground pass right to left at the DESIGN-SETS gallop-parallax rates for that speed (ground 87 / near 174 / mid 29 / far 11 px per 30 fps frame at 8.8 m/s, linear in speed), wrapping seamlessly, deterministic in scroll.t (default: the clock t); the horse and king stay,
//            ring false (view roadside: the set's own gold carousel off; default on, the board draws the only ring) }.
//            DK (44-48): same view with st.light "DK": no warm pool, fog brighter. slots: horse {x,y hoof,k px/u}, boy, father, king, lantern {x,y hook}, chest {x}, cross {x,y}.
//   rig      SET 2 [LF] riding-close rig: st { plate "P-FOREST"|"P-MEADOW"|"P-WILLOW"|"P-FORD"|"P-DARK", speed, bob 0|1 (riders 6 u at 2.5 Hz; the king 0), props 1|0 (saddle + horn + blanket + lantern pool + reins),
//            uc 0|6|15 (the sub-set UNDER THE CLOAK: ochre tent 600-900 px, slit at screen-left, face / fist at y 900-1200; 15 = glow only), hornZoom 1 (shot 19: horn 260 px) } . slots: boy, father, king, fist, lantern, horn.
//   meadow   SET 3 [MM] moonlit terrace. views: track (16) | shoulder (18, st.window 1 the far farm dot at (430,1150)) | reverse (25, fog + crown streaming at 2x; st.crown 0 drops the static fog crown at (640,1526), default keeps it). props: hay rack, rail fence, boundary stone, lone pollard. track: st.scroll { speed m/s, t s } (default off) = treeline, willows, fog, grass, road stones / leaves / puddles, fence, rack, stone, pollard and hero trunks pass right to left at the gallop-parallax rates (shot 16: speed 5); the horse and king stay.
//   willows  SET 4 [WF] sunken lane + 11 pollard willows. views: low (20) | bank (22, 3 grey daughters) | wide (26) | trunk (27, near trunk 1280 px + moon patch) | lane (23, plate for the cradle arms).
//            st { freeze 0|1 (26: every whip stops on one frame), fog rising 40 px/s, pool false (every view: no lantern pool on the road; default on) }.
//   ford     SET 5 [FD] views: overBacks (28) | waterline (29) | bankTop (31, st.disc 1 still disc r 160 u + 11 floating flowers) | across (32) | side (33) | behind (34) | farBank (36, light DK, st.leash {slack 1..0, pulse, rise, from [x, y] = where the leash starts (the fist; default [640,1330]; slots.fist / leashFrom follow)}).
//            st { drops 0..1 (20 drops off the horse), speed (current 260 px/s), rag 0|1 (the fog rag on the pole), blowout s (shot 35: seconds since the lantern flame leaned) }.
//   farm     SET 6 [FL] views: shoulder (51, window grows with st.push 0..1 to 420 px) | yard (52) | close (53-56) | gate (58, fog crown st.crown 0..1 + st.slump 0..1). light "FC" for 55-58.
//            st { flare s (shot 54: seconds since "home"), flameBend deg, dogChain 1 }.
//  PROPS (x, y, k, st) local cm. SETS-owned only (colours from LK.M at the current mood):
//   lantern {swing deg, flame "on"|"lean"|"bead"|"out", s}  origin = the top of the ring on the iron hook (hangs down), 34 u tall, hero size 420 px = k 12.4    saddle {horn 0|1, hornOnly}  origin = the seat centre on the horse's back
//   gate {open 1}  origin = the ground between the two stone-capped posts, 130 u high      motherLamp {}  origin = the base, 24 u tall, grip = the ring on top (0,-24)
//   cross {missing 1}  wayside cross with a gabled shingle roof (one shingle gone, the moon through the gap), a bunch of dried flowers tied on, 170 u   brushwood {}  bundles + frost   log {}  fallen alder + bracket fungus
//   hayRack {}   railFence {}  split rails, frost on the tops   boundaryStone {}   pollard {t, freeze}   footbridge {}   withies {}   eelTrap {}   reeds {}
//   fordPole {rag 0|1, t}   steppingStones {}   cartWheel {}   snag {rag}   woodpile {axe 1}   well {}   horseshoe {lit 0..1}   bench {}   kennel {}   moonPatchProp (see effects)
//  EFFECTS (screen px; s = seconds since the event, t = clock)
//   tongue(x,y,len,h,seed,tones,{dir,curl,a}) one fog tongue lying flat on the ground, fogS underside + body + lit core + a lit top rim, its tip curling into a small spiral   fogBand(L,y,h,seed,{off,count,dir,a}) ground fog: 3 layers of such tongues
//   alder(L,x,yb,ht,wb,seed,{lvl 0 far | 1 mid | 2 near, shade (body), dark, lit, rim}) one crooked bare alder (2-3 bends, fork in the upper third, 3-6 branches, twigs, catkins)   alderWood(L,seed,{yb,off:{a,b,c,band},hs,w,far:{yb,ht},lvlMax}) the far band + 3 rows of value
//   lanternPool(L,x,y,{w 250,sq,seed}) the warm pool on the ground: painted lightBlobs (screen) over a dim shade, centre 2:1 (POOLS logs each one for the sheet's measure)   fogBank(L,y0,y1,seed)   rings(x,y,r,col,aPeak,{steps,sq,seed}) a painted light (screen blobs)
//   frost(x,y,R,prog,seed,{skin,arms,a0,span})   FROST SPREAD lacy fern patch (3 / 2.4 / 1.5 px strokes, tip stars <= 14 px; arms 8 -> 14 and 3 branch levels as R passes 120 px)    FROST_T  the eight timings of DESIGN-SETS
//   leash(a,b,{t,slack,pulse})   FOG LEASH 10 -> 40 px, 3 strands    floatingFlowers(cx,cy,rx,ry,t,k)   goldCarousel(cx,cy,t,{wrist,prog})   blowout(x,y,k,s)   fistGlow(x,y,k,pulse)   fistFlare(x,y,k,s)
//   moonPatch(poly,{seed})   MOON PATCH moonlit painted bark (T-C2; was a flat #cfe6ff)    flowerHalo(x,y,k)   fogCrown(x,y,hPx,slump,seed)   fogHands(pts,s,seed)   roadsideFlowers(x0,y,k,chestX,t)   farWindow(x,y,wPx)   droplets(x,y,s)
//  HOOKS  the people / horse / king / daughters / flower are the other builders'; useProps({ horse, rider, king, girl, flower }) registers a drawer (x, y, h, st) that replaces the grey placeholder (none wired yet).
import { n, mix, lerp, clamp, ease, hash, INK, W, H } from "./legend.mjs";
import * as LK from "./legend-erlking-look.mjs";
const M = LK.M;

const TAU = Math.PI * 2;
const n3 = (v) => Math.round(v * 1000) / 1000;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const op = (v) => Math.round(clamp(v) * 100) / 100;
let ZK = 1, UID = 0;
export const POOLS = [];   // every lanternPool placed since resetIds (the sheet script measures the 2:1 on them)
export function resetIds() { UID = 0; POOLS.length = 0; }
const ik = (w = 3) => `stroke="${INK}" stroke-width="${n3(w / ZK)}" stroke-linejoin="round" stroke-linecap="round"`;
const pt = (p) => `${n(p[0])},${n(p[1])}`;
const D = (a, close = true) => "M" + a.map(pt).join(" L") + (close ? " Z" : "");
// a closed polygon with ink (o.ink px, 0 = none) and an optional opacity
const shp = (a, fill, o = {}) => `<path d="${D(a)}" fill="${fill}"${o.op != null ? ` opacity="${op(o.op)}"` : ""} ${o.ink === 0 ? "" : ik(o.ink ?? 3)}/>`;
const ln = (a, col, w, o = {}) => `<path d="${D(a, false)}" fill="none" stroke="${col}" stroke-width="${n3(w)}" stroke-linecap="round" stroke-linejoin="round"${o.op != null ? ` opacity="${op(o.op)}"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
const ell = (cx, cy, rx, ry, fill, extra = "") => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const rectp = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// seeded wobble: every edge longer than 80 px (scaled by k px/unit) gets points every ~60 px pushed +-amp px along the normal (closed polygon, or open with closed=false)
function wpts(a, seed, amp = 2, k = 1, closed = true) {
  const out = [], m0 = closed ? a.length : a.length - 1;
  for (let i = 0; i < m0; i++) {
    const p = a[i], q = a[(i + 1) % a.length]; out.push(p);
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * k;
    if (L > 80) { const m = Math.round(L / 60), l = L / k, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; for (let j = 1; j < m; j++) { const u = j / m, d = jit(seed + i * 131 + j * 5.3, amp / k); out.push([lerp(p[0], q[0], u) + nx * d, lerp(p[1], q[1], u) + ny * d]); } }
  }
  if (!closed) out.push(a[a.length - 1]);
  return out;
}
const blobPts = (x, y, rx, ry, seed, cnt = 14, amp = 0.06) => Array.from({ length: cnt }, (_, i) => { const an = i / cnt * TAU, k = 1 + jit(seed + i * 3.1, amp); return [x + Math.cos(an) * rx * k, y + Math.sin(an) * ry * k]; });
const blobD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const blob = (x, y, rx, ry, seed, fill, extra = "", cnt = 14, amp = 0.06) => `<path d="${blobD(blobPts(x, y, rx, ry, seed, cnt, amp))}" fill="${fill}" ${extra}/>`;
const P = (x, y, k, inner, rot = 0) => `<g transform="translate(${n(x)},${n(y)})${rot ? ` rotate(${n(rot)})` : ""} scale(${n3(k)})">${inner}</g>`;
const mk = (a, b, u) => mix(a, b, u);
// a curved stroke through points (quadratic midpoints): softer than ln for hand marks
const curve = (a) => { if (a.length < 3) return D(a, false); let d = `M${pt(a[0])}`; for (let i = 1; i < a.length - 1; i++) { const m = [(a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2]; d += ` Q${pt(a[i])} ${i === a.length - 2 ? pt(a[i + 1]) : pt(m)}`; } return d; };
const inkC = (a, w, seed, k = 1) => LK.ink(curve(a), w / ZK, seed, k);
// a broken painted rim (moon edge): long dashes, seeded
const rimLn = (a, col, w, seed, o = {}) => `<path d="${curve(a)}" fill="none" stroke="${col}" stroke-width="${n3(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op(o.op ?? 0.9)}" stroke-dasharray="${Array.from({ length: 6 }, (_, i) => n(i % 2 ? 8 + hash(seed + i) * 26 : 60 + hash(seed + i) * 160)).join(" ")}"/>`;

// ---------------------------------------------------------------- LIGHT: the light states of DESIGN-SETS as a thin map (no colours: colours come from LK.M after LK.mood)
export const LIGHT = {
  LF: { poolOn: 1, poolR: 215, poolA: 0.55, moonR: 125, name: "LF lantern + fog" },
  MM: { poolOn: 1, poolR: 140, poolA: 0.55, moonR: 135, name: "MM moon meadow" },
  WF: { poolOn: 1, poolR: 200, poolA: 0.55, moonR: 120, name: "WF willow fog-glow" },
  FD: { poolOn: 1, poolR: 200, poolA: 0.5, moonR: 120, name: "FD ford" },
  DK: { poolOn: 0, poolR: 0, poolA: 0, moonR: 120, name: "DK dark (lantern dead)" },
  FL: { poolOn: 1, poolR: 260, poolA: 0.5, moonR: 100, yardDim: 0.16, name: "FL farm lamp" },
  FC: { poolOn: 1, poolR: 180, poolA: 0.5, moonR: 100, yardDim: 0.4, name: "FC farm cold" },
  UC6: { poolOn: 1, name: "UC6 under the cloak (lantern slit)" }, UC15: { poolOn: 0, name: "UC15 under the cloak (fist glow)" },
};
// set the mood for a light state (or an explicit threat) and return the palette the sets draw with: every value is read from LK.M
export function light(key, threat) {
  LK.mood(threat ?? LK.STATE[key] ?? 0);
  const B = LIGHT[key] ?? LIGHT.LF, dk = key === "DK", uc15 = key === "UC15", tq = Math.max(0, LK.threat()), lift = (c) => mk(c, M.fog, 0.4 * tq);   // lift: carry-over shade tones rise toward the fog as threat rises (A8 near-black)
  return CURL = { key, ...B,
    sky: [M.sky0, M.sky1, M.sky2], sky3: M.sky3, sky4: M.sky4, cloud: M.cloud, halo: M.halo, moon: M.moon, moonS: M.moonS,
    fog: [M.fogL, M.fog], fogS: M.fogS,
    road: [M.dirt, lift(mk(M.dirtS, M.dirt, 0.35))], dirt2: M.dirt2, rut: mk(M.dirtS, INK, 0.3), puddle: M.water2, ground: M.dirtS,
    tree: [M.bark, lift(M.barkS)], treeFar: M.treeFar, treeMid: M.treeMid, rim: M.barkL, twig: M.twig,
    verge: mk(M.grass, M.dirtS, 0.3), grass: [M.grass2, M.grass], grassL: M.grassL, frost: M.frost,
    bank: [mk(M.grass2, M.dirt, 0.45), lift(mk(M.grass, M.dirt, 0.5))], stream: M.water2, glint: M.waterL, reed: mk(M.grass, M.thatch, 0.35),
    water: mk(M.water, M.water2, 0.4), streak: mk(M.water2, M.waterL, 0.25), foam: M.waterL, disc: mk(M.water, M.fogS, 0.25),
    yard: [lift(mk(M.dirt, M.dirt2, 0.3)), lift(mk(M.dirt, M.dirtS, 0.4))], thatch: [M.thatch, lift(mk(M.thatch, INK, 0.3))], plaster: [mk(M.plaster, M.timber, 0.12 * (1 - tq)), lift(mk(M.plaster, M.timber, 0.45))], beam: lift(M.timber), pane: M.lamp, bar: mk(M.timber, INK, 0.4),
    pool: M.lamp, flame: dk ? M.kEye : M.lamp, flameCore: dk ? M.kEye : M.flame,
    lining: uc15 ? [mk(M.blush, M.fogS, 0.3), mk(M.blush, M.fogS, 0.72)] : [mk(M.lining, M.hat, 0.3), mk(M.lining, M.hat, 0.68)], slit: uc15 ? M.halo : M.lamp,
  };
}
const dimmed = (L) => L.yardDim ? { ...L, yard: L.yard.map((c) => mk(c, M.sky1, L.yardDim * 0.5)) } : L;

// ---------------------------------------------------------------- frame, cameras, defs, grade
export const defs = () => LK.defs();
export const vignette = (a = 0.19) => `<g opacity="${op(a / 0.25)}">${LK.vignette()}</g>`;   // default 0.19 = 75 % of LK.vignette (A8: near-black under 12 % in every cell)
export const grade = () => LK.grain(7, 0.045) + LK.grade();
export const frame = (cam, svg) => `<g transform="translate(${W / 2},${H / 2}) scale(${(cam.z ?? 1).toFixed(4)}) translate(${n(-cam.x)},${n(-cam.y)})">${svg}</g>`;
export const camPt = (cam, p) => ({ ...p, x: W / 2 + (p.x - cam.x) * (cam.z ?? 1), y: H / 2 + (p.y - cam.y) * (cam.z ?? 1), k: (p.k || 0) * (cam.z ?? 1), h: p.h != null ? p.h * (cam.z ?? 1) : undefined });
const C0 = { x: 540, y: 960, z: 1 };
export const CAM = new Proxy({}, { get: (_, k) => ({ ...C0 }) });   // every view's frame-0 camera is the full frame; push by { ...CAM.x, z: 1 + 0.06 * ease(t / d) }

// ---------------------------------------------------------------- gallop parallax (DESIGN-SETS, px per frame at 30 fps, frame-0 scale 3.0 px/u)
export const SPEED = { gallop: 8.8, canter: 5, walk: 1.6 };
const PXF = { ground: 87, near: 174, fog: 75, mid: 29, far: 11, bank: 3.6 };
export const gallopOffsets = (speed = 8.8, t = 0) => { const r = speed / 8.8, o = {}; for (const k of Object.keys(PXF)) o[k] = PXF[k] * 30 * r * t; return o; };
// st.scroll { speed m/s, t s } (fix-libs-7, item 7 SOL-P1): the per-depth-layer offsets of the DESIGN-SETS gallop parallax table at that speed and scroll clock (null when off; +0.01 px so the wrapped layouts never jump at t 0)
const scrollOff = (st, t) => { if (!st.scroll) return null; const o = gallopOffsets(st.scroll.speed ?? 8.8, st.scroll.t ?? t); for (const k of Object.keys(o)) o[k] += 0.01; return o; };
const wrap = (x, off, Pn, min = -300) => ((((x - off) % Pn) + Pn) % Pn) + min;
// seeded spacing: xs with gaps in [lo, hi] that are never within 10 px of a multiple of `step` (the per-frame ground step); returns { xs, P }
function spaced(seed, Ptarget, lo, hi, step = 0) { const xs = []; let x = 0, i = 0; while (x < Ptarget) { let g = lo + hash(seed + i * 9.7) * (hi - lo); if (step) { const r = g % step; if (r < 10 || step - r < 10) g += 14; } x += g; xs.push(x); i++; } return { xs, P: x }; }

// ---------------------------------------------------------------- placeholders (grey, 0.5, the other builders replace them)
const PH = "#6a6a7a";
const HOOK = {};
export const useProps = (o) => Object.assign(HOOK, o);
const sk = (pts, w) => `<path d="${D(pts, false)}" stroke="${PH}" stroke-width="${n(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const dsc = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${PH}"/>`;
// a standing person, feet at (x,y), height h
export const phPerson = (x, y, h) => HOOK.girl && h ? HOOK.girl(x, y, h) : `<g opacity="0.5">${sk([[x, y - h * 0.35], [x, y - h * 0.74]], h * 0.2)}${sk([[x - h * 0.05, y - h * 0.4], [x - h * 0.05, y]], h * 0.1)}${sk([[x + h * 0.05, y - h * 0.4], [x + h * 0.05, y]], h * 0.1)}${dsc(x, y - h * 0.89, h * 0.1)}</g>`;
// the horse in side view travelling right: hooves at y, withers height 150 u * k, riders on top (boy in front of father) ; returns the svg
export function phHorse(x, y, k) {
  if (HOOK.horse) return HOOK.horse(x, y, k);
  const wh = 150 * k, by = y - wh * 0.62;
  return `<g opacity="0.5">${sk([[x - 120 * k, by], [x + 70 * k, by - 6 * k]], 62 * k)}${[[-95, 0], [-70, 0], [55, 0], [75, 0]].map(([dx]) => sk([[x + dx * k, by + 20 * k], [x + (dx + 3) * k, y]], 11 * k)).join("")}${sk([[x + 85 * k, by - 20 * k], [x + 135 * k, by - 105 * k]], 30 * k)}${dsc(x + 150 * k, by - 108 * k, 20 * k)}` +
    `${sk([[x - 5 * k, by - 40 * k], [x - 5 * k, by - 120 * k]], 36 * k)}${dsc(x - 5 * k, by - 148 * k, 15 * k)}${sk([[x - 40 * k, by - 40 * k], [x - 40 * k, by - 130 * k]], 40 * k)}${dsc(x - 40 * k, by - 160 * k, 17 * k)}</g>`;
}
// the king: a tall mist column + crown dots, base at y, height h
export const phKing = (x, y, h) => HOOK.king ? HOOK.king(x, y, h) : `<g opacity="0.5">${sk([[x, y], [x, y - h * 0.8]], h * 0.2)}${dsc(x, y - h * 0.86, h * 0.07)}${[-2, -1, 0, 1, 2].map((i) => sk([[x + i * h * 0.03, y - h * 0.92], [x + i * h * 0.04, y - h * 0.99]], h * 0.012)).join("")}</g>`;
const phHead = (x, y, r) => `<g opacity="0.5">${dsc(x, y, r)}${sk([[x, y + r * 0.8], [x, y + r * 2.6]], r * 1.5)}</g>`;

// ================================================================ primitives: painted light, sky, moon, fog, alders, road, verge
// a painted light: nested hand-cut flat blobs in screen blend (LK.lightBlobs), outer faint to inner aPeak. o { steps, sq, seed, cols }
export function rings(x, y, r, col, aPeak = 0.55, o = {}) {
  const steps = o.steps ?? 5, sq = o.sq ?? 1, seed = o.seed ?? 1, aMin = o.aMin ?? 0.08; let s = "";
  for (let i = 0; i < steps; i++) { const u = steps === 1 ? 1 : i / (steps - 1), rr = r * (1 - 0.72 * i / steps), a = (aMin + (aPeak - aMin) * u) * 0.55; s += LK.lightBlobs(x, y, [rr], o.cols ? o.cols[i % o.cols.length] : col, [a], seed + i * 17, sq); }
  return s;
}
// the lantern pool lying on the road: ~250 px wide, painted warm blobs (screen) over a dim shade ground; the centre is 2:1 over the dark ground round it
export function lanternPool(L, x, y, o = {}) {
  if (!L.poolOn) return "";
  const w = o.w ?? 250, sq = o.sq ?? 0.38, seed = o.seed ?? 31; POOLS.push({ x, y, w, sq });
  let s = blob(x, y + 4, w * 1.2, w * 1.2 * sq, seed + 99, mk(M.dirtS, INK, 0.35), `opacity="${op(o.shade ?? 0.45)}"`, 18, 0.06);
  s += LK.lightBlobs(x, y, [w * 0.62, w * 0.5, w * 0.38, w * 0.26, w * 0.14], M.lamp, [0.16, 0.2, 0.26, 0.32, 0.4], seed, sq);
  s += LK.lightBlobs(x, y, [w * 0.2, w * 0.1], M.flame, [0.3, 0.35], seed + 7, sq);
  return s;
}
// a wavy horizontal boundary across the frame
const waveY = (y, seed, amp = 12, step = 90) => Array.from({ length: Math.ceil((W + 200) / step) + 1 }, (_, i) => [-100 + i * step, y + jit(seed + i * 4.3, amp)]);
// THE SKY (Lechuza): a vertical gradient sky1 -> sky2 -> sky3 rose -> sky4 hot orange at the horizon hy, painted brush streaks across it, flat clouds with a lit rim
function skyBands(L, hy, seed = 3, o = {}) {
  const id = "esk" + UID++, top = o.top ?? 0, tq = Math.max(0, LK.threat()), c0 = mk(L.sky[1], L.sky[2], 0.3 + 0.32 * tq);
  const st = [[0, c0], [0.22, mk(L.sky[1], L.sky[2], 0.32 + 0.4 * tq)], [0.5, mk(L.sky[1], L.sky[2], 0.75 + 0.2 * tq)], [0.74, mk(L.sky[2], L.sky3, 0.5)], [0.89, L.sky3], [1, L.sky4]];
  let s = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${n(top)}" x2="0" y2="${n(hy)}">${st.map(([f, c]) => `<stop offset="${f}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect x="-700" y="${n(top - 800)}" width="${W + 1400}" height="${n(hy - top + 2000)}" fill="url(#${id})"/>`;
  const band = (u) => u < 0.32 ? c0 : u < 0.55 ? L.sky[2] : u < 0.76 ? mk(L.sky[2], L.sky3, 0.6) : u < 0.9 ? L.sky3 : L.sky4;
  for (let i = 0; i < 40; i++) {
    const u = 0.04 + 0.94 * hash(seed + i * 7 + 200), y = top + u * (hy - top), x = hash(seed + i * 7 + 230) * 1400 - 250, w = 160 + 440 * hash(seed + i * 7 + 260), h = 5 + 14 * hash(seed + i * 7 + 290);
    s += `<path d="M${n(x)},${n(y)} q${n(w * 0.3)},${n(-h)} ${n(w * 0.62)},${n(-h * 0.3)} t${n(w * 0.38)},${n(h * 0.5)} q${n(-w * 0.4)},${n(h * 0.9)} ${n(-w)},${n(-h * 0.2)} Z" fill="${band(clamp(u + (i % 2 ? 0.16 : -0.12)))}" opacity="${op(0.35 + 0.35 * hash(seed + i + 320))}"/>`;
  }
  // the hot band low at the horizon: long hand-laid strokes
  for (let i = 0; i < 6; i++) { const y = hy - 18 - hash(seed + i * 5 + 400) * 150, x = hash(seed + i * 5 + 410) * 900 - 300, w = 420 + 500 * hash(seed + i * 5 + 420), h = 8 + 12 * hash(seed + i * 5 + 430); s += `<path d="M${n(x)},${n(y)} q${n(w * 0.35)},${n(-h)} ${n(w * 0.7)},${n(-h * 0.2)} t${n(w * 0.3)},${n(h * 0.4)} q${n(-w * 0.45)},${n(h)} ${n(-w)},${n(-h * 0.2)} Z" fill="${i % 2 ? L.sky4 : mk(L.sky4, M.flame, 0.35)}" opacity="${op(0.35 + 0.25 * hash(seed + i))}"/>`; }
  // flat clouds, a lit upper edge toward the moon
  if (o.clouds !== 0) for (let i = 0; i < 5; i++) {
    const w = 260 + 300 * hash(seed + i + 4), y = top + (0.16 + 0.12 * i + 0.05 * hash(seed + i + 9)) * (hy - top), x = ((hash(seed + i + 13) * 1700 + (o.t ?? 0) * (5 + 5 * hash(i))) % 1900) - 420, hh = 34 + 40 * hash(seed + i + 21), tp = [];
    for (let k = 0; k <= 7; k++) tp.push([x + w * k / 7, y - hh * Math.sin(k / 7 * Math.PI) * (0.55 + 0.75 * hash(seed + i * 9 + k))]);
    const d = curve(tp);
    s += `<path d="${d} Q${n(x + w * 0.6)},${n(y + hh * 0.35)} ${n(x)},${n(y)} Z" fill="${L.cloud}" opacity="${op(0.5 + 0.25 * hash(seed + i + 2))}"/><path d="${curve(tp.map((p, k) => [p[0], p[1] + (y - p[1]) * 0.45]))} Q${n(x + w * 0.6)},${n(y + hh * 0.2)} ${n(x)},${n(y)} Z" fill="${mk(L.cloud, L.sky3, 0.35)}" opacity="0.45"/><path d="${d}" fill="none" stroke="${L.halo}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${n(40 + 60 * hash(i))} ${n(18 + 30 * hash(i + 1))}" opacity="0.45"/>`;
  }
  // 3 long painted horizontal cloud streaks (La Lechuza): flat, wobbled ends, a lit rim under the moon side
  if (o.streaks !== 0) for (let i = 0; i < 3; i++) {
    const y = top + (0.07 + 0.15 * i + 0.05 * hash(seed + i + 500)) * (hy - top), x = -260 + hash(seed + i * 3 + 510) * 520, w = 760 + 420 * hash(seed + i + 520), h = 16 + 14 * hash(seed + i + 530), pts = [];
    for (let k = 0; k <= 8; k++) pts.push([x + w * k / 8, y - h * Math.sin(k / 8 * Math.PI) * (0.5 + 0.6 * hash(seed + i * 9 + k + 540))]);
    const low = pts.map((p, k) => [p[0], y + h * 0.35 * Math.sin(k / 8 * Math.PI) * (0.4 + hash(seed + i * 7 + k + 560))]).reverse();
    s += `<path d="${curve([...pts, ...low])} Z" fill="${mk(L.cloud, L.sky[1], 0.25 + 0.2 * i)}" opacity="${op(0.62 - 0.08 * i)}"/><path d="${curve(low.reverse())}" fill="none" stroke="${L.halo}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${n(70 + 90 * hash(seed + i))} ${n(24 + 34 * hash(seed + i + 1))}" opacity="0.38"/>`;
  }
  return s;
}
// stars: little hand-cut four-point sparks and dots, no two alike
const stars = (seed, cnt, y1) => Array.from({ length: cnt }, (_, i) => { const x = hash(seed + i * 3) * W, y = hash(seed + i * 7 + 1) * y1, r = 1.6 + hash(seed + i + 99) ** 2 * 5, q = r * 0.28, o_ = op(0.35 + 0.55 * hash(seed + i * 11));
  return r > 3 ? `<path d="M0,${n(-r)} L${n(q)},${n(-q)} L${n(r * 0.9)},0 L${n(q)},${n(q)} L0,${n(r)} L${n(-q)},${n(q)} L${n(-r)},0 L${n(-q)},${n(-q)} Z" fill="${M.moon}" opacity="${o_}" transform="translate(${n(x)},${n(y)}) rotate(${n(jit(seed + i, 20))})"/>` : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.55)}" fill="${M.moon}" opacity="${o_}"/>`; }).join("");
// THE MOON: big cream disc, painted halo (screen blobs), a shade side and craters
function moonDisc(L, x, y, r, seed = 5) {
  let s = LK.lightBlobs(x, y, [r * 2.8, r * 2.1, r * 1.55, r * 1.25], L.halo ?? M.halo, [0.06, 0.1, 0.14, 0.2], seed);
  s += `<path d="${blobD(blobPts(x, y, r, r, seed + 3, 24, 0.012))}" fill="${L.moon ?? M.moon}"/>`;
  s += `<path d="M${n(x + r * 0.2)},${n(y - r * 0.97)} Q${n(x + r * 1.32)},${n(y)} ${n(x + r * 0.15)},${n(y + r * 0.98)} Q${n(x + r * 0.82)},${n(y)} ${n(x + r * 0.2)},${n(y - r * 0.97)} Z" fill="${L.moonS ?? M.moonS}" opacity="0.7"/>`;
  for (const [ax, ay, cr, i] of [[-0.32, -0.3, 0.17, 1], [0.2, 0.34, 0.12, 2], [-0.42, 0.36, 0.08, 3], [0.32, -0.46, 0.07, 4], [-0.08, 0.08, 0.06, 5], [-0.6, -0.02, 0.05, 6], [0.5, 0.05, 0.09, 7]]) s += blob(x + ax * r, y + ay * r, cr * r, cr * r * 0.85, seed + i * 13, L.moonS ?? M.moonS, `opacity="0.75"`, 9, 0.18);
  return s;
}
// a fog tongue lying on the ground: a flat-bottomed body (wavy top, tapered tail) that REACHES along the ground and ends in a small spiral (the curl family of the king's train).
// 4 tones: fogS underside, body, lit core, a lit rim along the top (the moon side). tones = [lit, body]; o { dir 1|-1, curl (spiral turns x, 1 = 1 turn), a (group opacity), dark }
export function tongue(x, y, len, h, seed, tones, o = {}) {
  const dir = o.dir ?? 1, cu = o.curl ?? 1, turns = clamp(0.95 * cu) * 0.9 + 0.2 * clamp(cu), Lt = Math.min(len * 0.38, 55 + h * 0.9), Lb = len - Lt, N1 = 14, N2 = 28, cl = [];
  const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
  let px = x, py = y;
  const topB = (s) => h * 0.62 * (0.04 + 0.96 * sm(0, 0.26, s)) * (1 - 0.4 * s * s) * (1 + 0.1 * Math.sin(s * 9 + seed)), botB = (s) => h * 0.3 * (0.1 + 0.9 * sm(0, 0.2, s)) * (1 - 0.3 * s);
  for (let i = 0; i <= N1; i++) { const s = i / N1; cl.push([px, py, topB(s), botB(s)]); const th = -0.05 - 0.04 * Math.sin(s * 3 + seed); px += Math.cos(th) * Lb / N1; py += Math.sin(th) * Lb / N1; }
  const te = cl[N1][2], be = cl[N1][3], wts = Array.from({ length: N2 }, (_, j) => 1.15 - 0.95 * (j + 0.5) / N2), sw = wts.reduce((a, b) => a + b, 0);
  let th0 = -0.07;
  for (let j = 1; j <= N2; j++) { const u = j / N2, th = th0 - turns * TAU * u ** 1.4, st = Lt * wts[j - 1] / sw; px += Math.cos(th) * st; py += Math.sin(th) * st; const tw = Math.max(2.6, (te + be) * 0.5 * (1 - u) ** 1.15), k = sm(0, 0.25, u); cl.push([px, py, lerp(te, tw, k), lerp(be, tw, k)]); }
  const mir = (a) => dir < 0 ? a.map((q) => [2 * x - q[0], q[1]]) : a;
  const edges = (ft, fb) => { const T = [], B = []; cl.forEach((p, i) => { const q = cl[Math.min(cl.length - 1, i + 1)], r0 = cl[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d, a = Math.max(p[2] * ft, i > N1 ? 1.4 : 0), b = Math.max(p[3] * fb, i > N1 ? 1.4 : 0); T.push([p[0] + nx * a, p[1] + ny * a]); B.push([p[0] - nx * b, p[1] - ny * b]); }); return { T: mir(T), B: mir(B) }; };
  const poly = (ft, fb) => { const e = edges(ft, fb); return [...e.T, ...e.B.reverse()]; };
  const mid = mk(tones[0], tones[1], 0.5), body = edges(1, 1);
  return `<g opacity="${op(o.a ?? 0.92)}">${shp(poly(1, 1), tones[1], { ink: 0 })}${shp(poly(0.05, 1), o.dark ?? M.fogS, { ink: 0, op: 0.55 })}${shp(poly(0.78, 0.5), mid, { ink: 0 })}${shp(poly(0.5, 0.12), tones[0], { ink: 0 })}${ln(body.T.slice(1, N1 + 6), mk(tones[0], M.moon, 0.35), Math.max(2.5, h * 0.05), { op: 0.75 })}</g>`;
}
// ground fog: 3 layers of tongues lying on the ground (back layer higher and dimmer, front layer lowest and flattest), seeded length 300-800 along y, scrolling with off (x px); P period
export function fogBand(L, y, h, seed, o = {}) {
  const P1 = o.P ?? 2400, cnt = Math.max(3, o.count ?? 6), T = o.tones ?? L.fog, LY = [{ dy: -0.34, hk: 0.7, tn: [mk(T[0], T[1], 0.4), T[1]], lk: 0.8 }, { dy: 0, hk: 1, tn: T, lk: 1 }, { dy: 0.3, hk: 0.62, tn: [T[0], mk(T[0], T[1], 0.6)], lk: 0.9 }]; let s = "";
  for (let l = 0; l < 3; l++) {
    const m = Math.max(1, Math.round(cnt / 3 + (l === 1 ? 0.5 : 0)));
    for (let i = 0; i < m; i++) { const ii = l * 7 + i, len = (320 + hash(seed + ii * 13) * 480) * LY[l].lk, x = wrap(((i + hash(seed + ii * 7) * 0.8) / m) * P1, o.off ?? 0, P1, -700), hh = h * LY[l].hk * (0.8 + hash(seed + ii * 5) * 0.4); s += tongue(x, y + h * LY[l].dy + jit(seed + ii * 3, h * 0.08), len, hh, seed + ii, LY[l].tn, { dir: o.dir ?? 1, a: o.a ?? 0.9, curl: 0.9 + hash(seed + ii) * 0.5 }); }
  }
  return s;
}
// the far fog bank: a lumpy band, fogS at the foot, a lit upper layer with a bright rim; a few tongues reach out of its top edge and curl
function fogBank(L, y0, y1, seed, o = {}) {
  const top = (y, sd) => Array.from({ length: 13 }, (_, i) => [-100 + i * 100, y + jit(sd + i * 3.3, 26)]);
  const t1 = top(y0, seed), t2 = top(y0 + (y1 - y0) * 0.22, seed + 50), at = (x) => { const i = Math.min(11, Math.max(0, Math.floor((x + 100) / 100))), u = (x + 100) / 100 - i; return lerp(t1[i][1], t1[i + 1][1], u); };
  const arms = [0, 1, 2, 3, 4].map((i) => { const x = 40 + (i + hash(seed + i * 5) * 0.7) * 215; return tongue(x, at(x) + 20, 230 + hash(seed + i) * 130, 40 + hash(seed + i * 3) * 14, seed + i, [mk(L.fog[0], L.fog[1], 0.35), L.fog[1]], { a: 1, curl: 1 }); }).join("");
  const by = o.body ?? 1;   // body: the opacity of the flat fog masses (the tongues and the lit rim stay)
  return `<g opacity="${op(o.a ?? 1)}">${shp([...t1, [W + 100, y1], [-100, y1]], L.fog[1], { ink: 0, op: by })}${arms}${shp([...t2, [W + 100, y0 + (y1 - y0) * 0.6], [-100, y0 + (y1 - y0) * 0.6]], mk(L.fog[0], L.fog[1], 0.5), { ink: 0, op: by })}${shp([...t2.map((p) => [p[0], p[1] + 38]), [W + 100, y0 + (y1 - y0) * 0.46], [-100, y0 + (y1 - y0) * 0.46]], L.fog[0], { ink: 0, op: 0.85 * by })}${ln(t2.map((p) => [p[0], p[1] + 36]), mk(L.fog[0], M.moon, 0.4), 4, { op: 0.6 })}${shp([[-100, y0 + (y1 - y0) * 0.75], ...waveY(y0 + (y1 - y0) * 0.75, seed + 9, 14, 140).slice(1), [W + 100, y1], [-100, y1]], L.fogS ?? M.fogS, { ink: 0, op: 0.35 * by })}</g>`;
}
export { fogBank };
// an old-style straight trunk (meadow / farm / ford wood lines; carry-over), base (x, yb), top yt, widths wb / wt; moon-lit left edge; bark dabs
function trunk(L, x, yb, yt, wb, wt, seed, o = {}) {
  const ink = o.ink ?? 3, lean = o.lean ?? 0, mid = (yb + yt) / 2;
  const left = [[x - wb / 2, yb], [x - (wb + wt) / 4 + lean * 0.5 + jit(seed, 2), mid], [x - wt / 2 + lean, yt]], right = [[x + wt / 2 + lean, yt], [x + (wb + wt) / 4 + lean * 0.5 + jit(seed + 1, 2), mid], [x + wb / 2, yb]];
  const body = wpts([...left, ...right], seed, 2, 1);
  const litw = 0.42;
  const lit = wpts([[x - wb / 2, yb], [left[1][0], mid], [left[2][0], yt], [left[2][0] + wt * litw, yt], [left[1][0] + (wb + wt) / 2 * litw, mid], [x - wb / 2 + wb * litw, yb]], seed + 9, 1.5, 1);
  let s = shp(body, o.shade ?? L.tree[1], { ink: 0 }) + shp(lit, o.lit ?? L.tree[0], { ink: 0, op: 0.85 });
  s += rimLn(wpts([left[0], left[1], left[2]], seed + 3, 1.5, 1, false), L.rim, o.far ? 2.5 : 4, seed);
  if (ink) s += shp(body, "none", { ink: o.far ? 1.6 : 2.4 });
  if (!o.far) s += LK.dabs([x - wb * 0.4, Math.max(yt, -40), x + wb * 0.4, yb], Math.min(40, Math.floor((yb - Math.max(yt, -40)) / 40)), seed + 5, [o.shade ?? L.tree[1], mk(L.tree[0], L.rim, 0.3)], wb * 0.3, 4, 0.5);
  return s;
}
// an alder crown seen from below: branches fanning out, cones + hanging catkins on the twig ends
function crown(L, x, y, r, seed, o = {}) {
  let s = "";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + jit(seed + i, 0.1), l = r * (0.6 + hash(seed + i * 2) * 0.5), x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l * 0.8, mx = (x + x1) / 2 + jit(seed + i * 5, r * 0.12), my = (y + y1) / 2;
    s += ln([[x, y], [mx, my], [x1, y1]], L.tree[1], o.w ?? 7, {}) + ln([[x, y], [mx, my], [x1, y1]], L.tree[0], 2.5, { op: 0.8 });
    for (let j = 0; j < 4; j++) { const u = 0.45 + j * 0.18, tx = lerp(mx, x1, u) + jit(seed + i * 9 + j, 6), ty = lerp(my, y1, u); s += ell(tx, ty + 3, 3.2, 9, mk(L.tree[1], M.lining, 0.25)) + ell(tx + 6, ty - 2, 4, 5.5, mk(L.tree[1], INK, 0.25)); }
  }
  return s;
}
export { crown, trunk };
// ---------------------------------------------------------------- ALDERS: crooked bare trees with a fork in the upper third, twigs, catkins; painted bark on the near ones
const ribbon = (c, wf, a = -0.5, b = 0.5) => { const A = [], B = []; c.forEach((p, i) => { const q = c[Math.min(c.length - 1, i + 1)], r0 = c[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = wf(i / (c.length - 1)); A.push([p[0] + nx * w * a, p[1] + ny * w * a]); B.push([p[0] + nx * w * b, p[1] + ny * w * b]); }); return [...A, ...B.reverse()]; };
const edgeOf = (c, wf, a) => ribbon(c, wf, a, a).slice(0, c.length);
const spline = (k, per = 6) => { const out = []; for (let i = 0; i < k.length - 1; i++) { const p0 = k[Math.max(0, i - 1)], p1 = k[i], p2 = k[i + 1], p3 = k[Math.min(k.length - 1, i + 2)]; for (let j = 0; j < per; j++) { const u = j / per, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3))); } } out.push(k[k.length - 1]); return out; };
// x, yb = base; ht = height to the leader tip; wb = base width px.
// o { lvl 0 far silhouette | 1 mid (lit side, rim, thin ink, catkins) | 2 near (tone patches, bark dabs, lenticels, swelling ink, broken moon rim, knots); far (= lvl 0); shade (body colour), dark, lit, rim, twig, fk (fork height 0.70-0.76) }
function alder(L, x, yb, ht, wb, seed, o = {}) {
  const lvl = o.lvl ?? (o.far ? 0 : 2), far = lvl === 0, fk = o.fk ?? (0.7 + hash(seed + 2) * 0.06);
  const body = o.shade ?? (lvl === 2 ? M.bark : lvl === 1 ? M.treeMid : M.treeFar), dark = o.dark ?? mk(body, M.barkS, lvl === 2 ? 0.75 : 0.55), lit = o.lit ?? mk(body, M.barkL, lvl === 2 ? 0.3 : 0.2), rim = o.rim ?? (lvl === 2 ? M.barkL : mk(M.barkL, body, 0.35)), twig = o.twig ?? (far ? body : mk(dark, body, 0.3));
  const rs = o.rimSide ?? -1, lean = Math.tan(jit(seed, 6) * Math.PI / 180), sg = hash(seed + 1) > 0.5 ? 1 : -1, amp = 4 + wb * 0.32;
  const knots = [0, 0.16, 0.34, 0.52, fk].map((f, i) => [x + lean * ht * f + (i === 0 ? 0 : sg * (i % 2 ? 1 : -1) * amp * (0.3 + hash(seed + 5 + i) * 0.9)), yb - ht * f]);
  const cl = spline(knots, 7), wf = (u) => wb * (1 - 0.5 * u ** 0.9) * (u < 0.05 ? 1.12 - u * 2.4 : 1), F = cl[cl.length - 1], wF = wf(1);
  const trunkP = ribbon(cl, wf);
  let s = "";
  if (lvl === 2) {
    const cid = "esa" + UID++, ys = cl.map((p) => p[1]), xs = trunkP.map((p) => p[0]), box = [Math.min(...xs), Math.max(-60, Math.min(...ys)), Math.max(...xs), yb];
    s += `<clipPath id="${cid}"><path d="${D(trunkP)}"/></clipPath>` + shp(trunkP, body, { ink: 0 }) + `<g clip-path="url(#${cid})">`;
    s += LK.patches(box, [dark, lit, mk(body, M.lining, 0.18)], seed + 3, 4, 0.45);
    s += shp(ribbon(cl, wf, rs < 0 ? 0.14 : -0.5, rs < 0 ? 0.5 : -0.14), dark, { ink: 0, op: 0.72 }) + shp(ribbon(cl, wf, rs < 0 ? -0.5 : 0.22, rs < 0 ? -0.22 : 0.5), lit, { ink: 0, op: 0.85 });
    const nd = Math.min(70, Math.round((box[3] - box[1]) / 22));
    s += LK.dabs(box, Math.round(nd * 1.6), seed + 11, [mk(dark, INK, 0.35), dark, mk(lit, M.barkL, 0.25)], wb * 0.34, 4.5, 0.75);   // alder bark: horizontal lenticels and cracks
    s += LK.dabs(rs < 0 ? [box[0], box[1], lerp(box[0], box[2], 0.45), box[3]] : [lerp(box[0], box[2], 0.55), box[1], box[2], box[3]], Math.round(nd * 0.6), seed + 13, [mk(lit, M.barkL, 0.5)], wb * 0.24, 3.4, 0.7);
    s += `</g>`;
    for (let i = 0; i < 2 + Math.floor(hash(seed + 17) * 2); i++) { const u = 0.15 + hash(seed + 19 + i) * 0.55, ci = Math.round(u * (cl.length - 1)), p = cl[ci], w = wf(u); s += ell(p[0] + w * 0.08, p[1], w * 0.16, w * 0.24, mk(dark, INK, 0.4)) + ln([[p[0] - w * 0.12, p[1] - w * 0.2], [p[0] + w * 0.05, p[1] - w * 0.3], [p[0] + w * 0.25, p[1] - w * 0.18]], lit, 3, { op: 0.8 }); }
    s += rimLn(edgeOf(cl, wf, rs * 0.4), rim, Math.max(3, wb * 0.09), seed + 21, { op: 0.95 });
    s += inkC(edgeOf(cl, wf, -0.5), 2.6, seed + 23, 1.1) + inkC(edgeOf(cl, wf, 0.5), 3.6, seed + 25, 1.1);
  } else if (lvl === 1) {
    s += shp(trunkP, body, { ink: 0 }) + shp(ribbon(cl, wf, rs < 0 ? -0.5 : 0.15, rs < 0 ? -0.15 : 0.5), lit, { ink: 0, op: 0.8 }) + shp(ribbon(cl, wf, rs < 0 ? 0.2 : -0.5, rs < 0 ? 0.5 : -0.2), dark, { ink: 0, op: 0.6 });
    s += rimLn(edgeOf(cl, wf, rs * 0.42), rim, 2.6, seed + 21, { op: 0.8 }) + ln(edgeOf(cl, wf, -rs * 0.5), mk(dark, INK, 0.5), 2, { op: 0.8 });
  } else s += shp(trunkP, body, { ink: 0 });
  const nbr = far ? 3 + Math.floor(hash(seed + 3) * 2) : 3 + Math.floor(hash(seed + 3) * 4), top = ht * (1 - fk), lead = Math.floor(nbr / 2);
  const dirs = Array.from({ length: nbr }, (_, i) => { const th = ((i - (nbr - 1) / 2) / Math.max(1, (nbr - 1) / 2)) * (30 + hash(seed + 11 + i) * 16) + jit(seed + 12 + i, 6) + (i === lead ? lean * 40 : 0); return th * Math.PI / 180; });
  let tw = "", cat = "";
  dirs.forEach((th, i) => {
    const isL = i === lead, Lb = top * (isL ? 1 : 0.62 + hash(seed + 20 + i) * 0.38), d = [Math.sin(th), -Math.cos(th)], pn = [-d[1], d[0]], bend = jit(seed + 30 + i, Lb * 0.16);
    const k = [F, [F[0] + d[0] * Lb * 0.5 + pn[0] * bend, F[1] + d[1] * Lb * 0.5 + pn[1] * bend], [F[0] + d[0] * Lb - pn[0] * bend * 0.6, F[1] + d[1] * Lb - pn[1] * bend * 0.6]], c = spline(k, 6), b0 = wF * (isL ? 0.9 : 0.7), b1 = far ? 1.4 : 2.4, bw = (u) => lerp(b0, b1, u ** 1.25);
    s += shp(ribbon(c, bw), body, { ink: 0 });
    if (lvl >= 1 && b0 > 6) s += shp(ribbon(c, bw, 0.15, 0.5), dark, { ink: 0, op: 0.6 }) + rimLn(edgeOf(c, bw, -0.35).slice(0, Math.ceil(c.length * 0.7)), rim, lvl === 2 ? 2.6 : 1.8, seed + 40 + i, { op: 0.8 });
    if (lvl === 2 && b0 > 9) s += ln(edgeOf(c, bw, 0.5), INK, 2.2, { op: 0.8 });
    const nt = far ? 3 : 3 + Math.floor(hash(seed + 40 + i) * 3);
    for (let j = 0; j < nt; j++) {
      const u = 0.38 + (j + hash(seed + 50 + i * 3 + j) * 0.5) / nt * 0.6, ci = Math.min(c.length - 2, Math.round(u * (c.length - 1))), p = c[ci], q = c[ci + 1], a0 = Math.atan2(q[1] - p[1], q[0] - p[0]), side = (j + i) % 2 ? 1 : -1;
      const tl = (far ? 34 : 56) + hash(seed + 60 + i * 5 + j) * (far ? 30 : 64), ta = a0 + side * (30 + hash(seed + 70 + i + j) * 28) * Math.PI / 180, tww = far ? 1.8 : 2 + hash(seed + 80 + i + j * 3) * 2;
      const m = [p[0] + Math.cos(ta) * tl * 0.55, p[1] + Math.sin(ta) * tl * 0.55 + jit(seed + 90 + j, 3)], e = [m[0] + Math.cos(ta - side * 0.35) * tl * 0.5, m[1] + Math.sin(ta - side * 0.35) * tl * 0.5];
      tw += ln([p, m, e], twig, tww);
      if (!far && hash(seed + 95 + i + j) > 0.45) tw += ln([m, [m[0] + Math.cos(ta + side * 0.7) * tl * 0.32, m[1] + Math.sin(ta + side * 0.7) * tl * 0.32]], twig, Math.max(1.6, tww - 0.8));
      if (lvl >= 1 && hash(seed + 97 + i * 7 + j) > 0.68) {   // hanging catkins (2-3) and a dark cone on the twig end
        const cc = lvl === 2 ? mk(M.lining, body, 0.55) : mk(M.lining, body, 0.74), cs = lvl === 2 ? 0.85 : 0.65;
        for (let q2 = 0; q2 < 1 + (hash(seed + i + j * 3) > 0.55 ? 1 : 0); q2++) { const cx = e[0] + q2 * 5 * cs, cy = e[1] + 1, dl = (15 + hash(seed + q2 + j) * 8) * cs; cat += `<path d="M${n(cx - 2.2 * cs)},${n(cy)} Q${n(cx + 2 * cs)},${n(cy + dl * 0.5)} ${n(cx + 1.5 * cs + jit(seed + q2, 2))},${n(cy + dl)} Q${n(cx + 4 * cs)},${n(cy + dl * 0.45)} ${n(cx + 2.2 * cs)},${n(cy)} Z" fill="${cc}"/>`; }
        cat += ell(m[0], m[1] + 3, 3.4 * cs, 4.6 * cs, mk(dark, INK, 0.3));
      }
    }
  });
  return s + tw + cat;
}
// the alder wood of one plate: a soft far band (treeFar, fog-hazed) + 3 rows of value (treeMid hazed, treeMid, bark) with irregular seeded gaps and some twin trunks, scrolling with off { band, c, b, a } px.
// o { yb (ground y of the near row), off, hs (height scale), far { ht [lo, hi], yb }, w (width scale), lvlMax (2), afterFar (svg drawn between the far band and the rows), haze (0.22), vals [far, c, b, a] body colours,
//     gapK (gap scale of the two mid rows, 1.65 = 40 % fewer trunks), gapN (gap scale of the near row),
//     clear [x0, x1] (a screen span, at off = 0, that no trunk may stand in: the moon; trunks are nudged out of it in unwrapped space, so they only cross it when they scroll), moonX (rim light side) }
function alderWood(L, seed, o) {
  const off = o.off ?? {}, hs = o.hs ?? 1, ws = o.w ?? 1, yb = o.yb, bx = o.far?.yb ?? yb - 90, fh = o.far?.ht ?? [380, 520], lmax = o.lvlMax ?? (o.ink0 ? 1 : 2), hz = o.haze ?? 0.14, gk = o.gapK ?? 1, gn = o.gapN ?? 1;
  const V = o.vals ?? [mk(M.treeFar, M.fogS, 0.25), mk(M.treeMid, M.fog, 0.3), mk(M.treeMid, M.bark, 0.35), mk(M.bark, M.barkS, 0.3)];
  const clr = o.clear, rsOf = (x) => o.moonX == null ? -1 : (x < o.moonX ? 1 : -1);
  // nudge a base position (unwrapped, off = 0) out of the clear span: returns the px shift to add to the seeded position
  const nudge = (px, Pn, min, wb) => { if (!clr) return 0; const p0 = ((px % Pn) + Pn) % Pn + min, m = wb * 0.8 + 14; if (p0 < clr[0] - m || p0 > clr[1] + m) return 0; return (p0 < (clr[0] + clr[1]) / 2 ? clr[0] - m : clr[1] + m) - p0; };
  let s = "";
  const fs = spaced(seed + 999, 2400, 44, 96, 0);
  fs.xs.forEach((px, i) => { const wb = 6 + hash(seed + i * 7) * 6, x = wrap(px + nudge(px, fs.P, -350, wb), off.band ?? 0, fs.P, -350); s += alder(L, x, bx + jit(seed + i, 14), lerp(fh[0], fh[1], hash(seed + i * 3.1)), wb, seed + 700 + i * 13, { lvl: 0, shade: V[0], fk: 0.5 + hash(seed + i) * 0.1 }); });
  s += o.afterFar ?? "";
  const haze = (y0, a) => shp([...waveY(y0, seed + a * 100, 30, 160), [W + 100, yb + 40], [-100, yb + 40]], M.fog, { ink: 0, op: a });
  const rows = [{ w: [14, 22], ht: [800, 920], gap: [150 * gk, 320 * gk], dy: -55, off: off.c, lvl: 1, col: V[1] }, { w: [24, 34], ht: [980, 1110], gap: [240 * gk, 480 * gk], dy: -26, off: off.b, lvl: 1, col: V[2] }, { w: [36, 50], ht: [1130, 1290], gap: [380 * gn, 760 * gn], dy: 0, off: off.a, lvl: 2, col: V[3] }];
  rows.forEach((r, ri) => {
    if (hz > 0 && ri < 2) s += haze(yb - 520 - ri * 120, hz * (ri ? 0.5 : 1));
    const sp = spaced(seed + ri * 101, 2400, r.gap[0], r.gap[1], 0);
    sp.xs.forEach((px0, i) => { const sd = seed + ri * 1009 + i * 37, wb = lerp(r.w[0], r.w[1], hash(sd + 2)) * ws, px = px0 + nudge(px0, sp.P, -350, wb), x = wrap(px, r.off ?? 0, sp.P, -350), ht = lerp(r.ht[0], r.ht[1], hash(sd + 1)) * hs, lv = Math.min(lmax, r.lvl), rs = rsOf(x);
      if (hash(sd + 9) > 0.72 && !(clr && Math.abs(nudge(px0 + wb * 1.9, sp.P, -350, wb * 0.7)) > 0)) s += alder(L, x + wb * (1.3 + hash(sd + 4)), yb + r.dy + 6, ht * 0.84, wb * 0.7, sd + 5, { lvl: lv, shade: r.col, rimSide: rs });   // a twin from the same stool
      s += alder(L, x, yb + r.dy + jit(sd, 8), ht, wb, sd, { lvl: lv, shade: r.col, rimSide: rs }); });
  });
  return s;
}
// the hero alders: 2-3 big painted trunks (base 70-110 px) framing the shot IN FRONT (call into the front layer), darker than the wood behind so the rows behind fall back; scroll with off (mid speed), period 2600
function heroAlders(L, seed, heroes, off = 0, o = {}) {
  let s = "";
  heroes.forEach((h, i) => { if (o.only && !o.only.includes(i)) return; const x = wrap(h.x + 300, off, 2600, -300), wb = h.w ?? 90, sd = seed + 5000 + i * 61, yb = (h.yb ?? 1500) + jit(sd, 6);
    s += alder(L, x, yb, h.ht ?? 1550, wb, sd, { lvl: 2, shade: mk(mk(M.bark, M.barkS, 0.4), M.fog, 0.35 * Math.max(0, LK.threat())), dark: mk(mk(M.barkS, INK, 0.25), M.fog, 0.4 * Math.max(0, LK.threat())), rimSide: o.moonX == null ? -1 : (x < o.moonX ? 1 : -1), fk: 0.7 + hash(sd) * 0.04 }) + tuft(x - wb * 0.7, yb + 6, 42, M.grass, sd + 1) + tuft(x + wb * 0.6, yb + 8, 36, M.grass2, sd + 2) + stone(x + wb * 0.9, yb + 12, 12, mk(M.dirt2, M.fog, 0.35), sd + 3); });
  return s;
}
export { alder, alderWood, heroAlders };
// a row of trunks scrolling with off: period P, count items; base y yb, top off frame (carry-over sets)
function trunkRow(L, seed, o) {
  const P1 = o.P ?? 1700, cnt = o.count ?? 6, minx = o.min ?? -200; let s = "";
  const items = Array.from({ length: cnt }, (_, i) => ({ i, x: wrap((i + 0.3 + hash(seed + i * 3) * 0.4) / cnt * P1, o.off ?? 0, P1, minx), w: lerp(o.w[0], o.w[1], hash(seed + i * 17)), yb: o.yb + jit(seed + i * 5, o.ybj ?? 10), lean: jit(seed + i * 23, o.lean ?? 6) }));
  items.sort((a, b) => a.w - b.w);
  for (const t of items) s += trunk(L, t.x, t.yb, o.yt ?? -80, t.w, t.w * 0.78, seed + t.i * 31, { far: o.far, ink: o.ink ?? (o.far ? 2 : 3), lean: t.lean, shade: o.shade, lit: o.lit });
  return s;
}
// single grass blades (Night Marchers) in a row scrolling with off: blades of LK.blades' shape, 2-3 tones, a moon-lit edge on some, frost on the tips. o { frost 0..1, rim 0..1, yj (base jitter px), P }
function bladeRow(x0, x1, yb, h, count, seed, cols, lean = 0, off = 0, o = {}) {
  const Pp = o.P ?? Math.max(1400, x1 - x0), yj = o.yj ?? 0; let s = "", fr = "";
  for (let i = 0; i < count; i++) {
    const x = off ? wrap(x0 + hash(seed + i * 1.7) * Pp, off, Pp, x0) : lerp(x0, x1, hash(seed + i * 1.7)); if (x > x1 + 40 || x < x0 - 40) continue;
    const y = yb + hash(seed + i * 5.9) * yj, hh = h * (0.5 + 0.7 * hash(seed + i * 2.3)), w = (o.w ?? 1) * (3 + 6 * hash(seed + i * 3.1)), l = lean * hh + jit(seed + i * 4.3, hh * 0.28), tx = x + l, ty = y - hh;
    s += `<path d="M${n(x - w)},${n(y)} Q${n(x + l * 0.4)},${n(y - hh * 0.6)} ${n(tx)},${n(ty)} Q${n(x + l * 0.3 + w * 0.3)},${n(y - hh * 0.5)} ${n(x + w)},${n(y)} Z" fill="${cols[i % cols.length]}"/>`;
    if (hash(seed + i * 6.1) < (o.rim ?? 0.3)) s += `<path d="M${n(x - w * 0.6)},${n(y - hh * 0.1)} Q${n(x + l * 0.4 - w * 0.4)},${n(y - hh * 0.6)} ${n(tx)},${n(ty)}" stroke="${M.grassL}" stroke-width="1.8" fill="none" opacity="0.7"/>`;
    if (hash(seed + i * 7.3) < (o.frost ?? 0.35)) fr += `<path d="M${n(lerp(x, tx, 0.78))},${n(lerp(y, ty, 0.78))} Q${n(lerp(x, tx, 0.9) + w * 0.2)},${n(lerp(y, ty, 0.9))} ${n(tx)},${n(ty)}" stroke="${M.frost}" stroke-width="${n(1.4 + w * 0.16)}" stroke-linecap="round" fill="none" opacity="0.8"/>` + (hash(seed + i * 8.1) > 0.85 ? `<circle cx="${n(tx)}" cy="${n(ty)}" r="${n(1.6 + w * 0.1)}" fill="${M.frost}"/>` : "");
  }
  return s + fr;
}
// verge tufts, stones, leaves: small hand marks
const tuft = (x, y, h, col, seed) => bladeRow(x - 8, x + 8, y, h * 1.3, 4, seed, [col, mk(col, M.grassL, 0.25)], 0, 0, { frost: 0.4, rim: 0.3 });
const stone = (x, y, r, col, seed) => { const pts = wpts(blobPts(x, y, r, r * 0.6, seed, 8, 0.16), seed, 1); return shp(pts, col, { ink: 2 }) + `<path d="${D(pts.filter((p) => p[1] > y + r * 0.1), false)}" stroke="${mk(col, INK, 0.45)}" stroke-width="${n(r * 0.28)}" fill="none" opacity="0.55" stroke-linecap="round"/>` + ln(pts.filter((p) => p[1] < y - r * 0.15), mk(col, M.moon, 0.45), Math.max(2, r * 0.14), { op: 0.8 }); };
const leaf = (x, y, r, rot, col) => `<path d="M${n(x - r)},${n(y)} Q${n(x)},${n(y - r * 0.75)} ${n(x + r)},${n(y)} Q${n(x)},${n(y + r * 0.75)} ${n(x - r)},${n(y)} Z" fill="${col}" stroke="${INK}" stroke-width="1.4" transform="rotate(${n(rot)} ${n(x)} ${n(y)})"/><path d="M${n(x - r * 0.8)},${n(y)} L${n(x + r * 0.8)},${n(y)}" stroke="${mk(col, INK, 0.4)}" stroke-width="1.2" transform="rotate(${n(rot)} ${n(x)} ${n(y)})"/>`;
const leafCols = () => [mk(M.lamp2, M.dirt, 0.4), mk(M.leather, M.lamp2, 0.3), mk(M.lamp, M.dirt, 0.55), mk(M.blanket, M.dirt, 0.5)];
// a puddle on the road: a mud lip, dark water, the sky in it, the moon (and the lantern) as cream / warm reflections
function puddle(x, y, rx, ry, seed, o = {}) {
  let s = blob(x, y + ry * 0.25, rx * 1.1, ry * 1.3, seed + 1, mk(M.dirtS, INK, 0.2), `opacity="0.7"`, 12, 0.08) + blob(x, y, rx, ry, seed, M.water, ik(2), 12, 0.07) + blob(x - rx * 0.06, y - ry * 0.12, rx * 0.8, ry * 0.6, seed + 2, mk(M.water2, M.sky3, 0.25), "", 12, 0.09);
  s += ell(x - rx * 0.32, y - ry * 0.12, rx * 0.2, ry * 0.3, M.moon) + ln([[x - rx * 0.62, y + ry * 0.2], [x - rx * 0.05, y + ry * 0.24]], M.waterL, Math.max(2, ry * 0.12), { op: 0.7 }) + ln([[x + rx * 0.1, y - ry * 0.3], [x + rx * 0.55, y - ry * 0.28]], M.waterL, Math.max(2, ry * 0.08), { op: 0.5 });
  if (o.warm) s += ell(x + rx * 0.4, y + ry * 0.1, rx * 0.16, ry * 0.22, M.lamp) + LK.lightBlobs(x + rx * 0.4, y + ry * 0.1, [rx * 0.3], M.lamp, [0.25], seed + 5, ry / rx);
  return s;
}
// brush dabs that scroll with the ground (period Pp)
function sdabs(box, count, seed, cols, len, w, a, off = 0, Pp = 2400) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const x = off ? wrap(hash(seed + i * 3) * Pp, off, Pp, x0) : lerp(x0, x1, hash(seed + i * 3)); if (x > x1 + 60) continue;
    const y = lerp(y0, y1, hash(seed + i * 3 + 1)), dep = (y - y0) / Math.max(1, y1 - y0), L = len * (0.4 + hash(seed + i * 3 + 2)) * (0.6 + dep), an = jit(seed + i * 5, 0.12), ww = w * (0.5 + hash(seed + i * 7)) * (0.6 + dep * 0.8);
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(an))},${n(L * Math.sin(an))}" stroke="${cols[i % cols.length]}" stroke-width="${n(ww)}" stroke-linecap="round" opacity="${op(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
// ground road band: top y0 (wobbled, the far edge lit), bottom 1920; dirt patches + dabs; ruts run WITH the motion (long, static); puddles / stones / leaves / frost scroll with off
function road(L, y0, seed, o = {}) {
  const off = o.off ?? 0, ruts = o.ruts ?? [y0 + 90, y0 + 170], st = o.step ?? 87, tp = waveY(y0, seed, 6, 120);
  let s = shp([...tp, [W + 100, H + 50], [-100, H + 50]], M.dirt, { ink: 2 });
  s += shp([...tp, ...waveY(y0 + 46, seed + 5, 10, 140).reverse()], M.dirt2, { ink: 0, op: 0.6 });
  s += LK.patches([-100, y0 + 40, W + 100, H], [M.dirt2, mk(M.dirt2, M.sky3, 0.35), M.dirtS, mk(M.dirt, M.grass, 0.3)], seed + 3, 6, 0.4);
  s += LK.lightBlobs(lerp(W * 0.15, W * 0.45, hash(seed)), y0 + 50, [420, 280], M.halo, [0.06, 0.07], seed + 4, 0.12);   // the moon's sheen on the far road
  s += shp([[-100, y0 + 250], ...waveY(y0 + 250, seed + 2, 16, 140), [W + 100, H + 50], [-100, H + 50]], M.dirtS, { ink: 0, op: 0.5 - 0.3 * Math.max(0, LK.threat()) });
  s += sdabs([-100, y0 + 16, W + 100, H], 300, seed + 7, [M.dirt2, M.dirtS, mk(M.dirt, M.moon, 0.25), mk(M.dirtS, INK, 0.3), mk(M.dirt, M.lining, 0.25)], 46, 8, 0.7, off);
  { const lc = leafCols(); for (let i = 0; i < 46; i++) { const x = wrap(hash(seed + i * 4.7) * 2400, off, 2400, -60); if (x > W + 60) continue; const yy = lerp(y0 + 20, H - 10, hash(seed + i * 6.1) ** 0.8), dep = (yy - y0) / (H - y0); s += leaf(x, yy, (7 + hash(seed + i * 2.9) * 6) * (0.7 + dep), hash(seed + i * 8.3) * 180, lc[i % lc.length]); } }
  ruts.forEach((ry, i) => { const w = waveY(ry, seed + 40 + i * 7, 4, 120); s += ln(w, mk(M.dirtS, INK, 0.3), 14) + ln(w.map((p) => [p[0], p[1] + 8]), mk(M.dirt2, M.moon, 0.25), 3, { op: 0.7 }); });
  const sp = spaced(seed + 60, 2600, 130, 300, st);
  sp.xs.forEach((px, i) => {
    const x = wrap(px, off, sp.P, -200), kind = i % 4, ry = ruts[i % ruts.length] + jit(seed + i, 10), dep = clamp((ry - y0) / 400);
    if (kind === 0 && o.puddles !== 0) s += puddle(x, ry + 4, (60 + hash(seed + i) * 40) * (0.8 + dep), 15 * (0.8 + dep), seed + i, { warm: L.poolOn && o.lanternX != null && i % 2 === 0 });
    else if (kind === 1) s += stone(x, y0 + 40 + hash(seed + i * 3) * 190, 10 + hash(seed + i) * 9, mk(M.dirt2, M.fog, 0.35), seed + i);
    else if (kind === 2) { const lc = leafCols(); for (let j = 0; j < 3; j++) s += leaf(x + jit(seed + i * 5 + j, 30), ry - 22 + jit(seed + i + j, 12), 8 + hash(seed + i + j * 3) * 5, hash(seed + i * 7 + j) * 180, lc[(i + j) % lc.length]); }
    else s += LK.dabs([x - 40, y0 + 10, x + 40, y0 + 60], 6, seed + i, [M.frost], 18, 4, 0.55) + stone(x + 30, y0 + 120 + hash(seed + i * 5) * 160, 7 + hash(seed + i) * 6, mk(M.dirt2, M.fog, 0.35), seed + i + 3);
  });
  return s;
}
// the verge: a strip of ground (grass in shade) with two rows of single blades, frost on the tips, a moon-lit edge on some; scrolls with off. o { h (strip px), bh (blade px), n }
const verge = (L, y0, seed, off = 0, col, o = {}) => {
  const h = o.h ?? 70, g = col ?? mk(M.grass, M.dirtS, 0.35), cnt = o.n ?? 120;
  return `<g>${shp([...waveY(y0, seed, 6, 100), [W + 100, y0 + h], [-100, y0 + h]], g, { ink: 0 })}${bladeRow(-100, W + 100, y0 + 4, (o.bh ?? 52) * 0.75, Math.round(cnt * 0.9), seed + 1, [mk(M.grass, M.fogS, 0.35), M.grass, mk(M.grass, M.fog, 0.3)], 0.08, off, { yj: 14, frost: 0.25, rim: 0.15 })}${bladeRow(-100, W + 100, y0 + h * 0.55, o.bh ?? 52, cnt, seed + 2, [M.grass2, M.grass, mk(M.grass2, M.grassL, 0.25)], 0.12, off, { yj: h * 0.4, frost: 0.4, rim: 0.3 })}</g>`;
};
// a clump of frosted wild plants (umbels, dry stems, a bramble arc) for the near foreground: base (x, yb), height h px
function frostWeeds(x, yb, h, seed, o = {}) {
  const stemC = o.col ?? mk(M.twig, M.grass, 0.4), fr = M.frost; let s = "";
  for (let i = 0; i < 6; i++) {
    const hx = x + jit(seed + i, h * 0.4), hh = h * (0.55 + 0.5 * hash(seed + i * 3)), tx = hx + jit(seed + i * 7, h * 0.2), ty = yb - hh;
    s += ln([[hx, yb], [lerp(hx, tx, 0.5) + jit(seed + i * 9, 8), yb - hh * 0.5], [tx, ty]], stemC, 4) + ln([[hx + 2, yb], [lerp(hx, tx, 0.5) + 2, yb - hh * 0.5], [tx + 1, ty]], fr, 1.6, { op: 0.55 });
    if (i % 2 === 0) { for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.32, r = h * 0.12; s += ln([[tx, ty], [tx + Math.cos(a) * r, ty + Math.sin(a) * r]], stemC, 2.2) + `<circle cx="${n(tx + Math.cos(a) * r)}" cy="${n(ty + Math.sin(a) * r)}" r="${n(3.2 + hash(seed + i + j) * 2)}" fill="${fr}"/>`; } }
    else s += ln([[tx, ty], [tx + 14, ty - 10]], stemC, 2.4) + `<circle cx="${n(tx + 14)}" cy="${n(ty - 10)}" r="4" fill="${fr}" opacity="0.9"/>`;
  }
  const bx = x - h * 0.5; s += ln([[bx, yb], [bx + h * 0.3, yb - h * 0.55], [bx + h * 0.8, yb - h * 0.4], [bx + h * 1.0, yb - h * 0.1]], mk(M.barkS, INK, 0.2), 5) + LK.dabs([bx + h * 0.2, yb - h * 0.55, bx + h * 0.9, yb - h * 0.35], 8, seed + 30, [fr], 12, 3.4, 0.8);
  return s + bladeRow(x - h * 0.6, x + h * 0.6, yb, h * 0.45, 26, seed + 40, [M.grass, M.grass2, mk(M.grass2, M.frost, 0.3)], 0.1, 0, { frost: 0.6, rim: 0.3 });
}
export { road, verge, bladeRow, frostWeeds, puddle, spaced, wrap, waveY, skyBands, moonDisc, stars, tuft, stone, leaf, wpts, shp, ln, ell, blob, blobPts, P, rectp, mk, jit, op, n3, TAU };

// ---------------------------------------------------------------- CARRY-OVER helpers (T-L2, 3 Dec 2026): the forest's marks (blades, dabs, patches, rim light) for the other four sets
let CURL = null;   // the palette of the last light() call: props that need the light's palette (pollard) read it
// one blade (same shape as bladeRow): base (x, y), height hh, half width w, lean l
const bladeD = (x, y, hh, w, l) => `M${n(x - w)},${n(y)} Q${n(x + l * 0.4)},${n(y - hh * 0.6)} ${n(x + l)},${n(y - hh)} Q${n(x + l * 0.3 + w * 0.3)},${n(y - hh * 0.5)} ${n(x + w)},${n(y)} Z`;
// blades along a polyline (sorted by x), so a sloped bank edge carries grass; o { frost, rim, w }
function lineBlades(line, h, count, seed, cols, lean = 0, o = {}) {
  const x0 = line[0][0], x1 = line[line.length - 1][0], yAt = (x) => { for (let i = 0; i < line.length - 1; i++) if (x <= line[i + 1][0]) return lerp(line[i][1], line[i + 1][1], (x - line[i][0]) / Math.max(1, line[i + 1][0] - line[i][0])); return line[line.length - 1][1]; };
  let s = "", fr = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 1.7)), y = yAt(x) + hash(seed + i * 5.9) * (o.yj ?? 10), hh = h * (0.5 + 0.7 * hash(seed + i * 2.3)), w = (o.w ?? 1) * (2.6 + 5 * hash(seed + i * 3.1)), l = lean * hh + jit(seed + i * 4.3, hh * 0.28), tx = x + l, ty = y - hh;
    s += `<path d="${bladeD(x, y, hh, w, l)}" fill="${cols[i % cols.length]}"/>`;
    if (hash(seed + i * 6.1) < (o.rim ?? 0.25)) s += `<path d="M${n(x - w * 0.6)},${n(y - hh * 0.1)} Q${n(x + l * 0.4 - w * 0.4)},${n(y - hh * 0.6)} ${n(tx)},${n(ty)}" stroke="${M.grassL}" stroke-width="1.8" fill="none" opacity="0.65"/>`;
    if (hash(seed + i * 7.3) < (o.frost ?? 0.3)) fr += `<path d="M${n(lerp(x, tx, 0.78))},${n(lerp(y, ty, 0.78))} Q${n(lerp(x, tx, 0.9) + w * 0.2)},${n(lerp(y, ty, 0.9))} ${n(tx)},${n(ty)}" stroke="${M.frost}" stroke-width="${n(1.4 + w * 0.16)}" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  }
  return s + fr;
}
// the darkest band across the bottom of a frame (the Night Marchers grass in front): a dark ground strip with dabs and tall dark single blades, scrolls with off. y = its top edge
function fgBand(y, seed, off = 0, o = {}) {
  const lf = (c) => mk(c, M.fog, 0.45 * Math.max(0, LK.threat())), g0 = lf(mk(M.dirtS, M.grass, 0.28)), g1 = lf(mk(M.grass, M.dirtS, 0.62)), g2 = lf(mk(M.dirtS, M.grass, 0.15)), a = o.a ?? 0.95;
  let s = shp([...waveY(y, seed, 12, 110), [W + 100, H + 60], [-100, H + 60]], g0, { ink: 0, op: a }) + LK.patches([-100, y, W + 100, H], [g1, M.dirtS, mk(M.dirtS, M.grass2, 0.2)], seed + 2, 5, 0.4);
  s += sdabs([-100, y + 10, W + 100, H], 70, seed + 3, [g1, mk(M.dirtS, M.fogS, 0.25), g2], 60, 10, 0.55, off, 2400);
  s += bladeRow(-100, W + 100, y + 20, (o.bh ?? 110) * 0.8, 120, seed + 4, [g2, g1, mk(g1, M.dirtS, 0.5)], 0.1, off, { yj: 60, frost: 0.1, rim: 0.12, w: 1.5, P: 1700 });
  s += bladeRow(-100, W + 100, y + 90, o.bh ?? 110, 90, seed + 5, [g1, g2, mk(M.grass, M.dirtS, 0.75)], 0.08, off * 1.15, { yj: 60, frost: 0.14, rim: 0.12, w: 1.9, P: 1900 });
  return s;
}
// a far painted treeline: a crooked band of alder silhouettes in clumps and gaps (never a row of posts), two depths, a low painted undergrowth at the foot. o { x0, x1, ht [lo, hi], gap [lo, hi], col, bush }
function farWoodBand(L, yb, seed, o = {}) {
  const x0 = o.x0 ?? -160, x1 = o.x1 ?? W + 160, ht = o.ht ?? [180, 330], col = o.col ?? mk(M.treeFar, M.fog, 0.28), g = o.gap ?? [60, 230];
  let s = "";
  for (let layer = 0; layer < 2; layer++) {
    let x = x0 + hash(seed + layer * 3) * 70, i = 0; const c = layer ? mk(col, M.treeFar, 0.4) : mk(col, M.fog, 0.22), yy = yb + (layer ? 18 : -4);
    while (x < x1) {
      const clump = hash(seed + layer * 71 + i * 5) < 0.38;
      x += clump ? 12 + hash(seed + layer * 71 + i * 7) * 30 : g[0] + hash(seed + layer * 71 + i * 7) * (g[1] - g[0]);
      const h = lerp(ht[0], ht[1], hash(seed + layer * 71 + i * 11) ** 1.3) * (layer ? 0.82 : 1) * (clump ? 0.85 : 1), wb = (layer ? 7 : 6) + hash(seed + layer * 71 + i * 13) * 8;
      s += alder(L, x, yy + jit(seed + i + layer * 9, 10), h, wb, seed + layer * 300 + i * 17, { lvl: 0, shade: c, fk: 0.46 + hash(seed + i) * 0.12 });
      if (clump && hash(seed + i * 3 + layer) > 0.4) s += alder(L, x + 16 + hash(seed + i) * 20, yy + 6, h * 0.62, wb * 0.7, seed + layer * 300 + i * 17 + 5, { lvl: 0, shade: c, fk: 0.5 });
      i++;
    }
  }
  // the low undergrowth: hand-cut dark bush blobs with a lit top
  const bc = mk(col, M.treeFar, 0.55);
  for (let i = 0; i < (o.bush ?? 16); i++) { const x = lerp(x0, x1, (i + hash(seed + i * 5)) / (o.bush ?? 16)), r = 40 + hash(seed + i * 7) * 70; s += blob(x, yb + 14, r, r * 0.34, seed + i * 3, bc, "", 12, 0.12) + ln([[x - r * 0.7, yb + 4 - r * 0.06], [x - r * 0.1, yb - r * 0.1], [x + r * 0.5, yb]], mk(bc, M.fog, 0.55), 2.6, { op: 0.6 }); }
  return s;
}
// painted bark on a ribbon trunk (willows): shade body, clipped tone patches, flanks, lenticel dabs, knots, a broken moon rim, swelling ink. cl centreline, wf width(u). o { side (+1 rim on the screen-right, default -1), np }
function barkBody(cl, wf, seed, body, dark, lit, rim, o = {}) {
  const tp = ribbon(cl, wf), cid = "esb" + UID++, rs = o.side ?? -1, ys = cl.map((p) => p[1]), xs = tp.map((p) => p[0]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], bw = box[2] - box[0];
  let s = `<clipPath id="${cid}"><path d="${D(tp)}"/></clipPath>` + shp(tp, body, { ink: 0 }) + `<g clip-path="url(#${cid})">`;
  s += LK.patches(box, [dark, lit, mk(body, M.lining, 0.2), mk(body, M.grass, 0.18)], seed + 3, o.np ?? 5, 0.42);
  s += shp(ribbon(cl, wf, rs < 0 ? 0.12 : -0.5, rs < 0 ? 0.5 : -0.12), dark, { ink: 0, op: 0.7 }) + shp(ribbon(cl, wf, rs < 0 ? -0.5 : 0.2, rs < 0 ? -0.2 : 0.5), lit, { ink: 0, op: 0.8 });
  const nd = Math.max(8, Math.min(60, Math.round((box[3] - box[1]) / 18)));
  s += LK.dabs(box, Math.round(nd * 1.5), seed + 11, [mk(dark, INK, 0.35), dark, mk(lit, M.barkL, 0.25)], bw * 0.3, 4.5, 0.7) + LK.dabs(rs < 0 ? [box[0], box[1], lerp(box[0], box[2], 0.45), box[3]] : [lerp(box[0], box[2], 0.55), box[1], box[2], box[3]], Math.round(nd * 0.6), seed + 13, [mk(lit, M.barkL, 0.5)], bw * 0.22, 3.2, 0.65) + `</g>`;
  for (let i = 0; i < 3; i++) { const u = 0.2 + hash(seed + 19 + i) * 0.6, p = cl[Math.round(u * (cl.length - 1))], w = wf(u); s += ell(p[0] + w * 0.1, p[1], w * 0.14, w * 0.2, mk(dark, INK, 0.4)) + ln([[p[0] - w * 0.12, p[1] - w * 0.18], [p[0] + w * 0.05, p[1] - w * 0.27], [p[0] + w * 0.22, p[1] - w * 0.16]], lit, 3, { op: 0.75 }); }
  return s + rimLn(edgeOf(cl, wf, rs * 0.4), rim, Math.max(3, bw * 0.07), seed + 21, { op: 0.95 }) + inkC(edgeOf(cl, wf, -0.5), 2.4, seed + 23, 1.1) + inkC(edgeOf(cl, wf, 0.5), 3.2, seed + 25, 1.1);
}
// a small spiral (foam curl, tongue curl): centre (x, y), start radius r, turns, dir +1 | -1
const spiral = (x, y, r, turns = 1.1, dir = 1, a0 = 0) => Array.from({ length: 16 }, (_, i) => { const u = i / 15, an = a0 + dir * u * turns * TAU; return [x + Math.cos(an) * r * (1 - 0.82 * u), y + Math.sin(an) * r * (1 - 0.82 * u) * 0.8]; });
// the stream / river painted: base, hand-cut tone patches, a lit sky band at the far edge, long wobbled streak bands (water / water2 / waterL) scrolling with cur, a broken moon-reflection column (lightBlobs + cream dabs), glints.
// o { mx (moon x), moon 0|1, band (px of sky band) , dk (extra dark) }
function waterPaint(L, y0, y1, seed, cur, t, o = {}) {
  const mx = o.mx ?? 240, hgt = y1 - y0, P1 = 2100; let s = shp([...waveY(y0, seed, 5), [W + 100, y1], [-100, y1]], o.base ?? L.water, { ink: 0 });
  s += LK.patches([-100, y0, W + 100, y1], [M.water2, mk(M.water, INK, 0.25), mk(M.water2, M.sky3, 0.3), mk(M.water, M.fogS, 0.3)], seed + 1, 6, 0.3);
  s += shp([...waveY(y0, seed, 5), ...waveY(y0 + Math.min(hgt * 0.14, o.band ?? 90), seed + 3, 5).reverse()], mk(M.water2, M.sky3, 0.45), { ink: 0, op: 0.5 });
  const reflect = (o.moon ?? 1) ? LK.lightBlobs(mx, y0 + hgt * 0.34, [hgt * 0.18, hgt * 0.12], M.halo, [0.06, 0.09], seed + 2, 3) : "";
  s += reflect;
  for (let i = 0; i < 34; i++) {
    const u = hash(seed + i * 3) ** 0.9, y = y0 + 12 + u * (hgt - 18), len = (150 + hash(seed + i * 5) * 380) * (0.5 + u * 1.1), h = (5 + hash(seed + i * 9) * 9) * (0.5 + u * 1.2), x = wrap(hash(seed + i * 7) * P1, cur * (0.5 + u * 0.9), P1, -440), k = i % 3;
    s += blob(x + len / 2, y, len / 2, h / 2, seed + i * 17, k === 0 ? M.waterL : k === 1 ? L.stream : mk(M.water, INK, 0.3), `opacity="${op(k === 0 ? 0.34 : 0.5)}"`, 10, 0.1);
    if (k === 0) s += ln([[x + len * 0.08, y - h * 0.32], [x + len * 0.78, y - h * 0.38]], M.waterL, 2.2, { op: 0.55 });
  }
  if (o.moon ?? 1) for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, y = y0 + 12 + u * hgt * 0.8; if (hash(seed + i * 11) < 0.24) continue; const w = (34 + u * 140) * (0.5 + hash(seed + i * 5) * 0.9), dx = Math.sin(t * 2.2 + i * 1.7) * (5 + u * 10) + jit(seed + i * 3, 16); s += blob(mx + dx, y, w / 2, 2.6 + u * 5, seed + i * 13, M.moon, `opacity="${op(0.88 - 0.5 * u)}"`, 8, 0.12); }
  for (let i = 0; i < 22; i++) { const y = lerp(y0 + 14, y1, hash(seed + i * 11)), x = hash(seed + i * 5) * W; s += ln([[x, y], [x + 12 + hash(seed + i) * 26, y]], M.waterL, 2.6, { op: op(0.3 + 0.7 * Math.sin(t * 6 + i * 2) ** 2) }); }
  return s;
}
// foam at a stone: a dark half-sunk stone with a moon rim, 3 curled crest arcs on the upstream side ending in small spirals, streaming wake bands on the lee side
const foam = (cx, cy, rx, seed) => {
  const pale = M.waterL, mid = mk(M.waterL, M.water2, 0.4); let s = blob(cx + rx * 0.05, cy + rx * 0.02, rx * 0.36, rx * 0.15, seed + 40, mk(M.water, INK, 0.45), "", 10, 0.14) + blob(cx - rx * 0.04, cy - rx * 0.05, rx * 0.26, rx * 0.07, seed + 41, mk(M.fogS, M.moon, 0.25), "", 9, 0.12) + ln([[cx - rx * 0.26, cy - rx * 0.1], [cx, cy - rx * 0.14], [cx + rx * 0.18, cy - rx * 0.09]], M.moon, Math.max(2, rx * 0.025), { op: 0.7 });
  for (let i = 0; i < 3; i++) { const r = rx * (0.5 + 0.2 * i), a = [[cx - r * 0.9, cy + rx * 0.06 + i * 4], [cx - r * 0.6, cy - rx * 0.12 - i * 3], [cx - r * 0.25, cy - rx * 0.16 - i * 2], [cx, cy - rx * 0.1]]; s += `<path d="${curve(a)}" fill="none" stroke="${i ? mid : pale}" stroke-width="${n(Math.max(2.6, rx * 0.04))}" stroke-linecap="round" opacity="${op(0.85 - i * 0.15)}"/>` + ln(spiral(cx - r * 0.9, cy + rx * 0.06 + i * 4, rx * 0.07, 1.1, -1, 0.4), i ? mid : pale, Math.max(2, rx * 0.03), { op: 0.8 }); }
  for (let i = 0; i < 4; i++) { const y = cy + (i - 1.5) * rx * 0.07, L1 = rx * (0.7 + 0.7 * hash(seed + i * 3)); s += `<path d="${LK.taper([[cx + rx * 0.2, y], [cx + rx * 0.2 + L1 * 0.5, y + jit(seed + i, 3)], [cx + rx * 0.2 + L1, y + jit(seed + i + 4, 4)]], Math.max(4, rx * 0.06), 1.4, 2, seed + i)}" fill="${i % 2 ? mid : pale}" opacity="${op(0.55 - i * 0.07)}"/>`; }
  return s + LK.dabs([cx - rx * 0.8, cy - rx * 0.1, cx + rx * 0.8, cy + rx * 0.1], 6, seed + 50, [pale], rx * 0.12, 3, 0.7);
};
// a painted bank: a fill with hand-cut tone patches + dabs, a lit lip along topLine, single blades with frost on the lip. poly closed, topLine the polyline of the lip. o { fill, cols, np, nd, bh, nb, ink }
function bankPaint(L, poly, topLine, seed, o = {}) {
  const cid = "esg" + UID++, xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  let s = `<clipPath id="${cid}"><path d="${D(poly)}"/></clipPath>` + shp(poly, o.fill ?? L.bank[0], { ink: o.ink ?? 2 }) + `<g clip-path="url(#${cid})">` + LK.patches(box, o.cols ?? [L.bank[1], M.grass2, mk(M.grass, M.fog, 0.3), M.dirtS], seed + 3, o.np ?? 6, 0.36) + sdabs(box, o.nd ?? 60, seed + 5, [L.bank[1], mk(L.bank[0], M.moon, 0.2), M.dirtS, mk(L.bank[0], M.grassL, 0.2)], 46, 8, 0.5) + `</g>`;
  s += ln(topLine, mk(L.bank[0], M.moon, 0.4), 4, { op: 0.55 });
  return s + lineBlades(topLine, o.bh ?? 60, o.nb ?? 70, seed + 9, [mk(M.grass, M.dirtS, 0.3), M.grass, M.grass2, mk(M.grass2, M.grassL, 0.25)], 0.1, { frost: 0.35, rim: 0.3 });
}

// ================================================================ EFFECTS (screen px)
export const FROST_T = [[4.4, "hood wool from the fingertips (3)", 260, 1.2], [25.5, "one line over the knuckles (15)", 120, 0.9], [58.6, "knuckles -> wrist along the gold-thread spiral (36)", 220, 0.5], [65.0, "sleeve, out from each of the king's finger lobes (40)", 300, 1.0], [70.0, "the father's 4 fingertips on the cheek (43)", 40, 0.6], [73.3, "stones and puddle rim where the train passed (45)", 0, 0.3], [78.1, "lashes, 5 white ticks per eye (49)", 0, 0], [89.5, "lashes -> cheek (55)", 180, 1.4]];
// FROST SPREAD (screen px): a lacy fern patch creeping over the material (skin / wool), never one big icon. Arms of branching lines (35-55 deg side branches, 3 levels at R > 120),
// strokes 3 / 2.4 / 2 px of M.frost (soft edge, 0.55) under 2.4 / 1.8 / 1.5 px of M.frostL (M.frostL if the mood has it, else M.frost mixed to white); a 0.35 pale veil (M.frost, two soft blobs) under the ferns.
// Tip stars are 6-point, at most 14 px radius whatever R is (only on arm tips and some twig tips). Arms: o.arms (default 8); at R > 120 the count grows with R (8 + (R-120)/50, up to 14) and the side branches multiply.
// prog 0..1 grows it: the arms first (0..0.8), the branches follow (level d starts at 0.2 d), the stars open last (0.5..0.9): nothing pops.
// Arms are uneven (length 0.42-1 R, angle +-0.5 slot) and ~40 % of the side branches are left out, so it reads as a patch, not a snowflake.
// o { arms, a0 / span (a fan instead of the full circle), skin 0 (no veil), sq (veil squash) }
export function frost(x, y, R, prog = 1, seed = 1, o = {}) {
  prog = clamp(prog); if (prog <= 0.001) return "";
  const big = R > 120, arms = Math.max(1, Math.min(14, Math.round(Math.max(o.arms ?? 8, big ? 8 + (R - 120) / 50 : 0)))), maxD = big ? 3 : 2, lines = [], stars = [];
  const FL = M.frostL ?? mix(M.frost, "#ffffff", 0.6), starR = Math.min(14, 4 + 0.07 * R);
  const grow = (x0, y0, ang, len, depth, sd) => {
    const g = clamp((prog - 0.2 * depth) / 0.8), L = len * g; if (L < 1.2) return;
    const x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L; lines.push([x0, y0, x1, y1, depth]);
    if (depth < maxD) { const nb = (depth === 0 ? 4 + (big ? Math.min(4, Math.floor(R / 100)) : 0) : depth === 1 ? 2 + (big ? 1 : 0) : 1);
      for (let i = 1; i <= nb; i++) for (const sg of [-1, 1]) { if (hash(sd + i * 11 + sg * 7) < [0.12, 0.38, 0.55][depth]) continue; const u = i / (nb + 1) * 0.95, a2 = ang + sg * (35 + hash(sd + i * 3 + sg) * 20) * Math.PI / 180; grow(lerp(x0, x1, u), lerp(y0, y1, u), a2, len * (depth === 0 ? 0.36 : 0.45) * (1 - u * 0.45), depth + 1, sd + i * 17 + sg * 5); } }
    const so = clamp((prog - 0.5) / 0.4);
    if (so > 0 && (depth === 0 || (depth === 1 && hash(sd + 3) > 0.55))) stars.push([x1, y1, starR * (0.65 + hash(sd) * 0.35) * (depth === 0 ? 1 : 0.6) * so]);
  };
  const a0 = o.a0 ?? 0, span = o.span ?? TAU;
  for (let i = 0; i < arms; i++) grow(x, y, a0 + (i + jit(seed + i, 0.5)) * span / arms, R * (0.42 + hash(seed + i * 2) * 0.58), 0, seed + i * 31);
  const wd = (d) => [2.4, 1.8, 1.5, 1.5][d], wu = (d) => [3, 2.4, 2, 2][d];
  const star = (t) => [0, 1, 2].map((i) => { const a = i * Math.PI / 3 + 0.2, r = t[2]; return `M${n(t[0] - Math.cos(a) * r)},${n(t[1] - Math.sin(a) * r)} L${n(t[0] + Math.cos(a) * r)},${n(t[1] + Math.sin(a) * r)}`; }).join(" ");
  const grp = (f) => [0, 1, 2, 3].map((d) => { const ls = lines.filter((l) => l[4] === d); return ls.length ? `<path d="${ls.map((l) => `M${n(l[0])},${n(l[1])} L${n(l[2])},${n(l[3])}`).join(" ")}" ${f(d)} fill="none" stroke-linecap="round"/>` : ""; }).join("");
  const sp = (col, w, op) => stars.length ? `<path d="${stars.map((t) => star(t)).join(" ")}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${op}"/>` : "";
  let s = o.skin === 0 ? "" : blob(x, y, R * prog * 0.7, R * prog * 0.7 * (o.sq ?? 1), seed, M.frost, `opacity="0.2"`, 14, 0.2) + blob(x, y, R * prog * 0.4, R * prog * 0.4 * (o.sq ?? 1), seed + 5, M.frost, `opacity="0.15"`, 12, 0.2);
  s += grp((d) => `stroke="${M.frost}" stroke-width="${wu(d)}" opacity="0.55"`) + sp(M.frost, 3, 0.55);
  s += grp((d) => `stroke="${FL}" stroke-width="${wd(d)}"`) + sp(FL, 1.5, 1);
  return s;
}
// FOG LEASH: 3-strand twisted thread a (the fist, 10 px) -> b (his mist zone, 40 px). o { t clock, slack 1 (sag 60 px, sway 6 px at 1.5 Hz) .. 0 (taut: straight, one 2 px tremble), pulse 0..1 brightens }
export function leash(a, b, o = {}) {
  const t = o.t ?? 0, slack = o.slack ?? 1, pulse = o.pulse ?? 0, N = 30, c = [];
  for (let i = 0; i <= N; i++) { const u = i / N; c.push([lerp(a.x, b.x, u) + (slack < 0.05 ? 2 * Math.sin(t * 90) * Math.sin(u * Math.PI) : 0), lerp(a.y, b.y, u) + slack * (60 * 4 * u * (1 - u) + 6 * Math.sin(t * TAU * 1.5) * Math.sin(u * Math.PI)), lerp(10, 40, u ** 1.3)]); }
  const strand = (ph, col, wf) => ln(c.map((p, i) => { const q = c[Math.min(N, i + 1)], r0 = c[Math.max(0, i - 1)], dx = q[0] - r0[0], dy = q[1] - r0[1], d = Math.hypot(dx, dy) || 1, off = Math.sin(i / N * 34 + ph) * p[2] * 0.3; return [p[0] - dy / d * off, p[1] + dx / d * off]; }), col, c[Math.floor(N / 2)][2] * wf);
  const core = mk("#dff3ff", "#ffffff", pulse * 0.8);
  return strand(0, "#8fa6d8", 0.4) + strand(2.1, "#8fa6d8", 0.4) + strand(4.2, core, 0.34 + 0.1 * pulse);
}
// FLOWERS: a simple five-petal bloom (set-side effect flowers; the gift flower is the people builder's)
export const bloom = (x, y, r, rot = 0) => Array.from({ length: 5 }, (_, i) => { const a = rot * Math.PI / 180 + i * TAU / 5; return `<ellipse cx="${n(x + Math.cos(a) * r * 0.5)}" cy="${n(y + Math.sin(a) * r * 0.5)}" rx="${n(r * 0.5)}" ry="${n(r * 0.3)}" transform="rotate(${n(a * 180 / Math.PI)} ${n(x + Math.cos(a) * r * 0.5)} ${n(y + Math.sin(a) * r * 0.5)})" fill="#f4fbff" stroke="#9fb8f0" stroke-width="1.5"/>`; }).join("") + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.22)}" fill="#ffffff"/>`;
// FLOATING FLOWERS (31): 11 flowers 7-10 u on the still disc, each turning 6 deg/s on the spot, none drifting
export function floatingFlowers(cx, cy, rx, ry, t = 0, k = 3) {
  return Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 11 + jit(i * 3.3, 0.3), d = 0.35 + 0.55 * hash(i * 7.7), x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, r = (7 + hash(i * 2.9) * 3) * k * 0.5; return ell(x, y + r * 0.35, r * 1.1, r * 0.35, "#16296a", `opacity="0.5"`) + bloom(x, y, r, t * 6 + i * 31); }).join("");
}
// GOLD CAROUSEL (10): 9 gold lights on an ellipse 360x110 px, 0.5 rev/s, in a fog pocket; 3 gold threads wind round the wrist in 4 turns (prog 0..1)
export function goldCarousel(cx, cy, t = 0, o = {}) {
  const L = o.L ?? { fog: [M.fogL, M.fog] }, prog = o.prog ?? 0, wr = o.wrist;
  let s = tongue(cx - 260, cy + 40, 520, 230, 77, L.fog, { a: 0.9, curl: 0.6 }) + tongue(cx + 250, cy - 30, 480, 170, 78, L.fog, { dir: -1, a: 0.9 });
  const ds = Array.from({ length: 9 }, (_, i) => { const th = t * Math.PI + i * TAU / 9; return { x: cx + 180 * Math.cos(th), y: cy + 55 * Math.sin(th), z: Math.sin(th), i }; }).sort((a, b) => a.z - b.z);
  s += ds.map((d) => { const r = 18 + (d.z + 1) * 4; return blob(d.x, d.y, r * 2.1, r * 2.1, d.i * 5, "#ffd46a", `opacity="0.22"`, 10, 0.05) + blob(d.x, d.y, r * 1.5, r * 1.5, d.i * 5 + 1, "#ffd46a", `opacity="0.3"`, 10, 0.05) + `<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(r)}" fill="#ffd46a"/><circle cx="${n(d.x)}" cy="${n(d.y)}" r="${n(r * 0.45)}" fill="#fff0b0"/>`; }).join("");
  if (wr && prog > 0) for (let j = 0; j < 3; j++) {
    const pts = [], N = 40, turns = 4 * prog; for (let i = 0; i <= N; i++) { const u = i / N, along = Math.min(1, u / 0.55), spiral = Math.max(0, (u - 0.5) / 0.5) * turns * TAU + j * 2.1;
      const bx = lerp(cx, wr.x, ease(along)) + (u > 0.5 ? Math.cos(spiral) * 26 * (u - 0.5) * 2 : 0), by = lerp(cy, wr.y, ease(along)) - 90 * Math.sin(along * Math.PI) * (1 - Math.max(0, (u - 0.5) * 2)) + (u > 0.5 ? Math.sin(spiral) * 10 * (u - 0.5) * 2 : 0) + j * 8; pts.push([bx + (u < 0.5 ? jit(j * 9 + i, 3) : 0), by]); }
    s += ln(pts, "#e8b84a", 6) + [0.2, 0.4, 0.6, 0.8].map((u) => { const p = pts[Math.round(u * N)]; return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="3" fill="#fff0b0"/>`; }).join("");
  }
  return s;
}
// lantern state from s (seconds since 57.6 s): lean 15 deg away 6 frames, a blue bead 3 frames, out; pool snaps off in 2 frames after; ember 0.4 s; smoke thread 6 px rises 120 px and frays in 0.6 s
export const blowState = (s) => s < 0 ? { flame: "on", pool: 1 } : s < 0.2 ? { flame: "lean", pool: 1 } : s < 0.3 ? { flame: "bead", pool: 1 } : { flame: "out", pool: clamp(1 - (s - 0.3) / 0.0667), ember: s < 0.7 ? 1 : 0, smoke: clamp((s - 0.3) / 0.6), smokeOn: s - 0.3 < 0.6 };
export function blowout(x, y, k, s) {
  const b = blowState(s); let o = P(x, y, k, lantern_(b.flame, 0, 0));
  if (b.ember) o += `<circle cx="${n(x)}" cy="${n(y + 24 * k)}" r="${n(2.2 * k)}" fill="#e06a2a"/>`;
  if (b.smokeOn) { const u = b.smoke, ys = y + 14 * k, pts = Array.from({ length: 12 }, (_, i) => { const v = i / 11 * u; return [x + Math.sin(v * 9) * 7 * v * 3 + jit(i * 3.1, 3 * v), ys - 120 * v]; }); o += ln(pts, "#8a84c8", 6 * (1 - u * 0.5), { op: 1 - u * 0.5 }); }
  return o;
}
// FIST GLOW (15-50): 3 wedges #ffffff between the lobes + halo #bfe9ff r 9 u ; pulse 1 Hz in 37 (100 / 55 %)
export function fistGlow(x, y, k, pulse = 1) {
  const a = 0.55 + 0.45 * pulse;
  return rings(x, y, 9 * k, "#bfe9ff", 0.7 * a, { steps: 4, seed: 33 }) + [0, 1, 2].map((i) => { const an = -Math.PI / 2 + i * TAU / 3 + 0.4; return `<path d="M${n(x)},${n(y)} L${n(x + Math.cos(an - 0.22) * 5.5 * k)},${n(y + Math.sin(an - 0.22) * 5.5 * k)} L${n(x + Math.cos(an + 0.22) * 5.5 * k)},${n(y + Math.sin(an + 0.22) * 5.5 * k)} Z" fill="#ffffff" opacity="${op(a)}"/>`; }).join("");
}
// FIST FLARE (I10, 54, "home"): up 0.25 s, hold 0.3 s, dim 0.9 s to the 15-50 glow. peak: core r 40 px, rings out to r 170 px, cold wash #bfe9ff 0.25
export function fistFlare(x, y, k, s) {
  const e = s < 0 ? 0 : s < 0.25 ? ease(s / 0.25) : s < 0.55 ? 1 : s < 1.45 ? 1 - ease((s - 0.55) / 0.9) : 0, g = Math.max(e, 0.3);
  let o = rings(x, y, 130 * Math.max(0.3, e) + 40, "#e8f6ff", 0.75 * Math.max(e, 0.2), { steps: 5, seed: 44, cols: ["#bfe9ff", "#cfe6ff", "#e8f6ff", "#f4fbff", "#f4fbff"] });
  if (e > 0.02) o += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(40 * e)}" fill="#ffffff"/>`;
  return o + fistGlow(x, y, k * 0.8, g);
}
// MOON PATCH (I5 19, I9 49): crisp patch #cfe6ff, rings to #9fb8f0, the shape of a gap; poly = [[x,y],...] the opening's outline
export function moonPatch(poly, o = {}) {
  // T-C2 (FABLE-CHECK-1 item 24): the patch was a flat #cfe6ff screen; now MOONLIT BARK: a soft two-step glow, the bark lit pale (barkL pulled to the moon) with its tone patches, dabs and vertical furrows still reading through, a broken barkL rim on the moon side
  const sd = o.seed ?? 3, c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]), grow = (f) => poly.map((p) => [c[0] + (p[0] - c[0]) * f, c[1] + (p[1] - c[1]) * f]);
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], cid = "esm" + UID++, lit = mk(mk(M.bark, M.barkL, 0.7), M.moon, 0.62), lit2 = mk(M.barkL, M.moon, 0.8), shade = mk(mk(M.bark, M.barkL, 0.55), M.moon, 0.3), pr = wpts(poly, sd + 2, 2);
  let g = shp(wpts(grow(1.3), sd, 2), mk(M.barkL, M.moon, 0.3), { ink: 0, op: 0.3 }) + shp(wpts(grow(1.14), sd + 1, 2), mk(M.barkL, M.moon, 0.55), { ink: 0, op: 0.55 });
  g += `<clipPath id="${cid}"><path d="${D(pr)}"/></clipPath>` + shp(pr, lit, { ink: 0 }) + `<g clip-path="url(#${cid})">` + LK.patches(box, [lit2, shade, mk(lit, M.lining, 0.25), lit], sd + 5, 7, 0.45) + LK.dabs(box, 70, sd + 9, [mk(M.bark, M.barkL, 0.35), shade, mk(M.bark, M.barkS, 0.3)], 52, 5, 0.5);
  for (let i = 0; i < 5; i++) { const x = lerp(box[0], box[2], (i + 0.5) / 5); g += ln(wpts([[x, box[1]], [x + jit(sd + i, 14), (box[1] + box[3]) / 2], [x + jit(sd + i + 7, 14), box[3]]], sd + 20 + i, 3, 1, false), mk(M.bark, M.barkL, 0.3), 3, { op: 0.6 }); }
  g += `</g>` + rimLn(wpts([[box[0] + 10, box[3] - 40], [box[0] - 4, (box[1] + box[3]) / 2], [box[0] + 8, box[1] + 30]], sd + 30, 2, 1, false), lit2, 5, sd + 31, { op: 0.85 });
  return g;
}
// FLOWER event light (13; 11-12, 57): halo rings #e8f6ff #cfe6ff #bfe9ff r 30 / 45 / 60 px (at k = 1; scale with k)
export const flowerHalo = (x, y, k = 1) => [["#bfe9ff", 60], ["#cfe6ff", 45], ["#e8f6ff", 30]].map(([c, r], i) => blob(x, y, r * k, r * k, 90 + i, c, `opacity="0.6"`, 12, 0.04)).join("");
// FARM WINDOW far (18): 10x14 px warm dot #ffb040 with 2 rings to r 26 px
export const farWindow = (x, y, s = 1) => blob(x, y, 26 * s, 26 * s, 61, "#ffb040", `opacity="0.2"`, 10, 0.05) + blob(x, y, 15 * s, 15 * s, 62, "#ffb040", `opacity="0.35"`, 10, 0.05) + `<rect x="${n(x - 5 * s)}" y="${n(y - 7 * s)}" width="${n(10 * s)}" height="${n(14 * s)}" fill="#ffb040"/>`;
// FOG CROWN (52): a fog column hPx tall whose top breaks into 7 twig points, #c0c0ff on the dark wood; slump 0..1 slumps it into the ground band
export function fogCrown(x, y, hPx, slump = 0, seed = 5, L = { fog: [M.fogL, M.fog] }) {
  const h = hPx * (1 - slump * 0.85), w = 120 + slump * 220, top = y - h, pts = [[x - w / 2, y], [x - w * 0.42, y - h * 0.5], [x - w * 0.36, top + h * 0.12]];
  for (let i = 0; i < 7; i++) { const u = i / 6, tx = x + (u - 0.5) * w * 0.85, tipH = (i % 2 ? 0.1 : 0.2) * h * (1 - slump); pts.push([tx - 6, top + h * 0.08], [tx + jit(seed + i, 5), top - tipH * (0.7 + hash(seed + i) * 0.5) * (0.6 + 0.4 * Math.sin(u * Math.PI))], [tx + 6, top + h * 0.08]); }
  pts.push([x + w * 0.36, top + h * 0.12], [x + w * 0.42, y - h * 0.5], [x + w / 2, y]);
  return `<g opacity="0.92">${shp(wpts(pts, seed, 2), L.fog[1], { ink: 0 })}${shp(wpts(pts.map((p) => [x + (p[0] - x) * 0.7, y + (p[1] - y) * 0.94]), seed + 1, 2), mk(L.fog[0], L.fog[1], 0.4), { ink: 0 })}${shp(wpts(pts.map((p) => [x + (p[0] - x) * 0.4 - w * 0.04, y + (p[1] - y) * 0.88]), seed + 2, 2), L.fog[0], { ink: 0 })}</g>`;
}
// FOG HANDS (48): 3 tongues ending in 3-lobe hands wrap the cannon bones (pts = 3 {x,y}); tear 0..1: they tear into 6 wisps that fall behind at the ground speed
export function fogHands(pts, tear = 0, seed = 9, L = { fog: [M.fogL, M.fog] }) {
  let s = "";
  pts.forEach((p, i) => { const x0 = p.x - 260 + tear * 90, hd = [p.x + tear * 140, p.y]; s += tongue(x0 - 160, p.y + 60 + i * 5, 300 - tear * 120, 70, seed + i, L.fog, { dir: 1, curl: 0.2, a: 0.9 });
    for (let j = -1; j <= 1; j++) s += blob(hd[0] + 8, hd[1] + j * 20, 20, 12, seed + i * 3 + j, L.fog[0], `opacity="${op(0.95 - tear * 0.6)}"`, 8, 0.1); });
  if (tear > 0) for (let i = 0; i < 6; i++) { const p = pts[i % 3]; s += tongue(p.x - tear * (260 + i * 60), p.y + 30 + i * 18, 130, 24, seed + 70 + i, L.fog, { dir: -1, a: 0.85 * (1 - tear * 0.5) }); }
  return s;
}
// ROADSIDE FLOWERS (11): alder twigs stuck in the verge every 1.1-1.6 m (seeded), each opening as the horse's chest (x chestX) passes, 0.4-0.8 s apart; 5 open in frame. open 0..1 = lead
export function roadsideFlowers(y, k, chestX, t = 0, off = 0) {   // off = px scrolled (right to left, ground rate), the flowers wrap over -120..W+120 (off 0: the static layout x 80..1000)
  const sp = spaced(404, 2600, 1.1 * 100 * k * 0.5, 1.6 * 100 * k * 0.5, 0); let s = "";
  sp.xs.forEach((px, i) => { const x = wrap(px, off, sp.P, off ? -120 : 80); if (x > (off ? W + 120 : 1000)) return; const o = clamp((chestX - x) / 200 + 0.2), h = 70 + hash(i * 3.1) * 30; s += ln([[x, y], [x + jit(i, 8), y - h * 0.6], [x + jit(i + 5, 14), y - h]], "#4a3a52", 5) + ln([[x, y - 20], [x + 26, y - 50]], "#4a3a52", 3) + (o > 0.05 ? bloom(x + jit(i + 5, 14), y - h - 8, 22 * o, i * 21) : ell(x + jit(i + 5, 14), y - h - 4, 5, 8, "#2e2a6a")); });
  return s;
}
// droplets off the horse (20 drops 6-10 px, falling from s = 0)
export const droplets = (x, y, s) => Array.from({ length: 20 }, (_, i) => { const t = Math.max(0, s - hash(i * 5.3) * 0.5), px = x + jit(i * 2.1, 130) + t * jit(i + 4, 60), py = y + t * 300 * (0.5 + hash(i)) + 0.5 * 600 * t * t - 90 * Math.sin(Math.min(1, t * 3)); return `<circle cx="${n(px)}" cy="${n(py)}" r="${n(3 + hash(i * 9) * 2)}" fill="#e8f4ff" opacity="${op(1 - t * 0.9)}"/>`; }).join("");

// ================================================================ PROPS (local cm, base y 0, up = -y; origin per the header)
const pk = (k, w = 2.6) => `stroke="${INK}" stroke-width="${n3(w / (k * ZK))}" stroke-linejoin="round" stroke-linecap="round"`;
const pp = (a, fill, k, extra = "") => `<path d="${D(a)}" fill="${fill}" ${pk(k)} ${extra}/>`;
// the saddle lantern, drawn at the hook (origin = ring top), flame state "on" | "lean" | "bead" | "out"; iron from the bark shade, panes and flame from M.lamp / M.flame
function lantern_(flame = "on", swing = 0, k = 1) {
  const IRON = mk(M.barkS, INK, 0.45), IRON_LIT = M.lamp, out = flame === "out", lit = flame !== "out", pane = out ? mk(M.barkS, INK, 0.2) : M.lamp, kk = k || 1;
  let g = `<circle cx="0" cy="3" r="3.2" fill="none" stroke="${IRON}" stroke-width="1.8"/>` + pp([[-2.5, 6], [2.5, 6], [11, 15], [-11, 15]], IRON, kk) + pp([[-10, 15], [10, 15], [10, 32], [-10, 32]], IRON, kk) + pp([[-12, 32], [12, 32], [12, 34], [-12, 34]], IRON, kk);
  for (const [x0, x1] of [[-8, -1], [1, 8]]) g += `<rect x="${x0}" y="17.5" width="${x1 - x0}" height="12.5" fill="${pane}" stroke="${INK}" stroke-width="${n3(1.4)}"/>` + (lit ? `<rect x="${x0 + 0.8}" y="18.3" width="${n3((x1 - x0) * 0.35)}" height="11" fill="${M.flame}" opacity="0.45"/>` : "");
  if (flame === "on" || flame === "lean") { const lean = flame === "lean" ? 15 : 0; g += `<g transform="rotate(${lean} 0 30)"><path d="M0,19 Q4,24 2.2,28.5 Q0,30.5 -2.2,28.5 Q-4,24 0,19 Z" fill="${mk(M.lamp, M.flame, 0.5)}"/><path d="M0,23 Q1.8,26 0.8,28.5 Q0,29.4 -0.8,28.5 Q-1.8,26 0,23 Z" fill="${M.flame}"/></g>`; }
  if (flame === "bead") g += `<circle cx="0" cy="27" r="2.2" fill="#6a8aff"/>`;
  if (lit) g += `<path d="M-10,15 L-10,32 M10,15 L10,32 M-11,15 L11,15" stroke="${IRON_LIT}" stroke-width="1.2" fill="none" opacity="0.85"/>`;
  else g += `<path d="M-10,15 L-10,32" stroke="${M.barkL}" stroke-width="1" fill="none" opacity="0.7"/>`;
  return `<g transform="rotate(${n(swing)})">${g}</g>`;
}
export const lantern = (x, y, k, st = {}) => P(x, y, k, lantern_(st.flame ?? "on", st.swing ?? 0, k));
// saddle + horn: origin = seat centre on the back. blanket M.blanket (two stripes) hangs both sides, saddle M.leather, horn 12 u with a brass cap M.brass, worn bare on top
export const saddle = (x, y, k, st = {}) => { const bl = mk(mk(M.blanket, M.barkS, 0.4), M.leather, 0.15), bd = mk(bl, INK, 0.38), le = M.leather, ld = mk(M.leather, INK, 0.4), wo = mk(M.leather, M.lining, 0.35); return P(x, y, k,
  // FABLE-CHECK item 16 (3 Dec): the blanket is CLOTH 3 u thick, folded over the back and hanging 30 u down the near flank (face 27 u + a 3 u doubled hem), a sagging lower edge, the thickness
  // shown by the rolled edge at both ends and the hem; not a box.
  (st.hornOnly ? "" : pp([[-37, -1], [37, -1], [39, 8], [40, 16], [38.5, 23], [34, 26.5], [24, 28], [12, 26.4], [0, 27.8], [-12, 26.6], [-24, 28], [-34, 26.5], [-38.5, 23], [-40, 16], [-39, 8]], bl, k) +
    pp([[-34, 26.5], [-24, 28], [-12, 26.6], [0, 27.8], [12, 26.4], [24, 28], [34, 26.5], [33, 29.4], [24, 30.9], [12, 29.3], [0, 30.6], [-12, 29.4], [-24, 30.9], [-33, 29.4]], bd, k) +
    ln([[-37.5, -0.5], [-39.6, 8], [-40.6, 16], [-39.2, 23]], bd, 3) + ln([[37.5, -0.5], [39.6, 8], [40.6, 16], [39.2, 23]], bd, 3) +
    ln([[-39.5, 14], [-20, 14.8], [0, 14.2], [20, 14.8], [39.5, 14]], M.lining, 1.5) + ln([[-39, 20], [0, 20.4], [39, 20]], mk(M.lining, bl, 0.4), 1.1) +
    ln([[-15, 2], [-17, 11], [-15.5, 21]], bd, 0.9, { op: 0.55 }) + ln([[9, 3], [11, 12], [9.5, 22]], bd, 0.8, { op: 0.45 }) + ln([[27, 4], [28.5, 12]], bd, 0.7, { op: 0.4 }) +
    pp([[-26, -2], [26, -2], [30, -9], [24, -13], [-18, -13], [-30, -8]], le, k) + ln([[-24, -11], [20, -11]], wo, 1.6 / k) + ln([[-22, -4], [22, -4]], ld, 1.6 / k)) +
  pp([[18, -12], [22, -24], [28, -24], [30, -12]], le, k) + pp([[19.5, -23], [20.5, -26], [29.5, -26], [29, -23]], wo, k) + pp([[21, -26], [22, -29], [27.5, -29], [28.5, -26]], M.brass, k) + ln([[22.5, -28], [26, -28.4]], M.flame, 0.8 / k)); };
// ---- T-L2 prop helpers (3 Dec 2026): every prop is painted like the forest: tone patches inside the shape, grain / lenticel dabs, a moon-side rim, swelling ink. Colours from M only.
const wd = () => ({ body: mk(M.timber, M.bark, 0.5), dark: mk(M.barkS, M.timber, 0.55), lit: mk(M.bark, M.barkL, 0.4) });
const stc = () => ({ body: mk(M.fogS, M.barkL, 0.26), dark: mk(M.fogS, M.barkS, 0.55), lit: mk(M.fog, M.barkL, 0.32) });
// a round post / rail / limb from a to b, width w (units): ink under-stroke, body, lit side stroke, a few grain strokes
function stick(a, b, w, k, seed, o = {}) {
  const c = wd(), body = o.body ?? c.body, dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln;
  let s = ln([a, b], mk(M.barkS, INK, 0.5), w + 2.4 / k) + ln([a, b], body, w) + ln([[a[0] + nx * w * 0.26, a[1] + ny * w * 0.26], [b[0] + nx * w * 0.26, b[1] + ny * w * 0.26]], o.lit ?? c.lit, Math.max(1.2 / k, w * 0.22), { op: 0.8 });
  for (let i = 0; i < clamp(Math.round(Ln * k / 36), 1, 6); i++) { const u = hash(seed + i * 3) * 0.7, v = (hash(seed + i * 5) - 0.5) * w * 0.55, p = [a[0] + dx * u + nx * v, a[1] + dy * u + ny * v]; s += ln([p, [p[0] + dx * 0.22, p[1] + dy * 0.22]], i % 2 ? c.dark : mk(c.lit, c.body, 0.4), Math.max(0.9 / k, w * 0.07), { op: 0.7 }); }
  return s;
}
// a painted board (x0,y0)-(x1,y1): wobbled outline, ink, grain strokes along its length, a lit edge
function board(x0, y0, x1, y1, k, seed, o = {}) {
  const c = wd(), body = o.body ?? c.body, horiz = (x1 - x0) >= (y1 - y0), Ln = horiz ? x1 - x0 : y1 - y0; let s = pp(wpts([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, 1.1, k), body, k);
  for (let i = 0; i < clamp(Math.round(Ln * k / 30), 2, 9); i++) { const u = hash(seed + i * 3) * 0.75, v = 0.18 + 0.64 * hash(seed + i * 5), p = horiz ? [x0 + Ln * u, y0 + (y1 - y0) * v] : [x0 + (x1 - x0) * v, y0 + Ln * u], q = horiz ? [p[0] + Ln * 0.25, p[1] + jit(seed + i, 0.6)] : [p[0] + jit(seed + i, 0.6), p[1] + Ln * 0.25]; s += ln([p, q], i % 2 ? c.dark : mk(c.lit, body, 0.35), 1.3 / k, { op: 0.7 }); }
  s += horiz ? ln([[x0 + 1, y0 + (y1 - y0) * 0.14], [x1 - 1, y0 + (y1 - y0) * 0.14]], c.lit, 1.7 / k, { op: 0.8 }) : ln([[x0 + (x1 - x0) * 0.16, y0 + 1], [x0 + (x1 - x0) * 0.16, y1 - 1]], c.lit, 1.7 / k, { op: 0.8 });
  if (o.frost) s += ln([[x0 + 2, y0 - 0.4], [x1 - 2, y0 - 0.4]], M.frost, 2 / k, { op: 0.8 });
  return s;
}
// a painted stone (blob): tone patches, a dark underside, a moon rim, optional lichen dabs
function rock(cx, cy, rx, ry, k, seed, o = {}) {
  const c = stc(), body = o.body ?? c.body, pts = wpts(blobPts(cx, cy, rx, ry, seed, 10, 0.12), seed, 1, k), cid = "esr" + UID++;
  let s = `<clipPath id="${cid}"><path d="${D(pts)}"/></clipPath>` + pp(pts, body, k) + `<g clip-path="url(#${cid})">` + LK.patches([cx - rx, cy - ry, cx + rx, cy + ry], [c.dark, c.lit, mk(body, M.grass, 0.25)], seed + 3, 3, 0.42) + `<path d="${D([[cx - rx, cy + ry * 0.35], [cx + rx, cy + ry * 0.2], [cx + rx, cy + ry], [cx - rx, cy + ry]])}" fill="${c.dark}" opacity="0.5"/></g>`;
  s += ln(pts.filter((p) => p[1] < cy - ry * 0.2 && p[0] < cx + rx * 0.3), mk(body, M.moon, 0.5), 1.8 / k, { op: 0.8 });
  for (let i = 0; i < (o.lichen ?? 0); i++) s += blob(cx + jit(seed + i * 3, rx * 0.6), cy + jit(seed + i * 5, ry * 0.5), 1.6 + hash(seed + i) * 2.4, 1.3 + hash(seed + i + 2) * 1.6, seed + i, [mk(M.grass2, M.lining, 0.45), mk(M.lining, M.moon, 0.3), mk(M.grass, M.frost, 0.3)][i % 3], `opacity="0.85"`, 8, 0.18);
  return s;
}
// hay / straw: short strokes in 4 tones, box in units
const hayCols = () => [mk(M.straw, M.sky2, 0.3), mk(M.strawS, M.straw, 0.5), M.strawS, mk(M.straw, M.fog, 0.4)];
const hayStrokes = (x0, y0, x1, y1, cnt, k, seed, len = 22) => { const hc = hayCols(); let s = ""; for (let i = 0; i < cnt; i++) { const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), a = Math.PI / 2 + jit(seed + i * 5, 0.9), l = len * (0.5 + hash(seed + i * 7)); s += ln([[x, y], [x + Math.cos(a) * l * 0.5 + jit(seed + i, 2), y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]], hc[i % 4], (1.4 + hash(seed + i * 11) * 1.2) / k * 1.6, { op: 0.9 }); } return s; };

// the gate: 2 leaves of vertical boards on 3 rails + a brace, 130 u high, two stone-capped posts of mortared stones, iron hinges, latch bar; right leaf open into the yard (foreshortened), left shut; wattle fence either side. origin = ground, centre
export function gate(x, y, k, st = {}) {
  const c = wd(), sc = stc(); let s = "";
  const post = (x0, sd) => { let g = ""; for (let r = 0; r < 4; r++) g += rock(x0 + jit(sd + r, 1.4), -9 - r * 31, 11 + hash(sd + r) * 1.5, 15, k, sd + r * 7, { lichen: r === 2 ? 3 : 1, body: mk(sc.body, M.fogS, 0.12 * r) }); return g + `<path d="${D([[x0 - 14, -134], [x0 + 14, -134], [x0 + 12, -146], [x0 - 12, -146]])}" fill="${mk(sc.lit, M.barkL, 0.15)}" stroke="${INK}" stroke-width="${n3(2.4 / k)}" stroke-linejoin="round"/>` + ln([[x0 - 12, -145], [x0 + 12, -145]], M.frost, 2 / k, { op: 0.85 }) + ln([[x0 - 13, -136], [x0 - 12, -144]], M.moon, 1.6 / k, { op: 0.6 }); };
  for (const sg of [-1, 1]) { const x0 = sg * 215, a = x0 - sg * 10, b = x0 + sg * 160;   // wattle: stakes + woven withies
    for (let i = 0; i < 9; i++) s += ln([[a + sg * i * 18.5, -72 + jit(i + 9, 3)], [a + sg * i * 18.5 + sg * 1.5, 0]], i % 2 ? c.dark : c.body, 4.4 / k * 1.6);
    for (let j = 0; j < 7; j++) s += ln(wpts([[a, -10 - j * 10], [b, -10 - j * 10 - (j % 2) * 3]], 20 + j + (sg > 0 ? 9 : 0), 2.4, k, false), j % 2 ? mk(M.thatch, M.bark, 0.5) : mk(c.lit, M.thatch, 0.3), 3.6 / k * 1.5, { op: 0.9 });
    s += ln([[a, -72], [b, -74]], mk(c.lit, M.frost, 0.3), 2 / k * 1.5, { op: 0.8 }); }
  s += post(-140, 5) + post(140, 9);
  const leaf = (x0, x1, sd) => { let g = ""; const w = (x1 - x0) / 5; for (let i = 0; i < 5; i++) g += board(x0 + i * w, -126, x0 + (i + 1) * w - 0.6, -2, k, sd + i * 11, { body: mk(c.body, c.lit, 0.08 * (i % 3)) }); for (let j = 0; j < 3; j++) g += stick([x0, -30 - j * 40], [x1, -30 - j * 40 - 1], 4, k, sd + 40 + j); return g + stick([x0 + 2, -4], [x1 - 2, -124], 4.4, k, sd + 50) + [-32, -112].map((hy) => `<path d="${D([[x1 - 3, hy], [x1 - 22, hy - 3], [x1 - 22, hy + 3]])}" fill="${mk(M.barkS, INK, 0.5)}" stroke="${INK}" stroke-width="${n3(1.2 / k)}"/>`).join(""); };
  s += leaf(-132, -6, 70);
  if (st.open === 0) s += leaf(6, 132, 90);
  else { for (let j = 0; j < 3; j++) s += board(134, -34 - j * 40, 162, -26 - j * 40 - 6, k, 100 + j); s += board(134, -126, 164, -4, k, 110, { body: mk(c.body, M.barkS, 0.3) }); }
  s += board(-8, -78, 26, -71, k, 120, { body: mk(M.barkS, INK, 0.3) });
  return P(x, y, k, s);
}
// the mother's hand lamp, 24 u: tin body, pierced cone top, ONE big horn window (honey), ring on top; origin = base; grip = the ring (0,-24)
export const motherLamp = (x, y, k, st = {}) => P(x, y, k,
  pp([[-7, 0], [7, 0], [8, -14], [-8, -14]], "#8a86a8", k) + `<rect x="-5" y="-12" width="10" height="9" fill="#ffb040" stroke="${INK}" stroke-width="${n3(1.2)}"/><rect x="-2.5" y="-10" width="5" height="5" fill="#fff0c0"/>` +
  pp([[-9, -14], [9, -14], [3, -21], [-3, -21]], "#a8a4c8", k) + [-5, -2, 1.5, 5].map((px, i) => `<circle cx="${px}" cy="${-16.4 - (i % 2) * 1.4}" r="0.7" fill="#2a2440"/>`).join("") + `<circle cx="0" cy="-22.6" r="2" fill="none" stroke="#6a668a" stroke-width="1.4"/>`);
const grp = (inner, x, y, k, rot) => P(x, y, k, inner, rot);
// wayside cross: a weathered post and bar under a little gabled shingle roof, one shingle gone (the moon through the gap), a bunch of dried flowers tied on, frost on the roof
export const cross = (x, y, k, st = {}) => { const wd = mk(M.bark, M.barkS, 0.25), wl = mk(M.bark, M.barkL, 0.35), sh = mk(M.barkS, INK, 0.15); let g = pp([[-4.5, 0], [4.5, 0], [4, -132], [-4, -132]], wd, k) + ln([[-3, -4], [-3, -128]], wl, 1.6 / k) + pp([[-32, -96], [32, -97], [32, -107], [-32, -106]], wd, k) + ln([[-30, -104], [30, -105]], wl, 1.4 / k);
  g += pp([[-28, -140], [0, -168], [28, -140], [24, -137], [0, -160], [-24, -137]], sh, k); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const u = (r + 0.5) / 3, x0 = -26 + u * 26, x1 = x0 + 6.5, yy = -140 - u * 26; if (st.missing !== 0 && r === 1 && i === 1) { g += pp([[x0 + 1, yy - 1], [x1 + 1, yy - 7], [x1 + 1, yy - 1], [x0 + 1, yy + 5]], M.moon, k, `opacity="0.95"`); continue; } g += ln([[x0 + i * 0.1, yy], [x1, yy - 6]], mk(sh, M.barkL, 0.25 + 0.1 * (i % 2)), 2.4); }
  g += ln([[0, -168], [28, -140]], mk(sh, M.barkL, 0.5), 1.6) + ln([[-28, -141], [0, -169]], M.frost, 2.2, { op: 0.8 }) + ln([[-31, -107], [31, -108]], M.frost, 1.4, { op: 0.6 });
  g += [[-6, -78, M.lining], [4, -80, mk(M.blanket, M.lining, 0.4)], [-2, -84, mk(M.lining, M.moon, 0.3)], [7, -76, mk(M.blanket, M.bark, 0.3)]].map(([dx, dy, c], i) => ln([[0, -66], [dx, dy]], mk(M.grass, M.bark, 0.4), 1.4) + `<circle cx="${dx}" cy="${dy}" r="${2.4 + (i % 2) * 0.8}" fill="${c}"/>`).join("") + ln([[-4, -68], [4, -68]], mk(M.lining, M.bark, 0.4), 2);
  return P(x, y, k, g); };
// brushwood: three tied bundles of cut twigs and a low heap, cut ends lit, frost on top
export const brushwood = (x, y, k) => { const sc = [mk(M.bark, M.barkS, 0.35), mk(M.bark, M.barkL, 0.3), mk(M.barkS, INK, 0.25), mk(M.bark, M.lining, 0.2)], cut = mk(M.lining, M.bark, 0.4); let g = "";
  [[-50, -2, 58], [18, -2, 52], [-18, -28, 56]].forEach(([bx, by, L], i) => { for (let j = 0; j < 16; j++) { const v = (j / 15 - 0.5), yy = by - 12 + v * 22 + jit(i * 31 + j, 2), x0 = bx - L / 2 + jit(i * 13 + j, 5), x1 = bx + L / 2 + jit(i * 17 + j, 5); g += ln([[x0, yy + jit(j + i, 2)], [x1, yy + jit(j + i * 3, 2)]], sc[(j + i) % 4], (2.4 + hash(i * 7 + j) * 1.6) / k * 2.6); if (j % 2 === 0) g += `<circle cx="${n(x1)}" cy="${n(yy)}" r="${n(1.6 + hash(j + i) * 0.8)}" fill="${cut}"/>`; if (j % 5 === 1) g += ln([[x0 + 6, yy], [x0 - 6, yy - 8 - hash(j) * 6]], sc[2], 1.4 / k * 2.6); }
    g += ln([[bx - 4, by - 24], [bx - 2, by]], mk(M.lining, M.leather, 0.5), 3.4 / k * 2.6) + ln([[bx - L / 2, by - 24], [bx + L / 2, by - 25]], M.frost, 2 / k * 2.6, { op: 0.75 }); });
  return P(x, y, k, g); };
// fallen alder log: bark with lenticel dabs, a lit top edge, a cut end with rings, bracket fungus shelves, moss, frost
export const log_ = (x, y, k) => { const b = mk(M.bark, M.barkS, 0.2), d = mk(M.barkS, INK, 0.2), lt = mk(M.bark, M.barkL, 0.35); return P(x, y, k, pp(blobPts(0, -16, 105, 17, 12, 12, 0.04), b, k) + `<path d="M-100,-12 Q0,0 100,-10 L100,-4 Q0,4 -100,-4 Z" fill="${d}" opacity="0.6"/>` + ln([[-98, -27], [-30, -32], [40, -31], [98, -26]], lt, 3 / k) + ln([[-96, -29], [96, -28]], M.frost, 1.6 / k, { op: 0.7 }) +
  Array.from({ length: 18 }, (_, i) => ln([[-90 + i * 10 + jit(i, 3), -18 + jit(i + 4, 8)], [-84 + i * 10 + jit(i, 3), -18 + jit(i + 4, 8)]], d, 1.8 / k)).join("") + ell(104, -16, 13, 16, mk(M.lining, M.bark, 0.55), `${pk(k)}`) + ell(104, -16, 8, 10, "none", `stroke="${mk(M.lining, M.bark, 0.75)}" stroke-width="${n3(1.4 / k)}"`) + ell(104, -16, 3, 4, d) +
  [-40, -8, 26, 60].map((dx, i) => `<path d="M${dx},${-30 + (i % 2) * 4} q10,-9 22,-2 q-4,8 -22,2 Z" fill="${mk(M.plaster, M.bark, 0.25)}" ${pk(k, 1.6)}/><path d="M${dx + 2},${-31 + (i % 2) * 4} q9,-7 18,-2" stroke="${M.flame}" stroke-width="${n3(1 / k)}" fill="none" opacity="0.6"/>`).join("") + [-70, 10, 80].map((dx, i) => blob(dx, -3, 14, 4, 30 + i, mk(M.grass2, M.grass, 0.4))).join("")); };
export { log_ as log };
export const hayRack = (x, y, k) => { const c = wd(); let g = "";
  for (const dx of [-80, 80]) g += stick([dx, 0], [dx * 0.62, -150], 8, k, 5 + dx);
  g += stick([-62, -142], [62, -142], 6, k, 31) + stick([-92, -56], [92, -56], 7, k, 32);
  for (let i = 0; i < 7; i++) { const u = i / 6; g += stick([lerp(-66, -78, u) + i * 4, -142], [lerp(-86, 86, u), -58], 3.2, k, 40 + i); }
  g += hayStrokes(-88, -150, 88, -60, 90, k, 7, 26) + hayStrokes(-98, -62, 98, -22, 40, k, 9, 22);
  g += ln([[-92, -150], [-30, -156], [40, -152], [88, -148]], M.frost, 2.2 / k, { op: 0.75 });
  return P(x, y, k, g); };
export const railFence = (x, y, k) => { let g = ""; const c = wd();
  [-120, 0, 120].forEach((dx, i) => { g += stick([dx, 0], [dx + jit(i + 3, 2), -100], 9, k, 11 + i * 7) + ell(dx + jit(i + 3, 2), -102, 6.4, 2.6, M.frost, `opacity="0.85"`) + blob(dx, -2, 11, 3.4, 5 + i, mk(M.grass, M.dirtS, 0.3)); });
  [-30, -58, -86].forEach((dy, i) => { g += board(-128, dy - 9, 128, dy, k, 60 + i * 13, { frost: 1, body: mk(c.body, c.lit, 0.12 * i) }) + blob(-60 + i * 50, dy - 4, 8, 2.4, 70 + i, mk(M.grass2, M.lining, 0.4), `opacity="0.7"`, 8, 0.15); });
  return P(x, y, k, g); };
export const boundaryStone = (x, y, k) => { const c = stc(), poly = wpts([[-22, 0], [22, 0], [20, -36], [10, -52], [-10, -52], [-20, -36]], 4, 2, k), cid = "esr" + UID++;
  let g = `<clipPath id="${cid}"><path d="${D(poly)}"/></clipPath>` + pp(poly, c.body, k) + `<g clip-path="url(#${cid})">` + LK.patches([-22, -52, 22, 0], [c.dark, c.lit, mk(c.body, M.grass, 0.3), mk(c.body, M.lining, 0.2)], 8, 5, 0.42) + `<path d="${D([[8, -52], [22, -52], [22, 0], [2, 0]])}" fill="${c.dark}" opacity="0.5"/>` + LK.dabs([-22, -50, 22, 0], 14, 3, [c.dark, c.lit], 9, 1.4, 0.7) + `</g>`;
  g += ln([[-19, -36], [-10, -50]], M.moon, 1.8 / k, { op: 0.75 }) + ln([[-4, -42], [3, -26], [-1, -18]], c.dark, 1.5 / k, { op: 0.8 }) + ell(0, -52, 10, 2.4, M.frost, `opacity="0.85"`);
  for (let i = 0; i < 16; i++) g += blob(-14 + hash(i * 3 + 1) * 20 - (i > 10 ? 0 : 0), -8 - hash(i * 5 + 2) * 36, 1.5 + hash(i) * 3, 1.2 + hash(i + 7) * 2, 20 + i, [mk(M.grass2, M.lining, 0.45), mk(M.lining, M.moon, 0.3), mk(M.grass, M.frost, 0.3)][i % 3], `opacity="0.85"`, 8, 0.2);
  return P(x, y, k, g); };
export const pollard = (x, y, k, st = {}) => P(x, y, k, willow(CURL ?? light("MM"), 0, 0, 70, 44, st.seed ?? 3, st.t ?? 0, { freeze: st.freeze, ink: 2, whip: 62, moonX: 1e9 }));
export const footbridge = (x, y, k) => { let g = rock(-84, -3, 16, 9, k, 2) + rock(86, -3, 18, 10, k, 3); for (let i = 0; i < 6; i++) g += board(-96 + i * 32.6, -22, -96 + i * 32.6 + 31, -12, k, 10 + i * 7, { frost: 1 }); return P(x, y, k, g + stick([-96, -16], [96, -16], 4, k, 4) + ln([[-90, -9], [90, -9]], mk(M.barkS, INK, 0.4), 2 / k, { op: 0.6 })); };
export const withies = (x, y, k) => { const wc = [mk(M.thatch, M.lining, 0.35), mk(M.leather, M.blanket, 0.25), mk(M.thatch, M.barkL, 0.3), mk(M.lining, M.leather, 0.5)]; let g = "";
  for (let i = 0; i < 16; i++) { const v = i - 7.5, x1 = v * 5.6 + jit(i, 3), h = 124 + hash(i) * 16; g += ln([[v * 3.4, 0], [x1 * 0.8, -h * 0.5], [x1, -h]], wc[i % 4], 3.4 / k * 1.2); g += `<circle cx="${n(x1)}" cy="${n(-h)}" r="${n(1.8)}" fill="${mk(M.lining, M.moon, 0.4)}"/>`; }
  for (const by of [-34, -86]) g += ln([[-30, by], [0, by + 3], [30, by]], mk(M.barkS, M.leather, 0.4), 6 / k * 1.2) + ln([[-30, by - 2], [0, by + 1], [30, by - 2]], mk(M.lining, M.leather, 0.4), 2 / k * 1.2, { op: 0.7 });
  return P(x, y, k, g + ln([[-26, -118], [0, -124], [26, -118]], M.frost, 2 / k * 1.3, { op: 0.7 })); };
export const eelTrap = (x, y, k) => { const c = wd(), pts = [[-48, -6], [20, -22], [20, 2], [-48, 8]], cid = "esr" + UID++, wv = mk(M.thatch, M.lining, 0.3); let g = `<clipPath id="${cid}"><path d="${D(pts)}"/></clipPath>` + pp(pts, wv, k) + `<g clip-path="url(#${cid})">` + LK.patches([-48, -22, 20, 8], [c.dark, c.lit, mk(wv, M.leather, 0.3)], 4, 3, 0.4);
  for (let i = 0; i < 16; i++) g += ln([[-50 + i * 5, -26], [-40 + i * 5, 12]], i % 2 ? c.dark : mk(wv, M.moon, 0.25), 1.4 / k, { op: 0.8 });
  for (let j = 0; j < 5; j++) g += ln([[-50, -4 + j * 3.4 - 6], [22, -22 + j * 5 + 2]], j % 2 ? mk(wv, M.leather, 0.5) : mk(wv, M.moon, 0.2), 1.4 / k, { op: 0.8 });
  g += `</g>` + [-34, -14, 6].map((dx, i) => ln([[dx, -16 + dx * 0.2 - 4], [dx + 2, 4 - dx * 0.05]], mk(M.barkS, M.leather, 0.4), 2.4 / k)).join("") + blob(26, -10, 10, 14, 3, mk(M.sky0, INK, 0.3), ik(2), 8, 0.08) + ln([[26, -22], [34, -4]], wv, 2 / k, { op: 0.8 });
  return P(x, y, k, g + stick([-50, 8], [-58, -36], 3, k, 8)); };
export const reeds = (x, y, k) => { const rc = [mk(M.grass, M.thatch, 0.4), mk(M.grass2, M.thatch, 0.5), mk(M.grass, M.dirtS, 0.4), mk(M.thatch, M.lining, 0.4)]; let g = "";
  for (let i = 0; i < 22; i++) { const v = i - 10.5, hh = 78 + hash(i * 3) * 66, bx = v * 4.2, tx = bx + jit(i + 9, 22) + v * 1.2, w = 2.2 + hash(i * 7) * 1.4;
    g += `<path d="M${n(bx - w)},0 Q${n(bx + (tx - bx) * 0.1)},${n(-hh * 0.6)} ${n(tx)},${n(-hh)} Q${n(bx + (tx - bx) * 0.2 + w)},${n(-hh * 0.5)} ${n(bx + w)},0 Z" fill="${rc[i % 4]}"/>`;
    if (i % 3 === 0) g += ln([[bx - w * 0.4, -4], [bx + (tx - bx) * 0.1, -hh * 0.6], [tx, -hh]], M.grassL, 1 / k, { op: 0.5 });
    if (i % 5 === 1) g += ell(bx + (tx - bx) * 0.9, -hh * 0.84, 3.4, 12, mk(M.barkS, M.leather, 0.4)) + ell(bx + (tx - bx) * 0.9 - 1, -hh * 0.86, 1, 8, mk(M.leather, M.barkL, 0.3), `opacity="0.7"`);
    if (i % 4 === 2) g += `<circle cx="${n(tx)}" cy="${n(-hh)}" r="1.6" fill="${M.frost}"/>`; }
  return P(x, y, k, g); };
export const fordPole = (x, y, k, st = {}) => { const t = st.t ?? 0, c = wd(); let g = blob(0, -1, 14, 3.4, 6, mk(M.dirtS, M.grass, 0.4)) + `<path d="${D(wpts([[-3.8, 0], [3.8, 0], [3, -140], [-3, -140]], 5, 1, k))}" fill="${c.body}" stroke="${INK}" stroke-width="${n3(2.4 / k)}" stroke-linejoin="round"/>` + ln([[-2.4, -2], [-2, -138]], c.lit, 1.6 / k, { op: 0.85 }) + LK.dabs([-2.6, -136, 2.6, -4], 12, 4, [c.dark, mk(c.lit, c.body, 0.4)], 12, 1.2, 0.7);
  g += `<path d="M-3.4,-62 L0,-57 L3.4,-62 L0,-66 Z" fill="${mk(M.sky0, INK, 0.3)}"/>` + [-30, -46, -80, -96, -112].map((yy) => ln([[-3.4, yy], [3.4, yy]], c.dark, 1.2 / k)).join("") + ln([[3, -102], [9, -101]], mk(M.barkS, INK, 0.4), 2.4 / k) + ell(0, -141, 3.4, 1.4, M.frost, `opacity="0.85"`);
  return P(x, y, k, g + (st.rag ? tongue(9, -101 + Math.sin(t * 5) * 1.5, 38, 20, 7, [M.fogL, M.fog], { a: 0.95, curl: 0.7 }) : "")); };
export const steppingStones = (x, y, k) => P(x, y, k, [[-70, 0, 26], [-10, -4, 22], [48, 2, 28]].map(([dx, dy, r], i) => rock(dx, dy, r, r * 0.42, k, 3 + i * 5, { lichen: 3 }) + ln([[dx - r * 0.7, dy + r * 0.34], [dx, dy + r * 0.42], [dx + r * 0.6, dy + r * 0.36]], M.waterL, 2 / k, { op: 0.6 })).join(""));
export const cartWheel = (x, y, k) => { const c = wd(); let g = `<circle cx="0" cy="-40" r="42" fill="none" stroke="${mk(M.barkS, INK, 0.5)}" stroke-width="${n3(12 / k)}"/><circle cx="0" cy="-40" r="42" fill="none" stroke="${c.body}" stroke-width="${n3(8.4 / k)}"/>`;
  for (let i = 0; i < 6; i++) { const a0 = i * Math.PI / 3 + 0.12, a1 = a0 + 0.9; g += `<path d="M${n(Math.cos(a0) * 42)},${n(-40 + Math.sin(a0) * 42)} A42,42 0 0 1 ${n(Math.cos(a1) * 42)},${n(-40 + Math.sin(a1) * 42)}" fill="none" stroke="${i % 2 ? c.dark : c.lit}" stroke-width="${n3(3 / k)}" opacity="0.7"/>`; }
  for (let i = 0; i < 8; i++) g += stick([0, -40], [Math.cos(i * Math.PI / 4 + 0.3) * 38, -40 + Math.sin(i * Math.PI / 4 + 0.3) * 38], 4, k, 20 + i);
  return P(x, y, k, blob(0, -2, 38, 6, 3, mk(M.dirtS, M.grass, 0.3)) + g + rock(0, -40, 8, 8, k, 4, { body: mk(M.barkS, INK, 0.3) }) + ln([[-30, -6], [30, -6]], M.waterL, 1.6 / k, { op: 0.5 })); };
export const snag = (x, y, k, st = {}) => { const c = wd(), pts = wpts([[-13, 0], [13, 0], [8, -110], [2, -150], [-4, -118], [-10, -80]], 6, 2, k), cid = "esr" + UID++;
  let g = `<clipPath id="${cid}"><path d="${D(pts)}"/></clipPath>` + pp(pts, mk(M.barkS, M.bark, 0.35), k) + `<g clip-path="url(#${cid})">` + LK.patches([-13, -150, 13, 0], [c.dark, c.lit, mk(c.body, M.lining, 0.2)], 3, 4, 0.42) + LK.dabs([-13, -148, 13, 0], 26, 5, [c.dark, mk(c.lit, M.barkL, 0.3)], 9, 1.6, 0.7) + `</g>` + ln([[-12, -4], [-9, -80], [-4, -118]], M.barkL, 2 / k, { op: 0.7 });
  g += stick([6, -90], [40, -122], 5, k, 8, { body: mk(M.barkS, M.bark, 0.4) }) + stick([-6, -70], [-34, -96], 4, k, 9, { body: mk(M.barkS, M.bark, 0.4) }) + ln([[8, -92], [38, -121]], M.frost, 1.6 / k, { op: 0.7 }) + blob(0, -1, 18, 4, 7, mk(M.dirtS, M.grass, 0.35));
  return P(x, y, k, g + (st.rag ? tongue(40, -122 + Math.sin((st.t ?? 0) * 4) * 2, 60, 24, 4, [M.fogL, M.fog], { a: 0.95, curl: 0.8 }) : "")); };
export const woodpile = (x, y, k, st = {}) => { const c = wd(); let g = blob(0, -26, 92, 36, 3, mk(M.sky0, INK, 0.3), `opacity="0.85"`, 12, 0.05);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 8 - (r % 2); q++) { const cx = -70 + q * 20 + (r % 2) * 10 + jit(r * 9 + q, 1.6), cy = -10 - r * 17.5, rr = 9.2 + hash(r * 13 + q * 3) * 1.8;
    g += blob(cx, cy, rr, rr, r * 17 + q, mk(M.barkS, M.bark, 0.45), ik(1.4), 10, 0.06) + blob(cx + 0.4, cy, rr * 0.8, rr * 0.8, r * 17 + q + 2, mk(M.lining, M.bark, 0.5 + 0.1 * (q % 3)), "", 10, 0.05) + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rr * 0.5)}" fill="none" stroke="${mk(M.leather, M.bark, 0.3)}" stroke-width="${n3(0.9 / k)}" opacity="0.75"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rr * 0.2)}" fill="${mk(M.leather, INK, 0.2)}"/>` + ln([[cx, cy], [cx + rr * 0.8, cy + jit(q + r, 4)]], mk(M.barkS, INK, 0.3), 0.9 / k, { op: 0.7 }); }
  g += ln([[-84, -78], [84, -80]], M.frost, 2.6 / k, { op: 0.8 }) + rock(112, -14, 17, 14, k, 7, { body: mk(c.body, M.lining, 0.2) }) + ln([[100, -26], [114, -26]], mk(M.lining, M.bark, 0.5), 2 / k) + (st.axe === 0 ? "" : stick([112, -26], [128, -68], 3.6, k, 12, { body: mk(M.leather, M.lining, 0.3) }) + pp([[120, -66], [140, -74], [138, -52], [126, -54]], mk(M.fogS, M.barkL, 0.35), k) + ln([[122, -64], [138, -72]], M.moon, 1.4 / k, { op: 0.8 }));
  return P(x, y, k, g); };
export const well = (x, y, k) => { const sc = stc(), c = wd(); let g = "";
  for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) g += rock(-36 + q * 18 + (r % 2) * 9 + jit(r * 7 + q, 1.5), -9 - r * 17, 10.2, 8.6, k, r * 19 + q * 3, { lichen: r === 1 ? 2 : 0, body: mk(sc.body, M.fogS, 0.1 * r + 0.06 * (q % 2)) });
  g += ln([[-46, -52], [46, -52]], M.frost, 2.6 / k, { op: 0.85 }) + stick([-40, -50], [-40, -122], 7, k, 14) + stick([40, -50], [40, -122], 7, k, 15) + stick([-48, -108], [48, -108], 5.4, k, 16);
  g += pp([[-52, -122], [52, -122], [0, -150]], mk(c.body, M.barkS, 0.3), k);
  for (let i = 0; i < 5; i++) g += ln([[-44 + i * 18, -123], [-18 + i * 9, -146 + Math.abs(i - 2) * 3]], i % 2 ? c.dark : c.lit, 1.6 / k, { op: 0.8 });
  g += ln([[-50, -122], [0, -150], [50, -122]], M.frost, 1.6 / k, { op: 0.7 }) + ln([[10, -104], [10, -76]], mk(M.lining, M.leather, 0.5), 1.8 / k) + board(2, -76, 18, -58, k, 17) + ln([[2, -70], [18, -70]], mk(M.fogS, INK, 0.3), 1.2 / k);
  return P(x, y, k, g); };
export const horseshoe = (x, y, k, st = {}) => P(x, y, k, `<path d="M-8,0 Q-12,-18 0,-20 Q12,-18 8,0" fill="none" stroke="${INK}" stroke-width="${n3(6.4 / k)}" stroke-linecap="round"/><path d="M-8,0 Q-12,-18 0,-20 Q12,-18 8,0" fill="none" stroke="${mk("#6a6a8a", "#cfe6ff", st.lit ?? 0)}" stroke-width="${n3(3.6 / k)}" stroke-linecap="round"/>`);
export const bench = (x, y, k) => { const c = wd(); let g = ""; for (const dx of [-50, 50]) g += stick([dx, -40], [dx + jit(dx, 2), 0], 6, k, 3 + dx) + blob(dx, 0, 9, 2.4, dx, mk(M.dirtS, M.grass, 0.4)); return P(x, y, k, g + board(-64, -48, 64, -39, k, 8, { frost: 1 }) + ln([[-40, -34], [40, -34]], c.dark, 1.4 / k, { op: 0.6 })); };
export const kennel = (x, y, k) => { const c = wd(); let g = "";
  for (let i = 0; i < 8; i++) g += board(-40 + i * 10, -(44 - (i < 4 ? i : 7 - i) * 0), -30 + i * 10 - 0.5, -2, k, 5 + i * 3, { body: mk(c.body, c.lit, 0.07 * (i % 4)) });
  g += `<path d="${D([[-14, 0], [14, 0], [14, -30], [0, -38], [-14, -30]])}" fill="${mk(M.sky0, INK, 0.35)}" stroke="${INK}" stroke-width="${n3(2.4 / k)}"/>`;
  g += pp([[-46, -40], [0, -72], [46, -40], [44, -36], [0, -64], [-44, -36]], mk(c.body, M.barkS, 0.25), k);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) g += ln([[-40 + q * 7 + r * 6 + (r % 2) * 2, -44 - r * 8 + q * 0.2 * 0], [-36 + q * 7 + r * 6, -49 - r * 8]], (q + r) % 2 ? c.dark : c.lit, 2 / k, { op: 0.7 });
  g += ln([[-44, -39], [0, -70], [44, -39]], M.frost, 2 / k, { op: 0.85 });
  const ch = Array.from({ length: 9 }, (_, i) => [14 + i * 8, -6 + 5 * Math.sin(i / 8 * Math.PI)]); g += ch.map((p, i) => `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="3.4" ry="2" fill="none" stroke="${mk(M.fogS, M.barkL, 0.4)}" stroke-width="${n3(1.4 / k)}" transform="rotate(${i % 2 ? 90 : 0} ${n(p[0])} ${n(p[1])})"/>`).join("") + rock(78, -3, 8, 4, k, 4) + blob(100, -3, 11, 4, 6, mk(M.barkS, M.leather, 0.4), ik(1.6), 8, 0.1);
  return P(x, y, k, g); };

// ================================================================ SETS
const FRAMED = (cam, back, ph, front, slots, extra = {}) => ({ svg: frame(cam, back + ph + front), layers: { back: frame(cam, back), front: frame(cam, front) }, slots, screen: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, v && typeof v === "object" && v.x != null ? camPt(cam, v) : v])), ...extra });
const phOn = (st) => (st.ph ?? 1) ? 1 : 0;
const begin = (cam, st, def) => { ZK = cam.z ?? 1; return dimmed(light(st.light ?? def, st.threat)); };
const swingOf = (st, t) => st.swing ?? 12 * Math.sin(t * TAU * 2.5);
// current streaks: long thin wobbled strokes scrolling left (off px), in a band y0..y1
function streaks(L, y0, y1, seed, off, count = 22, o = {}) {
  const P1 = 2100; let s = "";
  for (let i = 0; i < count; i++) { const y = lerp(y0, y1, hash(seed + i * 3)), len = 90 + hash(seed + i * 5) * 170, x = wrap(hash(seed + i * 7) * P1, off, P1, -260), sc = 0.6 + 0.8 * (y - y0) / (y1 - y0); s += ln(wpts([[x, y], [x + len * sc, y + jit(seed + i, 3)]], seed + i, 1, 1, false), o.col ?? L.streak, (3 + hash(seed + i * 9) * 3) * sc, { op: 0.9 }); }
  return s;
}
// a pollard willow: a fat knobbly trunk (flared base, belly bumps, a swollen knob head) painted like the alders (tone patches, lenticel dabs, moon rim), stubs on the head, and a crown of thin whips (a fan of many curved lines in 2 tones) swaying 0.25 Hz.
// base (x, yb), height h, trunk width w. o { ink (2 = small / far), whip (px), freeze, freezeAt, moonX (rim light side: trunks left of it rim on the right) }
function willow(L, x, yb, h, w, seed, t, o = {}) {
  const sw = o.freeze ? Math.sin(o.freezeAt ?? 0.3) : Math.sin(t * TAU * 0.25 + seed), small = o.ink === 2, lean = jit(seed, w * 0.1), moonX = o.moonX ?? 230;
  const knots = [[x, yb], [x + lean * 0.3 + jit(seed + 1, w * 0.05), yb - h * 0.3], [x + lean * 0.8, yb - h * 0.6], [x + lean + jit(seed + 2, w * 0.04), yb - h * 0.86], [x + lean, yb - h]];
  const cl = spline(knots, 6), sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
  const wf = (u) => w * (1 + 0.3 * (1 - sm(0, 0.16, u)) + 0.08 * Math.sin(u * 10 + seed) + 0.26 * sm(0.74, 1, u)), side = x < moonX ? 1 : -1;
  const body = mk(M.bark, L.tree[1], 0.5), dark = L.tree[1], lit = mk(M.bark, M.barkL, 0.28);
  let s = barkBody(cl, wf, seed, body, dark, lit, M.barkL, { side, np: small ? 3 : 5 });
  const hx = x + lean, hy = yb - h, hr = w * 0.72;
  // the knob: a swollen head with 4-6 cut stubs, lit rim on the moon side
  s += blob(hx, hy - hr * 0.1, hr, hr * 0.62, seed + 5, body, ik(small ? 1.6 : 2.6), 12, 0.09) + blob(hx - side * hr * 0.2, hy - hr * 0.2, hr * 0.55, hr * 0.3, seed + 6, mk(lit, M.barkL, 0.15), "", 10, 0.1) + ln(wpts(blobPts(hx, hy - hr * 0.1, hr, hr * 0.62, seed + 5, 12, 0.09), seed, 1).filter((p) => (p[0] - hx) * side > hr * 0.3 && p[1] < hy), M.barkL, small ? 2 : 3.4, { op: 0.8 });
  const nst = small ? 3 : 5;
  for (let i = 0; i < nst; i++) { const v = (i + 0.5) / nst - 0.5, bx = hx + v * hr * 1.5, by = hy - hr * (0.42 - Math.abs(v) * 0.3); s += ln([[bx, by + 4], [bx + v * 8, by - hr * 0.28]], mk(dark, body, 0.4), (small ? 5 : 9) * (0.8 + hash(seed + i) * 0.4)) + ell(bx + v * 8, by - hr * 0.28, small ? 2.4 : 4.4, small ? 1.4 : 2.4, mk(M.lining, M.bark, 0.55)); }
  s += tuft(x - w * 0.6, yb + 4, small ? 20 : 46, M.grass, seed + 7) + tuft(x + w * 0.55, yb + 6, small ? 16 : 38, M.grass2, seed + 8);
  const wh = o.whip ?? h * 0.55, nw = small ? 26 : 46, wc = [mk(M.thatch, M.lining, 0.35), mk(M.leather, M.blanket, 0.25), mk(M.thatch, L.tree[0], 0.4), mk(M.lining, M.leather, 0.5)], wc2 = mk(M.barkS, M.thatch, 0.45);
  for (let i = 0; i < nw; i++) {
    const v = i / (nw - 1) - 0.5, a = -Math.PI / 2 + v * 2.2 + jit(seed + i, 0.08), l = wh * (0.7 + hash(seed + i * 3) * 0.8), bx = hx + v * hr * 1.4, by = hy - hr * (0.5 - Math.abs(v) * 0.2), sx = sw * 8 * (l / wh);
    const p = [[bx, by], [bx + Math.cos(a) * l * 0.45 + sx * 0.4, by + Math.sin(a) * l * 0.55], [bx + Math.cos(a) * l * 0.85 + sx + v * l * 0.4, by + Math.sin(a) * l * 0.6 + l * 0.18], [bx + Math.cos(a) * l * 0.95 + sx * 1.3 + v * l * 0.7, by + Math.sin(a) * l * 0.35 + l * 0.42 * Math.abs(v) * 2]];
    s += `<path d="${curve(p)}" stroke="${i % 3 === 0 ? wc2 : wc[i % wc.length]}" stroke-width="${n((small ? 2 : 3.2) * (0.6 + hash(seed + i * 5) * 0.7))}" fill="none" stroke-linecap="round" opacity="${i % 3 === 0 ? 0.9 : 1}"/>`;
    if (i % 4 === 1) s += `<path d="${curve(p.map((q) => [q[0] + side * 1.6, q[1] - 1.2]))}" stroke="${mk(wc[i % 4], M.moon, 0.35)}" stroke-width="1.3" fill="none" opacity="0.6"/>`;
    if (hash(seed + i * 7) > 0.72) s += ln([p[2], p[3]], M.frost, 1.6, { op: 0.6 });
  }
  return s;
}
const ruts2 = (y0) => [y0 + 70, y0 + 150];

// the alder rows scroll between the mid (29 px/frame) and the far (11) parallax speeds
const woodOff = (off) => ({ a: off.mid, b: lerp(off.mid, off.far, 0.4), c: lerp(off.mid, off.far, 0.75), band: off.far });
// the story detail along the far verge (scrolls with the ground): brushwood bundles, a broken fence of split posts, a fallen alder log, frosted weeds. y = verge top
function vergeStory(L, y, off, seed, o = {}) {
  const Pp = 2900, X = (x0) => wrap(x0, off, Pp, -420); let s = "";
  const fx = X(o.fence ?? 480); for (let i = 0; i < 4; i++) { const px = fx + i * 120 + jit(seed + i, 14), ph = 150 - i * 6 + jit(seed + i * 3, 12), lean = jit(seed + i * 5, 7); s += fencePost(px, y + 26, ph, lean, seed + i); }
  s += ln([[fx - 20, y - 60], [fx + 130, y - 68], [fx + 250, y - 58]], mk(INK, M.barkS, 0.4), 14) + ln([[fx - 20, y - 60], [fx + 130, y - 68], [fx + 250, y - 58]], mk(M.bark, M.barkL, 0.25), 10) + ln([[fx - 18, y - 64], [fx + 250, y - 62]], M.frost, 2.6, { op: 0.75 }) + ln([[fx + 250, y - 40], [fx + 330, y + 4]], mk(M.bark, M.barkS, 0.3), 10);
  s += brushwood(X(o.brush ?? 1220), y + 34, 1.9) + log_(X(o.log ?? 90), y + 40, 1.7) + frostWeeds(X(o.weeds ?? 980), y + 30, 120, seed + 9) + frostWeeds(X((o.weeds ?? 980) + 1240), y + 30, 100, seed + 19);
  return s;
}
const fencePost = (x, yb, h, lean, seed) => { const tp = [x + lean, yb - h], hw = Math.max(10, h * 0.07), pts = wpts([[x - hw, yb], [x + hw, yb], [tp[0] + hw * 0.8, tp[1] + 6], [tp[0] + 2, tp[1] - 4], [tp[0] - hw * 0.8, tp[1] + 2]], seed, 1.5); return shp(pts, mk(M.bark, M.barkS, 0.35), { ink: 2.4 }) + ln([[x - 7, yb - 4], [tp[0] - 5, tp[1] + 6]], mk(M.barkL, M.bark, 0.4), 3, { op: 0.8 }) + LK.dabs([x - 6, tp[1] + 10, x + 6, yb], 6, seed + 3, [mk(M.barkS, INK, 0.3)], 8, 3, 0.6) + ell(tp[0], tp[1] - 1, 9, 4, M.frost, `opacity="0.85"`); };
// the near roadside bank across the bottom of a side view (in FRONT of the horse, below its hooves): a ground strip, tall frosted blades, frosted weeds, a short split-rail fence; scrolls with off (near speed)
function nearBank(y, off, seed) {
  const Pp = 2600, X = (x0) => wrap(x0, off, Pp, -400); let s = shp([[-100, y + 30], ...waveY(y + 30, seed, 14, 120).slice(1), [W + 100, H + 60], [-100, H + 60]], mk(mk(M.grass, M.dirt, 0.4), M.fog, 0.3 * Math.max(0, LK.threat())), { ink: 0 });
  s += sdabs([-100, y + 40, W + 100, H], 50, seed + 1, [mk(M.grass, M.dirtS, 0.2), M.dirtS], 50, 9, 0.5, off, 2400);
  const fx = X(420); s += [0, 1, 2].map((i) => fencePost(fx + i * 170, H + 30, 230 - i * 16, jit(seed + i, 10), seed + 10 + i)).join("") + [[H - 150, 18, 0], [H - 80, 15, 1]].map(([ry, rw, i]) => ln([[fx - 40, ry + 6], [fx + 170, ry - 12 + i * 4], [fx + 380, ry - 2]], mk(INK, M.barkS, 0.5), rw + 5) + ln([[fx - 40, ry + 6], [fx + 170, ry - 12 + i * 4], [fx + 380, ry - 2]], mk(M.bark, M.barkL, 0.25), rw) + ln([[fx - 38, ry + 1], [fx + 170, ry - 17 + i * 4], [fx + 378, ry - 7]], M.frost, 3.4, { op: 0.85 })).join("");
  s += bladeRow(-100, W + 100, y + 60, 150, 150, seed + 3, [mk(M.grass, M.dirtS, 0.25), M.grass, M.grass2, mk(M.grass2, M.frost, 0.2)], 0.14, off, { P: 1800, frost: 0.55, rim: 0.35, w: 1.7, yj: 60 });
  s += frostWeeds(X(1300), H + 20, 260, seed + 5) + frostWeeds(X(2200), H + 20, 220, seed + 6) + frostWeeds(X(-200 + 400), H + 30, 180, seed + 7);
  return s;
}
// ---------------------------------------------------------------- SET 1: FOREST ROAD
export function forest(cam, t = 0, st = {}) {
  const L = begin(cam, st, "LF"), view = st.view ?? "side", ph = phOn(st), seedF = 100;
  const speed = st.speed ?? ((view === "side" || view === "wide") ? 8.8 : 0), off = gallopOffsets(speed, t), sw = swingOf(st, t);
  const lanternOn = (st.lantern ?? 1) && L.poolOn;
  let back = "", front = "", mid = "", slots = {};
  const sky = (hy, mx, my, mr = L.moonR) => skyBands(L, hy, 3, { t }) + stars(9, 80, hy * 0.62) + stars(37, 55, 620) + moonDisc(L, mx, my, mr);
  // the wood of every forest view (T-L2 F1): the mid rows 40 % fewer and fog-faded so the near trunks separate, no trunk in front of the moon (clear), rim light on the moon side of each trunk
  const WK = { gapK: 1.65, gapN: 1.25, haze: 0.2, vals: [mk(M.treeFar, M.fog, 0.35), mk(M.treeMid, M.fog, 0.52), mk(mk(M.treeMid, M.fog, 0.4), M.bark, 0.3), mk(mk(M.bark, M.barkS, 0.45), M.fog, 0.3 * Math.max(0, LK.threat()))] };
  const wk = (mx, mr = L.moonR) => ({ ...WK, clear: [mx - mr * 1.12 - 8, mx + mr * 1.12 + 8], moonX: mx });
  const lanternGlow = (x, y, k) => lanternOn ? LK.lightBlobs(x, y + 24 * k, [44 * k, 28 * k, 15 * k], M.lamp, [0.12, 0.16, 0.24], 71) : "";
  if (view === "side" || view === "wide") {
    // st.f0 (T-C2, FABLE-CHECK-1 FRAME 0, side view only): { horse: { x, y, k }, moon: { x, y, r }, pool: { x, y }, king: { x, y, h } } = the frame-0 layout (k 4.6 px/u, moon disc 14 % of the frame height centred behind the king's crown)
    const F0 = view === "side" && st.f0 ? st.f0 : null;
    const wide = view === "wide", gy = F0 ? F0.horse.y : wide ? 1560 : 1500, rt = F0 ? gy - 60 : wide ? 1500 : 1440, hy = F0 ? 1150 + 0.5 * (gy - 1500) : wide ? 1180 : 1150, k = F0 ? F0.horse.k : wide ? 3.4 : 3.0, hx = F0 ? F0.horse.x : wide ? 440 : 480;
    const mx = F0 ? F0.moon.x : wide ? 300 : 130, my0 = F0 ? F0.moon.y : wide ? 760 : 530, mr0 = F0 ? F0.moon.r : L.moonR;   // side (king fix round, 3 Dec): the moon sits behind the king's head (frame-0 head (207, 648) on its lower-right edge), was (320, 800)
    back += sky(hy, mx, my0, mr0);
    back += alderWood(L, seedF, { ...wk(mx, mr0), yb: rt - 25, off: woodOff(off), far: { yb: rt - 90, ht: wide ? [250, 340] : [400, 540] }, afterFar: fogBank(L, wide ? 1130 : 1170, rt + 80, 21, { body: 0.5 }) });
    back += tongue(-200 - (off.bank % 2000), rt - 60, 900, 120, 6, L.fog, { a: 0.8 }) + tongue(620 - (off.bank % 2000), rt - 90, 700, 90, 8, L.fog, { a: 0.7, dir: -1 });
    back += verge(L, rt - 40, 14, off.ground);
    const cx = wrap(900, off.mid, 2600, -150);
    back += vergeStory(L, rt - 40, off.ground, 120);
    if (wide) back += cross(cx, rt + 10, 2.4, {});
    back += road(L, rt, seedF + 90, { off: off.ground, ruts: ruts2(rt), lanternX: lanternOn ? 1 : null });
    if (lanternOn) back += lanternPool(L, F0?.pool ? F0.pool.x : hx + 70 * k + sw * 3, F0?.pool ? F0.pool.y : gy + 60, { seed: 31 });
    back += fogBand(L, gy - 10, 100, 55, { off: off.fog + off.bank, count: 6, a: 0.85, tones: L.fog });
    const hook = { x: hx + 70 * k, y: gy - 86 * k + 60 };
    slots = { horse: { x: hx, y: gy, k }, boy: { x: hx - 5 * k, y: gy - 253 * k, h: 110 * k }, father: { x: hx - 40 * k, y: gy - 239 * k, h: 110 * k }, king: wide ? { x: 830, y: 1180, h: 150 } : F0?.king ?? { x: 100, y: 1390, h: 230 * 3.3 }, lantern: hook, chest: { x: hx + 70 * k }, cross: { x: cx, y: rt + 10 } };
    const lk = wide ? 4.4 : 3.8;
    mid = (ph ? phKing(slots.king.x, slots.king.y, slots.king.h) + phHorse(hx, gy, k) : "") + (lanternOn ? lantern(hook.x, hook.y, lk, { swing: sw }) + lanternGlow(hook.x, hook.y, lk) : "");
    const HA = [{ x: 100, w: 98, ht: 1560, yb: rt + 40 }, { x: 990, w: 82, ht: 1480, yb: rt + 20 }, { x: 1780, w: 90, ht: 1520, yb: rt + 30 }];
    if (wide) front += heroAlders(L, seedF, HA, off.mid, { moonX: mx });
    else if (F0) back += heroAlders(L, seedF, [{ ...HA[0], x: -110 }, ...HA.slice(1)], off.mid, { moonX: mx, only: [0, 1, 2] });   // frame 0: every hero trunk BEHIND the horse and the king (the muzzle at the right edge must not be hidden)
    else { back += heroAlders(L, seedF, [{ ...HA[0], x: -110 }, ...HA.slice(1)], off.mid, { moonX: mx, only: [0] }); front += heroAlders(L, seedF, HA, off.mid, { moonX: mx, only: [1, 2] }); }   // side: the near-left hero trunk moves to the frame edge (x -110, leaning in) and BEHIND the king (last in the back layer)
    // FIX 2 (3 Dec): with st.f0 the near pass-by trunk's phase is shifted (raw position 14000 - off.near, drawn only while raw < 7830): it is far right of the frame (x = raw - 400 > 1175) until t 2.34 s
    // and first covers x 300-760 at t 2.44-2.6 s, after the 2.01 s cut; the 1.5 s spacing (period 7830 px) is kept after it. Without st.f0 the phase is unchanged.
    if (!F0 || 14000 - off.near < 7830) front += alder(L, wrap(F0 ? 14000 : 2000, off.near, 7830, -400), 1800, 3000, 190, seedF + 77, { lvl: 2, shade: mk(M.bark, M.barkS, 0.35) });
    const fy = F0 ? Math.round(0.5 * (gy - 1500)) : 0;   // frame 0: the foreground bands sink with the ground line, so the hooves stand on lit road and the bottom is not a black bar
    front += fogBand(L, 1640 + fy, 90, 66, { off: off.ground, count: 3, a: 0.72 });
    front += nearBank(1850 + fy, off.near, 500) + fgBand(1700 + fy, 540, off.near);
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "roadside" || view === "verge") {
    const hy = view === "verge" ? 1000 : 1130, rt = view === "verge" ? 1380 : 1440;
    const so = scrollOff(st, t), sx = (x, P1 = 3600, mn = -900) => so ? wrap(x - mn, so.fog, P1, mn) : x;   // st.scroll { speed, t }: road, verge, trees, flowers, fence and fog pass right to left at the DESIGN-SETS rates
    back += sky(hy, view === "verge" ? 250 : 300, 700);
    back += alderWood(L, seedF + 3, { ...wk(view === "verge" ? 250 : 300), yb: rt - 25, off: so ? woodOff(so) : {}, far: { yb: rt - 80, ht: [380, 520] }, afterFar: fogBank(L, hy + 30, rt + 60, 22, { body: 0.5 }) });
    back += `<g transform="rotate(${view === "verge" ? -3 : -6} 540 1600)">` + verge(L, rt - 40, 17, so?.ground ?? 0) + vergeStory(L, rt - 40, so?.ground ?? 0, 130, { fence: 760, brush: 80, log: 2000, weeds: 420 }) + road(L, rt, seedF + 95, { ruts: ruts2(rt), lanternX: 1, ...(so ? { off: so.ground, step: 87 * (st.scroll.speed ?? 8.8) / 8.8 } : {}) }) + `</g>`;
    if (view === "roadside") {
      back += tongue(sx(60), 1330, 560, 260, 91, L.fog, { a: 0.95 }) + (st.ring === false ? "" : goldCarousel(300, 1250, t, { L, wrist: { x: 700, y: 1380 }, prog: st.gold ?? 0 }));   // st.ring false (item 15): the set's own gold ring off, the board draws the only one
      slots = { horse: { x: 800, y: 1560, k: 2.4 }, boy: { x: 780, y: 1000, h: 250 }, carousel: { x: 300, y: 1250, w: 360 }, wrist: { x: 700, y: 1380 } };
      mid = ph ? phHorse(800, 1560, 2.4) : ""; if (lanternOn) back += lanternPool(L, 940, 1610, { seed: 32 });
    } else {
      back += tongue(sx(-100), 1470, 700, 140, 92, L.fog, { a: 0.9 }) + roadsideFlowers(1470, 3, st.chestX ?? 640, t, so?.ground ?? 0);
      slots = { horse: { x: 940, y: 1560, k: 3 }, chest: { x: st.chestX ?? 640 } };
      mid = ph ? phHorse(940, 1560, 3) : ""; if (lanternOn) back += lanternPool(L, 960, 1585, { seed: 33 });
    }
    front += heroAlders(L, seedF + 3, [{ x: 90, w: 92, ht: 1500, yb: rt + 30 }, { x: 1000, w: 78, ht: 1450, yb: rt + 20 }], so?.mid ?? 0, { moonX: view === "verge" ? 250 : 300 });
    front += fogBand(L, 1700, 90, 67, { count: 3, a: 0.72, ...(so ? { off: so.ground } : {}) }) + frostWeeds(so ? wrap(440, so.near, 2600, -400) : 40, 1960, 220, 511) + fgBand(1730, 541, so?.near ?? 0, { bh: 100 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "lowfront") {
    const vy = 1100; back += sky(vy, 780, 640, 95);
    back += alderWood(L, seedF + 7, { ...wk(780, 95), yb: vy + 60, off: {}, hs: 0.35, w: 0.5, far: { yb: vy + 40, ht: [200, 330] }, lvlMax: 1, afterFar: fogBank(L, vy - 30, vy + 160, 23, { body: 0.5 }) });
    back += shp(rectp(-100, vy + 120, W + 200, H), mk(M.dirtS, M.grass, 0.25), { ink: 0 });
    back += sdabs([-100, vy + 130, W + 100, H], 70, 41, [mk(M.grass, M.dirtS, 0.3), M.dirtS], 50, 9, 0.5);
    const Vl = [[540, vy], [-420, H + 20], [1500, H + 20]];
    back += shp(Vl, M.dirt, { ink: 0 }) + shp([[540, vy], [-120, H + 20], [1200, H + 20]], M.dirt2, { ink: 0, op: 0.35 });
    const cidV = "esv" + UID++; back += `<clipPath id="${cidV}"><path d="${D(Vl)}"/></clipPath><g clip-path="url(#${cidV})">` + LK.patches([0, vy + 100, W, H], [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3)], 43, 4, 0.3) + sdabs([-200, vy + 20, W + 200, H], 200, 44, [M.dirt2, M.dirtS, mk(M.dirt, M.moon, 0.2)], 44, 8, 0.5) + `</g>`;
    const persp = (u) => [lerp(vy + 8, H + 40, u)], at = (f, u, sd) => [540 + f * 2600 * u + jit(sd + Math.round(u * 20), 4 + 26 * u), lerp(vy + 8, H + 40, u)];
    [-1, 1].forEach((sg) => { for (const f of [0.18, 0.3]) { const pts = Array.from({ length: 21 }, (_, i) => at(sg * f, (i / 20) ** 1.15, 700 + f * 100 + sg * 7)); back += `<path d="${LK.taper(pts, 2, 14 + f * 70, 3, 31)}" fill="${mk(M.dirtS, INK, 0.3)}"/>` + `<path d="${LK.taper(pts.map((p) => [p[0] + sg * (2 + p[1] / 60), p[1] + 6]), 1, 4 + f * 14, 1, 33)}" fill="${mk(M.dirt2, M.moon, 0.25)}" opacity="0.7"/>`; } });
    for (let j = 0; j < 16; j++) { const u = ((j + 0.5) / 16) ** 1.15, y = lerp(vy + 8, H + 40, u), hw = 0.07 * 2600 * u; back += bladeRow(540 - hw, 540 + hw, y, 8 + 120 * u, 3 + Math.round(16 * u), 950 + j * 13, [mk(M.grass, M.dirt, 0.3), M.grass, M.grass2], 0, 0, { frost: 0.5, rim: 0.3, w: 0.4 + 1.3 * u }); }
    { const lc = leafCols(); for (let i = 0; i < 34; i++) { const u = 0.08 + 0.92 * hash(i * 3.7 + 5) ** 0.8, y = lerp(vy + 8, H, u), x = 540 + jit(i * 5.1, 1) * 0.3 * 2600 * u; back += i % 4 ? leaf(x, y, (4 + 18 * u) * (0.7 + hash(i) * 0.6), hash(i * 9.1) * 180, lc[i % lc.length]) : stone(x, y, 5 + 26 * u, mk(M.dirt2, M.fog, 0.35), 60 + i); } }
    for (let i = 9; i >= 2; i--) for (const sg of [-1, 1]) { const Z = 2.2 * 1.45 ** i + hash(i * 3 + sg) * 0.6, f = 1100, sx = 540 + sg * (1.7 + hash(i * 7 + sg) * 0.9) * f / Z, yb = vy + 900 / Z, w = Math.max(14, Math.min(60, 0.5 * f / Z)), lv = i > 6 ? 0 : i > 4 ? 1 : 2; back += alder(L, sx, yb, clamp(w * 22 / 1300) * 1300 + 120, w, i * 13 + sg + 400, { lvl: lv, shade: lv === 0 ? mk(M.treeFar, M.fog, 0.3) : lv === 1 ? M.treeMid : M.bark }); }
    for (const sg of [-1, 1]) for (let j = 0; j < 14; j++) { const u = (j + 0.5) / 14, ex = 540 + sg * (lerp(30, 1120, u ** 1.2)), ey = lerp(vy + 8, H + 20, u ** 1.2); back += bladeRow(ex - 30 - 60 * u, ex + 30 + 60 * u, ey, 20 + 150 * u, 4 + Math.round(12 * u), 900 + j * 17 + sg * 5, [M.grass, M.grass2, mk(M.grass2, M.grassL, 0.3)], -sg * 0.1, 0, { frost: 0.45, rim: 0.3, w: 0.5 + 1.4 * u }); }
    back += puddle(380, 1560, 120, 22, 47, { warm: 0 }) + puddle(720, 1400, 70, 12, 48) + stone(250, 1700, 26, mk(M.dirt2, M.fog, 0.35), 49) + stone(860, 1640, 20, mk(M.dirt2, M.fog, 0.35), 50);
    back += fogBand(L, 1440, 180, 57, { count: 5, a: 0.8 });
    slots = { horse: { x: 540, y: 1750, h: 900 + 400 * clamp(t / 2) } };
    mid = ph ? `<g opacity="0.5">${sk([[540, 1740], [540, 1100]], 380)}${dsc(540, 960, 150)}${sk([[430, 1780], [430, 1400]], 90)}${sk([[650, 1780], [650, 1400]], 90)}</g>` : "";
    front += fogBand(L, 1780, 120, 68, { count: 4, a: 0.75 }) + fgBand(1790, 542, 0, { bh: 90 });
    return FRAMED(cam, back, mid, front, slots);
  }
  // ground views: hooves (45) and legs (48): the camera sits on the road
  const hy = view === "hooves" ? 1000 : 1120, rt = view === "hooves" ? 1180 : 1300;
  back += sky(hy, 760, 560, 95) + alderWood(L, seedF + 12, { ...wk(760, 95), yb: rt - 15, off: {}, far: { yb: rt - 60, ht: [320, 460] }, afterFar: fogBank(L, hy - 20, rt + 40, 24, { body: 0.5 }) });
  back += verge(L, rt - 30, 19, 0) + road(L, rt, seedF + 96, { ruts: [rt + 200, rt + 420], puddles: 0 });
  [[300, rt + 190, 190], [820, rt + 410, 230], [620, rt + 130, 110]].forEach(([x, y, r], i) => { back += puddle(x, y, r, r * 0.17, 70 + i, { warm: L.poolOn }); });
  back += [0, 1, 2, 3, 4, 5].map((i) => stone(100 + i * 170 + jit(i, 40), rt + 80 + hash(i * 3) * 600, 16 + hash(i) * 14, mk(M.dirt2, M.fog, 0.35), 50 + i)).join("");
  const lc = leafCols(); for (let i = 0; i < 14; i++) back += leaf(hash(i * 7.7 + 3) * W, rt + 60 + hash(i * 3.3 + 1) * 640, 10 + hash(i * 2.1) * 8, hash(i * 5.3) * 180, lc[i % lc.length]);
  back += LK.dabs([0, rt + 20, W, rt + 700], 40, 61, [M.frost], 20, 4, 0.45) + fogBand(L, rt + 30, 160, 58, { count: 5, a: 0.85 });
  const hoofY = view === "hooves" ? 1560 : 1700;
  slots = view === "hooves" ? { hooves: [{ x: 300, y: hoofY }, { x: 520, y: hoofY + 30 }, { x: 760, y: hoofY }, { x: 940, y: hoofY + 24 }], horse: { x: 620, y: hoofY, k: 6 } } : { hooves: [{ x: 220, y: hoofY }, { x: 450, y: hoofY + 30 }, { x: 700, y: hoofY }, { x: 900, y: hoofY + 30 }], cannons: [{ x: 220, y: 1300 }, { x: 560, y: 1300 }, { x: 900, y: 1300 }] };
  mid = ph ? `<g opacity="0.5">${slots.hooves.map((h) => sk([[h.x, h.y], [h.x + 8, h.y - (view === "hooves" ? 420 : 560)]], 52)).join("")}${view === "legs" ? sk([[100, 900], [1000, 880]], 160) : ""}</g>` : "";
  if (view === "legs" && st.hands) mid += fogHands(slots.cannons, st.tear ?? 0, 9, L);
  front += fogBand(L, 1800, 100, 69, { count: 3, a: 0.75 }) + frostWeeds(60, 1960, 200, 521) + frostWeeds(1020, 1960, 170, 522) + fgBand(1830, 543, 0, { bh: 90 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- SET 2: RIDING-CLOSE RIG
const PLATE_LIGHT = { "P-FOREST": "LF", "P-MEADOW": "MM", "P-WILLOW": "WF", "P-FORD": "FD", "P-DARK": "DK" };
// a plate: a painted simplification of its place set (sky + moon, its wood / meadow / willows / water, fog) scrolling at the plate's depth; kept a step softer than the sets so faces win.
// threat overrides the plate's light state (default LK.STATE of its light).
export function plate(name, t = 0, speed = 8.8, threat) {
  const L = light(PLATE_LIGHT[name] ?? "LF", threat), off = gallopOffsets(speed, t).mid * 1.6;
  const fogged = { ...L, fog: [mk(L.fog[0], L.fog[1], 0.35), L.fog[1]] };
  let s = "";
  if (name === "P-FOREST" || name === "P-DARK") {
    s += skyBands(L, 1250, 3, { t }) + stars(9, 40, 760) + moonDisc(L, 230, 560, 100);
    s += alderWood(L, 600, { yb: 1330, off: { a: off, b: off * 0.8, c: off * 0.6, band: off * 0.3 }, hs: 0.95, far: { yb: 1260, ht: [330, 450] }, haze: 0.28, vals: [mk(M.treeFar, M.fog, 0.4), mk(M.treeMid, M.fog, 0.3), mk(M.treeMid, M.fog, 0.12), mk(M.bark, M.fog, 0.12)], afterFar: fogBank(fogged, 1180, 1500, 8, { a: 0.9 }) });
    s += fogBank(fogged, 1290, 1920, 7, { a: 1 }) + tongue(-300 - off % 2000, 1500, 1100, 230, 3, fogged.fog, { a: 0.9 }) + tongue(500 + (-off * 1.3) % 2200, 1680, 900, 190, 4, fogged.fog, { a: 0.9 });
    return s;
  }
  if (name === "P-MEADOW") {
    const hy = 1260;
    s += skyBands(L, hy, 5, { t }) + stars(11, 50, 820) + moonDisc(L, 230, 500, 125);
    s += alderWood(L, 640, { yb: hy + 40, off: { a: off * 0.25, b: off * 0.2, c: off * 0.15, band: off * 0.1 }, hs: 0.16, w: 0.45, far: { yb: hy + 20, ht: [90, 150] }, lvlMax: 1, haze: 0.3 });
    s += fogBank(fogged, hy - 10, hy + 160, 9, { a: 0.95 });
    const g0 = hy + 110; s += shp([...waveY(g0, 4, 16, 140), [W + 100, H + 50], [-100, H + 50]], mk(M.grass, M.fogS, 0.25), { ink: 0 }) + LK.patches([-100, g0, W + 100, H], [M.grass2, mk(M.grass, M.dirtS, 0.4), mk(M.grass, M.fog, 0.3)], 12, 4, 0.35);
    for (let r = 0; r < 4; r++) s += bladeRow(-100, W + 100, g0 + 30 + r * 140, 40 + r * 34, 80 + r * 20, 70 + r * 13, [mk(M.grass, M.fog, 0.25 - r * 0.06), M.grass, M.grass2], 0.1, off * (0.4 + r * 0.35), { frost: 0.45, rim: 0.3, w: 0.6 + r * 0.35, P: 1500 });
    s += [0, 1, 2].map((i) => willow(L, wrap(300 + i * 560, off * 0.3, 1700, -200), hy + 90, 90, 34, i * 7 + 3, t, { ink: 2, whip: 70 })).join("");
    s += tongue(-200 - off % 1800, 1560, 1000, 200, 5, fogged.fog, { a: 0.85 });
    return s;
  }
  if (name === "P-WILLOW") {
    const hy = 1180;
    s += skyBands(L, hy, 6, { t }) + stars(13, 40, 700) + moonDisc(L, 220, 540, 110);
    s += alderWood(L, 660, { yb: hy + 60, off: { a: off * 0.3, b: off * 0.25, c: off * 0.2, band: off * 0.15 }, hs: 0.22, w: 0.5, far: { yb: hy + 40, ht: [120, 180] }, lvlMax: 0, haze: 0.3 });
    s += fogBank(L, hy, hy + 260, 10, { a: 0.95 });
    s += shp([...waveY(hy + 200, 5, 10), [W + 100, hy + 300], [-100, hy + 300]], M.water2, { ink: 0 }) + streaks(L, hy + 210, hy + 290, 6, off * 0.8, 16, { col: M.waterL });
    s += shp([...waveY(hy + 290, 7, 18, 120), [W + 100, H + 50], [-100, H + 50]], L.bank[0], { ink: 0 }) + LK.patches([-100, hy + 290, W + 100, H], [L.bank[1], M.grass2, mk(M.grass, M.fog, 0.3)], 14, 4, 0.35);
    for (let i = 0; i < 4; i++) s += willow(L, wrap(140 + i * 420 + jit(i, 60), off, 1680, -260), 1560 + jit(i + 3, 30), 380, 110, i * 11 + 2, t, { whip: 260 });
    s += fogBank({ ...L, fog: [L.fog[0], mk(L.fog[0], L.fog[1], 0.5)] }, 1500, 1920, 11, { a: 0.85 }) + tongue(-300 - off % 2000, 1520, 1000, 220, 7, L.fog, { a: 0.85 });
    return s;
  }
  // P-FORD: far wood over a mist bank, the river with current streaks and a broken moon column
  const hy = 1150, mx = 240;
  s += skyBands(L, hy, 7, { t }) + stars(15, 44, 700) + moonDisc(L, mx, 520, 110);
  s += alderWood(L, 680, { yb: hy + 70, off: { a: off * 0.3, b: off * 0.25, c: off * 0.2, band: off * 0.15 }, hs: 0.3, w: 0.6, far: { yb: hy + 50, ht: [150, 240] }, lvlMax: 1, haze: 0.3 });
  s += fogBank(fogged, hy + 20, hy + 260, 12, { a: 0.95 });
  s += shp([...waveY(hy + 210, 8, 6), [W + 100, H + 50], [-100, H + 50]], M.water, { ink: 0 }) + LK.patches([-100, hy + 220, W + 100, H], [M.water2, mk(M.water, INK, 0.25), mk(M.water2, M.sky3, 0.3)], 16, 4, 0.35);
  for (let i = 0; i < 16; i++) { const y = hy + 240 + i * 34 + jit(i, 8), w = (30 + i * 9) * (0.6 + hash(i * 3) * 0.6); s += ln([[mx - w / 2 + jit(i * 5, 20), y], [mx + w / 2 + jit(i * 7, 20), y]], M.moon, 4 + i * 0.4, { op: 0.75 - i * 0.03 }); }
  s += streaks(L, hy + 230, 1900, 3, off * 2.2, 22, { col: M.water2 }) + streaks(L, hy + 260, 1900, 9, off * 2.2, 10, { col: M.waterL });
  s += tongue(-200 - off % 2000, 1500, 1000, 200, 13, fogged.fog, { a: 0.85 }) + tongue(400 - (off * 1.2) % 2000, 1700, 900, 170, 14, fogged.fog, { a: 0.85 });
  return s;
}
export function rig(cam, t = 0, st = {}) {
  const uc = st.uc ?? 0, name = st.plate ?? "P-FOREST", ph = phOn(st);
  if (uc) return underCloak(cam, t, { ...st, uc });
  ZK = cam.z ?? 1; const bob = (st.bob ?? 1) ? 6 * 3 * Math.sin(t * TAU * 2.5) : 0, k = 3;
  let back = plate(name, t, st.speed ?? 8.8, st.threat), mid = "";
  const L = light(PLATE_LIGHT[name], st.threat);
  const slots = { boy: { x: 400, y: 1050 + bob, h: 330 }, father: { x: 640, y: 1000 + bob, h: 360 }, king: { x: 150, y: 1500, h: 900 }, fist: { x: 470, y: 1330 + bob, r: 90 }, lantern: { x: 930, y: 1500 + bob }, horn: { x: 540, y: 1520 + bob } };
  if (st.props ?? 1) {
    if (st.hornZoom) mid += saddle(540, 1700, 15, { hornOnly: 1 });
    else {
      back += shp([...waveY(1690, 9, 10), [W + 100, H + 50], [-100, H + 50]], mk(mk(M.dirt, M.dirtS, 0.45), M.fog, 0.35 * Math.max(0, LK.threat())), { ink: 0 }) + sdabs([-100, 1700, W + 100, H], 70, 17, [M.dirt2, mk(M.dirtS, INK, 0.2), mk(M.dirt, M.moon, 0.2)], 40, 7, 0.6, gallopOffsets(st.speed ?? 8.8, t).ground) + bladeRow(-100, W + 100, 1700, 60, 60, 19, [M.grass, M.grass2], 0.1, gallopOffsets(st.speed ?? 8.8, t).ground, { frost: 0.4, rim: 0.3, P: 1600 }) + lanternPool(L, 930, 1745, { seed: 41, sq: 0.3 });
      mid += saddle(540, 1620 + bob, k) + lantern(930, 1500 + bob, 6.5, { swing: swingOf(st, t) * 0.5, flame: L.poolOn ? "on" : "out" }) + (L.poolOn ? LK.lightBlobs(930, 1500 + bob + 24 * 6.5, [260, 170, 95], M.lamp, [0.1, 0.14, 0.2], 43) : "") + ln([[300, 1450 + bob], [470, 1540 + bob], [520, 1600 + bob]], mk(M.leather, INK, 0.4), 5);
    }
  }
  if (ph) mid = phHead(slots.boy.x, slots.boy.y, 100) + phHead(slots.father.x, slots.father.y, 110) + phKing(slots.king.x, slots.king.y, slots.king.h) + mid;
  return FRAMED(cam, back, mid, "", slots);
}
// UNDER THE CLOAK: a tent of ochre lining 600-900 px, the gap a vertical slit at screen-left (moon / fog), the face or fist at y 900-1200
function underCloak(cam, t, st) {
  const L = light(st.uc === 15 ? "UC15" : "UC6", st.threat), ph = phOn(st); ZK = cam.z ?? 1;
  const tent = [[20, 1920], [60, 880], [250, 520], [540, 430], [830, 520], [1020, 880], [1060, 1920]], inner = tent.map((p) => [540 + (p[0] - 540) * 0.84, 480 + (p[1] - 480) * 0.93]);
  let s = shp(rectp(-100, -100, W + 200, H + 200), mk(M.sky2, M.fogS, 0.4), { ink: 0 });
  const tp = wpts(tent, 5, 3), cid = "esu" + UID++;
  s += `<clipPath id="${cid}"><path d="${D(tp)}"/></clipPath>` + shp(tp, L.lining[1], { ink: 0 }) + `<g clip-path="url(#${cid})">`;
  s += shp(wpts(inner, 6, 3), L.lining[0], { ink: 0 }) + LK.patches([60, 450, 1020, 1900], [mk(L.lining[0], M.lining, 0.3), L.lining[1], mk(L.lining[0], M.blush, 0.2)], 9, 4, 0.35);
  s += shp(wpts([[540, 430], [830, 520], [1020, 880], [1060, 1920], [860, 1920], [820, 960], [680, 560]], 8, 3), mk(L.lining[0], L.lining[1], 0.55), { ink: 0, op: 0.9 });
  for (let i = 0; i < 7; i++) { const x0 = 160 + i * 120 + jit(i, 30); s += ln(wpts([[x0, 1920], [x0 + jit(i + 3, 40), 1300], [540 + (x0 - 540) * 0.4, 600]], 30 + i, 4, 1, false), mk(L.lining[1], INK, 0.2), 8 + hash(i) * 6, { op: 0.45 }); }
  s += LK.dabs([80, 500, 1000, 1900], 90, 21, [mk(L.lining[0], M.flame, 0.25), mk(L.lining[1], INK, 0.15)], 26, 4, 0.35);
  s += `</g>` + LK.ink(LK.smoothPath ? LK.smoothPath(tp, true, 0.4) : D(tp), 3.5, 5, 1.2);
  s += shp(wpts([[250, 520], [300, 520], [330, 1500], [270, 1500]], 7, 2), L.fog[1], { ink: 3 }) + shp(wpts([[262, 540], [292, 540], [312, 1480], [276, 1480]], 9, 2), L.fog[0], { ink: 0 }) + ell(272, 700, 14, 80, M.moon);
  s += ln(wpts([[130, 1100], [200, 1020], [250, 700]], 4, 3, 1, false), mk(M.lining, M.leather, 0.5), 6, { op: 0.6 }) + ln(wpts([[880, 1300], [900, 1000], [830, 760]], 14, 3, 1, false), mk(L.lining[1], INK, 0.2), 6, { op: 0.6 });
  if (st.uc === 6) s += rings(285, 1050, 230, L.slit, 0.5, { sq: 1.8, seed: 3, steps: 5 });
  const fy = 1050, slots = { face: { x: 600, y: fy, r: 170 }, fist: { x: 560, y: fy + 20, r: 200 }, slit: { x: 285, y: 1000 } };
  if (ph) s += st.uc === 15 ? `<g opacity="0.5">${sk([[500, 1250], [560, 1060]], 230)}</g>` : phHead(slots.face.x, slots.face.y, 150);
  if (st.uc === 15) s += fistGlow(560, 1050, 14, 1);
  return FRAMED(cam, s, "", "", slots);
}

// ---------------------------------------------------------------- SET 3: MOONLIT STRETCH (meadow terrace)
// meadow grass: single blades in 3 depth rows (far fog-faded and short, near tall and dark) with frost tips, swaying a little; y0..y1 the band
const meadowGrass = (y0, y1, seed, t, x0 = -100, x1 = W + 100, o = {}) => [0, 1, 2].map((r) => { const f = r / 2, yb = lerp(y0 + (y1 - y0) * 0.2, y1, (r + 0.5) / 3);
  return bladeRow(x0, x1, yb, lerp(34, 112, f) * (o.hk ?? 1), Math.round(lerp(120, 56, f) * (o.nk ?? 1)), seed + r * 17, [mk(mk(M.grass, M.fog, 0.4 - 0.3 * f), M.dirtS, 0.15 * f), M.grass, M.grass2, mk(M.grass2, M.frost, 0.2)], 0.1 + 0.06 * Math.sin(t * 1.6 + r * 1.3), o.off ?? 0, { yj: (y1 - y0) / 4, frost: 0.4, rim: 0.3, w: 0.5 + f * 0.55, P: x1 - x0 }); }).join("");
// a painted silver stream S-band: a lit base, dark edge, long streak bands, moon glints
const streamS = (pts, thick, seed, t) => { const top = pts.map((p, i) => [p[0], p[1] - thick[i] / 2]), bot = pts.map((p, i) => [p[0], p[1] + thick[i] / 2]); let s = shp([...top, ...bot.reverse()], M.water2, { ink: 0 }) + ln(pts.map((p, i) => [p[0], p[1] + thick[i] * 0.3]), mk(M.water, INK, 0.3), 5, { op: 0.7 }) + ln(pts.map((p) => [p[0], p[1] - 2]), M.waterL, 7, { op: 0.9 });
  for (let i = 0; i < 16; i++) { const j = Math.floor(hash(seed + i) * (pts.length - 2)), p = pts[j], q = pts[j + 1], u = hash(seed + i * 3); s += ln([[lerp(p[0], q[0], u), lerp(p[1], q[1], u) + jit(seed + i * 5, 4)], [lerp(p[0], q[0], u) + 28 + hash(seed + i) * 40, lerp(p[1], q[1], u) + jit(seed + i * 5, 4)]], i % 2 ? M.moon : mk(M.waterL, M.water2, 0.3), 2.8, { op: op(0.4 + 0.5 * Math.sin(t * 4 + i) ** 2) }); }
  return s; };
export function meadow(cam, t = 0, st = {}) {
  const L = begin(cam, st, "MM"), view = st.view ?? "track", ph = phOn(st); let back = "", mid = "", front = "", slots = {};
  const sky = (hy, mx, my, y3 = 700) => skyBands(L, hy, 3, { t }) + stars(9, 36, y3) + stars(41, 40, 560) + moonDisc(L, mx, my, L.moonR);
  const tl = (y, seed, o = {}) => shp([...waveY(y + 40, seed, 10), [W + 100, y + 640], [-100, y + 640]], mk(mk(M.grass, M.fog, 0.4), M.treeFar, 0.35), { ink: 0 }) + farWoodBand(L, y + 40, seed, { ht: [150, 300], ...o });
  if (view === "track") {
    const hy = 1050, gy = 1520, hx = 460, k = 3.4;
    // st.scroll { speed, t } (fix-libs-7, item 7): the treeline, willows, fog, grass, road marks (stones / leaves / puddles), fence, rack, stone, pollard and hero trunks pass right to left at the DESIGN-SETS rates; the horse and king stay
    const so = scrollOff(st, t), sc = (x, off, P1 = 2800, mn = -700) => so ? wrap(x - mn, off, P1, mn) : x, PT = 1500, ot = so ? so.far % PT : 0;
    const tlBand = () => { const g = farWoodBand(L, hy + 50, 61, { ht: [150, 300], x0: 0, x1: PT, bush: 18 }); return `<g transform="translate(${n(-ot)} 0)">${g}</g><g transform="translate(${n(PT - ot)} 0)">${g}</g>`; };
    back += sky(hy, 230, 360) + (so ? shp([...waveY(hy + 50, 61, 10), [W + 100, hy + 650], [-100, hy + 650]], mk(mk(M.grass, M.fog, 0.4), M.treeFar, 0.35), { ink: 0 }) + tlBand() : tl(hy + 10, 61)) + fogBank(L, hy + 80, 1300, 25, { a: 1, body: 0.7 });
    back += bankPaint(L, [[-100, 1200], [200, 1250], [620, 1420], [900, 1500], [W + 100, 1500], [W + 100, H + 50], [-100, H + 50]], [[-100, 1200], [200, 1250], [620, 1420], [900, 1500], [W + 100, 1500]], 3, { fill: L.grass[0], bh: 44, nb: 80 });
    back += bankPaint(L, [[-100, 1500], [300, 1450], [620, 1520], [900, 1540], [W + 100, 1520], [W + 100, H + 50], [-100, H + 50]], [[-100, 1500], [300, 1450], [620, 1520], [900, 1540], [W + 100, 1520]], 5, { fill: mk(L.grass[1], L.grass[0], 0.3), bh: 60, nb: 60, ink: 0 });
    back += so ? meadowGrass(1320, 1720, 4, t, -100, W + 100, { off: so.ground }) : meadowGrass(1320, 1720, 4, t, -100, 760);
    [[60, 84, 26], [150, 58, 20], [236, 98, 28], [330, 50, 17], [640, 42, 15]].forEach(([wx0, wh, ww], i) => { const wx = sc(wx0, so ? lerp(so.mid, so.far, 0.5) : 0); back += willow(L, wx, 1300 + wh * 0.1 + i * 4, wh, ww, i * 5 + 1, t, { ink: 2, whip: wh * 0.9, moonX: 230 }); });
    back += tongue(sc(-60, so?.fog ?? 0, 3600, -900), 1500, 420, 180, 44, [M.fogL, M.fog], { a: 0.95 });
    back += bankPaint(L, [[100, H + 50], [700, 1500], [W + 100, 1500], [W + 100, H + 50]], [[100, H + 50], [700, 1500], [W + 100, 1500]], 8, { fill: L.road[0], cols: [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3)], ink: 3, nb: 30, bh: 30, nd: 90 }) + shp([[400, H + 50], [840, 1640], [W + 100, 1640], [W + 100, H + 50]], L.road[1], { ink: 0, op: 0.8 });
    back += [[[480, H], [800, 1560], [W + 80, 1560]], [[620, H], [900, 1620], [W + 80, 1630]]].map((r) => ln(r, L.rut, 12) + ln(r.map((p) => [p[0], p[1] + 8]), mk(M.dirt2, M.moon, 0.25), 3, { op: 0.6 })).join("") + LK.dabs([480, 1560, W, H], 24, 9, [M.frost], 18, 3.4, 0.5);
    if (so) {   // road marks: stones, leaves, puddles and dabs at the ground rate (ruts run WITH the motion), clipped to the road
      const cidR = "esm" + UID++, spR = spaced(78, 2600, 150, 320, 87 * (st.scroll.speed ?? 8.8) / 8.8), lc = leafCols();
      back += `<clipPath id="${cidR}"><path d="${D([[100, H + 50], [700, 1500], [W + 100, 1500], [W + 100, H + 50]])}"/></clipPath><g clip-path="url(#${cidR})">` + sdabs([-100, 1520, W + 100, H], 110, 77, [M.dirt2, M.dirtS, mk(M.dirt, M.moon, 0.25), mk(M.dirtS, INK, 0.3)], 46, 8, 0.7, so.ground, 2400);
      spR.xs.forEach((px, i) => { const x = wrap(px, so.ground, spR.P, -200), y = 1570 + hash(78 + i * 3) * 300, dep = clamp((y - 1500) / 420), kd = i % 3;
        back += kd === 0 ? puddle(x, y, (60 + hash(78 + i) * 40) * (0.7 + dep), 15 * (0.7 + dep), 78 + i, {}) : kd === 1 ? stone(x, y, (9 + hash(78 + i) * 8) * (0.8 + dep), mk(M.dirt2, M.fog, 0.35), 78 + i) : [0, 1, 2].map((j) => leaf(x + jit(78 + i * 5 + j, 30), y + jit(78 + i + j, 12), (8 + hash(78 + i + j * 3) * 5) * (0.8 + dep), hash(78 + i * 7 + j) * 180, lc[(i + j) % lc.length])).join(""); });
      back += `</g>`;
    }
    back += heroAlders(L, 700, [{ x: 40, w: 76, ht: 800, yb: 1470 }, { x: 1040, w: 62, ht: 760, yb: 1490 }], so?.mid ?? 0, { moonX: 230 });
    back += railFence(sc(960, so?.ground ?? 0), 1500, 1.9) + hayRack(sc(150, so?.mid ?? 0), 1260, 1.1) + boundaryStone(sc(1000, so?.ground ?? 0), 1620, 3.2) + pollard(sc(560, so?.mid ?? 0), 1330, 1.5, { t, seed: 3 });
    back += lanternPool(L, hx + 70 * k + swingOf(st, t) * 3, gy + 70, { seed: 34 });
    back += fogBand(L, gy + 20, 70, 59, { count: 4, a: 0.8, off: t * 40 + (so?.fog ?? 0) });
    slots = { horse: { x: hx, y: gy, k }, boy: { x: hx - 5 * k, y: gy - 253 * k, h: 110 * k }, father: { x: hx - 40 * k, y: gy - 239 * k, h: 110 * k }, king: { x: hx - 330, y: gy, h: 230 * k }, lantern: { x: hx + 70 * k, y: gy - 86 * k + 60 }, fogLive: { x: 130, y: 1480 }, steam: { x: hx + 150 * k, y: gy - 150 * k } };
    mid = (ph ? phKing(slots.king.x, slots.king.y, slots.king.h) + phHorse(hx, gy, k) : "") + (L.poolOn ? lantern(slots.lantern.x, slots.lantern.y, 3.8, { swing: swingOf(st, t) }) : "");
    front += fgBand(1830, 560, so?.near ?? 0, { bh: 90 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "shoulder") {
    const hy = 1000; back += sky(hy, 760, 400) + tl(1060, 71) + fogBank(L, 1130, 1380, 27, { body: 0.7 });
    back += bankPaint(L, [...waveY(1300, 7, 12), [W + 100, H + 50], [-100, H + 50]], waveY(1300, 7, 12), 7, { fill: L.grass[0], bh: 40, nb: 90 }) + bankPaint(L, [[-100, 1520], ...waveY(1520, 9, 14), [W + 100, H + 50], [-100, H + 50]], waveY(1520, 9, 14), 9, { fill: mk(L.grass[1], L.grass[0], 0.3), ink: 0, bh: 56, nb: 60 });
    const riv = Array.from({ length: 14 }, (_, i) => [-80 + i * 100, 1210 + Math.sin(i * 0.7 + 0.5) * 32]);
    back += streamS(riv, riv.map((p, i) => 14 + 8 * (1 + Math.sin(i * 1.3))), 5, t) + meadowGrass(1340, 1800, 5, t);
    if (st.window ?? 1) back += farWindow(430, 1150);
    slots = { shoulder: { x: 860, y: 1500 }, arm: { x: 780, y: 1250 }, window: { x: 430, y: 1150 } };
    mid = ph ? `<g opacity="0.5">${sk([[1050, 1920], [930, 1500], [780, 1250], [680, 1100]], 150)}${sk([[700, 1000], [880, 1060]], 120)}</g>` : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  // reverse (25): over the riders' backs, road downhill to the vanishing point (540, 1180)
  const vy = 1180; back += sky(vy, 200, 520, 800) + tl(vy - 40, 81, { ht: [120, 230] }) + fogBank(L, vy + 10, vy + 160, 28, { body: 0.7 });
  back += bankPaint(L, [[-100, vy + 60], [W + 100, vy + 60], [W + 100, H + 50], [-100, H + 50]], [[-100, vy + 60], [W + 100, vy + 60]], 6, { fill: L.grass[0], ink: 0, bh: 40, nb: 100 }) + meadowGrass(vy + 80, 1800, 6, t, -100, W + 100, { hk: 0.8 });
  const rv = Array.from({ length: 12 }, (_, i) => [-100 + i * 100, vy + 40 + Math.sin(i * 0.8) * 8]);
  back += streamS(rv, rv.map(() => 20), 11, t);
  back += bankPaint(L, [[540, vy + 20], [-120, H + 30], [1200, H + 30]], [[-120, H + 30], [540, vy + 20], [1200, H + 30]], 12, { fill: L.road[0], ink: 3, cols: [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3)], nb: 30, bh: 28, nd: 90 }) + shp([[540, vy + 20], [160, H + 30], [840, H + 30]], L.road[1], { ink: 0, op: 0.6 }) + ln([[540, vy + 30], [320, H]], L.rut, 12) + ln([[540, vy + 30], [760, H]], L.rut, 12);
  for (let i = 0; i < 6; i++) { const f = 1 / (1 + i * 0.7), x = 540 - (140 + 360 * f), y = vy + 30 + (H - vy - 30) * f ** 1.1 * 0.8; back += railFence(x, y, 1.9 * f); }
  const kx = 640, ky = 1520; back += tongue(300 - (t * 90) % 800, 1380, 800, 260, 31, L.fog, { a: 0.95 }) + tongue(100 - (t * 160) % 900, 1560, 900, 220, 32, L.fog, { a: 0.95 }) + lanternPool(L, 380, 1700, { seed: 35 });
  slots = { horse: { x: 540, y: 1860, k: 4.2, back: 1 }, king: { x: kx, y: ky, h: 460 }, river: { x: 540, y: vy + 40 } };
  if (st.crown !== 0) back += fogCrown(kx, ky + 6, 320, 0, 4, L);   // crownOff (MISSING 9): st.crown 0 drops the static crown (default: it stays)
  mid = ph ? phKing(kx, ky, 460) + `<g opacity="0.5">${sk([[540, 1900], [540, 1560]], 320)}${dsc(480, 1330, 80)}${dsc(600, 1330, 90)}${sk([[480, 1420], [480, 1600]], 110)}${sk([[600, 1420], [600, 1600]], 130)}</g>` : "";
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- SET 4: WILLOWS BY THE STREAM
export function willows(cam, t = 0, st = {}) {
  // T-C2 (FABLE-CHECK-1 item 24): the willow set was muted grey-blue (threat 0.55 pulls every tone to the silver-teal end); its PALETTE now stays in the film's violet / rose night (threat 0.22 unless st.threat says otherwise); the daughters keep their own colder threat
  const L = begin(cam, { ...st, threat: st.threat ?? 0.22 }, "WF"), view = st.view ?? "low", ph = phOn(st), tt = st.freeze ? (st.freezeAt ?? 1.3) : t, wo = { freeze: st.freeze, freezeAt: 1.3 };
  let back = "", mid = "", front = "", slots = {};
  const pool = (...a) => st.pool === false ? "" : lanternPool(...a);   // st.pool false (item 22): no lantern pool on the road (no riders in the shot)
  const stream = (y0, y1, seed) => waterPaint(L, y0, y1, seed, t * 40, t, { mx: 230, band: 40 });
  const bk = (y, seed, fill, o = {}) => bankPaint(L, [...waveY(y, seed, o.amp ?? 8), [W + 100, H + 50], [-100, H + 50]], waveY(y, seed, o.amp ?? 8), seed, { fill, ...o });
  const stars2 = (n1, y1) => stars(9, n1, y1) + stars(43, 40, 560);
  const fogRise = (y, seed, n1 = 6) => Array.from({ length: n1 }, (_, i) => tongue(hash(seed + i * 3) * 1200 - 250, y - ((t * 40 + i * 120) % 360) * (i % 2 ? 0.7 : 1) + 60, 300 + hash(seed + i) * 400, 150, seed + i, L.fog, { dir: i % 2 ? -1 : 1, a: 0.7 + 0.15 * (i % 2) })).join("");
  if (view === "low") {
    const gy = 1640; back += skyBands(L, 1100, 3) + stars2(24, 700) + moonDisc(L, 220, 620, 110);
    back += fogBank(L, 1150, 1500, 29) + stream(1330, 1420, 5);
    back += bankPaint(L, [...waveY(1440, 4, 10), [W + 100, gy - 10], [-100, gy - 10]], waveY(1440, 4, 10), 4, { bh: 50, nb: 100 }) + bk(1570, 6, L.bank[1], { ink: 0, bh: 56, nb: 70 });
    for (let i = 0; i < 6; i++) back += willow(L, 60 + i * 215 + jit(i, 25), 1500 + jit(i + 3, 8), 330 - (i % 2) * 40, 92, i * 11 + 2, tt, wo);
    back += fogRise(1500, 17) + reeds(900, 1560, 2.6) + reeds(60, 1570, 2.2) + bankPaint(L, [...waveY(gy, 7, 6), [W + 100, H + 50], [-100, H + 50]], waveY(gy, 7, 6), 7, { fill: L.road[0], ink: 3, cols: [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3)], bh: 26, nb: 50, nd: 100 }) + shp([[-100, 1780], [W + 100, 1790], [W + 100, H + 50], [-100, H + 50]], L.road[1], { ink: 0, op: 0.8 }) + ln(waveY(1720, 8, 5), L.rut, 12) + ln(waveY(1728, 8, 5), mk(M.dirt2, M.moon, 0.25), 3, { op: 0.6 });
    back += pool(L, 700, 1735, { seed: 36 });
    slots = { riders: { x: 620, y: gy, k: 2.0 }, bankTop: { y: 1500 } };
    mid = ph ? phHorse(620, gy + 20, 2.0) : "";
    front += fogBand(L, 1800, 110, 71, { count: 3, a: 0.8, off: t * 30 }) + fgBand(1840, 580, 0, { bh: 80 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "bank" || view === "lane") {
    const top = view === "bank" ? 1450 : 1300; back += skyBands(L, 1050, 3) + stars2(24, 600) + moonDisc(L, 230, 480, 110);
    back += fogBank(L, 1100, 1360, 29) + stream(1250, 1330, 9);
    for (let i = 0; i < 5; i++) back += willow(L, 100 + i * 250 + jit(i, 30), top - 40 + jit(i + 3, 10), 200, 62, i * 7 + 3, tt, { ...wo, ink: 2, whip: 150 });
    back += reeds(950, top + 30, 2.4) + reeds(330, top + 36, 1.8) + bk(top, 4, L.bank[0], { ink: 3, bh: 64, nb: 110 }) + bk(top + 260, 6, L.bank[1], { ink: 0, bh: 70, nb: 70 });
    back += fogRise(top, 19, 5) + withies(960, top + 120, 2.2) + eelTrap(130, top + 40, 2.6) + footbridge(540, top + 20, 2.4);
    back += pool(L, 600, 1800, { seed: 37 });
    slots = view === "bank" ? { girls: [{ x: 300, y: top, h: 1280 }, { x: 760, y: top, h: 980 }, { x: 1040, y: top, h: 800 }] } : { bankTop: { y: top }, armsFrom: { x: 200, y: top - 200 } };
    mid = ph && view === "bank" ? slots.girls.map((g) => phPerson(g.x, g.y + 330, g.h)).join("") : "";
    front += fogBand(L, 1820, 100, 72, { count: 3, a: 0.85 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "wide") {
    const gy = 1580; back += skyBands(L, 1120, 3) + stars(9, 20, 700) + moonDisc(L, 800, 560, 110) + stars(43, 40, 560) + fogBank(L, 1150, 1480, 30) + stream(1340, 1420, 11);
    back += bankPaint(L, [[-100, 1400], [W + 100, 1470], [W + 100, H + 50], [-100, H + 50]], [[-100, 1400], [W + 100, 1470]], 5, { bh: 50, nb: 110 });
    for (let i = 10; i >= 0; i--) { const f = 1 / (1 + i * 0.28), x = 220 + (1 - f) * 700 + (10 - i) * 20, yb = 1440 + f * 110; back += willow(L, x, yb, 300 * f, 85 * f, i * 5, tt, { ...wo, ink: f < 0.5 ? 2 : 3, whip: 190 * f, moonX: 800 }); }
    back += bankPaint(L, [[-100, gy], ...waveY(gy, 5, 6).slice(1), [W + 100, H + 50], [-100, H + 50]], waveY(gy, 5, 6), 15, { fill: L.road[0], ink: 3, cols: [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3)], bh: 24, nb: 40, nd: 90 }) + ln(waveY(gy + 90, 8, 5), L.rut, 12) + ln(waveY(gy + 98, 8, 5), mk(M.dirt2, M.moon, 0.25), 3, { op: 0.6 }) + fogRise(1450, 23, 6);
    back += pool(L, 780, 1710, { seed: 38 });
    slots = { horse: { x: 760, y: gy + 40, k: 2.6 }, bankTop: { y: 1450 } };
    mid = ph ? phHorse(760, gy + 40, 2.6) : "";
    return FRAMED(cam, back, mid, "", slots);
  }
  // trunk (27): the near trunk 1280 px at screen-left x 40-560, its bark face in a moon patch #b9cdf0 with rim #cfe6ff
  back += skyBands(L, 1050, 3) + stars2(24, 600) + moonDisc(L, 840, 420, 110) + fogBank(L, 1100, 1450, 31) + stream(1300, 1400, 12);
  for (let i = 0; i < 4; i++) back += willow(L, 640 + i * 190, 1520, 190, 50, i * 9 + 4, tt, { ...wo, ink: 2, whip: 130, moonX: 840 });
  back += bk(1520, 4, L.bank[0], { ink: 3, bh: 64, nb: 110 }) + bk(1700, 6, L.bank[1], { ink: 0, bh: 70, nb: 60 });
  if (ph) back += phHorse(780, 1600, 1.9);
  const tb = 1760, tt0 = 480, outline = [[40, tb], [90, 1200], [60, 850], [110, tt0 + 140], [180, tt0 + 10], [440, tt0], [520, tt0 + 150], [540, 900], [510, 1250], [560, tb]];
  { const cid = "esn" + UID++, tr = wpts(outline, 15, 3), box = [30, tt0, 570, tb];
    back += `<clipPath id="${cid}"><path d="${D(tr)}"/></clipPath>` + shp(tr, mk(M.bark, L.tree[1], 0.5), { ink: 0 }) + `<g clip-path="url(#${cid})">` + LK.patches(box, [L.tree[1], mk(M.bark, M.barkL, 0.28), mk(M.bark, M.lining, 0.2), mk(M.bark, M.grass, 0.18)], 18, 8, 0.42) + shp([[40, tb], [90, 1200], [60, 850], [110, tt0 + 140], [180, tt0 + 10], [250, tt0 + 6], [220, 900], [240, 1250], [260, tb]], mk(M.bark, M.barkL, 0.3), { ink: 0, op: 0.55 }) + shp([[560, tb], [510, 1250], [540, 900], [520, tt0 + 150], [440, tt0], [360, tt0 + 8], [420, 900], [400, 1250], [380, tb]], L.tree[1], { ink: 0, op: 0.6 }) + LK.dabs(box, 140, 19, [mk(L.tree[1], INK, 0.35), L.tree[1], mk(M.bark, M.barkL, 0.4)], 70, 7, 0.7) + `</g>`;
    back += LK.ink(LK.smoothPath(tr, true, 0.4), 3.4, 17, 1.2) + rimLn(wpts([[40, tb], [90, 1200], [60, 850], [110, tt0 + 140]], 17, 2, 1, false), M.barkL, 6, 31, { op: 0.95 });
    for (const [kx, ky, kr] of [[160, 1000, 36], [430, 1300, 30], [120, 1500, 26]]) back += ell(kx, ky, kr, kr * 1.5, mk(L.tree[1], INK, 0.4)) + ln([[kx - kr, ky - kr], [kx, ky - kr * 1.6], [kx + kr, ky - kr * 0.8]], M.barkL, 4, { op: 0.8 }); }
  back += moonPatch([[200, 760], [430, 740], [470, 1050], [380, 1290], [230, 1200], [190, 960]], { seed: 21 }) + shp(wpts(blobPts(470, 1110, 30, 56, 9, 8, 0.1), 3, 1), mk(L.tree[1], INK, 0.2), { ink: 2 });
  front += fogBand(L, 1840, 100, 73, { count: 2, a: 0.8 });
  slots = { riders: { x: 780, y: 1600, k: 1.9 }, trunk: { x: 300, y: tb, h: 1280 } };
  return FRAMED(cam, back, "", front, slots);
}

// ---------------------------------------------------------------- SET 5: THE FORD
export function ford(cam, t = 0, st = {}) {
  const view = st.view ?? "overBacks", L = begin(cam, st, view === "farBank" ? "DK" : "FD"), ph = phOn(st), cur = (st.speed ?? 260) * t;
  let back = "", mid = "", front = "", slots = {};
  const farWood = (y, seed) => shp([...waveY(y + 30, seed, 14), [W + 100, y + 700], [-100, y + 700]], mk(mk(M.grass, M.fog, 0.4), M.treeFar, 0.35), { ink: 0 }) + farWoodBand(L, y + 30, seed, { ht: [170, 310], gap: [50, 200] });
  const water = (y0, seed) => waterPaint(L, y0, H + 50, seed, cur, t, { mx: 240, band: 70 });
  const sky = (hy) => skyBands(L, hy, 3) + stars(9, 26, 700) + stars(43, 40, 560) + moonDisc(L, 240, hy - 380, 110);
  if (view === "overBacks") {
    back += sky(1000) + farWood(1020, 5) + fogBank(L, 1100, 1400, 33) + water(1250, 3) + foam(300, 1340, 70, 3) + foam(860, 1420, 90, 4) + foam(560, 1560, 60, 5);
    back += tongue(200, 1360, 700, 280, 71, L.fog, { a: 0.97 }) + tongue(540, 1190, 480, 200, 72, L.fog, { a: 0.97, dir: -1 });
    back += bankPaint(L, [[-100, 1700], ...waveY(1690, 6, 10).slice(1), [W + 100, H + 50], [-100, H + 50]], [[-100, 1700], ...waveY(1690, 6, 10).slice(1)], 6, { bh: 56, nb: 100 }) + bankPaint(L, [[-100, 1790], ...waveY(1790, 7, 8).slice(1), [W + 100, H + 50], [-100, H + 50]], [[-100, 1790], ...waveY(1790, 7, 8).slice(1)], 7, { fill: L.bank[1], ink: 0, bh: 60, nb: 60 });
    back += [0, 1, 2, 3].map((i) => `<path d="${LK.taper([[120 + i * 250, 1730], [150 + i * 250, 1830], [190 + i * 250, 1920]], 14, 4, 3, 50 + i)}" fill="${mk(M.dirtS, M.bark, 0.3)}" opacity="0.8"/>`).join("") + reeds(80, 1730, 2.2) + reeds(990, 1740, 2.6);
    if (L.poolOn) back += [0, 1, 2, 3, 4, 5].map((i) => ln([[780 + i * 14 + jit(i, 18), 1560 + i * 20], [830 + i * 14 + jit(i, 18), 1560 + i * 20]], L.pool, 6)).join("");
    slots = { horse: { x: 540, y: 1850, k: 5.7, back: 1 }, mist: { x: 540, y: 1300, w: 700 }, king: { x: 560, y: 1340, h: 360 } };
    mid = ph ? `<g opacity="0.5">${sk([[540, 1860], [540, 1000]], 420)}${dsc(470, 1280, 70)}${dsc(610, 1280, 80)}${sk([[470, 1420], [470, 1560]], 110)}${sk([[610, 1420], [610, 1560]], 120)}</g>` : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "waterline") {
    back += sky(900) + farWood(900, 7) + fogBank(L, 1000, 1300, 34) + water(1300, 4) + foam(250, 1400, 140, 6) + foam(780, 1480, 170, 7) + foam(520, 1600, 120, 8);
    slots = { hooves: [{ x: 180, y: 1460 }, { x: 420, y: 1500 }, { x: 700, y: 1460 }, { x: 920, y: 1500 }], waterLine: { y: 1300 } };
    mid = ph ? `<g opacity="0.5">${slots.hooves.map((h) => sk([[h.x, h.y], [h.x + 10, 1000]], 70)).join("")}</g>` : "";
    front += foam(300, 1500, 220, 9) + foam(700, 1560, 260, 10) + foam(500, 1440, 90, 11) + foam(900, 1420, 100, 12) + (st.drops ? droplets(500, 1250, st.drops) : "");
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "bankTop" || view === "across") {
    const bt = view === "bankTop";
    back += sky(1000) + farWood(1080, 9) + fogBank(L, 1150, 1450, 35) + water(1300, 5) + foam(180, 1420, 100, 13) + foam(930, 1500, 110, 14);
    if (bt) back += blob(540, 1640, 480, 140, 40, L.disc, ik(2), 18, 0.03) + ((st.disc ?? 1) ? floatingFlowers(540, 1640, 440, 100, t, 3) : "") + tongue(620, 1500, 700, 90, 73, L.fog, { a: 0.6 });   // T-C2: a thin tongue streaming away behind him to the right (the 520 x 260 one read as an ice slab at his feet)
    else back += tongue(100, 1250, 900, 300, 74, L.fog, { a: 0.9 });
    slots = bt ? { king: { x: 540, y: 1640, h: 1080 }, disc: { x: 540, y: 1640, rx: 480, ry: 140 } } : { face: { x: 540, y: 900, w: 650 } };
    mid = ph ? (bt ? phKing(540, 1640, 1080) : `<g opacity="0.5">${dsc(540, 900, 330)}</g>`) : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "side" || view === "behind") {
    back += sky(1000) + farWood(1050, 11) + fogBank(L, 1130, 1420, 36) + water(1280, 6) + foam(200, 1500, 130, 15) + foam(800, 1560, 150, 16);
    back += bankPaint(L, [[-100, 1500], [400, 1640], [W + 100, 1760], [W + 100, H + 50], [-100, H + 50]], [[-100, 1500], [400, 1640], [W + 100, 1760]], 8, { bh: 56, nb: 90 }) + bankPaint(L, [[-100, 1700], [400, 1760], [W + 100, 1880], [W + 100, H + 50], [-100, H + 50]], [[-100, 1700], [400, 1760], [W + 100, 1880]], 9, { fill: L.bank[1], ink: 0, bh: 60, nb: 50 }) + reeds(560, 1700, 2.4) + fordPole(960, 1500, 3.2, { rag: st.rag, t }) + steppingStones(250, 1560, 2.5) + cartWheel(780, 1500, 2.2) + snag(80, 1510, 3, { rag: 1, t });
    slots = { horse: { x: 420, y: view === "side" ? 1650 : 1620, k: view === "side" ? 3.4 : 2.6, rear: 1 }, pole: { x: 960, y: 1500 } };
    mid = ph ? phHorse(420, slots.horse.y, slots.horse.k) : "";
    front += st.drops ? droplets(420, 1400, st.drops) : "";
    return FRAMED(cam, back, mid, front, slots);
  }
  // farBank (36): the horse scrambles up the far bank; the black water behind carries the leash
  back += sky(900) + farWood(960, 13) + fogBank(L, 1050, 1250, 37);
  back += waterPaint(L, 1220, 1700, 4, cur, t, { base: mk(L.water, M.sky0, 0.22), moon: 0 }) + tongue(40, 1280, 420, 200, 75, L.fog, { a: 0.95 });
  back += bankPaint(L, [[-100, 1700], [380, 1560], [700, 1380], [W + 100, 1340], [W + 100, H + 50], [-100, H + 50]], [[-100, 1700], [380, 1560], [700, 1380], [W + 100, 1340]], 10, { bh: 56, nb: 90 }) + bankPaint(L, [[-100, 1860], [500, 1700], [W + 100, 1560], [W + 100, H + 50], [-100, H + 50]], [[-100, 1860], [500, 1700], [W + 100, 1560]], 11, { fill: L.bank[1], ink: 0, bh: 60, nb: 50 });
  back += [0, 1, 2, 3, 4].map((i) => `<path d="${LK.taper([[380 + i * 130, 1560 - i * 38], [350 + i * 130, 1680 - i * 38], [380 + i * 130, 1760 - i * 30]], 16, 4, 4, 60 + i)}" fill="${mk(M.dirtS, M.bark, 0.2)}" stroke="${INK}" stroke-width="1.6"/>`).join("");
  const lz = st.leash ?? { slack: 1, pulse: 0 }, fist = lz.from ? { x: lz.from[0], y: lz.from[1] } : { x: 640, y: 1330 }, king = { x: 300, y: 1340 };   // leashFrom (MISSING 25): st.leash.from [x, y] = the real fist (default 640,1330)
  slots = { horse: { x: 640, y: 1540, k: 2.8 }, fist, king, leashFrom: fist };
  mid = ph ? phHorse(640, 1540, 2.8) + phKing(king.x, king.y, 360) : "";
  front += leash(fist, { x: king.x + 60, y: king.y - 60 }, { t, slack: lz.slack, pulse: lz.pulse });
  front += fogBand(L, 1780, 100, 74, { count: 3, a: 0.85 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- SET 6: FARM YARD
function house(L, x0, x1, yTop, yGround, seed, o = {}) {
  const w = x1 - x0, wallTop = yTop + 120, cols = Math.max(3, Math.round(w / 150)), dm = (c) => L.yardDim ? mk(c, M.sky1, L.yardDim) : c, la = o.litAt ?? { x: (x0 + x1) / 2, y: (wallTop + yGround) / 2, r: 420 }, cid = "esc" + UID++, mid = (yGround + wallTop) / 2;
  const wall = [[x0, wallTop], [x1, wallTop], [x1, yGround], [x0, yGround]];
  let s = `<clipPath id="${cid}"><path d="${D(wall)}"/></clipPath>` + shp(wall, dm(L.plaster[1]), { ink: 3 });
  s += `<g clip-path="url(#${cid})">` + [1, 0.72, 0.46].map((f, i) => blob(la.x, la.y, la.r * f, la.r * f * 0.85, seed + i * 5, dm(mk(L.plaster[1], L.plaster[0], 0.4 + i * 0.3)), "", 16, 0.05)).join("");
  // the infill panels between the beams: each a hand-cut plaster panel with its own tone patches, a cracked corner and chipped dabs showing the lath
  for (let r = 0; r < 2; r++) for (let c = 0; c < cols; c++) {
    const px0 = x0 + w * c / cols + 8, px1 = x0 + w * (c + 1) / cols - 8, py0 = r ? mid + 8 : wallTop + 10, py1 = r ? yGround - 4 : mid - 8, sd = seed + r * 41 + c * 7, d = Math.hypot((px0 + px1) / 2 - la.x, (py0 + py1) / 2 - la.y) / la.r;
    s += LK.patches([px0, py0, px1, py1], [dm(mk(L.plaster[0], L.plaster[1], clamp(d * 0.6))), dm(L.plaster[1]), dm(mk(L.plaster[1], M.sky1, 0.25))], sd, 3, 0.3 * (0.4 + clamp(1 - d)));
    s += LK.dabs([px0 + 6, py0 + 6, px1 - 6, py1 - 6], 5, sd + 3, [dm(mk(L.plaster[1], M.timber, 0.35)), dm(mk(L.plaster[0], L.plaster[1], 0.5))], 18, 3, 0.55);
    if (hash(sd) > 0.45) s += blob(hash(sd + 1) > 0.5 ? px0 + 12 : px1 - 12, py1 - 10, 11 + hash(sd + 2) * 8, 6 + hash(sd + 3) * 4, sd + 5, dm(mk(L.beam, L.plaster[1], 0.35)), "", 8, 0.2) + ln([[px0 + 20, py0 + 14], [px0 + 32, py0 + 30], [px0 + 26, py0 + 44]], dm(mk(L.plaster[1], L.beam, 0.5)), 1.8, { op: 0.7 });
  }
  s += (L.yardDim > 0.3 ? LK.lightBlobs(x1 - w * 0.25, wallTop + 120, [w * 0.8, w * 0.55, w * 0.32], M.halo, [0.07, 0.1, 0.12], seed + 3, 0.8) : "") + shp([[x0, yGround - 120], [x1, yGround - 120], [x1, yGround], [x0, yGround]], mk(L.plaster[1], M.sky1, 0.35), { ink: 0, op: 0.55 }) + `</g>`;
  const beam = (pts, wd0, sd) => ln(pts, mk(L.beam, INK, 0.45), wd0 + 4) + ln(pts, L.beam, wd0) + ln(pts.map((p) => [p[0] - wd0 * 0.22, p[1] - wd0 * 0.22]), mk(L.beam, M.barkL, 0.35), Math.max(2, wd0 * 0.16), { op: 0.7 }) + LK.dabs([Math.min(pts[0][0], pts[pts.length - 1][0]) - 4, Math.min(pts[0][1], pts[pts.length - 1][1]) - wd0 / 2, Math.max(pts[0][0], pts[pts.length - 1][0]) + 4, Math.max(pts[0][1], pts[pts.length - 1][1]) + wd0 / 2], Math.round(Math.hypot(pts[pts.length - 1][0] - pts[0][0], pts[pts.length - 1][1] - pts[0][1]) / 24), sd, [mk(L.beam, INK, 0.4), mk(L.beam, M.barkL, 0.3)], 34, 2.2, 0.6);
  for (let i = 0; i <= cols; i++) s += beam(wpts([[x0 + w * i / cols, wallTop], [x0 + w * i / cols + jit(seed + i, 3), yGround]], seed + i, 2, 1, false), 14, seed + 60 + i);
  s += beam(wpts([[x0, wallTop], [x1, wallTop]], seed + 40, 3, 1, false), 18, seed + 80) + beam(wpts([[x0, mid], [x1, mid]], seed + 41, 3, 1, false), 14, seed + 81) + beam([[x0 + w * 0.5, yGround], [x0 + w * 0.5 + w / cols, mid]], 12, seed + 82);
  // the thatch: the roof shape, then many short strokes in 3 tones laid along the slope, a ragged eave
  const roof = wpts([[x0 - 60, yTop + 150], [x0 + w * 0.12, yTop + 10], [x1 - w * 0.12, yTop + 10], [x1 + 60, yTop + 150]], seed + 7, 3), rid = "esc" + UID++, tc = [dm(L.thatch[0]), L.thatch[1], dm(mk(L.thatch[0], L.thatch[1], 0.5)), dm(mk(L.thatch[0], M.grass, 0.25))];
  s += `<clipPath id="${rid}"><path d="${D(roof)}"/></clipPath>` + shp(roof, L.thatch[1], { ink: 3 }) + `<g clip-path="url(#${rid})">` + shp(wpts([[x0 - 40, yTop + 120], [x0 + w * 0.14, yTop + 30], [x1 - w * 0.14, yTop + 30], [x1 + 40, yTop + 120]], seed + 8, 3), tc[0], { ink: 0, op: 0.6 });
  for (let i = 0; i < Math.round(w * 0.9); i++) { const u = hash(seed + i * 3), v = hash(seed + i * 3 + 1), x = lerp(x0 - 60, x1 + 60, u), yy = lerp(yTop + 10, yTop + 150, v), sl = Math.atan2(yTop + 140, w * 0.12 + 60) * (x < (x0 + x1) / 2 ? 1 : -1), a = Math.PI / 2 - sl * 0.25 + jit(seed + i, 0.3), l = 22 + hash(seed + i * 5) * 22;
    s += `<path d="M${n(x)},${n(yy)} l${n(Math.cos(a) * l)},${n(Math.sin(a) * l)}" stroke="${tc[i % 4]}" stroke-width="${n(2.4 + hash(seed + i * 7) * 3)}" stroke-linecap="round" opacity="${op(0.55 + 0.4 * hash(seed + i * 9))}"/>`; }
  s += LK.dabs([x0 - 40, yTop + 20, x1 + 40, yTop + 140], 60, seed + 9, [mk(L.thatch[0], M.moon, 0.3), mk(L.thatch[0], M.lining, 0.3)], 30, 2.4, 0.5) + `</g>`;
  for (let i = 0; i < Math.round(w / 12); i++) { const x = lerp(x0 - 50, x1 + 50, (i + hash(seed + i) * 0.7) / Math.round(w / 12)), yy = yTop + 148 - Math.abs(x - (x0 + x1) / 2) / (w / 2) * 3 + jit(seed + i, 5); s += ln([[x, yy - 8], [x + jit(seed + i + 1, 3), yy + 6 + hash(seed + i + 2) * 12]], tc[(i + 1) % 3], 4 + hash(seed + i) * 2.5, { op: 0.9 }); }
  s += ln(wpts([[x0 + w * 0.12 + 4, yTop + 12], [x1 - w * 0.12 - 4, yTop + 12]], seed + 11, 3, 1, false), M.frost, 3, { op: 0.6 });
  return s + [0, 1, 2, 3, 4].map((i) => blob(x0 + w * (0.1 + i * 0.2), yTop + 70 + jit(seed + i, 18), 28, 12, seed + i * 3, mk(L.thatch[1], mk(M.grass, M.thatch, 0.4), 0.6), `opacity="0.8"`, 8, 0.1)).join("");
}
// a painted door: a frame, a warm lit interior when o.lit, the open upper leaf and a shut lower leaf of vertical boards with grain, iron hinges
function farmDoor(L, x0, x1, yt, yb, seed, o = {}) {
  const c = wd(), w = x1 - x0, pc = L.yardDim ? 1 : 1; let s = shp(rectp(x0 - 12, yt - 12, w + 24, yb - yt + 12), L.beam, { ink: 3 }) + shp(rectp(x0, yt, w, yb - yt), mk(M.sky0, INK, 0.4), { ink: 0 });
  if (o.lit) s += LK.lightBlobs((x0 + x1) / 2, yb - (yb - yt) * 0.35, [w * 0.9, w * 0.62, w * 0.36], M.lamp, [0.2, 0.3, 0.4], seed, 1.5);
  const my = lerp(yt, yb, 0.52);
  s += shp(rectp(x0, my, w, yb - my), mk(c.body, M.lamp, o.lit ? 0.12 : 0), { ink: 3 });
  for (let i = 1; i < 5; i++) s += ln([[x0 + w * i / 5, my + 4], [x0 + w * i / 5 + jit(seed + i, 2), yb - 3]], mk(c.dark, INK, 0.2), 2.4) + LK.dabs([x0 + w * (i - 1) / 5 + 4, my + 10, x0 + w * i / 5 - 2, yb - 10], 3, seed + i * 3, [c.dark, c.lit], 22, 2.2, 0.6);
  s += shp(wpts([[x0 - 4, yt + 6], [x0 + w * 0.34, yt + 14], [x0 + w * 0.34, my - 2], [x0 - 4, my - 2]], seed + 9, 2), mk(c.body, M.barkS, 0.25), { ink: 2.4 }) + [0.2, 0.7].map((f) => ln([[x0, lerp(yt, my, f)], [x0 + w * 0.3, lerp(yt, my, f)]], mk(M.barkS, INK, 0.5), 5)).join("");
  return s + ln([[x0 - 14, yb + 4], [x1 + 14, yb + 4]], mk(M.fogS, M.barkL, 0.3), 12) + ln([[x0 - 12, yb], [x1 + 12, yb]], M.frost, 3, { op: 0.6 });
}
const farmWin = (L, x, y, wPx, lit = 1) => { const h = wPx * 0.78, pw = wPx / 4, ph_ = h / 3, bw = Math.max(3, wPx * 0.02); let s = (lit ? LK.lightBlobs(x, y, [wPx * 1.15, wPx * 0.8, wPx * 0.55], M.lamp, [0.05, 0.08, 0.12], 77, 0.85) : "") + shp(rectp(x - wPx / 2 - 10, y - h / 2 - 10, wPx + 20, h + 20), L.beam, { ink: 3 }) + shp(rectp(x - wPx / 2, y - h / 2, wPx, h), lit ? L.pane : mk(M.barkS, INK, 0.2), { ink: 0 });
  if (lit) s += `<rect x="${n(x - wPx * 0.3)}" y="${n(y - h * 0.3)}" width="${n(wPx * 0.6)}" height="${n(h * 0.6)}" fill="${mk(M.lamp, M.flame, 0.5)}" opacity="0.5"/>`;
  for (let i = 1; i < 4; i++) s += ln([[x - wPx / 2 + i * pw, y - h / 2], [x - wPx / 2 + i * pw, y + h / 2]], L.bar, bw); for (let j = 1; j < 3; j++) s += ln([[x - wPx / 2, y - h / 2 + j * ph_], [x + wPx / 2, y - h / 2 + j * ph_]], L.bar, bw);
  return s + shp(rectp(x - wPx / 2 - 18, y + h / 2 + 8, wPx + 36, 14), L.beam, { ink: 3 }) + shp(blobPts(x + wPx * 0.28, y + h / 2 - 2, wPx * 0.06, wPx * 0.05, 4, 7, 0.1), mk(M.timber, M.bark, 0.4), { ink: 2 }); };
export function farm(cam, t = 0, st = {}) {
  const view = st.view ?? "shoulder", L = begin(cam, st, view === "gate" ? "FC" : "FL"), ph = phOn(st); let back = "", mid = "", front = "", slots = {};
  const flameBend = st.flameBend ?? (L.key === "FC" ? 20 : 0), flare = st.flare ?? -1;
  const skyW = (hy) => skyBands(L, hy, 3) + stars(9, 30, hy * 0.7) + stars(43, 40, 520) + moonDisc(L, 880, 330, 90);
  const yardG = (y0, seed) => shp([...waveY(y0, seed, 6), [W + 100, H + 50], [-100, H + 50]], L.yard[0], { ink: 2 }) + shp([[-100, y0 + 120], ...waveY(y0 + 120, seed + 2, 10), [W + 100, H + 50], [-100, H + 50]], L.yard[1], { ink: 0, op: 0.9 }) + LK.patches([-100, y0, W + 100, H], [M.dirt2, M.dirtS, mk(M.dirt, M.fog, 0.3), mk(M.dirt, M.lining, 0.2)], seed + 4, 7, 0.34) + sdabs([-100, y0 + 10, W + 100, H], 140, seed + 5, [M.dirt2, M.dirtS, mk(M.dirt, M.moon, 0.22), mk(M.dirtS, INK, 0.3)], 50, 8, 0.55) + sdabs([-100, y0 + 20, W + 100, H], 90, seed + 6, [M.straw, M.strawS, mk(M.straw, M.fog, 0.4)].map((c) => mk(c, M.dirt, 0.35)), 30, 3, 0.8) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => stone(80 + i * 135 + jit(i, 30), y0 + 60 + hash(i * 3 + seed) * 250, 10 + hash(i) * 10, mk(L.yard[0], L.moon, 0.3), seed + i)).join("");
  const wood = (y) => shp([...waveY(y, 4, 14), [W + 100, y + 700], [-100, y + 700]], mk(mk(M.grass, M.fog, 0.4), M.treeFar, 0.35), { ink: 0 }) + farWoodBand(L, y + 40, 5, { ht: [200, 400], gap: [50, 180] });
  if (view === "shoulder") {
    const gy = 1700, wp = 420 * (0.4 + 0.6 * ease(st.push ?? 1));
    back += skyW(900) + wood(820) + house(L, 40, 1040, 560, gy - 120, 7, { litAt: { x: 300, y: 1050, r: 560 } }) + yardG(gy - 120, 8) + rings(300, 1060, L.poolR * 0.9, L.pane, 0.28, { sq: 0.8, seed: 51, steps: 4 }) + farmWin(L, 300, 1050, wp);
    back += LK.lightBlobs(300, gy + 30, [520, 380, 250], M.lamp, [0.05, 0.07, 0.1], 55, 0.2) + farmDoor(L, 600, 820, gy - 360, gy - 20, 21, { lit: 1 }) + horseshoe(710, gy - 380, 2.6);
    back += woodpile(940, gy - 70, 1.0, {}) + well(200, gy + 60, 1.6) + bench(500, gy - 10, 1.4) + cartWheel(1000, gy - 20, 1.2) + kennel(120, gy - 10, 1.6);
    slots = { mother: { x: 710, y: gy - 20, h: 340, x0: 600, x1: 820 }, window: { x: 300, y: 1050, w: wp }, dog: { x: 120, y: gy - 10 }, father: { x: 940, y: 1450 } };
    mid = ph ? phPerson(710, gy - 20, 330) + `<g opacity="0.5">${sk([[1120, 1920], [980, 1540], [880, 1450]], 260)}${dsc(900, 1350, 100)}</g>` : "";
    front += gate(540, gy + 200, 4.4, { open: 1 }) + tongue(-100, gy + 60, 1200, 170, 81, L.fog, { a: 0.9 });
    return FRAMED(cam, back, mid, front, slots);
  }
  if (view === "yard" || view === "close") {
    const cl = view === "close", gy = cl ? 1700 : 1500, lampX = cl ? 640 : 540, lampY = cl ? 1180 : 1120;
    back += skyW(cl ? 700 : 900) + wood(cl ? 700 : 900) + (cl ? house(L, -200, 1300, 300, gy, 11, { litAt: { x: 880, y: 760, r: 640 } }) : house(L, 150, 1030, 540, gy - 40, 11, { litAt: { x: 760, y: 1050, r: 420 } })) + yardG(gy - 40, 12);
    if (cl) back += farmWin(L, 880, 760, 400) + horseshoe(260, 560, 3);
    else back += LK.lightBlobs(760, gy + 10, [420, 300, 190], M.lamp, [0.07, 0.1, 0.14], 56, 0.2) + farmWin(L, 760, 1050, 190) + farmDoor(L, 290, 440, gy - 330, gy - 50, 22, { lit: 1 }) + horseshoe(365, gy - 340, 1.8) + bench(380, gy - 50, 1.2) + woodpile(940, gy - 60, 0.9, {}) + well(640, gy + 40, 1.3) + cartWheel(180, gy - 40, 1.1) + kennel(1000, gy - 40, 1.1);
    back += rings(lampX, lampY, L.poolR * (flare >= 0 ? 0.9 : 1) * (cl ? 1.2 : 1), L.pool, L.poolA, { sq: 0.9, seed: 52 });
    back += tongue(-150, cl ? 1600 : 1340, 500, 260, 82, L.fog, { a: 0.95 }) + gate(120, gy + 20, cl ? 3.0 : 1.9, { open: 1 }) + fogBand(L, gy + 30, 90, 83, { count: 3, a: 0.8, off: t * 20 });
    slots = { father: { x: lampX - 160, y: lampY + 60, h: cl ? 900 : 480 }, boy: { x: lampX + 160, y: lampY + 140, h: cl ? 800 : 420 }, lamp: { x: lampX + 260, y: lampY - 60 }, gate: { x: 120, y: gy }, fist: { x: lampX + 40, y: lampY + 300 } };
    mid = (ph ? phPerson(slots.father.x, slots.father.y + slots.father.h * 0.6, slots.father.h) + phPerson(slots.boy.x, slots.boy.y + slots.boy.h * 0.5, slots.boy.h) : "") + motherLamp(slots.lamp.x, slots.lamp.y + 70, cl ? 7 : 4.4, {});
    const lamp = `<g transform="translate(${n(slots.lamp.x + 90)},${n(slots.lamp.y - 120)}) rotate(${flameBend}) scale(${cl ? 3.2 : 2.2})">${ell(0, 4, 5, 8, L.flame)}${ell(0, 5, 2.4, 4.4, flare >= 0 ? mk(M.lamp, M.flame, 0.5) : L.flameCore)}</g>`;
    front += lamp + (flare >= 0 ? fistFlare(slots.fist.x, slots.fist.y, 3, flare) : "");
    return FRAMED(cam, back, mid, front, slots);
  }
  // gate (58): follow-cam to the gate at 6 m; the pale hand closes in the gateway fog at x 380-700, y 1000-1300
  const gy = 1500; back += skyW(900) + wood(820) + yardG(gy - 140, 14) + house(L, 140, 940, 700, gy - 160, 15, { litAt: { x: 540, y: 1300, r: 330 } }) + rings(540, 1560, L.poolR, L.pool, L.poolA, { sq: 0.4, seed: 53 }) + gate(540, gy + 100, 3.4, { open: 1 });
  back += tongue(300, 1280, 520, 260, 84, L.fog, { a: 0.97 }) + ((st.crown ?? 0) ? fogCrown(540, 1300, 360, st.slump ?? 0, 6, L) : "") + tongue(380, 1200, 420, 180, 85, L.fog, { a: 0.97, dir: -1 });
  slots = { hand: { x: 540, y: 1150, w: 320 }, flower: { x: 300, y: 1560 }, crown: { x: 540, y: 1300 } };
  mid = ph ? `<g opacity="0.5">${dsc(540, 1150, 90)}${sk([[540, 1150], [540, 1450]], 130)}</g>` : "";
  front += fogBand(L, 1800, 100, 85, { count: 3, a: 0.88 });
  return FRAMED(cam, back, mid, front, slots);
}

// ---------------------------------------------------------------- registry
export const VIEWS = {
  forest: ["side", "wide", "roadside", "verge", "lowfront", "hooves", "legs"], rig: ["P-FOREST", "P-MEADOW", "P-WILLOW", "P-FORD", "P-DARK", "UC6", "UC15"], meadow: ["track", "shoulder", "reverse"],
  willows: ["low", "bank", "wide", "trunk", "lane"], ford: ["overBacks", "waterline", "bankTop", "across", "side", "behind", "farBank"], farm: ["shoulder", "yard", "close", "gate"],
};
export const SETS = {
  forest: { name: "forest", fn: forest, mainView: "side", states: { LF: { light: "LF", view: "side" }, DK: { light: "DK", view: "side" } } },
  rig: { name: "rig", fn: rig, mainView: "P-FOREST", states: { "P-FOREST": { plate: "P-FOREST" }, "P-MEADOW": { plate: "P-MEADOW" }, "P-WILLOW": { plate: "P-WILLOW" }, "P-FORD": { plate: "P-FORD" }, "P-DARK": { plate: "P-DARK" }, UC6: { uc: 6 }, UC15: { uc: 15 } } },
  meadow: { name: "meadow", fn: meadow, mainView: "track", states: { MM: { light: "MM", view: "track" } } },
  willows: { name: "willows", fn: willows, mainView: "low", states: { WF: { light: "WF", view: "low" } } },
  ford: { name: "ford", fn: ford, mainView: "overBacks", states: { FD: { light: "FD", view: "overBacks" }, DK: { light: "DK", view: "farBank", leash: { slack: 1, pulse: 0.5 } } } },
  farm: { name: "farm", fn: farm, mainView: "shoulder", states: { FL: { light: "FL", view: "shoulder" }, FC: { light: "FC", view: "yard" } } },
};
