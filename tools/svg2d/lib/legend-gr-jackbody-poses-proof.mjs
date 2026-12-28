import { jack } from './legend-gr-jackbody.mjs';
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
  bent: { x: 736, y: 594, k: 180, pose: 'bent', wear: 'shirt', mode: 'tv', ref: 'k6-carpet.jpg', crop: '540,260,380,900' },
  kneel: { x: 350, y: 1404, k: 285, pose: 'kneel', wear: 'shirt', mode: 'tv', ref: 'k7-body.jpg', crop: '150,560,640,1040' },
  floor: { x: 505, y: 1234, k: 225, pose: 'floor', wear: 'shirt', mode: 'tv', ref: 'k9-last.jpg', crop: '180,620,860,1020' },
  lap: { x: 295, y: 1545, k: 285, pose: 'lap', wear: 'suit', mode: 'road', ref: 'k8-road-v2.jpg', crop: '0,760,680,1020' },
  table: { x: 260, y: 1860, k: 440, pose: 'table', wear: 'shirt', mode: 'dinner', ref: 'k2-table.jpg', crop: '0,1060,1080,860' },
  chair: { x: 560, y: 1800, k: 380, pose: 'chair', wear: 'shirt', mode: 'tv', ref: 'k1-first-v2.jpg', crop: '0,1020,1020,900' },
};

const KEYS = ['bent', 'kneel', 'floor', 'lap', 'table'];

export function draw(t = 0) {
  const idx = Math.max(0, Math.min(4, Math.floor(t < 5 ? t : 4)));
  const key = KEYS[idx];
  const sp = POSE_SPEC[key];
  const u = Math.max(0, Math.min(1, t - idx));
  const breath = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
  const bg = key === 'lap' ? '#131822' : key === 'table' ? '#241418' : '#14111c';
  const j = jack({ ...sp, breath, t });
  return `<rect width="${W}" height="${H}" fill="${bg}"/>${j.back}${j.front}${j.hands}`;
}

function bodySvg(o, vb = `0 0 ${W} ${H}`, bg = '#1a1520', guides = '') {
  const j = jack(o);
  const body = j.back + j.front + j.hands;
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">`
      + `<rect x="-2000" y="-2000" width="6000" height="6000" fill="${bg}"/>${body}${guides}</svg>`,
    bytes: Buffer.byteLength(body, 'utf8'),
    at: j.at,
  };
}

function buildReaches() {
  const base = { x: 300, y: 540, k: 165, pose: 'stand', wear: 'shirt', mode: 'morning' };
  const s0 = jack(base).at;
  return [
    { label: '1. rest', o: base },
    { label: '2. reach out', o: { ...base, handR: { at: [s0.shoulderR[0] - 240, s0.shoulderR[1] - 40], pose: 'open' }, handL: { at: [s0.shoulderL[0] + 240, s0.shoulderL[1] + 20], pose: 'open' } } },
    { label: '3. reach up', o: { ...base, handR: { at: [s0.shoulderR[0] - 90, s0.headAt[1] - 110], pose: 'open' }, handL: { at: [s0.shoulderL[0] + 120, s0.headAt[1] - 80], pose: 'grip' } } },
    { label: '4. at knot', o: { ...base, handR: { at: [s0.knot[0] - 22, s0.knot[1] + 12], pose: 'grip' }, handL: { at: [s0.belt[0] + 170, s0.belt[1] + 120], pose: 'limp' } } },
    { label: '5. cup fwd', o: { ...base, handR: { at: [s0.belt[0] - 60, s0.belt[1] - 90], pose: 'cup' }, handL: { at: [s0.belt[0] + 60, s0.belt[1] - 90], pose: 'cup' } } },
    { label: '6. crossed', o: { ...base, handR: { at: [s0.shoulderL[0] - 26, s0.shoulderL[1] + 92], pose: 'grip' }, handL: { at: [s0.shoulderR[0] + 18, s0.shoulderR[1] + 88], pose: 'grip' } } },
  ];
}

function buildTransition12() {
  const floorLine = 945;
  const k = 112;
  const seq = [
    ['stand', 'bent', 0], ['stand', 'bent', 0.28], ['stand', 'bent', 0.62], ['bent', 'kneel', 0],
    ['bent', 'kneel', 0.34], ['bent', 'kneel', 0.68], ['kneel', 'floor', 0], ['kneel', 'floor', 0.22],
    ['kneel', 'floor', 0.45], ['kneel', 'floor', 0.68], ['kneel', 'floor', 0.88], ['floor', 'floor', 1],
  ];
  return seq.map(([p, to, m], i) => {
    const fOff = poseFloorOffset(p, to, m);
    const y = floorLine - (fOff * k) / 1000;
    const o = p === to || m === 0
      ? { x: 240, y, k, pose: p, wear: 'shirt', mode: 'tv' }
      : { x: 240, y, k, pose: p, to, mix: m, wear: 'shirt', mode: 'tv' };
    return { label: `${i + 1}: ${m > 0 && p !== to ? `${p}>${to} ${Math.round(m * 100)}%` : p}`, o, floorLine };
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
  let maxBytes = 0;

  // Render full 1080x1920 frames for match.mjs & measure SVG bytes
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    for (const key of [...KEYS, 'chair']) {
      const sp = POSE_SPEC[key];
      const bg = key === 'lap' ? '#131822' : key === 'table' ? '#241418' : '#14111c';
      const { svg, bytes, at } = bodySvg(sp, `0 0 ${W} ${H}`, bg);
      maxBytes = Math.max(maxBytes, bytes);
      const html = `<!doctype html><body style="margin:0;background:${bg};width:${W}px;height:${H}px;overflow:hidden">${svg}</body>`;
      await page.setContent(html);
      await page.screenshot({ path: path.join(outDir, `pose-${key}.png`) });
      const fmt = (p) => `${Math.round(p[0])},${Math.round(p[1])}`;
      console.log(`pose=${key} kb=${(bytes / 1024).toFixed(1)} belt=${fmt(at.belt)} knot=${fmt(at.knot)} shR=${fmt(at.shoulderR)} shL=${fmt(at.shoulderL)} elR=${fmt(at.elbowR)} elL=${fmt(at.elbowL)} wrR=${fmt(at.wristR)} wrL=${fmt(at.wristL)} knR=${fmt(at.kneeR)} knL=${fmt(at.kneeL)}`);
    }

    // Build ONE comprehensive contact sheet with every view requested
    const pairCards = [...KEYS, 'chair'].map((key) => {
      const sp = POSE_SPEC[key];
      const [cx, cy, cw, ch] = sp.crop.split(',').map(Number);
      const bg = key === 'lap' ? '#131822' : key === 'table' ? '#241418' : '#14111c';
      const { svg } = bodySvg(sp, `${cx} ${cy} ${cw} ${ch}`, bg);
      const refUri = toDataUri(path.join(refDir, sp.ref));
      const sx = -cx, sy = -cy;
      const refSvg = `<svg viewBox="${cx} ${cy} ${cw} ${ch}" width="100%" height="100%">`
        + `<image href="${refUri}" x="0" y="0" width="${W}" height="${H}"/></svg>`;
      return `<div class="pair"><div class="cap">${key.toUpperCase()} (painting | ours)</div><div class="two">`
        + `<div class="box">${refSvg}</div><div class="box">${svg}</div></div></div>`;
    }).join('');

    const yaws = [0, 45, 90, 135, 180, -135, -90, -45];
    const turnRow = (wear) => yaws.map((yaw) => {
      const { svg } = bodySvg({ x: 180, y: 460, k: 120, pose: 'stand', wear, yaw, mode: 'morning' }, '0 100 360 1040', '#242028');
      return `<div class="tile"><div class="cap">${wear} ${yaw}°</div><div class="box">${svg}</div></div>`;
    }).join('');

    const reachCards = buildReaches().map((r) => {
      const { svg } = bodySvg(r.o, '30 120 540 1020', '#242028');
      return `<div class="tile"><div class="cap">${r.label}</div><div class="box">${svg}</div></div>`;
    }).join('');

    const transCards = buildTransition12().map((tr) => {
      const guide = `<line x1="0" y1="${tr.floorLine}" x2="480" y2="${tr.floorLine}" stroke="#5c789a" stroke-width="3" stroke-dasharray="10 8"/>`;
      const { svg } = bodySvg(tr.o, '20 40 440 960', '#161420', guide);
      return `<div class="tile"><div class="cap">${tr.label}</div><div class="box">${svg}</div></div>`;
    }).join('');

    // Enlarged detail crops: shoes (-45, 45, 90, 135, -135), bent elbow, knees/crotch, collars (90, -90, 180), chair light
    const rKnot = buildReaches()[3].o;
    const rCross = buildReaches()[5].o;
    const zooms = [
      ['shoe -45°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: -45, mode: 'morning' }, '55 960 250 175'],
      ['shoe 45°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: 45, mode: 'morning' }, '55 960 250 175'],
      ['shoe 135°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: 135, mode: 'morning' }, '55 960 250 175'],
      ['shoe -135°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: -135, mode: 'morning' }, '55 960 250 175'],
      ['elbow bent', rKnot, '85 330 230 220'],
      ['crossed arms', rCross, '110 260 380 310'],
      ['knees/crotch', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: 0, mode: 'morning' }, '70 540 220 350'],
      ['collar 90°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: 90, mode: 'morning' }, '75 180 210 190'],
      ['collar 180°', { x: 180, y: 460, k: 120, pose: 'stand', wear: 'shirt', yaw: 180, mode: 'morning' }, '75 180 210 190'],
      ['chair light', POSE_SPEC.chair, '460 1280 500 500'],
    ].map(([cap, o, vb]) => {
      const { svg } = bodySvg(o, vb, '#1c1824');
      return `<div class="tile"><div class="cap">${cap}</div><div class="box">${svg}</div></div>`;
    }).join('');

    const sheetHtml = `<!doctype html><html><head><style>
      body{margin:0;padding:16px;background:#0e0d12;color:#eee;font:600 16px/1.2 system-ui,sans-serif}
      .sec{margin-bottom:14px}
      .hdr{font-size:18px;color:#9fc0f0;margin:0 0 8px 2px;letter-spacing:.5px}
      .pairs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .pair{background:#181620;border:1px solid #322f3f;padding:6px}
      .two{display:grid;grid-template-columns:1fr 1fr;gap:4px;height:430px}
      .grid8{display:grid;grid-template-columns:repeat(8,1fr);gap:8px}
      .grid8 .box{height:430px}
      .grid6{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
      .grid6 .box{height:380px}
      .grid10{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
      .grid10 .box{height:270px}
      .grid12{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}
      .grid12 .box{height:330px}
      .tile{background:#181620;border:1px solid #322f3f;padding:4px}
      .cap{font-size:13px;color:#d6d0dc;margin-bottom:4px;text-align:center}
      .box{width:100%;overflow:hidden;background:#14121b}
    </style></head><body>
      <div class="sec"><div class="hdr">1. POSES BESIDE PAINTINGS (bent, kneel, floor, lap, table, chair)</div><div class="pairs">${pairCards}</div></div>
      <div class="sec"><div class="hdr">2. STAND 8 SIDES — SHIRT</div><div class="grid8">${turnRow('shirt')}</div></div>
      <div class="sec"><div class="hdr">3. STAND 8 SIDES — SUIT</div><div class="grid8">${turnRow('suit')}</div></div>
      <div class="sec"><div class="hdr">4. SIX REACHES (incl. crossed arms)</div><div class="grid6">${reachCards}</div></div>
      <div class="sec"><div class="hdr">5. STAND TO FLOOR (12 frames)</div><div class="grid12">${transCards}</div></div>
      <div class="sec"><div class="hdr">6. ENLARGED DETAILS (shoes, elbow, crossed, knees, collars, chair light)</div><div class="grid10">${zooms}</div></div>
    </body></html>`;

    await page.setViewportSize({ width: 2400, height: 3450 });
    await page.setContent(sheetHtml);
    await page.screenshot({ path: path.join(outDir, 'sheet-jack5.jpg'), type: 'jpeg', quality: 92, fullPage: true });

    // Also save enlarged detail panel alone at high res so every shoe, elbow, knee & collar is razor-sharp
    const zoomHtml = `<!doctype html><html><head><style>
      body{margin:0;padding:12px;background:#0e0d12;color:#eee;font:600 18px system-ui,sans-serif}
      .grid10{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}
      .tile{background:#181620;border:1px solid #3a364a;padding:6px}
      .cap{font-size:16px;color:#e4dfea;margin-bottom:4px;text-align:center}
      .box{width:100%;height:380px;overflow:hidden;background:#14121b}
    </style></head><body><div class="grid10">${zooms}</div></body></html>`;
    await page.setViewportSize({ width: 2200, height: 860 });
    await page.setContent(zoomHtml);
    await page.screenshot({ path: path.join(outDir, 'zooms-jack5.jpg'), type: 'jpeg', quality: 94, fullPage: true });
    console.log(`max_body_kb=${(maxBytes / 1024).toFixed(1)} sheet=out/legend-gr/jackbody/sheet-jack5.jpg`);
  } finally {
    await browser.close();
  }
}

const arg1 = (process.argv[1] || '').replace(/\\/g, '/');
if (arg1.endsWith('/legend-gr-jackbody-poses-proof.mjs') || arg1 === 'legend-gr-jackbody-poses-proof.mjs') runProof();
