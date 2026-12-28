import { jack } from './legend-gr-jackbody.mjs';
import { head as jackHead } from './legend-gr-jack2.mjs';
import { poseFloorOffset } from './legend-gr-jack-parts/jack-poses-rig.mjs';

export const W = 1080, H = 1920, FPS = 30, DUR = 5;
export const TIMELINE = [
  { id: 'BENT', at: 0, end: 1 },
  { id: 'KNEEL', at: 1, end: 2 },
  { id: 'FLOOR', at: 2, end: 3 },
  { id: 'LAP', at: 3, end: 4 },
  { id: 'TABLE', at: 4, end: 5 },
];

export const POSE_SPEC = {
  bent: {
    x: 736, y: 594, k: 180, pose: 'bent', wear: 'shirt', mode: 'tv',
    head: { yaw: -6, expr: 'warm' }, ref: 'k6-carpet.jpg', crop: '540,260,380,900',
  },
  kneel: {
    x: 350, y: 1404, k: 285, pose: 'kneel', wear: 'shirt', mode: 'tv',
    head: { yaw: 12, expr: 'warm' }, ref: 'k7-body.jpg', crop: '150,530,640,1070',
  },
  floor: {
    x: 505, y: 1234, k: 225, pose: 'floor', wear: 'shirt', mode: 'tv',
    head: { yaw: 8, expr: 'warm' }, ref: 'k9-last.jpg', crop: '80,610,960,1030',
  },
  lap: {
    x: 295, y: 1545, k: 285, pose: 'lap', wear: 'suit', mode: 'road',
    head: { yaw: 52, expr: 'asleep', blink: 1 }, ref: 'k8-road-v2.jpg', crop: '0,740,680,1040',
  },
  table: {
    x: 260, y: 1860, k: 440, pose: 'table', wear: 'shirt', mode: 'dinner',
    head: { yaw: 125, expr: 'warm' }, ref: 'k2-table.jpg', crop: '0,920,1080,1000',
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

  const yaws = [0, 45, 90, 135, 180, -135, -90, -45];
  const turnRow = (wear) => yaws.map((yaw) => {
    const { svg } = figureSvg(
      { x: 180, y: 460, k: 118, pose: 'stand', wear, yaw, mode: 'morning' },
      { yaw, expr: 'warm' },
      '0 60 360 1070',
      '#242028',
    );
    return `<div class="tile"><div class="cap">${wear} ${yaw}°</div><div class="box">${svg}</div></div>`;
  }).join('');

  // Enlarged shoes at 45, 90, 135, 180
  const shoeZooms = [45, 90, 135, 180].map((yaw) => {
    const { svg } = figureSvg(
      { x: 180, y: 460, k: 118, pose: 'stand', wear: 'shirt', yaw, mode: 'morning' },
      { yaw, expr: 'warm' },
      '65 935 230 185',
      '#1e1a26',
    );
    return `<div class="tile"><div class="cap">shoe ${yaw}°</div><div class="box">${svg}</div></div>`;
  }).join('');

  // Enlarged fists of kneel (normal + grip:true) and floor beside paintings
  const mkFistPair = (label, sp, extraOpts, vb) => {
    const { head: hd, ref, crop, ...bodyOpts } = sp;
    const { svg } = figureSvg({ ...bodyOpts, ...extraOpts }, hd, vb, '#14111c');
    const refUri = toDataUri(path.join(refDir, ref));
    const refSvg = `<svg viewBox="${vb}" width="100%" height="100%">`
      + `<image href="${refUri}" x="0" y="0" width="${W}" height="${H}"/></svg>`;
    return `<div class="pair"><div class="cap">${label} (painting | ours)</div><div class="two">`
      + `<div class="box">${refSvg}</div><div class="box">${svg}</div></div></div>`;
  };
  const fistZooms = mkFistPair('KNEEL FISTS', POSE_SPEC.kneel, {}, '210 940 430 350')
    + mkFistPair('KNEEL grip:true (scissors)', POSE_SPEC.kneel, { grip: true }, '210 940 430 350')
    + mkFistPair('FLOOR FISTS', POSE_SPEC.floor, {}, '340 885 340 280');

  // 12 frames of the way down stand -> floor (WITH head)
  const transCards = buildWayDown12().map((tr) => {
    const guide = `<line x1="0" y1="${tr.floorLine}" x2="600" y2="${tr.floorLine}" stroke="#5c789a" stroke-width="3" stroke-dasharray="10 8"/>`;
    const { svg } = figureSvg(tr.o, { yaw: 0, expr: 'warm' }, '0 40 600 940', '#161420', guide);
    return `<div class="tile"><div class="cap">${tr.label}</div><div class="box">${svg}</div></div>`;
  }).join('');

  const sheetHtml = `<!doctype html><html><head><style>
    body{margin:0;padding:16px;background:#0e0d12;color:#eee;font:600 15px/1.2 system-ui,sans-serif}
    .sec{margin-bottom:14px}
    .hdr{font-size:17px;color:#9fc0f0;margin:0 0 8px 2px;letter-spacing:.5px}
    .pairs5{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
    .pairs3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .pair{background:#181620;border:1px solid #322f3f;padding:5px}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:4px;height:400px}
    .pairs3 .two{height:300px}
    .grid8{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
    .grid8 .box{height:430px}
    .grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
    .grid4 .box{height:240px}
    .grid12{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}
    .grid12 .box{height:300px}
    .tile{background:#181620;border:1px solid #322f3f;padding:4px}
    .cap{font-size:13px;color:#d6d0dc;margin-bottom:4px;text-align:center}
    .box{width:100%;overflow:hidden;background:#14121b}
  </style></head><body>
    <div class="sec"><div class="hdr">1. FIVE POSES BESIDE PAINTINGS (same size, WITH head)</div><div class="pairs5">${pairCards}</div></div>
    <div class="sec"><div class="hdr">2. STAND 8 SIDES — SHIRT (WITH head)</div><div class="grid8">${turnRow('shirt')}</div></div>
    <div class="sec"><div class="hdr">3. STAND 8 SIDES — SUIT (WITH head)</div><div class="grid8">${turnRow('suit')}</div></div>
    <div class="sec"><div class="hdr">4. SHOES ENLARGED (45°, 90°, 135°, 180°)</div><div class="grid4">${shoeZooms}</div></div>
    <div class="sec"><div class="hdr">5. KNEEL &amp; FLOOR FISTS ENLARGED BESIDE PAINTINGS (kneel normal &amp; grip:true)</div><div class="pairs3">${fistZooms}</div></div>
    <div class="sec"><div class="hdr">6. WAY DOWN STAND TO FLOOR (12 frames, constant thigh &amp; shin, WITH head)</div><div class="grid12">${transCards}</div></div>
  </body></html>`;

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 2560, height: 2800 }, deviceScaleFactor: 1 });
    await page.setContent(sheetHtml);
    const outFile = path.join(outDir, 'sheet-jack6.jpg');
    await page.screenshot({ path: outFile, type: 'jpeg', quality: 92, fullPage: true });
    console.log('sheet=' + outFile);
  } finally {
    await browser.close();
  }
}

const arg1 = (process.argv[1] || '').replace(/\\/g, '/');
if (arg1.endsWith('/legend-gr-jackbody-poses-proof.mjs') || arg1 === 'legend-gr-jackbody-poses-proof.mjs') runProof();
