// Job P Proof Board: Large Props (legend-gr-props.mjs)
// Exports board API: W, H, FPS, DUR, TIMELINE, draw(t) for purecheck.mjs,
// plus k6ScissorsSvg() (exact k6-carpet.jpg crop match) and sheetHtml(refPaths) for the one-picture review sheet.
import * as GR from "./legend-gr-look.mjs";
import * as PR from "./legend-gr-props.mjs";
import { nellHead } from "./legend-gr-nell.mjs";

export const W = 1080;
export const H = 1920;
export const FPS = 24;
export const DUR = 8;

export const TIMELINE = [
  { name: "scissors-sizes", start: 0, end: 1 },
  { name: "scissors-k6",    start: 1, end: 2 },
  { name: "scissors-blade", start: 2, end: 3 },
  { name: "basketNear",     start: 3, end: 4 },
  { name: "photo",          start: 4, end: 5 },
  { name: "ribbonLoose",    start: 5, end: 6 },
  { name: "ribbonTaut",     start: 6, end: 7 },
  { name: "threads",        start: 7, end: 8 },
];

const wrapSvg = (inner, bg = "#140e16", w = W, h = H, vb = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">`
  + `${GR.defs()}<rect x="-400" y="-400" width="${w + 800}" height="${h + 800}" fill="${bg}"/>${inner}</svg>`;

// Exact k6-carpet.jpg placement: tips ~467,1793, handles ~987,1613 (rivet ~746,1672, len 604, rot -19, open 0.21)
export function k6ScissorsSvg() {
  GR.resetIds();
  GR.mood("tv");
  const sc = PR.scissors({ x: 746, y: 1672, len: 604, rot: -19, open: 0.21, light: { col: GR.E.rimTv, a: 0.95 } });
  const bg = `<rect width="1080" height="1920" fill="#3a1019"/>`
    + `<ellipse cx="690" cy="1760" rx="340" ry="110" fill="#6078a8" opacity=".26"/>`;
  return wrapSvg(bg + sc.svg, "#3a1019");
}

export function draw(t = 0) {
  GR.resetIds();
  GR.mood("tv");
  const idx = Math.min(7, Math.max(0, Math.floor(t)));
  const u = t - idx;

  if (idx === 0) {
    // Scissors at 120, 500, and 1900 px (1900 clipped across frame to inspect close-up detail), closed & half open
    const s1 = PR.scissors({ x: 240, y: 260, len: 120, rot: -12, open: 0 });
    const s2 = PR.scissors({ x: 740, y: 260, len: 120, rot: -12, open: 0.5 });
    const s3 = PR.scissors({ x: 540, y: 660, len: 500, rot: -10, open: 0 });
    const s4 = PR.scissors({ x: 540, y: 1080, len: 500, rot: -10, open: 0.5 });
    const s5 = PR.scissors({ x: 540, y: 1580, len: 1900, rot: -4, open: 0.28 });
    return wrapSvg(s1.svg + s2.svg + s3.svg + s4.svg + s5.svg);
  }
  if (idx === 1) {
    return k6ScissorsSvg();
  }
  if (idx === 2) {
    const face = nellHead({ x: 540, y: 960, k: 240, yaw: 6, face: "plead", ribbon: "none", hair: "hang" });
    const bl = PR.scissors({ x: 540, y: 960, blade: true, reflection: face.svg });
    return wrapSvg(bl.svg, "#08070e");
  }
  if (idx === 3) {
    const bk = PR.basketNear({ x: 540, y: 1040, w: 900, t: u });
    return wrapSvg(bk.svg, "#160d10");
  }
  if (idx === 4) {
    const ph = PR.photo({ x: 540, y: 980, w: 760, wipe: u });
    return wrapSvg(ph.svg, "#191014");
  }
  if (idx === 5) {
    const rb = PR.ribbonLoose({ w: 54, t: u });
    return wrapSvg(rb.svg, "#240c14");
  }
  if (idx === 6) {
    const rt = PR.ribbonTaut({ a: [100, 960], b: [980, 960], w: 50, cut: u, t: u });
    return wrapSvg(rt.svg, "#140d14");
  }
  const th = PR.threads({ x: 540, y: 960, w: 900, torn: u * 0.65, t: u });
  return wrapSvg(th.svg, "#0c0a10");
}

// Build ONE single P-2 review sheet HTML:
// photo at wipe 0, .5, 1 (760 wide, plus the couple at double size beside s10.jpg),
// ribbonLoose, ribbonTaut at cut 0, .2, .4, .7, 1, scissors 800 long on #2a0f16, basket beside s3-room.jpg.
// Reset IDs ONCE for the whole HTML document so inline SVGs never collide on clipPath/mask/gradient IDs!
export function sheetHtml(refs) {
  GR.resetIds();
  GR.mood("tv");

  const svgBox = (w, h, inner, bg = "#150f18", vb = `0 0 ${w} ${h}`) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="display:block;width:100%;height:auto;background:${bg}">${inner}</svg>`;

  // 1. Photo at wipe 0, 0.5, 1 (760 wide, shown whole) + couple at double size beside s10.jpg
  const photoCard = (wp) => {
    const ph = PR.photo({ x: 430, y: 550, w: 760, wipe: wp });
    return svgBox(860, 1080, ph.svg, "#191014");
  };
  const couplePh = PR.photo({ x: 540, y: 960, w: 760, wipe: 1 });
  const couple2xSvg = svgBox(636, 793, couplePh.svg, "#191014", "222 562 636 793");

  // 2. ribbonLoose & ribbonTaut at cut 0, .2, .4, .7, 1
  const rbL = PR.ribbonLoose({ pts: [[70, 180], [180, 115], [310, 110], [420, 175], [550, 165], [650, 95], [780, 88], [910, 115]], w: 54, t: 0 });
  const rbLooseSvg = svgBox(980, 260, rbL.svg, "#240c14");

  const tautCard = (cutVal) => {
    const rt = PR.ribbonTaut({ a: [55, 155], b: [625, 155], w: 42, cut: cutVal });
    return svgBox(680, 275, rt.svg, "#170e16");
  };

  // 3. Scissors 800 long on #2a0f16 (shown whole) beside k6-carpet.jpg
  const sc800 = PR.scissors({ x: 485, y: 215, len: 800, rot: -12, open: 0.22, light: { col: GR.E.rimTv, a: 0.9 } });
  const sc800Svg = svgBox(980, 430, sc800.svg, "#2a0f16");

  // 4. basketNear (900 wide, shown whole) beside s3-room.jpg basket
  const bk = PR.basketNear({ x: 500, y: 515, w: 900, t: 0 });
  const bkSvg = svgBox(1000, 950, bk.svg, "#180e10");

  const cropImg = (src, imgW, imgH, cx, cy, cw, ch) =>
    `<div style="position:relative;width:100%;aspect-ratio:${cw}/${ch};overflow:hidden;background:#09070c">`
    + `<img src="${src}" style="position:absolute;left:${(-cx / cw) * 100}%;top:${(-cy / ch) * 100}%;width:${(imgW / cw) * 100}%;height:${(imgH / ch) * 100}%;max-width:none"/>`
    + `</div>`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 2240px; background: #0e0a12; color: #e8dce4; font: 600 18px/1.3 system-ui,sans-serif; padding: 18px; }
    h2 { font-size: 20px; color: #f4c86e; margin: 14px 0 8px; letter-spacing: .04em; text-transform: uppercase; border-bottom: 1px solid #35283a; padding-bottom: 4px; }
    .row { display: grid; gap: 12px; margin-bottom: 12px; align-items: start; }
    .card { background: #19131e; border: 1px solid #34293c; border-radius: 6px; overflow: hidden; }
    .cap { padding: 5px 9px; font-size: 14px; color: #cbbec8; background: #130e17; }
  </style></head><body>
    <h2>1. Photo (w=760) at wipe 0, 0.5, 1 + s3-room photo ref</h2>
    <div class="row" style="grid-template-columns: 0.72fr 1fr 1fr 1fr">
      <div class="card"><div class="cap">s3-room.jpg photo ref</div>${cropImg(refs.s3, 1536, 1024, 15, 250, 185, 225)}</div>
      <div class="card"><div class="cap">photo wipe = 0 (whole)</div>${photoCard(0)}</div>
      <div class="card"><div class="cap">photo wipe = 0.5 (whole)</div>${photoCard(0.5)}</div>
      <div class="card"><div class="cap">photo wipe = 1 (whole)</div>${photoCard(1)}</div>
    </div>

    <h2>2. Photo Couple at Double Size (wipe = 1) beside s10.jpg</h2>
    <div class="row" style="grid-template-columns: 1fr 1fr">
      <div class="card"><div class="cap">design/stage/s10.jpg (Jack reference + Nell box)</div><img src="${refs.s10}" style="display:block;width:100%;height:auto"/></div>
      <div class="card"><div class="cap">Photo opening 2x (Jack + empty brown ground for Nell, #c9a878 @ .16)</div>${couple2xSvg}</div>
    </div>

    <h2>3. ribbonLoose &amp; ribbonTaut (cut = 0, 0.2, 0.4, 0.7, 1)</h2>
    <div class="row" style="grid-template-columns: 1.45fr 1fr 1fr">
      <div class="card"><div class="cap">ribbonLoose (Catmull-Rom 24 steps/piece, .25 width over 60 px at turns)</div>${rbLooseSvg}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 0 (start)</div>${tautCard(0)}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 0.2</div>${tautCard(0.2)}</div>
    </div>
    <div class="row" style="grid-template-columns: 1fr 1fr 1fr">
      <div class="card"><div class="cap">ribbonTaut cut = 0.4 (gap 160 px, curl 70 px)</div>${tautCard(0.4)}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 0.7</div>${tautCard(0.7)}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 1 (end)</div>${tautCard(1)}</div>
    </div>

    <h2>4. Scissors (800 long on #2a0f16) beside k6-carpet.jpg</h2>
    <div class="row" style="grid-template-columns: 1.2fr 1fr">
      <div class="card"><div class="cap">Scissors len = 800 on #2a0f16 (handles #2b2a33, 1.5x ring, blades #6f6a78 / #c9d2e6)</div>${sc800Svg}</div>
      <div class="card"><div class="cap">k6-carpet.jpg scissors painting</div>${cropImg(refs.k6, 1080, 1920, 380, 1480, 700, 400)}</div>
    </div>

    <h2>5. Basket (900 wide, cloth lace #d8bfa0) beside s3-room.jpg</h2>
    <div class="row" style="grid-template-columns: 1.35fr 0.85fr">
      <div class="card"><div class="cap">basketNear (cloth lace #d8bfa0, round holes, scalloped edge, two folds)</div>${bkSvg}</div>
      <div class="card"><div class="cap">s3-room.jpg basket painting</div>${cropImg(refs.s3, 1536, 1024, 50, 610, 310, 360)}</div>
    </div>
  </body></html>`;
}
