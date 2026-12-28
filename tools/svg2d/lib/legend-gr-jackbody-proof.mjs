import { jack } from './legend-gr-jackbody.mjs';
import { head as jackHead } from './legend-gr-jack2.mjs';
import { nell } from './legend-gr-nell.mjs';

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: 'A', at: 0, end: 1 },
  { id: 'B', at: 1, end: 2 },
  { id: 'C', at: 2, end: 3 },
];

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, a, b, c) => (t <= a || t >= c ? 0 : t < b ? (t - a) / (b - a) : (c - t) / (c - b));

function chairOpts(t, withTieHands = true) {
  const breath = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
  const p1 = bump(t, 0.12, 0.34, 0.52);
  const p2 = bump(t, 0.54, 0.818, 0.98);
  const pull = clamp01(Math.max(p1 * 0.78, p2));
  const liftY = -38 * pull;
  const tie = withTieHands
    ? { on: true, pull, left: [315, 1298 + liftY], right: [525, 1298 + liftY] }
    : { on: true, pull };
  return {
    x: 560, y: 1800, k: 380, pose: 'chair', wear: 'shirt', mode: 'tv',
    breath, tie, light: { from: [1040, 1500], a: 1 }, t,
  };
}

function chairWithHead(t, { withTieHands = true, staticRest = false, wear = 'shirt', tieHands = null } = {}) {
  const restTie = tieHands
    ? { on: true, pull: 0, left: tieHands.left, right: tieHands.right }
    : (withTieHands ? { on: true, pull: 0, left: [315, 1298], right: [525, 1298] } : { on: true, pull: 0 });
  const base = staticRest
    ? {
      x: 560, y: 1800, k: 380, pose: 'chair', wear, mode: 'tv',
      breath: 0, tie: restTie, light: { from: [1040, 1500], a: 1 }, t: 0,
    }
    : { ...chairOpts(t, withTieHands), wear, past: (dt) => chairOpts(Math.max(0, t - dt), withTieHands) };
  const body = jack(base);
  const hd = jackHead({
    x: body.at.headAt[0], y: body.at.headAt[1], k: 380,
    yaw: 24, roll: body.at.headRoll, mode: 'tv', expr: 'asleep', blink: 1,
  });
  return { body, hd, svg: body.back + body.front + hd.back + hd.front + body.hands };
}

function standWithHead(opts, headOpts = {}) {
  const k = opts.k || 210;
  const body = jack({ pose: 'stand', ...opts });
  const hd = jackHead({
    x: body.at.headAt[0], y: body.at.headAt[1], k,
    yaw: opts.yaw || 0, roll: body.at.headRoll,
    mode: opts.mode || 'morning', expr: headOpts.expr || 'warm', ...headOpts,
  });
  return { body, hd, svg: body.back + body.front + hd.back + hd.front + body.hands };
}

export function draw(t) {
  if (t < 1) {
    const { svg } = chairWithHead(t);
    return `<rect width="1080" height="1920" fill="#18121a"/>${svg}`;
  }
  if (t < 2) {
    const u = t - 1;
    const yaw = ((u * 360) % 360) - 180;
    const wear = u < 0.5 ? 'shirt' : 'suit';
    const mode = wear === 'suit' ? 'morning' : 'morning';
    const { svg } = standWithHead({
      x: 540, y: 740, k: 205, yaw, wear, mode,
      light: { from: [980, 700], a: 0 }, t,
    });
    return `<rect width="1080" height="1920" fill="#222a3a"/>${svg}`;
  }
  const u = clamp01(t - 2);
  const reachX = 520 + Math.cos(u * Math.PI * 2) * 200;
  const reachY = 660 + Math.sin(u * Math.PI * 2) * 190;
  const poses = ['open', 'grip', 'cup', 'limp'];
  const pName = poses[Math.min(3, Math.floor(u * 4))];
  const { svg: jSvg } = standWithHead({
    x: 390, y: 735, k: 205, yaw: 12, wear: 'shirt', mode: 'tv',
    handL: { at: [reachX, reachY], pose: pName },
    light: { from: [1040, 1200], a: 1 }, t,
  });
  const nl = nell({
    x: 780, y: 1810, k: 225, yaw: -16, pose: 'stand',
    head: { mode: 'on', yaw: -18 }, light: { from: [1040, 1200], a: 1 }, t,
  });
  return `<rect width="1080" height="1920" fill="#2a141c"/>${nl.back}${nl.front}${nl.head}${nl.hands}${jSvg}`;
}

function chairWithNellSvg() {
  const { body, hd } = chairWithHead(0, {
    staticRest: true,
    tieHands: { left: [305, 1300], right: [545, 1298] },
  });
  const chairBack = '<path d="M-20,560 Q280,480 490,620 L760,920 L800,1450 L740,1850 L-20,1850Z" fill="#4f3318" stroke="#0b0918" stroke-width="6"/>';
  const armL = '<path d="M-10,1688 Q170,1672 248,1715 Q292,1758 296,1930 L-10,1930Z" fill="#6b441b" stroke="#0b0918" stroke-width="6"/>';
  const armR = '<path d="M740,1748 Q880,1615 1095,1695 L1095,1930 L740,1930Z" fill="#5e3a18" stroke="#0b0918" stroke-width="6"/>';
  const nl = nell({
    x: 760, y: 1885, k: 325, yaw: -22, pose: 'stand',
    handR: { at: [305, 1300], pose: 'pull' },
    handL: { at: [545, 1298], pose: 'pull' },
    head: { mode: 'side', x: 542, y: 818, yaw: -8, tilt: -20 },
    light: { from: [1040, 1500], a: 1 },
  });
  return `<rect width="1080" height="1920" fill="#170f18"/>${chairBack}${nl.back}${nl.front}${body.back}${body.front}${hd.back}${hd.front}${armL}${armR}${body.hands}${nl.head}${nl.hands}`;
}

function svgDoc(w, h, inner, vb = `0 0 ${w} ${h}`) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`;
}

function buildStandRulerPair() {
  // Exact 600 x 1840 standing ruler frame: belt (297, 700), head height k = 210
  const sh = standWithHead({
    x: 297, y: 700, k: 210, yaw: 0, wear: 'shirt', mode: 'morning',
    light: { from: [540, 480], a: 0 },
  });
  const su = standWithHead({
    x: 297, y: 700, k: 210, yaw: 0, wear: 'suit', mode: 'morning',
    light: { from: [540, 480], a: 0 },
  });
  return {
    sh, su,
    shirtSvg: svgDoc(600, 1840, `<rect width="600" height="1840" fill="#252c3e"/>${sh.svg}`),
    suitSvg: svgDoc(600, 1840, `<rect width="600" height="1840" fill="#252c3e"/>${su.svg}`),
  };
}

function buildTurnSvg() {
  const yaws = [0, 45, 90, 135, 180, -135, -90, -45];
  let out = '<rect width="1600" height="960" fill="#232b3c"/>';
  yaws.forEach((yaw, i) => {
    const cx = 100 + i * 200;
    const sh = standWithHead({ x: cx, y: 205, k: 50, yaw, wear: 'shirt', mode: 'morning', light: { from: [cx + 220, 200], a: 0 } });
    const su = standWithHead({ x: cx, y: 675, k: 50, yaw, wear: 'suit', mode: 'morning', light: { from: [cx + 220, 680], a: 0 } });
    out += sh.svg + su.svg + `<text x="${cx}" y="28" fill="#d8e0f0" font-size="18" font-family="sans-serif" text-anchor="middle">${yaw}°</text>`;
  });
  return svgDoc(1600, 960, out);
}

function buildReachSvg() {
  const cases = [
    { label: 'limp rest', hR: null, hL: null },
    { label: 'open high', hR: { at: [72, 132], pose: 'open' }, hL: { at: [248, 136], pose: 'open' } },
    { label: 'grip collar', hR: { at: [148, 185], pose: 'grip' }, hL: { at: [225, 315], pose: 'open' } },
    { label: 'cup low', hR: { at: [130, 330], pose: 'cup' }, hL: { at: [194, 326], pose: 'cup' } },
    { label: 'reach wide', hR: { at: [28, 225], pose: 'open' }, hL: { at: [294, 220], pose: 'grip' } },
    { label: 'cross chest', hR: { at: [212, 238], pose: 'grip' }, hL: { at: [110, 272], pose: 'limp' } },
  ];
  let out = '<rect width="1920" height="620" fill="#251d2a"/>';
  const metrics = [];
  cases.forEach((cs, i) => {
    const ox = i * 320;
    const shift = (h) => (h ? { ...h, at: [h.at[0] + ox, h.at[1]] } : null);
    const { body, svg } = standWithHead({
      x: ox + 160, y: 262, k: 62, yaw: 10, wear: 'shirt', mode: 'tv',
      handR: shift(cs.hR), handL: shift(cs.hL),
      light: { from: [ox + 300, 240], a: 0.9 },
    });
    const dLen = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) / 62;
    metrics.push(`${cs.label}: U=${dLen(body.at.shoulderL, body.at.elbowL).toFixed(2)}k L=${dLen(body.at.elbowL, body.at.wristL).toFixed(2)}k`);
    out += svg + `<text x="${ox + 160}" y="26" fill="#e6dcd4" font-size="18" font-family="sans-serif" text-anchor="middle">${cs.label}</text>`;
  });
  return { svg: svgDoc(1920, 620, out), metrics };
}

function buildPullsSvg() {
  const cols = 6, rows = 2, cw = 320, ch = 360;
  let out = `<rect width="${cols * cw}" height="${rows * ch}" fill="#1a121b"/>`;
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const col = i % cols, row = Math.floor(i / cols);
    const { body, svg } = chairWithHead(t);
    const gx = col * cw, gy = row * ch;
    out += `<g transform="translate(${gx} ${gy})"><svg width="${cw}" height="${ch}" viewBox="0 650 1080 1270">`
      + `<line x1="0" y1="1312" x2="1080" y2="1312" stroke="#5b7aa6" stroke-width="2" stroke-dasharray="10 8" opacity="0.5"/>`
      + `<line x1="0" y1="1080" x2="1080" y2="1080" stroke="#a67c5b" stroke-width="2" stroke-dasharray="10 8" opacity="0.45"/>`
      + `${svg}</svg>`
      + `<text x="12" y="22" fill="#d8d4e0" font-size="15" font-family="sans-serif">f${i + 1} p=${Math.round(chairOpts(t).tie.pull * 100)}% kY=${Math.round(body.at.knot[1])} shY=${Math.round(body.at.shoulderL[1])}</text></g>`;
  }
  return svgDoc(cols * cw, rows * ch, out);
}

async function runCli() {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const outDir = path.resolve('out/legend-gr/jackbody');
  fs.mkdirSync(outDir, { recursive: true });

  const restChair = chairWithHead(0, { staticRest: true });
  const standPair = buildStandRulerPair();
  const sz = (b) => (Buffer.byteLength(b.back + b.front + b.hands) / 1024).toFixed(1);
  console.log(`bodyKB chair=${sz(restChair.body)} shirt=${sz(standPair.sh.body)} suit=${sz(standPair.su.body)}`);

  const standTargets = {
    shoulderR: [164, 370], shoulderL: [452, 370],
    elbowR: [104, 618], elbowL: [476, 626],
    wristR: [162, 830], wristL: [448, 864],
    belt: [297, 700], kneeR: [218, 1295], kneeL: [370, 1295],
    ankleR: [232, 1650], ankleL: [356, 1660],
  };
  const sErrs = Object.entries(standTargets).map(([k, [tx, ty]]) => {
    const p = standPair.sh.body.at[k];
    return `${k}:${Math.hypot(p[0] - tx, p[1] - ty).toFixed(1)}px`;
  });
  console.log('standErr:', sErrs.join(' '));

  const chairSvg = svgDoc(W, H, `<rect width="1080" height="1920" fill="#18121a"/>${restChair.svg}`);
  const nellChairSvg = svgDoc(W, H, chairWithNellSvg());
  const turnSvg = buildTurnSvg();
  const reach = buildReachSvg();
  const pullsSvg = buildPullsSvg();
  console.log('reach:', reach.metrics.join(' | '));

  const toDataUri = (rel) => 'data:image/jpeg;base64,' + fs.readFileSync(path.resolve(rel)).toString('base64');
  const k1Uri = toDataUri('storyboards/series/legend/green-ribbon/design/ref/k1-first-v2.jpg');
  const rulerUri = toDataUri('storyboards/series/legend/green-ribbon/design/jack/stand-ruler.jpg');

  let pwMod;
  try { pwMod = await import('playwright'); } catch { pwMod = await import('playwright-core'); }
  const browser = await pwMod.chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    // 1. Standalone chair image (1080x1920) for match.mjs
    await page.setContent(`<!doctype html><body style="margin:0;background:#18121a">${chairSvg}</body>`);
    await page.screenshot({ path: path.join(outDir, 'chair-k1.jpg'), type: 'jpeg', quality: 92 });

    // 2. Standalone standing shirt & suit (600x1840 in ruler units) for match.mjs
    await page.setViewportSize({ width: 600, height: 1840 });
    await page.setContent(`<!doctype html><body style="margin:0;background:#252c3e">${standPair.shirtSvg}</body>`);
    await page.screenshot({ path: path.join(outDir, 'stand-shirt.jpg'), type: 'jpeg', quality: 92 });
    await page.setContent(`<!doctype html><body style="margin:0;background:#252c3e">${standPair.suitSvg}</body>`);
    await page.screenshot({ path: path.join(outDir, 'stand-suit.jpg'), type: 'jpeg', quality: 92 });

    // 3. ONE combined sheet: chair beside k1 (same size), chair+Nell, standing both outfits LARGE beside stand-ruler.jpg (same size), 8-angle turn, 6 reaches, 12 pulls
    await page.setViewportSize({ width: 2400, height: 4200 });
    const flexSvg = (s) => s.replace(/width="\d+" height="\d+"/, 'style="width:100%;height:auto;display:block"');
    const html = `<!doctype html><body style="margin:0;padding:16px;background:#111319;color:#e6e2dc;font-family:sans-serif">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;align-items:start">
        <div><div style="font-size:16px;margin-bottom:4px">1a. k1 painting</div><img src="${k1Uri}" style="width:100%;display:block"/></div>
        <div><div style="font-size:16px;margin-bottom:4px">1b. Jack chair (same size)</div>${flexSvg(chairSvg)}</div>
        <div><div style="font-size:16px;margin-bottom:4px">2. Chair + Nell</div>${flexSvg(nellChairSvg)}</div>
      </div>
      <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px;align-items:start;margin-top:16px">
        <div><div style="font-size:16px;margin-bottom:4px">3a. stand-ruler.jpg (shirt + suit)</div><img src="${rulerUri}" style="width:100%;display:block"/></div>
        <div><div style="font-size:16px;margin-bottom:4px">3b. Jack standing shirt (same size)</div>${flexSvg(standPair.shirtSvg)}</div>
        <div><div style="font-size:16px;margin-bottom:4px">3c. Jack standing suit (same size)</div>${flexSvg(standPair.suitSvg)}</div>
      </div>
      <div style="margin-top:16px"><div style="font-size:16px;margin-bottom:4px">4. 8-angle turnaround (shirt + suit)</div>${flexSvg(turnSvg)}</div>
      <div style="margin-top:16px"><div style="font-size:16px;margin-bottom:4px">5. 6 hand reaches</div>${flexSvg(reach.svg)}</div>
      <div style="margin-top:16px"><div style="font-size:16px;margin-bottom:4px">6. 12 frames of breath &amp; two tie pulls</div>${flexSvg(pullsSvg)}</div>
    </body>`;
    await page.setContent(html);
    await page.screenshot({ path: path.join(outDir, 'sheet.jpg'), type: 'jpeg', quality: 88, fullPage: true });
    console.log('wrote chair-k1.jpg, stand-shirt.jpg, stand-suit.jpg, sheet.jpg');
  } finally {
    await browser.close();
  }
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());
if (isMain) runCli().catch((e) => { console.error(e.stack || e); process.exitCode = 1; });
