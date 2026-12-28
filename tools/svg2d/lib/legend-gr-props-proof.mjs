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

// Build ONE single review sheet HTML containing every requested view beside its reference painting.
// Reset IDs ONCE for the whole HTML document so inline SVGs never collide on clipPath/mask/gradient IDs!
export function sheetHtml(refs) {
  GR.resetIds();
  GR.mood("tv");

  const svgBox = (w, h, inner, bg = "#150f18", vb = `0 0 ${w} ${h}`) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" style="display:block;width:100%;height:auto;background:${bg}">${inner}</svg>`;

  // Row 1: Scissors 120 & 500 px (closed & half open) + Blade strip with reflection
  const sc120c = PR.scissors({ x: 110, y: 75, len: 120, rot: -10, open: 0 });
  const sc120o = PR.scissors({ x: 270, y: 75, len: 120, rot: -10, open: 0.5 });
  const sc500c = PR.scissors({ x: 300, y: 240, len: 500, rot: -6, open: 0 });
  const sc500o = PR.scissors({ x: 860, y: 240, len: 500, rot: -6, open: 0.5 });
  const scSizeSvg = svgBox(1180, 410, sc120c.svg + sc120o.svg + sc500c.svg + sc500o.svg);

  const refFace = nellHead({ x: 540, y: 185, k: 210, yaw: 8, face: "plead", ribbon: "none", hair: "hang" });
  const scBlade = PR.scissors({ x: 540, y: 180, blade: true, reflection: refFace.svg });
  const bladeSvg = svgBox(1080, 360, scBlade.svg, "#07060b");

  // Row 1b: Scissors 1900 px long (full handles + blades visible!)
  const sc1900 = PR.scissors({ x: 1020, y: 340, len: 1900, rot: 0, open: 0.20 });
  const sc1900Svg = svgBox(2040, 680, sc1900.svg, "#150f18");

  // Row 2: Beside paintings k6 and k7 at the SAME size
  const scK6 = PR.scissors({ x: 746, y: 1672, len: 604, rot: -19, open: 0.21, light: { col: GR.E.rimTv, a: 0.95 } });
  const k6YoursSvg = svgBox(700, 400, `<rect x="380" y="1480" width="700" height="400" fill="#3a1019"/>${scK6.svg}`, "#3a1019", "380 1480 700 400");

  const scK7 = PR.scissors({ x: 416, y: 1044, len: 235, rot: -10, open: 0.22, flip: true, light: { col: GR.E.rimTv, a: 0.9 } });
  const k7YoursSvg = svgBox(320, 210, `<rect x="260" y="940" width="320" height="210" fill="#2a1a1d"/>${scK7.svg}`, "#2a1a1d", "260 940 320 210");

  // Row 3: basketNear (900 wide)
  const bk = PR.basketNear({ x: 500, y: 500, w: 900, t: 0 });
  const bkSvg = svgBox(1000, 920, bk.svg, "#180e10");

  // Row 4: photo with wipe 0, 0.5, 1 beside s3-room photo & s2-cast couple
  const photoCard = (wp) => {
    const ph = PR.photo({ x: 430, y: 540, w: 760, wipe: wp });
    return svgBox(860, 1060, ph.svg, "#191014");
  };

  // Row 5: ribbonLoose + ribbonTaut cut 0, 0.4, 1
  const rbL = PR.ribbonLoose({ pts: [[70, 180], [180, 115], [310, 110], [420, 175], [550, 165], [650, 95], [780, 88], [910, 115]], w: 54, t: 0 });
  const rbLooseSvg = svgBox(980, 260, rbL.svg, "#240c14");

  const tautCard = (cutVal) => {
    const rt = PR.ribbonTaut({ a: [55, 130], b: [625, 130], w: 42, cut: cutVal });
    return svgBox(680, 260, rt.svg, "#170e16");
  };

  // Row 6: threads with torn 0, .15, .3, .45, .6
  const thrCard = (tn) => {
    const th = PR.threads({ x: 460, y: 325, w: 900, torn: tn });
    return svgBox(920, 650, th.svg, "#0c0a10");
  };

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
    <h2>1. Scissors: 120, 500, 1900 px (closed &amp; half open) + Blade Reflection</h2>
    <div class="row" style="grid-template-columns: 1.12fr 1fr">
      <div class="card"><div class="cap">120 px (closed / open 0.5) &amp; 500 px (closed / open 0.5)</div>${scSizeSvg}</div>
      <div class="card"><div class="cap">blade: true (300 px high strip + stretched dark reflection)</div>${bladeSvg}</div>
    </div>
    <div class="card" style="margin-bottom:12px"><div class="cap">1900 px long (open 0.20)</div>${sc1900Svg}</div>

    <h2>2. Scissors beside k6-carpet.jpg &amp; k7-body.jpg (same size)</h2>
    <div class="row" style="grid-template-columns: 1.35fr 1.35fr 0.8fr 0.8fr">
      <div class="card"><div class="cap">k6-carpet.jpg painting (380..1080, 1480..1880)</div>${cropImg(refs.k6, 1080, 1920, 380, 1480, 700, 400)}</div>
      <div class="card"><div class="cap">Yours k6 (len 604, rot -19, open 0.21)</div>${k6YoursSvg}</div>
      <div class="card"><div class="cap">k7-body.jpg painting</div>${cropImg(refs.k7, 1080, 1920, 260, 940, 320, 210)}</div>
      <div class="card"><div class="cap">Yours k7 (len 235, flip, rot -10)</div>${k7YoursSvg}</div>
    </div>

    <h2>3. basketNear (900 px wide from above, open lid, no bow, no green) &amp; s3-room basket ref</h2>
    <div class="row" style="grid-template-columns: 1.35fr 0.85fr">
      <div class="card"><div class="cap">basketNear (red, cream, black reels, lace, pins, dark gap right)</div>${bkSvg}</div>
      <div class="card"><div class="cap">s3-room.jpg basket ref (note: bow removed per spec)</div>${cropImg(refs.s3, 1536, 1024, 50, 610, 310, 360)}</div>
    </div>

    <h2>4. photo (w=760) with wipe 0, 0.5, 1 beside s3-room photo &amp; s2-cast couple</h2>
    <div class="row" style="grid-template-columns: repeat(5, 1fr)">
      <div class="card"><div class="cap">s3-room.jpg photo</div>${cropImg(refs.s3, 1536, 1024, 15, 250, 185, 225)}</div>
      <div class="card"><div class="cap">s2-cast.jpg groom &amp; bride</div>${cropImg(refs.s2, 1536, 1024, 580, 0, 900, 980)}</div>
      <div class="card"><div class="cap">photo wipe = 0</div>${photoCard(0)}</div>
      <div class="card"><div class="cap">photo wipe = 0.5</div>${photoCard(0.5)}</div>
      <div class="card"><div class="cap">photo wipe = 1</div>${photoCard(1)}</div>
    </div>

    <h2>5. ribbonLoose &amp; ribbonTaut (cut 0, 0.4, 1)</h2>
    <div class="row" style="grid-template-columns: 1.3fr 1fr 1fr 1fr">
      <div class="card"><div class="cap">ribbonLoose</div>${rbLooseSvg}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 0</div>${tautCard(0)}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 0.4</div>${tautCard(0.4)}</div>
      <div class="card"><div class="cap">ribbonTaut cut = 1</div>${tautCard(1)}</div>
    </div>

    <h2>6. threads (900 px wide, TIE_PAL) with torn = 0, 0.15, 0.30, 0.45, 0.60</h2>
    <div class="row" style="grid-template-columns: repeat(5, 1fr)">
      <div class="card"><div class="cap">torn = 0</div>${thrCard(0)}</div>
      <div class="card"><div class="cap">torn = 0.15</div>${thrCard(0.15)}</div>
      <div class="card"><div class="cap">torn = 0.30</div>${thrCard(0.30)}</div>
      <div class="card"><div class="cap">torn = 0.45</div>${thrCard(0.45)}</div>
      <div class="card"><div class="cap">torn = 0.60</div>${thrCard(0.60)}</div>
    </div>
  </body></html>`;
}
