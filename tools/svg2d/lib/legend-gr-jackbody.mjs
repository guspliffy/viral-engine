import { n } from './legend-gr-nell/ink.mjs';
import { logHead, logArm, logHand, logLeg } from './limbs.mjs';
import { rig } from './legend-gr-jack-parts/jack-rig.mjs';
import { colours } from './legend-gr-jack-parts/jack-pal.mjs';
import { drawChair } from './legend-gr-jack-parts/jack-chair.mjs';
import { drawStand } from './legend-gr-jack-parts/jack-stand.mjs';
import { drawGroundPose } from './legend-gr-jack-parts/jack-poses-ground.mjs';
import { drawLap, drawTable } from './legend-gr-jack-parts/jack-poses-scene.mjs';
import { armArt } from './legend-gr-jack-parts/jack-arms.mjs';
import { drawTie } from './legend-gr-jack-parts/jack-tie.mjs';

export const POSES = ['chair', 'stand', 'bent', 'kneel', 'floor', 'lap', 'table'];
export const WEARS = ['shirt', 'suit'];

export function jack(o = {}) {
  const pose = o.pose ?? 'stand';
  const opts = {
    x: o.x ?? 540,
    y: o.y ?? 1200,
    k: o.k ?? 300,
    yaw: o.yaw ?? 0,
    pose,
    wear: o.wear ?? (pose === 'lap' ? 'suit' : 'shirt'),
    ...o,
  };

  const r = rig(opts);
  const c = colours(r);
  const tieArt = drawTie(c);
  let layers;
  if (!c.blendActive && c.pose === 'chair') layers = drawChair(c, armArt, tieArt);
  else if (!c.blendActive && c.pose === 'stand') layers = drawStand(c, armArt, tieArt);
  else if (!c.blendActive && c.pose === 'lap') layers = drawLap(c, armArt, tieArt);
  else if (!c.blendActive && c.pose === 'table') layers = drawTable(c, armArt, tieArt);
  else layers = drawGroundPose(c, armArt, tieArt);

  const sc = opts.k / 1000;
  const wrap = (s) => (s
    ? `<g stroke-linecap="round" stroke-linejoin="round" transform="translate(${n(opts.x)} ${n(opts.y)}) scale(${n(sc * 1000) / 1000})">${s}</g>`
    : '');

  const back = wrap(`<defs>${c.defs}</defs>${layers.back}`);
  const front = wrap(layers.front);
  const hands = wrap(layers.hands);

  const at = {};
  for (const [key, val] of Object.entries(c.at)) {
    at[key] = Array.isArray(val) ? c.screen(val) : val;
  }

  // Point 9: Limb logs in every pose so headcheck, armcheck, handcheck, legcheck judge Jack
  if (Array.isArray(globalThis.__HEADLOG) || Array.isArray(globalThis.__ARMLOG)
    || Array.isArray(globalThis.__HANDLOG) || Array.isArray(globalThis.__LEGLOG)) {
    const fig = o.owner ?? 'jack';
    const kPx = opts.k;
    const headW = kPx * 0.72;
    const pose = c.pose;
    const sideProf = Math.abs(c.cs) < 0.25;
    const view = (pose === 'table' || c.cs < -0.5) ? 'back'
      : (sideProf || pose === 'lap') ? 'side' : 'front';
    const rollRad = (at.headRoll || 0) * Math.PI / 180;
    const head = at.headAt;
    const jaw = [head[0] - Math.sin(rollRad) * kPx * 0.44, head[1] + Math.cos(rollRad) * kPx * 0.44];
    const neckTop = [jaw[0] + (head[0] - jaw[0]) * 0.25, jaw[1] + (head[1] - jaw[1]) * 0.25];
    const colTopMid = r.collarTopR && r.collarTopL
      ? [(c.screen(r.collarTopR)[0] + c.screen(r.collarTopL)[0]) * 0.5, (c.screen(r.collarTopR)[1] + c.screen(r.collarTopL)[1]) * 0.5]
      : null;
    const neckBase = (colTopMid && pose !== 'bent')
      ? colTopMid
      : [jaw[0] - Math.sin(rollRad) * kPx * 0.18, jaw[1] + Math.cos(rollRad) * kPx * 0.18];

    logHead({
      owner: fig, head, rot: at.headRoll || 0, headH: kPx, headW,
      jaw, neckTop, neckBase, k: 1, view,
      hidden: pose === 'bent' || pose === 'table',
    });

    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    for (const s of ['R', 'L']) {
      const a = c.info[s];
      const hiddenArm = ((pose === 'lap' || pose === 'table') && s === 'L' && !a.manual)
        || (pose === 'stand' && !c.blendActive && sideProf && a.far && !a.manual);
      if (hiddenArm) continue;
      const sh = at['shoulder' + s], el = at['elbow' + s], wr = at['wrist' + s], gr = at['grip' + s];
      const hLen = Math.max(kPx * 0.25, dist(wr, gr));
      const uLen = dist(sh, el), fLen = dist(el, wr);
      const cuff = opts.wear === 'suit' ? wr : [el[0] + (wr[0] - el[0]) * 0.22, el[1] + (wr[1] - el[1]) * 0.22];
      const fore = pose === 'stand' ? 1 : Math.max(0.45, Math.min(1, (uLen + fLen) / (kPx * 2.1)));
      const holding = (pose === 'kneel' && s === 'R' && !!opts.grip) || pose === 'floor';
      logArm({
        owner: `${fig}.${s}`, shoulder: sh, elbow: el, wrist: wr,
        k: 1, o: [0, 0], headH: kPx, headW, handLen: hLen, sleeveW: kPx * 0.34,
        cuff, glove: wr, midX: at.belt[0],
        side: sideProf || pose === 'lap' || pose === 'table',
        holding, fore, under: !!a.far,
        real: pose === 'stand' ? undefined : [1.18, 1.0],
      });
      const vWG = [gr[0] - wr[0], gr[1] - wr[1]];
      const isFist = pose === 'kneel' || pose === 'floor' || (pose === 'bent' && s === 'R');
      const tip = isFist ? [gr[0] + vWG[0] * 0.45, gr[1] + vWG[1] * 0.45] : [gr[0] + vWG[0] * 0.72, gr[1] + vWG[1] * 0.72];
      const hPose = isFist ? (holding ? 'hold' : 'grip') : (pose === 'table' || pose === 'bent' ? 'open' : 'palm');
      logHand({
        owner: `${fig}.${s}`, wrist: wr, tip, grip: gr, pose: hPose,
        k: 1, o: [0, 0], headH: kPx,
        cover: a.inPocket ? 'trouser pocket' : undefined,
        holds: (pose === 'kneel' && s === 'R' && opts.grip) ? 'scissors' : (pose === 'floor' ? 'tie' : undefined),
      });
    }

    const fwdX = pose === 'lap' || pose === 'table' ? 0.85 : (pose === 'floor' ? 0.7 : c.sn);
    for (const s of ['R', 'L']) {
      const hipLocal = r['hip' + s];
      const hip = hipLocal ? c.screen(hipLocal)
        : [at.belt[0] + (s === 'R' ? -0.35 : 0.35) * kPx, at.belt[1] + 0.55 * kPx];
      const kn = at['knee' + s], ank = at['ankle' + s];
      const dir = (pose === 'stand' && Math.abs(c.cs) > 0.7) ? (s === 'R' ? -1 : 1) : (fwdX >= 0 ? 1 : -1);
      const planted = pose === 'stand' || pose === 'bent' || (pose === 'floor' && s === 'L');
      const heel = pose === 'floor' && s === 'R'
        ? [ank[0], ank[1] + 0.05 * kPx]
        : [ank[0] - dir * 0.16 * kPx, ank[1] + (pose === 'bent' ? 0.25 : 0.6) * kPx];
      const toe = pose === 'floor' && s === 'R'
        ? [ank[0] + 0.35 * kPx, ank[1] + 0.14 * kPx]
        : [ank[0] + dir * (pose === 'floor' ? 0.8 : 0.52) * kPx, ank[1] + (pose === 'bent' ? 0.28 : 0.62) * kPx];
      const legFore = pose === 'stand' ? 1 : (pose === 'bent' ? 0.65 : 0.55);
      logLeg({
        owner: `${fig}.${s}`, fig, hip, knee: kn, ankle: ank, heel, toe,
        k: 1, headH: kPx, fwd: [fwdX, 0], fore: legFore, planted,
        pelvis: at.belt,
        edge: pose === 'chair' || pose === 'kneel' || pose === 'table' || pose === 'lap',
      });
    }
  }

  return { back, front, hands, at, miss: c.miss };
}
