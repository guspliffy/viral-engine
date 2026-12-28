import { n } from './legend-gr-nell/ink.mjs';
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

  return { back, front, hands, at, miss: c.miss };
}
