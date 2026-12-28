import { jack } from './legend-gr-jackbody.mjs';
import { head as jackHead } from './legend-gr-jack2.mjs';
import { drawTieAndHead } from './legend-gr-jack-tie.mjs';
import { poseFloorOffset } from './legend-gr-jack-parts/jack-poses-rig.mjs';

export const W = 1080, H = 1920, FPS = 30, DUR = 5;
export const TIMELINE = [
  { id: 'BENT', at: 0, end: 1 },
  { id: 'KNEEL', at: 1, end: 2 },
  { id: 'FLOOR', at: 2, end: 3 },
  { id: 'LAP', at: 3, end: 4 },
  { id: 'TABLE', at: 4, end: 5 },
];

const BENT_EXPR = { name: 'dread', mo: 0.032, press: 0, open: 1.12, bi: 0.068 };

export const POSE_SPEC = {
  bent: {
    x: 736, y: 594, k: 180, pose: 'bent', wear: 'shirt', mode: 'tv',
    head: { yaw: -6, pitch: 25, expr: BENT_EXPR }, ref: 'k6-carpet.jpg', crop: '540,260,380,900',
  },
  kneel: {
    x: 350, y: 1404, k: 285, pose: 'kneel', wear: 'shirt', mode: 'tv',
    head: { yaw: 12, expr: 'screaming' }, ref: 'k7-body.jpg', crop: '150,530,640,1070',
  },
  floor: {
    x: 505, y: 1234, k: 225, pose: 'floor', wear: 'shirt', mode: 'tv',
    head: { yaw: 8, expr: 'frightened' }, ref: 'k9-last.jpg', crop: '80,610,960,1030',
  },
  lap: {
    x: 295, y: 1545, k: 285, pose: 'lap', wear: 'suit', mode: 'road',
    head: { yaw: 52, expr: 'asleep', blink: 1 }, ref: 'k8-road-v2.jpg', crop: '0,740,680,1040',
  },
  table: {
    x: 260, y: 1860, k: 440, pose: 'table', wear: 'shirt', mode: 'dinner',
    head: { yaw: 125, expr: 'shock' }, ref: 'k2-table.jpg', crop: '0,920,1080,1000',
  },
};

const KEYS = ['bent', 'kneel', 'floor', 'lap', 'table'];

function composeFigure(o, headExtra = {}) {
  const j = jack(o);
  const h = jackHead({
    mode: o.mode ?? 'tv',
    yaw: headExtra.yaw ?? o.yaw ?? 0,
    expr: headExtra.expr ?? (o.pose === 'lap' ? 'asleep' : 'warm'),
    ...headExtra,
    x: j.at.headAt[0],
    y: j.at.headAt[1],
    k: o.k ?? 300,
    roll: j.at.headRoll ?? 0,
  });
  return { svg: j.back + h.back + j.front + h.front + j.hands, j, h };
}

export function draw(t = 0) {
  const idx = Math.max(0, Math.min(4, Math.floor(t < 5 ? t : 4)));
  const key = KEYS[idx];
  const sp = POSE_SPEC[key];
  const u = Math.max(0, Math.min(1, t - idx));
  const breath = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
  const bg = key === 'lap' ? '#131822' : key === 'table' ? '#241418' : '#14111c';
  const { head: hd, ref, crop, ...bodyOpts } = sp;
  const fig = composeFigure({ ...bodyOpts, grip: key === 'kneel' && u > 0.5, breath, t }, hd);
  return `<rect width="${W}" height="${H}" fill="${bg}"/>${fig.svg}`;
}

function figureSvg(o, headExtra, vb = `0 0 ${W} ${H}`, bg = '#1a1520', guides = '') {
  const { svg, j } = composeFigure(o, headExtra);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">`
      + `<rect x="-2500" y="-2500" width="7500" height="7500" fill="${bg}"/>${svg}${guides}</svg>`,
    bytes: Buffer.byteLength(svg, 'utf8'),
    at: j.at,
  };
}

export function buildWayDown12() {
  const floorLine = 930;
  const k = 104;
  return Array.from({ length: 12 }, (_, i) => {
    const m = i === 0 ? 0 : (i === 11 ? 0.98 : +(i / 11).toFixed(4));
    const fOff = poseFloorOffset('stand', 'floor', m);
    const y = floorLine - (fOff * k) / 1000;
    const o = i === 0
      ? { x: 300, y, k, pose: 'stand', wear: 'shirt', mode: 'tv' }
      : { x: 300, y, k, pose: 'stand', to: 'floor', mix: m, wear: 'shirt', mode: 'tv' };
    return { label: `${i + 1}`, m, o, floorLine };
  });
}

async function runProof() {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { chromium } = await import('playwright');

  const root = process.cwd();
  const outDir = path.join(root, 'out', 'legend-gr', 'jackbody');
  const refDir = path.join(root, 'storyboards', 'series', 'legend', 'green-ribbon', 'design', 'ref');
  fs.mkdirSync(outDir, { recursive: true });
  const toDataUri = (f) => `data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`;

  // 1. Five poses beside paintings at the same size (with head & Point 7 expressions)
  const pairCards = KEYS.map((key) => {
    const sp = POSE_SPEC[key];
    const [cx, cy, cw, ch] = sp.crop.split(',').map(Number);
    const bg = key === 'lap' ? '#131822' : key === 'table' ? '#241418' : '#14111c';
    const { head: hd, ref, crop, ...bodyOpts } = sp;
    const { svg } = figureSvg(bodyOpts, hd, `${cx} ${cy} ${cw} ${ch}`, bg);
    const refUri = toDataUri(path.join(refDir, ref));
    const refSvg = `<svg viewBox="${cx} ${cy} ${cw} ${ch}" width="100%" height="100%">`
      + `<image href="${refUri}" x="0" y="0" width="${W}" height="${H}"/></svg>`;
    return `<div class="pair"><div class="cap">${key.toUpperCase()} (painting | ours)</div><div class="two">`
      + `<div class="box">${refSvg}</div><div class="box">${svg}</div></div></div>`;
  }).join('');

  // 2. All 7 poses x slip 0, .3, .6, 1 (28 small pictures of Point 1, with Point 7 expressions)
  const SLIP_POSES = [
    { name: 'chair', opts: { pose: 'chair', x: 560, y: 1800, k: 380, wear: 'shirt', mode: 'tv', expr: 'asleep' }, bg: '#14111c' },
    { name: 'stand', opts: { pose: 'stand', x: 540, y: 1200, k: 300, wear: 'shirt', mode: 'morning', expr: 'warm' }, bg: '#201c26' },
    { name: 'bent', opts: { pose: 'bent', x: 736, y: 594, k: 180, wear: 'shirt', mode: 'tv', yaw: -6, pitch: 25, expr: BENT_EXPR }, bg: '#14111c' },
    { name: 'kneel', opts: { pose: 'kneel', x: 350, y: 1404, k: 285, wear: 'shirt', mode: 'tv', yaw: 12, expr: 'screaming' }, bg: '#14111c' },
    { name: 'floor', opts: { pose: 'floor', x: 505, y: 1234, k: 225, wear: 'shirt', mode: 'tv', yaw: 8, expr: 'frightened' }, bg: '#14111c' },
    { name: 'lap', opts: { pose: 'lap', x: 295, y: 1545, k: 285, wear: 'suit', mode: 'road', yaw: 52, expr: 'asleep', headOpts: { blink: 1 } }, bg: '#131822' },
    { name: 'table', opts: { pose: 'table', x: 260, y: 1860, k: 440, wear: 'shirt', mode: 'dinner', yaw: 125, expr: 'shock' }, bg: '#241418' },
  ];
  const SLIPS = [0, 0.3, 0.6, 1];
  const slipTiles = SLIP_POSES.map((sp) => {
    const base = drawTieAndHead({ ...sp.opts, slip: 0 });
    const k = sp.opts.k;
    const cx = base.at.collarMid[0], cy = (base.at.collarMid[1] + base.at.head[1]) * 0.5;
    const vb = `${(cx - 1.35 * k).toFixed(1)} ${(cy - 1.05 * k).toFixed(1)} ${(3.25 * k).toFixed(1)} ${(2.55 * k).toFixed(1)}`;
    return SLIPS.map((slip) => {
      const r = drawTieAndHead({ ...sp.opts, slip });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">`
        + `<rect x="-3500" y="-3500" width="9000" height="9000" fill="${sp.bg}"/>${r.svg}</svg>`;
      return `<div class="tile"><div class="cap">${sp.name} s=${slip}</div><div class="box">${svg}</div></div>`;
    }).join('');
  }).join('');

  // 3. Neck & collar of kneel & floor enlarged beside paintings + 4. Kneel left arm & ring enlarged beside painting
  const mkZoomPair = (label, sp, extraOpts, vb) => {
    const { head: hd, ref, crop, ...bodyOpts } = sp;
    const { svg } = figureSvg({ ...bodyOpts, ...extraOpts }, hd, vb, '#14111c');
    const refUri = toDataUri(path.join(refDir, ref));
    const refSvg = `<svg viewBox="${vb}" width="100%" height="100%">`
      + `<image href="${refUri}" x="0" y="0" width="${W}" height="${H}"/></svg>`;
    return `<div class="pair"><div class="cap">${label} (painting | ours)</div><div class="two">`
      + `<div class="box">${refSvg}</div><div class="box">${svg}</div></div></div>`;
  };
  const detailZooms = mkZoomPair('KNEEL NECK & COLLAR', POSE_SPEC.kneel, {}, '340 720 340 290')
    + mkZoomPair('FLOOR NECK & COLLAR', POSE_SPEC.floor, {}, '360 760 280 230')
    + mkZoomPair('KNEEL LEFT ARM & RING', POSE_SPEC.kneel, {}, '430 1040 310 430');

  // 5. Kneel & floor with settle 0, .5, 1 (knees stay on floor; chest first, then head)
  const mkSettleGroup = (key, vb) => {
    const sp = POSE_SPEC[key];
    const { head: hd, ref, crop, ...bodyOpts } = sp;
    const refSettled = jack({ ...bodyOpts, settle: 1 });
    const shY = (refSettled.at.shoulderR[1] + refSettled.at.shoulderL[1]) * 0.5;
    const hdY = refSettled.at.headAt[1];
    const knY = Math.max(refSettled.at.kneeR[1], refSettled.at.kneeL[1]);
    return [0, 0.5, 1].map((settle) => {
      const guides = `<line x1="-200" y1="${hdY.toFixed(1)}" x2="1400" y2="${hdY.toFixed(1)}" stroke="#e0a850" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>`
        + `<line x1="-200" y1="${shY.toFixed(1)}" x2="1400" y2="${shY.toFixed(1)}" stroke="#6fa8e8" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>`
        + `<line x1="-200" y1="${knY.toFixed(1)}" x2="1400" y2="${knY.toFixed(1)}" stroke="#6cc48c" stroke-width="3" stroke-dasharray="10 8" opacity="0.7"/>`;
      const { svg } = figureSvg({ ...bodyOpts, settle }, hd, vb, '#14111c', guides);
      return `<div class="tile"><div class="cap">${key} settle=${settle}</div><div class="box">${svg}</div></div>`;
    }).join('');
  };
  const settleCards = mkSettleGroup('kneel', '120 460 660 1380') + mkSettleGroup('floor', '60 540 960 1080');

  const sheetHtml = `<!doctype html><html><head><style>
    body{margin:0;padding:16px;background:#0e0d12;color:#eee;font:600 15px/1.2 system-ui,sans-serif}
    .sec{margin-bottom:16px}
    .hdr{font-size:17px;color:#9fc0f0;margin:0 0 8px 2px;letter-spacing:.5px}
    .pairs5{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
    .pairs3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .pair{background:#181620;border:1px solid #322f3f;padding:5px}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:4px;height:420px}
    .pairs3 .two{height:360px}
    .grid7x4{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
    .grid7x4 .box{height:210px}
    .grid6{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
    .grid6 .box{height:400px}
    .tile{background:#181620;border:1px solid #322f3f;padding:4px}
    .cap{font-size:13px;color:#d6d0dc;margin-bottom:4px;text-align:center}
    .box{width:100%;overflow:hidden;background:#14121b}
  </style></head><body>
    <div class="sec"><div class="hdr">1. FIVE POSES BESIDE PAINTINGS (same size, WITH head &amp; Point 7 expressions)</div><div class="pairs5">${pairCards}</div></div>
    <div class="sec"><div class="hdr">2. ALL 7 POSES x SLIP 0, .3, .6, 1 (28 small pictures — Point 1)</div><div class="grid7x4">${slipTiles}</div></div>
    <div class="sec"><div class="hdr">3 &amp; 4. KNEEL &amp; FLOOR NECK/COLLAR + KNEEL LEFT ARM &amp; RING ENLARGED BESIDE PAINTINGS</div><div class="pairs3">${detailZooms}</div></div>
    <div class="sec"><div class="hdr">5. KNEEL &amp; FLOOR WITH SETTLE 0, .5, 1 (gold=head, blue=chest, green=knees)</div><div class="grid6">${settleCards}</div></div>
  </body></html>`;

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 2560, height: 3400 }, deviceScaleFactor: 1 });
    await page.setContent(sheetHtml);
    const outFile = path.join(outDir, 'sheet-jack7.jpg');
    await page.screenshot({ path: outFile, type: 'jpeg', quality: 92, fullPage: true });
    console.log('sheet=' + outFile);
  } finally {
    await browser.close();
  }
}

const arg1 = (process.argv[1] || '').replace(/\\/g, '/');
if (arg1.endsWith('/legend-gr-jackbody-poses-proof.mjs') || arg1 === 'legend-gr-jackbody-poses-proof.mjs') runProof();
