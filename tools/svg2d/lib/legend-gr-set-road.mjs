// The Green Ribbon — Set R: The Road at Night (shots 24 A, 24 B, 25, 26).
// Truth: storyboards/series/legend/green-ribbon/design/room/road-ruler.jpg & design/ref/k8-road-v2.jpg.
// NO GREEN ANYWHERE (emerald green exists only on ribbon and tie). No Math.random, no clock, no bitmaps.
// ============================== USAGE ==============================
//   import { road } from "./legend-gr-set-road.mjs";
//   per frame: GR.resetIds(); GR.mood("road") FIRST;
//              const R = road(view, { t, speed, skid, stop, skip });
//   layer order:
//     R.back  (sky, clouds, hills, trees, fence, ditch, wet asphalt, car, cans & strings, splashes, back rain)
//       -> people on the road / kneeling in the puddle (shots 25, 26)
//     R.mid   (empty; kept for standard set contract)
//     R.front (big foreground puddle rings from y 1720, sparse front rain drops)
//     R.light (headlight cones, lamp blooms, skid whiteout at skid -> 1)
//       -> GR.grade() + GR.vignette()
//   Painted >= 240 px past every edge (-240..1320 x -240..2160). Static geometry cached per mood without IDs.
//   VIEWS:
//     "ditch"  ("crash", "k8", "25", "26")   shots 25 & 26: white car nose-up in left ditch, 4 cans, wet road
//     "drive"  ("car", "chase", "24", "skid") shot 24 A/B: low behind car (40 cm), 6 jumping cans, JUST MARRIED
//   OPTIONS:
//     t      (0)     seconds; drives rain, splashes, rings, flicker, rolling/bouncing cans, road scroll
//     speed  (1)     drive speed factor (0..2+): scales road scroll, rain, ribbon flutter & can bounce beats
//     skid   (0)     0..1 (shot 24 B): cones swing left, car turns 35 deg & slides out left, cans fly up, whiteout
//     stop   (false) true in shots 25/26: keeps rain, rings, lamp flicker & 1 rolling can; calms the rest
//     skip   (null)  optional faceBoxes(...) passed straight to weather.rain to keep drops off faces
//   RETURNS { back, mid, front, light, at }:
//     ditch at: { roadY, puddleY, jackAt, nellAt, carLamps, bumper, cans, horizon }
//     drive at: { vanish, carCenter, carBox, tailLamps, bumper, cans, horizon }
// ===================================================================
import * as GR from "./legend-gr-look.mjs";
import { rain, splashes } from "./folklore/elements/weather.mjs";
import { rings } from "./folklore/elements/water.mjs";

const { clamp, sm, lerp, mix, hash, r1, poly, curve, fill, line, blob, swell } = GR;
const INK = GR.E.ink, TAU = Math.PI * 2;
const VIEW_MAP = {
  ditch: "ditch", crash: "ditch", k8: "ditch", "25": "ditch", "26": "ditch",
  drive: "drive", car: "drive", chase: "drive", "24": "drive", skid: "drive",
};

const mkScene = (lamps) => ({
  dark: GR.M.asphaltD || "#0d1324",
  light: "#dce8ff",
  mid: "#4e689c",
  lamps,
});

const rotPt = (x, y, cx, cy, deg) => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};

// Tapered horizontal water-reflection sliver (organic painted ripple, never a flat bar)
const ripple = (x, y, len, h) =>
  `M${r1(x - len * 0.5)},${r1(y)}Q${r1(x)},${r1(y - h)} ${r1(x + len * 0.5)},${r1(y)}Q${r1(x)},${r1(y + h)} ${r1(x - len * 0.5)},${r1(y)}Z`;

// Detailed corrugated tin can with metallic bands, open dark interior, rim and warm/red bounce.
function tinCan(cx, cy, w, h, deg, openLeft = true, bounceCol = null, bounceAmt = 0, inkW = 2.6) {
  const hw = w * 0.5, hh = h * 0.5, rx = Math.max(4, h * 0.24), s = openLeft ? -1 : 1;
  const ex = s * hw * 0.88, bx = -ex;
  const body = `M${r1(bx)},${r1(-hh)}L${r1(ex)},${r1(-hh)}A${r1(rx)},${r1(hh)} 0 0 ${openLeft ? 0 : 1} ${r1(ex)},${r1(hh)}L${r1(bx)},${r1(hh)}A${r1(rx)},${r1(hh)} 0 0 ${openLeft ? 1 : 0} ${r1(bx)},${r1(-hh)}Z`;
  let g = fill(body, "#737b8e");
  g += fill(`M${r1(bx)},${r1(-hh)}L${r1(ex)},${r1(-hh)}L${r1(ex)},${r1(-hh * 0.25)}L${r1(bx)},${r1(-hh * 0.25)}Z`, "#b7c1d4", 0.72);
  g += fill(`M${r1(bx)},${r1(-hh * 0.78)}L${r1(ex)},${r1(-hh * 0.78)}L${r1(ex)},${r1(-hh * 0.48)}L${r1(bx)},${r1(-hh * 0.48)}Z`, "#e4eaf6", 0.78);
  g += fill(`M${r1(bx)},${r1(hh * 0.18)}L${r1(ex)},${r1(hh * 0.18)}L${r1(ex)},${r1(hh)}L${r1(bx)},${r1(hh)}Z`, "#2d3242", 0.82);
  if (bounceCol && bounceAmt > 0.02) {
    g += fill(`M${r1(bx)},${r1(-hh * 0.92)}L${r1(ex)},${r1(-hh * 0.92)}L${r1(ex)},${r1(-hh * 0.3)}L${r1(bx)},${r1(-hh * 0.3)}Z`, bounceCol, clamp(bounceAmt, 0, 0.75));
  }
  let ribsD = "", ribsL = "";
  for (let i = 1; i <= 5; i++) {
    const u = lerp(bx, ex, i / 6), sw = openLeft ? 0 : 1;
    ribsD += `M${r1(u)},${r1(-hh * 0.92)}A${r1(rx * 0.85)},${r1(hh * 0.92)} 0 0 ${sw} ${r1(u)},${r1(hh * 0.92)}`;
    ribsL += `M${r1(u - s * 2.1)},${r1(-hh * 0.88)}A${r1(rx * 0.85)},${r1(hh * 0.88)} 0 0 ${sw} ${r1(u - s * 2.1)},${r1(hh * 0.88)}`;
  }
  g += line(ribsD, "#1c202e", Math.max(1.2, inkW * 0.58), 0.78) + line(ribsL, "#dce3f2", Math.max(0.9, inkW * 0.4), 0.55);
  // Open elliptical mouth + crimped back edge
  g += `<ellipse cx="${r1(ex)}" cy="0" rx="${r1(rx)}" ry="${r1(hh)}" fill="#161926" stroke="${INK}" stroke-width="${r1(inkW)}"/>`;
  g += `<ellipse cx="${r1(ex - s * rx * 0.18)}" cy="0" rx="${r1(rx * 0.64)}" ry="${r1(hh * 0.74)}" fill="#0c0f18" stroke="#5b6376" stroke-width="${r1(Math.max(1, inkW * 0.45))}"/>`;
  g += line(body, INK, inkW);
  const attach = rotPt(cx + bx * 0.95, cy - hh * 0.2, cx, cy, deg);
  return { svg: `<g transform="translate(${r1(cx)},${r1(cy)}) rotate(${r1(deg)})">${g}</g>`, attach };
}

// Twine string computed directly from bumper anchor [ax, ay] to can rim [bx, by].
function twineString(ax, ay, bx, by, slack = 0.16, sway = 0, litCol = "#e3d1ae", w = 2.6) {
  const dx = bx - ax, dy = by - ay, dist = Math.hypot(dx, dy) || 1;
  const sag = dist * slack;
  const c1x = lerp(ax, bx, 0.32) + sway * 0.65;
  const c1y = lerp(ay, by, 0.36) + sag * 0.72;
  const c2x = lerp(ax, bx, 0.72) + sway;
  const c2y = lerp(ay, by, 0.76) + sag * 0.65;
  const d = `M${r1(ax)},${r1(ay)}C${r1(c1x)},${r1(c1y)} ${r1(c2x)},${r1(c2y)} ${r1(bx)},${r1(by)}`;
  return line(d, INK, w + 2.2, 0.88) + line(d, litCol, w, 0.94) + line(d, "#faf0d7", w * 0.45, 0.62);
}

// Layered stormy night sky (#17223f -> #2a3a63) with ragged torn clouds, zero IDs (cache-safe).
function nightSkyStatic(horizonY, seed = 1) {
  let out = `<rect x="-260" y="-260" width="1600" height="${r1(horizonY + 420)}" fill="#17223f"/>`;
  const bands = 9;
  for (let i = 0; i < bands; i++) {
    const u = i / (bands - 1), y = lerp(-180, horizonY + 40, u);
    const col = mix("#17223f", "#304473", u ** 0.88);
    out += `<rect x="-260" y="${r1(y)}" width="1600" height="${r1((horizonY + 280) / bands + 35)}" fill="${col}"/>`;
  }
  for (let i = 0; i < 18; i++) {
    const cx = lerp(-180, 1240, hash(i, seed + 1)), cy = lerp(-40, horizonY - 20, hash(i, seed + 2));
    const rw = 160 + 250 * hash(i, seed + 3), rh = 26 + 50 * hash(i, seed + 4);
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU, jit = 0.65 + 0.55 * hash(i * 13 + k, seed + 5);
      pts.push([cx + Math.cos(a) * rw * jit, cy + Math.sin(a) * rh * jit - Math.cos(a) * 16]);
    }
    const dark = i % 3 === 0, col = dark ? "#141f3b" : i % 3 === 1 ? "#3e558a" : "#283963";
    out += fill(curve(pts, true), col, dark ? 0.52 : 0.46);
  }
  return out;
}

// ============================================================================
// VIEW 1: "ditch" (shots 25, 26 — road-ruler.jpg / k8-road-v2.jpg)
// ============================================================================
const CACHE = { ditchKey: "", ditch: "", driveKey: "", drive: "" };

function buildDitchStatic() {
  let s = nightSkyStatic(350, 11);

  // Far hills behind the treeline (atmospheric slate-blue)
  const hill1 = [[-260, 290], [80, 255], [320, 232], [540, 208], [720, 252], [960, 195], [1340, 215], [1340, 460], [-260, 460]];
  s += fill(curve(hill1.slice(0, 7), false) + "L1340,460L-260,460Z", "#26365c");

  // Dark treeline y 200..330 (rising tall on right 780..1340 as in road-ruler.jpg)
  const treeTop = [];
  for (let x = -260; x <= 1340; x += 26) {
    const idx = Math.round((x + 260) / 26);
    const rightRise = sm(720, 960, x) * 95 + sm(980, 1200, x) * 20;
    const midDip = Math.sin(((x - 240) / 680) * Math.PI) * 28;
    const base = 265 - rightRise + midDip;
    const crown = base - 38 * hash(idx, 21) - 18 * Math.sin(x * 0.045);
    treeTop.push([x, crown]);
  }
  s += fill(curve(treeTop, false) + "L1340,470L-260,470Z", "#192440");
  s += line(curve(treeTop, false), "#43598c", 2.2, 0.35);
  // Secondary nearer dark tree ridge + mist band behind right fence
  const treeNear = [];
  for (let x = -260; x <= 1340; x += 24) {
    const idx = Math.round((x + 260) / 24);
    const rightRise = sm(760, 1020, x) * 60;
    const base = 315 - rightRise - 28 * hash(idx, 29) - 12 * Math.cos(x * 0.052);
    treeNear.push([x, base]);
  }
  s += fill(curve(treeNear, false) + "L1340,490L-260,490Z", "#11192e");
  s += fill("M520,305Q860,290 1340,240L1340,380Q900,385 520,395Z", "#314470", 0.34);
  // Subtle dark trunk & foliage texture strokes in the distant woods
  let woodMarks = "";
  for (let i = 0; i < 42; i++) {
    const x = lerp(-180, 1280, hash(i, 31)), y0 = lerp(225, 330, hash(i, 32));
    woodMarks += `M${r1(x)},${r1(y0)}L${r1(x + (hash(i, 33) - 0.5) * 14)},${r1(y0 + 55 + 45 * hash(i, 34))}`;
  }
  s += line(woodMarks, "#2d3f69", 2.4, 0.38);

  // Right sloped grassy/weedy hillside bank (brown & blue-black, NO green)
  const rightBank = "M360,365Q620,355 860,320L1340,260L1340,680Q980,530 700,450Q500,400 360,395Z";
  s += fill(rightBank, "#1b2133");

  // Wooden fence 760,350 to 1080,300 (extended from 700 to 1300)
  const fenceY = (x) => lerp(350, 300, (x - 760) / 320);
  const rail1 = `M690,${r1(fenceY(690) + 12)}Q890,${r1(fenceY(890) + 10)} 1300,${r1(fenceY(1300) + 10)}`;
  const rail2 = `M690,${r1(fenceY(690) + 36)}Q890,${r1(fenceY(890) + 34)} 1300,${r1(fenceY(1300) + 36)}`;
  s += line(rail1, INK, 11.5, 0.96) + line(rail1, "#2f3042", 6.5) + line(rail1, "#7086b5", 2.2, 0.65);
  s += line(rail2, INK, 10.5, 0.96) + line(rail2, "#292a3a", 5.8) + line(rail2, "#6276a3", 1.8, 0.55);
  for (let i = 0; i < 10; i++) {
    const px = 708 + i * 64 + (hash(i, 41) - 0.5) * 10, py = fenceY(px);
    const pw = lerp(9, 17, i / 9), ph = lerp(54, 88, i / 9), lean = (hash(i, 42) - 0.5) * 5;
    const pPoly = poly([[px - pw * 0.5 + lean, py - 4], [px + pw * 0.5 + lean, py - 2], [px + pw * 0.55, py + ph], [px - pw * 0.55, py + ph]]);
    s += blob(pPoly, "#242636", 2.5, INK);
    s += line(`M${r1(px - pw * 0.32 + lean)},${r1(py)}L${r1(px - pw * 0.32)},${r1(py + ph - 6)}`, "#788fba", 2.4, 0.62);
  }
  // Right-side brown & blue-black bushes along fence & road edge
  let rBushes = "", rBushRim = "";
  for (let i = 0; i < 56; i++) {
    const u = i / 55, x = lerp(540, 1310, u), y = lerp(388, 560, u ** 1.35) + (hash(i, 45) - 0.5) * 36;
    const h = 24 + 48 * hash(i, 46), lean = (hash(i, 47) - 0.5) * 26;
    rBushes += `M${r1(x)},${r1(y + 18)}Q${r1(x + lean * 0.5)},${r1(y - h * 0.5)} ${r1(x + lean)},${r1(y - h)}`;
    if (i % 3 === 0) rBushRim += `M${r1(x + 2)},${r1(y + 8)}Q${r1(x + lean * 0.5)},${r1(y - h * 0.5)} ${r1(x + lean)},${r1(y - h)}`;
  }
  s += line(rBushes, "#1a171c", 5.5, 0.94) + line(rBushRim, "#5e4a38", 2.4, 0.74);

  // Wet asphalt road (curving from behind car at y~400 to full width down to y=2160)
  const roadPath = "M310,395Q520,392 780,435Q1040,485 1340,655L1340,2180L-260,2180L-260,880Q-40,700 85,560Q180,460 310,395Z";
  s += fill(roadPath, "#141d33");
  // Wet sheen bands on asphalt: luminous cool slate-blue reflection along right curve & mid road
  s += fill("M345,405Q660,418 960,515Q1140,585 1340,720L1340,940Q1050,670 760,555Q510,470 330,455Z", "#263961", 0.68);
  s += fill("M410,416Q720,440 1050,565L1340,735L1340,795Q1010,590 710,485Q510,440 400,435Z", "#4c679c", 0.52);
  s += fill("M240,540Q560,520 960,640L1160,1580L-140,1580Z", "#1c2947", 0.42);
  // Subtle foreground wet puddle mirror zone (y >= 1640)
  s += fill("M-260,1640L1340,1640L1340,2180L-260,2180Z", "#0a1020", 0.72);
  // Rich wet asphalt specular streaks & ripple texture across entire road
  let roadGrain = "", roadLit = "";
  for (let i = 0; i < 86; i++) {
    const y = lerp(455, 1960, hash(i, 51)), x = lerp(-120, 1180, hash(i, 52)), l = 45 + 150 * hash(i, 53);
    const q = ripple(x, y, l, 1.4 + 1.8 * hash(i, 54));
    if (i % 3 === 0) roadLit += q; else roadGrain += q;
  }
  s += fill(roadGrain, "#2c3f68", 0.42) + fill(roadLit, "#4b6599", 0.28);

  // Left muddy ditch bank behind & beside car
  const leftBank = "M-260,360L255,445Q145,565 40,710Q-50,860 -150,1120L-260,1120Z";
  s += fill(leftBank, "#141824");

  // ---- WHITE 1950s CAR IN THE DITCH (exact ruler measurements) ----
  // Roof: 85,320 · 215,290 · 280,340 | Bonnet: 280,340 · 370,325 · 385,350 | Side to 60,500
  // Lamps: 223,417 & 350,362
  s += fill("M35,515Q170,545 365,435L395,392L190,468L45,495Z", "#060811", 0.86);
  // Rear & front wheel arches + dark tires
  s += blob("M108,492Q125,440 162,448Q182,456 176,506Q145,522 108,492Z", "#11131b", 3, INK);
  s += `<ellipse cx="144" cy="482" rx="18" ry="26" transform="rotate(-18 144 482)" fill="#1d212e" stroke="${INK}" stroke-width="2.2"/>`;
  s += `<ellipse cx="144" cy="482" rx="8" ry="12" transform="rotate(-18 144 482)" fill="#636d85"/>`;
  // Main car rounded 1950s body & side + nose
  const carBody = "M32,412L62,355Q74,330 85,320Q150,295 215,290Q242,294 280,340Q330,324 370,325Q384,332 385,350L382,384L358,404L218,468L182,480L172,444L122,456L105,502L60,500L28,478Z";
  s += blob(carBody, "#c6ccd8", 3.4, INK);
  // Shaded left side panel of car (weathered cool-slate)
  const carSideShade = poly([[32, 412], [192, 378], [202, 466], [182, 480], [172, 444], [122, 456], [105, 502], [60, 500], [28, 478]]);
  s += fill(carSideShade, "#9098aa", 0.85);
  s += fill(poly([[36, 448], [194, 412], [198, 462], [60, 500], [30, 475]]), "#5e667a", 0.65);
  // Bright curved bonnet top highlight & sculpted center ridge
  const bonnetTop = "M204,382L280,340Q330,324 370,325L374,342Q300,368 220,404Z";
  s += fill(bonnetTop, "#e3e7f0", 0.9);
  s += line("M242,358Q298,340 350,332", "#f6f8fd", 2.6, 0.78);
  s += line("M205,382Q288,354 368,334", "#667085", 2.2, 0.68);
  // Roof highlight
  s += fill(curve([[88, 324], [155, 300], [214, 294], [238, 305], [160, 315], [96, 336]], true), "#edf1f9", 0.78);
  // Rounded 1950s wraparound windshield (dark glass + interior mirror + rain sheen)
  const windsh = "M186,312Q206,302 224,302L268,338Q238,358 202,372Z";
  s += blob(windsh, "#162138", 2.8, INK);
  s += fill("M222,316L238,312L239,322L223,326Z", "#0a0e1a", 0.9); // rear-view mirror
  s += fill(poly([[198, 314], [218, 308], [236, 352], [210, 366]]), "#566e9e", 0.45);
  s += line("M212,366L242,334M236,356L258,332", "#9cb4de", 2, 0.56);
  // Side windows (front & rear separated by B-pillar)
  const winF = "M116,332Q148,318 176,313L186,368L122,392Z";
  const winR = "M68,352Q88,340 108,335L114,394L64,412Z";
  s += blob(winF, "#141c30", 2.5, INK) + blob(winR, "#12192b", 2.5, INK);
  s += line("M126,386L164,324M78,402L102,344", "#556d9c", 3.4, 0.42);
  // Door seams, chrome beltline trim & handle
  s += line("M42,432L194,394", "#eef3fc", 3.4, 0.88) + line("M42,436L194,398", INK, 1.8, 0.78);
  s += line("M114,394L118,468M188,376L196,464", INK, 2.2, 0.8);
  s += line("M132,404L148,400", "#f0f5ff", 3.2, 0.9);
  // Front face recess, crisp chrome grille & cross-mesh slats
  const grille = poly([[212, 416], [358, 352], [364, 384], [218, 448]]);
  s += blob(grille, "#141926", 3, INK);
  for (let i = 1; i <= 4; i++) {
    const u = i / 5, yL = lerp(416, 448, u), yR = lerp(352, 384, u);
    s += line(`M218,${r1(yL)}L358,${r1(yR)}`, "#b8c3d9", 2.2, 0.88);
  }
  for (let i = 1; i <= 9; i++) {
    const u = i / 10, x = lerp(234, 344, u), yT = lerp(406, 358, u);
    s += line(`M${r1(x)},${r1(yT)}L${r1(x + 4)},${r1(yT + 28)}`, "#6f7b94", 1.5, 0.72);
  }
  s += line(grille, "#dce4f2", 2, 0.75);
  // Chrome front bumper wrapping nose
  const bumper = poly([[186, 464], [376, 378], [386, 388], [378, 404], [206, 480], [184, 476]]);
  s += blob(bumper, "#aab4c8", 2.8, INK);
  s += line("M192,467L376,384", "#f5f8ff", 3.6, 0.92);
  s += line("M202,475L376,396", "#3d4456", 2.6, 0.78);
  // Chrome headlight housings at 223,417 & 350,362 (with inner twin lamp)
  s += `<ellipse cx="223" cy="417" rx="19" ry="22" transform="rotate(-14 223 417)" fill="#4d5569" stroke="${INK}" stroke-width="3"/>`;
  s += `<ellipse cx="350" cy="362" rx="17" ry="19" transform="rotate(-14 350 362)" fill="#4d5569" stroke="${INK}" stroke-width="3"/>`;
  s += `<ellipse cx="328" cy="371" rx="12" ry="14" transform="rotate(-14 328 371)" fill="#4d5569" stroke="${INK}" stroke-width="2.4"/>`;
  // Heavy weathered brown mud splatters on fenders, lower doors & wheel arch
  let mudD = "", mudL = "";
  for (let i = 0; i < 74; i++) {
    const x = lerp(34, 240, hash(i, 61)), y = lerp(416, 504, hash(i, 62)) - (x - 40) * 0.15;
    const r = 1.6 + 5.8 * hash(i, 63) ** 1.5;
    const q = `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(r * 2)},0a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(-r * 2)},0`;
    if (i % 3) mudD += q; else mudL += q;
  }
  s += fill(mudD, "#2b1d16", 0.88) + fill(mudL, "#634936", 0.82);
  s += swell([[62, 355], [85, 320], [155, 298], [215, 290], [248, 304], [280, 340], [370, 325], [385, 350]], 4.4, INK);

  // Foreground left ditch reeds, dry brown weeds & dark bushes overlapping lower tires (warm-lit tips near car)
  let lWeeds = "", lWeedsLit = "";
  for (let i = 0; i < 84; i++) {
    const u = i / 83, x = lerp(-120, 232, u), y = lerp(590, 480, u) + (hash(i, 66) - 0.5) * 105;
    const h = 32 + 68 * hash(i, 67), lean = (hash(i, 68) - 0.42) * 40;
    const d = `M${r1(x)},${r1(y + 18)}Q${r1(x + lean * 0.4)},${r1(y - h * 0.5)} ${r1(x + lean)},${r1(y - h)}`;
    if (i % 3 === 0) lWeedsLit += d; else lWeeds += d;
  }
  s += line(lWeeds, "#171822", 4.2, 0.94) + line(lWeedsLit, "#785f44", 2.4, 0.82);

  // ---- OVERHANGING LEFT TREE (trunk 0..60, rich gnarled branches, dark brown & blue-black leaves) ----
  const trunk = "M-95,580Q-30,410 12,265Q42,160 115,75Q195,-15 310,-120L410,-120Q260,-5 170,88Q85,175 62,285Q48,390 42,560L-95,580Z";
  s += blob(trunk, "#0a0e1a", 3.5, INK);
  s += line("M48,260Q78,165 162,82M24,340Q36,245 78,155M6,435Q20,340 42,260", "#33456e", 2.8, 0.62);
  const branches = [
    [[90, 125], [220, 72], [380, 48], [550, 26], [715, -26]],
    [[64, 185], [185, 138], [325, 118], [460, 108], [605, 82]],
    [[48, 255], [125, 222], [195, 198], [262, 174]],
    [[345, 55], [425, 92], [492, 136], [555, 178]],
    [[235, 126], [305, 152], [382, 182]],
    [[480, 40], [555, 72], [640, 106]],
    [[165, 98], [235, 38], [315, 12]],
    [[410, 52], [472, 18], [535, -18]],
  ];
  const widths = [34, 24, 15, 12, 10, 11, 13, 10];
  branches.forEach((pts, bi) => {
    s += swell(pts, widths[bi], "#090d18", 1, 0.95, 0.14);
    s += line(curve(pts, false), "#31436b", Math.max(1.4, widths[bi] * 0.13), 0.42);
  });
  let leafDark = "", leafBrown = "";
  const leafZones = [
    [165, 158], [240, 122], [315, 112], [390, 135], [455, 100], [525, 140],
    [595, 86], [485, 55], [365, 66], [285, 40], [650, 32], [198, 205],
    [350, 178], [555, 172], [635, 104], [125, 210],
  ];
  leafZones.forEach(([zx, zy], zi) => {
    for (let k = 0; k < 14; k++) {
      const lx = zx + (hash(zi * 19 + k, 71) - 0.5) * 96;
      const ly = zy + (hash(zi * 19 + k, 72) - 0.5) * 62;
      const ang = hash(zi * 19 + k, 73) * TAU, r = 7.5 + 11 * hash(zi * 19 + k, 74);
      const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r, px = -dy * 0.45, py = dx * 0.45;
      const lf = `M${r1(lx - dx)},${r1(ly - dy)}Q${r1(lx + px)},${r1(ly + py)} ${r1(lx + dx)},${r1(ly + dy)}Q${r1(lx - px)},${r1(ly - py)} ${r1(lx - dx)},${r1(ly - dy)}Z`;
      if (k % 3 === 0) leafBrown += lf; else leafDark += lf;
    }
  });
  s += fill(leafDark, "#0b101d", 0.96) + fill(leafBrown, "#422f26", 0.92);
  return s;
}

function renderDitch({ t, stop, skip }) {
  const key = `${GR.M.nightSky}|${GR.M.asphaltD}|${GR.M.car}`;
  if (CACHE.ditchKey !== key) { CACHE.ditch = buildDitchStatic(); CACHE.ditchKey = key; }

  // Lamp flicker (stays alive even with stop: true)
  const flk = 1 + 0.045 * Math.sin(t * 17.3) + 0.025 * Math.sin(t * 31.7);
  const lampL = [223, 417], lampR = [350, 362], bumper = [248, 448];

  // Warm broken reflections on wet asphalt: soft golden underglow + tapered shimmering ripples
  // Columns: x 250 (drifting along left road), x 370 under right lamp, and x 530 & x 760 far in front
  const gRef = GR.uid("rd"), gPud = GR.uid("rd");
  const refGlow =
    `<linearGradient id="${gRef}" gradientUnits="userSpaceOnUse" x1="250" y1="455" x2="90" y2="1680"><stop offset="0" stop-color="#ffe49e" stop-opacity="${r1(0.42 * flk)}"/><stop offset=".5" stop-color="#d49c4e" stop-opacity="${r1(0.24 * flk)}"/><stop offset="1" stop-color="#8a602e" stop-opacity=".08"/></linearGradient>` +
    `<linearGradient id="${gPud}" gradientUnits="userSpaceOnUse" x1="0" y1="1640" x2="0" y2="1960"><stop offset="0" stop-color="#ffe196" stop-opacity="${r1(0.26 * flk)}"/><stop offset=".6" stop-color="#c99144" stop-opacity="${r1(0.22 * flk)}"/><stop offset="1" stop-color="#7a5324" stop-opacity="0"/></linearGradient>` +
    fill("M215,465L310,465Q220,980 145,1680L20,1680Q115,980 215,465Z", `url(#${gRef})`) +
    fill("M325,435L410,435L355,890L245,890Z", `url(#${gRef})`, 0.78) +
    fill("M485,1645L580,1645L600,1965L465,1965Z", `url(#${gPud})`) +
    fill("M715,1645L810,1645L830,1965L695,1965Z", `url(#${gPud})`);

  let refAmber = "", refWarm = "", refHot = "";
  const addRip = (x, y, len, h, tier, phase) => {
    const shim = Math.sin(t * 3.6 + phase) * 5, l = len * (0.8 + 0.25 * Math.sin(t * 5.0 + phase * 1.6));
    const q = ripple(x + shim, y, l, h);
    if (tier === 2) refHot += q; else if (tier === 1) refWarm += q; else refAmber += q;
  };
  for (let i = 0; i < 84; i++) {
    const u = i / 83, y = lerp(468, 1675, u ** 1.12);
    const cx = lerp(250, 76, u ** 0.85) + (hash(i, 81) - 0.5) * lerp(40, 82, u);
    const len = lerp(26, 92, hash(i, 82)) * (0.7 + 0.45 * (1 - u * 0.25));
    addRip(cx, y, len, lerp(1.6, 4.2, hash(i, 83)), i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0, i * 1.3);
  }
  for (let i = 0; i < 46; i++) {
    const u = i / 45, y = lerp(438, 895, u ** 1.08);
    const cx = lerp(370, 295, u) + (hash(i, 85) - 0.5) * lerp(36, 72, u);
    const len = lerp(24, 84, hash(i, 86)) * (1 - 0.3 * u);
    addRip(cx, y, len, lerp(1.6, 4.0, hash(i, 87)), i % 3 === 0 ? 2 : i % 2 === 0 ? 1 : 0, i * 1.9 + 5);
  }
  for (const [colIdx, baseX] of [[0, 530], [1, 760]]) {
    for (let i = 0; i < 36; i++) {
      const u = i / 35, y = lerp(1645, 1965, u);
      const cx = baseX + (hash(i + colIdx * 40, 91) - 0.5) * 78;
      const len = 28 + 86 * hash(i + colIdx * 40, 92);
      addRip(cx, y, len, lerp(1.6, 4.2, hash(i + colIdx * 40, 93)), i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0, i * 1.7 + colIdx * 9);
    }
  }
  const refSvg = refGlow + fill(refAmber, "#b88440", 0.58 * flk) + fill(refWarm, "#ffe39b", 0.72 * flk) + fill(refHot, "#fff8de", 0.88 * flk);

  // Four tin cans on strings: 95,630 · 95,690 · 285,585 · 335,563
  // With stop: true, the nearest can (95,690) STILL ROLLS; others stay still.
  const roll = Math.sin(t * 2.75) * 34 + Math.sin(t * 1.37) * 8;
  const rollAng = -10 + Math.sin(t * 2.75) * 16;
  const quiver = stop ? 0 : Math.sin(t * 7.2) * 2.2;
  const canSpecs = [
    { x: 335 + quiver * 0.4, y: 563, w: 50, h: 28, ang: 10, openLeft: false, slack: 0.14, sway: 12 },
    { x: 285 - quiver * 0.5, y: 585, w: 62, h: 34, ang: 14, openLeft: false, slack: 0.14, sway: -10 },
    { x: 95 + quiver * 0.7, y: 630, w: 68, h: 37, ang: -8, openLeft: true, slack: 0.16, sway: -14 },
    { x: 95 + roll, y: 690 + Math.sin(t * 2.75 + 0.5) * 6, w: 80, h: 44, ang: rollAng, openLeft: true, slack: 0.18, sway: 18 },
  ];
  let cansSvg = "", stringsSvg = "";
  const canPos = [];
  for (const [ci, c] of canSpecs.entries()) {
    cansSvg += `<ellipse cx="${r1(c.x + 3)}" cy="${r1(c.y + c.h * 0.48)}" rx="${r1(c.w * 0.54)}" ry="${r1(c.h * 0.22)}" fill="#060912" opacity=".78"/>`;
    const built = tinCan(c.x, c.y, c.w, c.h, c.ang, c.openLeft, "#ffe9b0", ci < 2 ? 0.48 : 0.34, 2.3);
    stringsSvg += twineString(bumper[0] + (ci - 1.5) * 4, bumper[1] + (ci % 2) * 3, built.attach[0], built.attach[1], c.slack, c.sway, "#e4d2ad", 2.4);
    cansSvg += built.svg;
    canPos.push([r1(c.x), r1(c.y)]);
  }

  // Lamp lens cores (warm #ffe9b0, crisp inside chrome bezels)
  const gL = GR.uid("rd"), gR = GR.uid("rd");
  const lampCores =
    `<radialGradient id="${gL}"><stop offset="0" stop-color="#fffef5"/><stop offset=".45" stop-color="#ffe9b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffb854" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="${gR}"><stop offset="0" stop-color="#fffef5"/><stop offset=".45" stop-color="#ffe9b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffb854" stop-opacity="0"/></radialGradient>` +
    `<ellipse cx="223" cy="417" rx="14" ry="17" transform="rotate(-14 223 417)" fill="#ffe9b0" opacity="${r1(clamp(0.95 * flk, 0, 1))}"/>` +
    `<ellipse cx="223" cy="417" rx="8" ry="10" transform="rotate(-14 223 417)" fill="#fffef4"/>` +
    `<ellipse cx="350" cy="362" rx="13" ry="15" transform="rotate(-14 350 362)" fill="#ffe9b0" opacity="${r1(clamp(0.96 * flk, 0, 1))}"/>` +
    `<ellipse cx="350" cy="362" rx="7.5" ry="9" transform="rotate(-14 350 362)" fill="#fffef4"/>` +
    `<ellipse cx="328" cy="371" rx="9" ry="11" transform="rotate(-14 328 371)" fill="#ffe9b0" opacity="${r1(clamp(0.9 * flk, 0, 1))}"/>`;

  // Scene for weather & water (ALWAYS pass dark, light, mid, lamps)
  const sceneObj = mkScene([
    { x: 223, y: 417, r: 165, col: "#ffe9b0" },
    { x: 350, y: 362, r: 220, col: "#ffe9b0" },
    { x: 545, y: 415, r: 255, col: "#ffe9b0" },
  ]);

  const backSplashes = splashes(t, { ground: [470, 1730], power: 0.85, hits: 62, seed: 7, scene: sceneObj });
  const backRain = rain(t, { layer: "back", power: 1.0, wind: -0.40, len: 1.32, dens: 2.1, seed: 11, scene: sceneObj, skip });
  const frontRain = rain(t, { layer: "front", power: 0.92, wind: -0.40, len: 1.25, dens: 0.55, seed: 19, scene: sceneObj, skip });

  // Big crisp foreground water rings from y 1720 (plus rolling-can ripple)
  const puddleRings = rings(t, [
    { x: 135, y: 1855, t0: -0.4, k: 165, n: 3, every: 2.0, life: 1.8, sq: 0.26 },
    { x: 52, y: 1752, t0: -1.1, k: 102, n: 2, every: 1.8, life: 1.6, sq: 0.26 },
    { x: 325, y: 1792, t0: -0.8, k: 122, n: 3, every: 1.7, life: 1.5, sq: 0.27 },
    { x: 372, y: 1895, t0: -1.5, k: 155, n: 3, every: 2.2, life: 1.9, sq: 0.25 },
    { x: 602, y: 1758, t0: -0.2, k: 114, n: 3, every: 1.65, life: 1.5, sq: 0.27 },
    { x: 830, y: 1742, t0: -0.9, k: 118, n: 3, every: 1.9, life: 1.7, sq: 0.26 },
    { x: 965, y: 1812, t0: -1.3, k: 156, n: 3, every: 2.1, life: 1.8, sq: 0.25 },
    { x: 882, y: 1878, t0: -0.6, k: 130, n: 3, every: 1.8, life: 1.6, sq: 0.26 },
    { x: 525, y: 1898, t0: -1.0, k: 136, n: 3, every: 1.9, life: 1.7, sq: 0.26 },
    { x: canPos[3][0], y: canPos[3][1] + 20, t0: -0.3, k: 56, n: 2, every: 1.0, life: 0.9, sq: 0.28 },
  ], { scene: sceneObj, cols: { pale: "#d8e7ff", lit: "#84a0d2" } });

  // Headlight cone to the right (380,345 to 720,430) — smooth gradient fading to 0 before tip, crisp internal rays
  const gCone = GR.uid("rd"), gRay = GR.uid("rd");
  const coneG =
    `<linearGradient id="${gCone}" gradientUnits="userSpaceOnUse" x1="350" y1="362" x2="725" y2="480">` +
    `<stop offset="0" stop-color="#fff5d2" stop-opacity="${r1(0.58 * flk)}"/><stop offset=".42" stop-color="#ffe9b0" stop-opacity="${r1(0.28 * flk)}"/><stop offset=".85" stop-color="#ffd580" stop-opacity="${r1(0.06 * flk)}"/><stop offset="1" stop-color="#ffd580" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${gRay}" gradientUnits="userSpaceOnUse" x1="355" y1="360" x2="695" y2="460"><stop offset="0" stop-color="#fff8de" stop-opacity="${r1(0.24 * flk)}"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>`;
  const light =
    coneG +
    `<path d="M352,344L775,428L715,575L336,386Z" fill="url(#${gCone})"/>` +
    `<path d="M358,348L725,432L685,482L350,372Z" fill="url(#${gRay})"/>` +
    line("M362,354L690,435M358,364L662,476M350,372L595,502M365,347L708,416", `url(#${gRay})`, 4.2, 0.85) +
    `<circle cx="223" cy="417" r="${r1(48 * flk)}" fill="url(#${gL})" opacity=".62"/>` +
    `<circle cx="350" cy="362" r="${r1(56 * flk)}" fill="url(#${gR})" opacity=".66"/>`;

  return {
    back: CACHE.ditch + refSvg + stringsSvg + cansSvg + lampCores + backSplashes + backRain,
    mid: "",
    front: puddleRings + frontRain,
    light,
    at: {
      roadY: 1700, puddleY: 1720, jackAt: [260, 1700], nellAt: [680, 1700],
      carLamps: [lampL, lampR], bumper, cans: canPos, horizon: 330,
    },
  };
}

// ============================================================================
// VIEW 2: "drive" (shot 24 A & 24 B with skid 0..1)
// ============================================================================
function buildDriveStatic() {
  let s = nightSkyStatic(610, 41);
  // Distant hills dipping toward vanishing point 540,600
  const hills = [[-260, 460], [60, 495], [320, 560], [540, 588], [760, 558], [1020, 490], [1340, 450]];
  s += fill(curve(hills, false) + "L1340,720L-260,720Z", "#151f38");
  // Dark flanking forest silhouettes on left & right of vanishing point
  const lTree = [], rTree = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, x = lerp(-260, 520, u);
    const y = lerp(240, 590, u ** 1.15) - 36 * hash(i, 101) - 18 * Math.sin(u * 14);
    lTree.push([x, y]);
  }
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, x = lerp(560, 1340, u);
    const y = lerp(590, 230, u ** 0.88) - 36 * hash(i, 105) - 18 * Math.cos(u * 13);
    rTree.push([x, y]);
  }
  s += fill(curve(lTree, false) + "L520,660L-260,660Z", "#0b101f");
  s += fill(curve(rTree, false) + "L1340,660L560,660Z", "#0b101f");
  // Dark earthy shoulders / ditch verges (brown & blue-black, NO green)
  s += fill("M-260,600L1340,600L1340,2180L-260,2180Z", "#111521");
  // Wet asphalt perspective cone to vanishing point 540,600
  s += fill("M540,600L1640,2180L-560,2180Z", "#0c1120");
  // Subtle wet slate sky-sheen down middle & shoulders
  s += fill("M540,600L1160,2180L-80,2180Z", "#151f36", 0.55);
  s += fill("M540,600L820,2180L260,2180Z", "#1b2846", 0.36);
  // Road curb edges
  s += line("M540,600L-520,2180M540,600L1600,2180", "#304166", 3.5, 0.45);
  return s;
}

// Hand-painted brush lettering "JUST MARRIED" on cardboard sign
const SIGN_JUST = "M-50-24L-34-24M-41-24L-42-8Q-43-3-50-5M-22-24L-21-9Q-18-3-10-5L-7-24M12-22Q4-26 2-19Q2-14 10-12Q16-9 12-5Q4-2-1-6M24-24L44-25M34-24L33-4";
const SIGN_MARRIED = "M-74 28L-71 7L-62 20L-54 7L-52 28M-44 28L-36 7L-28 28M-41 20L-31 19M-20 28L-19 7L-8 8Q-4 13-11 17L-19 17M-12 17L-4 28M4 28L5 7L16 8Q20 13 13 17L5 17M12 17L20 28M29 8L30 28M52 8L40 8L39 28L52 27M40 17L49 17M60 28L61 8Q74 8 74 18Q73 28 60 28";

// 1950s white car from behind: x 330..750, y 620..1010 (centered at 540, 825)
function rearCarSvg(dist, flk, skidU) {
  let c = "";
  // Ground shadow under chassis
  c += `<ellipse cx="540" cy="1008" rx="205" ry="26" fill="#04060d" opacity=".88"/>`;
  // Rear rubber tires
  c += blob("M362,932L428,932L424,1010Q395,1018 366,1008Z", "#11131b", 3, INK);
  c += blob("M652,932L718,932L714,1008Q685,1018 656,1010Z", "#11131b", 3, INK);
  c += line("M378,944L378,1002M408,944L408,1002M670,944L670,1002M700,944L700,1002", "#272c3c", 3, 0.7);
  // Main rounded 1950s body silhouette (330..750, 620..960)
  const body = "M405,642Q470,618 540,618Q610,618 675,642L708,742Q748,758 748,830L744,938Q640,956 540,956Q440,956 336,938L332,830Q332,758 372,742Z";
  c += blob(body, "#c2c9d8", 3.8, INK);
  // Shaded side flanks & curved roof top highlight
  c += fill("M336,830Q336,764 374,748L396,746L392,938L338,932Z", "#828b9f", 0.85);
  c += fill("M744,830Q744,764 706,748L684,746L688,938L742,932Z", "#7d869a", 0.85);
  c += fill("M420,636Q540,620 660,636L652,650Q540,636 428,650Z", "#edf2fb", 0.82);
  // Sculpted rounded boot lid + highlight crown + chrome latch
  const boot = "M404,748Q540,738 676,748L684,904Q540,916 396,904Z";
  c += fill(boot, "#d6dce8", 0.85) + line(boot, INK, 2.5, 0.82);
  c += fill("M418,754Q540,746 662,754L656,772Q540,765 424,772Z", "#f2f6ff", 0.72);
  c += blob("M494,868L586,868L582,906L498,906Z", "#3e4659", 2.2, INK); // license recess
  c += line("M522,860L558,860", "#eef3fc", 4.5, 0.9); // chrome boot handle
  // Small rear window with two dark heads side by side (one with a veil), NO faces
  const win = "M432,652Q540,640 648,652L662,732Q540,740 418,732Z";
  c += blob(win, "#121a2e", 3, INK);
  // Two dark silhouettes inside rear window (left: Jack, right: Nell with veil — NO faces)
  const jackSil = "M452,732Q456,706 472,700Q466,684 474,672Q486,662 500,670Q510,680 505,698Q520,706 524,732Z";
  const nellSil = "M556,732Q560,708 574,702Q568,686 576,674Q588,666 600,674Q608,686 604,702Q618,708 622,732Z";
  const veilSil = "M580,666Q618,664 634,696Q644,716 650,732L610,732Q610,702 595,678Z";
  c += fill(jackSil, "#060810", 0.98) + fill(nellSil, "#060810", 0.98);
  c += fill(veilSil, "#dce4f7", 0.56) + line("M584,668Q622,672 642,728M598,682Q622,698 630,730", "#f2f6ff", 2.2, 0.65);
  c += line("M448,728L495,654M522,730L562,650M600,726L635,658", "#5870a3", 3.4, 0.32);
  c += line(win, "#a9b5cc", 2.4, 0.78);
  // Classic 1950s chrome fender eyebrows & exhaust tip
  c += line("M342,786Q368,780 398,792M738,786Q712,780 682,792", "#eef3fc", 3.4, 0.84);
  c += `<ellipse cx="424" cy="962" rx="11" ry="8" fill="#232838" stroke="${INK}" stroke-width="2.2"/>`;
  // Mud splatters on lower rear quarters & bumper
  let mud = "";
  for (let i = 0; i < 48; i++) {
    const side = i < 24 ? 0 : 1;
    const x = side ? lerp(665, 744, hash(i, 111)) : lerp(336, 415, hash(i, 111));
    const y = lerp(878, 954, hash(i, 112)), r = 1.8 + 4.8 * hash(i, 113) ** 1.5;
    mud += `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(r * 2)},0a${r1(r)},${r1(r * 0.75)} 0 1 0 ${r1(-r * 2)},0`;
  }
  c += fill(mud, "#2e2018", 0.86);
  // Wide curved 1950s chrome rear bumper (330..750, 906..956)
  const bmp = "M330,916Q540,934 750,916L748,948Q540,966 332,948Z";
  c += blob(bmp, "#9aa4b8", 3, INK);
  c += line("M336,924Q540,941 744,924", "#f4f8ff", 4.4, 0.92);
  c += line("M338,942Q540,958 742,942", "#3a4154", 3.5, 0.78);
  c += blob("M452,912L470,912L472,958L450,958Z", "#c6d0e3", 2.4, INK);
  c += blob("M610,912L628,912L630,958L608,958Z", "#c6d0e3", 2.4, INK);
  // Two round glowing red tail lamps (#ff3b30) at 376,846 & 704,846
  for (const lx of [376, 704]) {
    c += `<circle cx="${lx}" cy="846" r="25" fill="#464d60" stroke="${INK}" stroke-width="3"/>`;
    c += `<circle cx="${lx}" cy="846" r="20" fill="#ff3b30" opacity="${r1(clamp(0.96 * flk, 0, 1))}"/>`;
    c += `<circle cx="${lx}" cy="846" r="10.5" fill="#ffa394" opacity="${r1(clamp(0.92 * flk, 0, 1))}"/>`;
    c += `<circle cx="${lx - 4}" cy="841" r="4" fill="#fff4f0"/>`;
  }
  // Cardboard sign "JUST MARRIED" (unobstructed, slightly below ribbon bow, crisp hand-painted brush lettering)
  const signG =
    blob("M-94,-38L96,-35L93,39L-97,36Z", "#b09068", 2.8, INK) +
    fill("M-94,-38L96,-35L95,-20L-95,-24Z", "#c9aa80", 0.58) +
    fill("M-96,20L93,24L93,39L-97,36Z", "#785d3f", 0.55) +
    line("M-86,-30L-74,-34M78,-32L90,-26M-88,28L-76,34M76,34L88,28", "#dcd2bc", 4, 0.72) +
    line(SIGN_JUST, "#241311", 4.6, 0.96) + line(SIGN_MARRIED, "#241311", 4.3, 0.96) +
    line(SIGN_JUST, "#6e1f1a", 1.9, 0.58) + line(SIGN_MARRIED, "#6e1f1a", 1.7, 0.58);
  c += `<g transform="translate(540,832) rotate(-1.8)">${signG}</g>`;
  // Fluttering white satin ribbon bow ABOVE sign (540, 756) — tails stream outward left/right, NEVER over lettering!
  const w1 = Math.sin(dist * 18) * 14 + skidU * 26, w2 = Math.cos(dist * 21 + 1) * 16 + skidU * 34;
  const tailL = `M532,758Q${r1(486 + w1 * 0.4)},${r1(754 + w1 * 0.35)} ${r1(438 + w1)},${r1(774 + w1 * 0.45)}Q${r1(448 + w1)},${r1(784 + w1 * 0.45)} ${r1(456 + w1 * 0.7)},${r1(776 + w1 * 0.35)}Q${r1(494 + w1 * 0.3)},${r1(764 + w1 * 0.25)} 538,763Z`;
  const tailR = `M548,758Q${r1(594 + w2 * 0.4)},${r1(754 + w2 * 0.35)} ${r1(642 + w2)},${r1(774 + w2 * 0.45)}Q${r1(632 + w2)},${r1(784 + w2 * 0.45)} ${r1(624 + w2 * 0.7)},${r1(776 + w2 * 0.35)}Q${r1(586 + w2 * 0.3)},${r1(764 + w2 * 0.25)} 542,763Z`;
  c += blob(tailL, "#e8edf7", 2.2, INK) + blob(tailR, "#e0e6f2", 2.2, INK);
  c += blob(`M540,756C504,734 ${r1(486 + w1 * 0.16)},768 536,764Z`, "#f7f9ff", 2.2, INK);
  c += blob(`M540,756C576,734 ${r1(594 + w2 * 0.16)},768 544,764Z`, "#edf1fa", 2.2, INK);
  c += `<ellipse cx="540" cy="758" rx="9" ry="7" fill="#ffffff" stroke="${INK}" stroke-width="2.2"/>`;
  return c;
}

function renderDrive({ t, speed, skid, skip }) {
  const key = `${GR.M.nightSky}|${GR.M.asphaltD}|${GR.M.car}`;
  if (CACHE.driveKey !== key) { CACHE.drive = buildDriveStatic(); CACHE.driveKey = key; }

  const v = clamp(speed, 0, 3), u = clamp(skid, 0, 1), dist = t * Math.max(0.15, v);
  const flk = 1 + 0.04 * Math.sin(t * 19.1) + 0.02 * Math.sin(t * 33.4);

  // Rushing perspective roadside fence posts (right), dark bushes (left), & wet road dashes + ripples
  let scrollRoad = "", scrollEdge = "", scrollRim = "";
  for (let i = 0; i < 12; i++) {
    const p = ((i / 12 + dist * 0.95) % 1 + 1) % 1, z = p ** 2.35;
    const y0 = lerp(612, 2060, z), y1 = lerp(612, 2060, Math.min(1, (p + 0.055) ** 2.35));
    const hw = lerp(2.5, 22, z);
    scrollRoad += `M${r1(540 - hw)},${r1(y0)}L${r1(540 + hw)},${r1(y0)}L${r1(540 + hw * 1.18)},${r1(y1)}L${r1(540 - hw * 1.18)},${r1(y1)}Z`;
  }
  for (let i = 0; i < 10; i++) {
    const p = ((i / 10 + dist * 0.65) % 1 + 1) % 1, z = p ** 2.2;
    const y = lerp(608, 1780, z), spread = lerp(38, 940, z), h = lerp(18, 220, z), w = lerp(3, 24, z);
    // Right fence post with moonlight rim + left organic dark bush/tree mass
    const rx = 540 + spread * 0.92, lx = 540 - spread * 0.96;
    scrollEdge += `M${r1(rx)},${r1(y)}L${r1(rx + w)},${r1(y)}L${r1(rx + w * 0.9)},${r1(y - h)}L${r1(rx - w * 0.1)},${r1(y - h)}Z`;
    scrollRim += `M${r1(rx)},${r1(y)}L${r1(rx - w * 0.1)},${r1(y - h)}`;
    scrollEdge += `M${r1(lx + w * 2)},${r1(y + h * 0.1)}Q${r1(lx - w * 2.5)},${r1(y - h * 0.9)} ${r1(lx - w * 5)},${r1(y - h * 0.3)}Q${r1(lx - w * 7)},${r1(y + h * 0.2)} ${r1(lx + w * 2)},${r1(y + h * 0.1)}Z`;
  }
  let movingRoad = fill(scrollRoad, "#4a6191", 0.36) + fill(scrollEdge, "#101626", 0.92) + line(scrollRim, "#566e9c", 2.6, 0.55);

  // Car transform: bounce + skid slide cleanly off left edge & 35 deg turn before whiteout
  const carCx = 540, carCy = 825;
  const bounceY = (5.2 * Math.sin(dist * 15.2) + 2.6 * Math.sin(dist * 24.7)) * (1 - 0.5 * u);
  const carTx = -740 * sm(0.04, 0.88, u), carTy = bounceY + 56 * Math.sin(u * Math.PI);
  const carRot = 0.8 * Math.sin(dist * 8.3) - 35 * sm(0.04, 0.78, u);
  const xform = (x, y) => {
    const p = rotPt(x, y, carCx, carCy, carRot);
    return [p[0] + carTx, p[1] + carTy];
  };

  // Curved dark wet tire skid marks + hydroplane spray when skidding
  let skidSpray = "";
  if (u > 0.04) {
    const tl = xform(395, 1005), tr = xform(685, 1005), skA = sm(0.04, 0.28, u);
    movingRoad += line(`M395,1010Q${r1(lerp(395, tl[0], 0.5) + 45)},1055 ${r1(tl[0])},${r1(tl[1])}`, "#05070e", 26, 0.7 * skA);
    movingRoad += line(`M685,1010Q${r1(lerp(685, tr[0], 0.5) + 45)},1055 ${r1(tr[0])},${r1(tr[1])}`, "#05070e", 26, 0.7 * skA);
    for (const tp of [tl, tr]) {
      skidSpray += fill(`M${r1(tp[0])},${r1(tp[1])}Q${r1(tp[0] + 65)},${r1(tp[1] - 48)} ${r1(tp[0] + 130)},${r1(tp[1] - 20)}Q${r1(tp[0] + 55)},${r1(tp[1] + 22)} ${r1(tp[0])},${r1(tp[1])}Z`, "#d8e6ff", 0.42 * skA);
    }
  }

  // Two long red taillight reflections: soft vertical crimson glow + tapered shimmering water ripples
  const tailL = xform(376, 846), tailR = xform(704, 846), gRefR = GR.uid("rd");
  const redGlow =
    `<linearGradient id="${gRefR}" gradientUnits="userSpaceOnUse" x1="0" y1="960" x2="0" y2="2020">` +
    `<stop offset="0" stop-color="#ff3b30" stop-opacity="${r1(0.45 * flk)}"/><stop offset=".55" stop-color="#c41e1c" stop-opacity="${r1(0.28 * flk)}"/><stop offset="1" stop-color="#6e0e14" stop-opacity=".06"/></linearGradient>` +
    fill(`M${r1(tailL[0] - 28)},${r1(Math.max(955, tailL[1] + 115))}L${r1(tailL[0] + 34)},${r1(Math.max(955, tailL[1] + 115))}L${r1(tailL[0] - 50)},2040L${r1(tailL[0] - 230)},2040Z`, `url(#${gRefR})`) +
    fill(`M${r1(tailR[0] - 34)},${r1(Math.max(955, tailR[1] + 115))}L${r1(tailR[0] + 28)},${r1(Math.max(955, tailR[1] + 115))}L${r1(tailR[0] + 230)},2040L${r1(tailR[0] + 50)},2040Z`, `url(#${gRefR})`);
  let redDeep = "", redBright = "", redHot = "";
  for (const [ti, tp] of [[0, tailL], [1, tailR]]) {
    for (let i = 0; i < 64; i++) {
      const p = ((i / 64 + dist * 0.9) % 1 + 1) % 1, z = p ** 1.6;
      const y = lerp(Math.max(955, tp[1] + 125), 2040, z);
      const flare = (ti ? 1 : -1) * lerp(0, 145, z);
      const cx = tp[0] + flare + (hash(i + ti * 70, 121) - 0.5) * lerp(34, 118, z);
      const len = lerp(28, 155, z) * (0.65 + 0.5 * hash(i + ti * 70, 122));
      const h = lerp(1.6, 5.2, z);
      const q = ripple(cx, y, len, h);
      if (i % 5 === 0) redHot += q; else if (i % 2 === 0) redBright += q; else redDeep += q;
    }
  }
  const redRef = redGlow + fill(redDeep, "#8c1518", 0.62) + fill(redBright, "#ff3b30", 0.74 * flk) + fill(redHot, "#ffaa96", 0.84 * flk);

  // Car SVG wrapped in live transform
  const carSvg = `<g transform="translate(${r1(carTx)},${r1(carTy)}) rotate(${r1(carRot)} ${carCx} ${carCy})">${rearCarSvg(dist, flk, u)}</g>`;

  // Six tin cans on strings jumping towards camera (near ones ~150 px wide), flying up on skid
  const CAN_CFG = [
    { bx: 405, x0: 295, y0: 1145, w: 78, h: 46, freq: 3.6, ph: 0.2, jump: 76, flyX: 95, flyY: -240, ol: true },
    { bx: 675, x0: 785, y0: 1185, w: 88, h: 52, freq: 4.1, ph: 1.7, jump: 84, flyX: 165, flyY: -290, ol: false },
    { bx: 455, x0: 385, y0: 1365, w: 112, h: 64, freq: 3.1, ph: 2.9, jump: 102, flyX: 130, flyY: -365, ol: true },
    { bx: 625, x0: 705, y0: 1445, w: 124, h: 70, freq: 3.8, ph: 0.9, jump: 112, flyX: 215, flyY: -420, ol: false },
    { bx: 505, x0: 295, y0: 1645, w: 150, h: 82, freq: 2.7, ph: 4.1, jump: 136, flyX: 160, flyY: -510, ol: true },
    { bx: 575, x0: 735, y0: 1735, w: 158, h: 86, freq: 3.3, ph: 2.2, jump: 144, flyX: 255, flyY: -560, ol: false },
  ];
  let stringsSvg = "", cansSvg = "", sparksSvg = "";
  const canPos = [], hitRings = [];
  const flyK = sm(0.08, 0.82, u);
  for (const [ci, cfg] of CAN_CFG.entries()) {
    const anch = xform(cfg.bx, 944);
    const beat = dist * cfg.freq * Math.PI + cfg.ph;
    const bounce = Math.pow(Math.abs(Math.sin(beat)), 0.76);
    const hJump = bounce * cfg.jump * (1 - flyK * 0.4);
    const cx = cfg.x0 + Math.sin(dist * (2.1 + ci * 0.4) + cfg.ph) * 28 + carTx * 0.62 + cfg.flyX * flyK;
    const groundY = cfg.y0 + Math.cos(dist * 1.9 + cfg.ph) * 14;
    const cy = groundY - hJump + cfg.flyY * flyK;
    const ang = Math.sin(beat * 0.5) * 24 + (ci % 2 ? 1 : -1) * flyK * (110 + ci * 24);

    const shA = clamp(0.75 * (1 - (hJump + Math.abs(cfg.flyY) * flyK) / 260), 0.08, 0.75);
    cansSvg += `<ellipse cx="${r1(cx)}" cy="${r1(groundY + cfg.h * 0.42)}" rx="${r1(cfg.w * 0.52)}" ry="${r1(cfg.h * 0.2)}" fill="#05070e" opacity="${r1(shA)}"/>`;

    // Bright radial water sparks & splash fan where cans hit the wet road
    const hit = clamp(1 - bounce / 0.30) * (1 - flyK);
    if (hit > 0.04) {
      const sx = cx, sy = groundY + cfg.h * 0.34;
      let spD = "", spR = "";
      for (let k = 0; k < 12; k++) {
        const a = lerp(-Math.PI * 0.94, -Math.PI * 0.06, k / 11) + (hash(ci * 17 + k, 131) - 0.5) * 0.16;
        const r0 = cfg.w * 0.24, r1p = cfg.w * (0.52 + 0.65 * hash(ci * 17 + k, 132)) * (0.55 + 0.75 * hit);
        spD += `M${r1(sx + Math.cos(a) * r0)},${r1(sy + Math.sin(a) * r0 * 0.45)}L${r1(sx + Math.cos(a) * r1p)},${r1(sy + Math.sin(a) * r1p * 0.9)}`;
        spR += `M${r1(sx + Math.cos(a) * r1p - 3.5)},${r1(sy + Math.sin(a) * r1p * 0.9)}a3.5,3.5 0 1 0 7,0a3.5,3.5 0 1 0 -7,0`;
      }
      sparksSvg += line(spD, "#edf5ff", 3.4, 0.9 * hit) + fill(spR, "#ffffff", 0.95 * hit);
      sparksSvg += `<ellipse cx="${r1(sx)}" cy="${r1(sy)}" rx="${r1(cfg.w * (0.62 + 0.4 * (1 - hit)))}" ry="${r1(cfg.h * 0.24)}" fill="none" stroke="#ffe0d8" stroke-width="3.2" opacity="${r1(0.75 * hit)}"/>`;
    }
    hitRings.push({ x: cx, y: groundY + cfg.h * 0.35, t0: -(cfg.ph / (cfg.freq * Math.PI)), k: cfg.w * 0.95, n: 2, every: Math.max(0.45, 1 / cfg.freq), life: 0.65, sq: 0.24 });

    const built = tinCan(cx, cy, cfg.w, cfg.h, ang, cfg.ol, "#ff3b30", 0.38, 2.8);
    const slack = lerp(0.08, 0.01, flyK);
    const sway = Math.sin(dist * 7 + ci * 2) * 12 * (1 - flyK * 0.7);
    stringsSvg += twineString(anch[0], anch[1], built.attach[0], built.attach[1], slack, sway, "#e2d0ac", 2.8);
    cansSvg += built.svg;
    canPos.push([r1(cx), r1(cy)]);
  }

  // Two white headlight cones ahead on the rain — swing sharply left on skid
  const swing = -64 * sm(0, 0.72, u), coneAlpha = clamp(0.48 + 0.36 * u, 0.34, 0.88) * flk;
  const gHL = GR.uid("rd"), gRed = GR.uid("rd");
  const hlOriginL = xform(370, 760), hlOriginR = xform(710, 760);
  const conePath = (ox, oy, side) => {
    const baseAng = (side < 0 ? -152 : -28) + swing;
    const a1 = ((baseAng - 18) * Math.PI) / 180, a2 = ((baseAng + 18) * Math.PI) / 180;
    const len = 680 + 300 * u;
    return `M${r1(ox)},${r1(oy)}L${r1(ox + Math.cos(a1) * len)},${r1(oy + Math.sin(a1) * len)}L${r1(ox + Math.cos(a2) * len)},${r1(oy + Math.sin(a2) * len)}Z`;
  };
  const coneAhead =
    `<radialGradient id="${gHL}" gradientUnits="userSpaceOnUse" cx="${r1((hlOriginL[0] + hlOriginR[0]) * 0.5)}" cy="${r1(hlOriginL[1] - 40)}" r="${r1(720 + 260 * u)}">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="${r1(coneAlpha)}"/><stop offset=".55" stop-color="#f2f6ff" stop-opacity="${r1(coneAlpha * 0.54)}"/><stop offset="1" stop-color="#d8e6ff" stop-opacity="0"/></radialGradient>` +
    fill(conePath(hlOriginL[0], hlOriginL[1], -1), `url(#${gHL})`) +
    fill(conePath(hlOriginR[0], hlOriginR[1], 1), `url(#${gHL})`);

  // Scene for weather & water (ALWAYS dark, light, mid, lamps)
  const beamMidX = 540 - 480 * sm(0, 0.75, u);
  const sceneObj = mkScene([
    { x: beamMidX - 240, y: 580, r: 340, col: "#f5f8ff" },
    { x: beamMidX + 240, y: 580, r: 320, col: "#f5f8ff" },
    { x: tailL[0], y: tailL[1], r: 175, col: "#ff3b30" },
    { x: tailR[0], y: tailR[1], r: 175, col: "#ff3b30" },
  ]);
  const rt = t * Math.max(0.45, v);
  const backSplashes = splashes(rt, { ground: [620, 1920], power: 0.88, hits: 68, seed: 31, scene: sceneObj });
  const backRain = rain(rt, { layer: "back", power: 1.0, wind: -0.18 - 0.55 * u, len: 1.3, dens: 1.85, seed: 37, scene: sceneObj, skip });
  const frontRain = rain(rt, { layer: "front", power: 0.92, wind: -0.20 - 0.55 * u, len: 1.32, dens: 0.54, seed: 41, scene: sceneObj, skip });
  const roadRings = rings(rt, hitRings, { scene: sceneObj, cols: { pale: "#d8e7ff", lit: "#8ca6d6" } });

  // Red taillight blooms + skid burnout to pure white at skid === 1 (delayed so skid exit reads clearly!)
  const redBloom =
    `<radialGradient id="${gRed}"><stop offset="0" stop-color="#ff5e52" stop-opacity=".78"/><stop offset=".5" stop-color="#ff3b30" stop-opacity=".3"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>` +
    `<circle cx="${r1(tailL[0])}" cy="${r1(tailL[1])}" r="${r1(94 * flk)}" fill="url(#${gRed})"/>` +
    `<circle cx="${r1(tailR[0])}" cy="${r1(tailR[1])}" r="${r1(94 * flk)}" fill="url(#${gRed})"/>`;
  let whiteout = "";
  if (u > 0.52) {
    const wGlare = sm(0.52, 0.96, u), wFull = sm(0.76, 1.0, u), gW = GR.uid("rd");
    whiteout =
      `<radialGradient id="${gW}" gradientUnits="userSpaceOnUse" cx="${r1(lerp(360, 540, wFull))}" cy="${r1(lerp(720, 960, wFull))}" r="${r1(lerp(480, 1850, wGlare))}">` +
      `<stop offset="0" stop-color="#ffffff" stop-opacity="${r1(clamp(wGlare * 1.15, 0, 1))}"/><stop offset=".65" stop-color="#fffef8" stop-opacity="${r1(clamp(wGlare * 0.88, 0, 1))}"/><stop offset="1" stop-color="#ffffff" stop-opacity="${r1(wFull)}"/></radialGradient>` +
      `<rect x="-260" y="-260" width="1600" height="2440" fill="url(#${gW})"/>` +
      (u >= 0.995 ? `<rect x="-260" y="-260" width="1600" height="2440" fill="#ffffff"/>` : "");
  }

  return {
    back: CACHE.drive + movingRoad + coneAhead + redRef + backSplashes + backRain + carSvg + skidSpray + stringsSvg + cansSvg + sparksSvg,
    mid: "",
    front: roadRings + frontRain,
    light: redBloom + whiteout,
    at: {
      vanish: [540, 600], carCenter: xform(540, 825), carBox: [330, 620, 750, 1010],
      tailLamps: [tailL, tailR], bumper: xform(540, 944), cans: canPos, horizon: 600,
    },
  };
}

export function road(view = "ditch", opts = {}) {
  const v = VIEW_MAP[String(view).toLowerCase()] || "ditch";
  const { t = 0, speed = 1, skid = 0, stop = false, skip = null } = opts;
  return v === "drive" ? renderDrive({ t, speed, skid, skip }) : renderDitch({ t, stop, skip });
}
