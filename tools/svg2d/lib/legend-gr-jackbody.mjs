import { n } from './legend-gr-nell/ink.mjs';
import { rig } from './legend-gr-jack-parts/jack-rig.mjs';
import { colours } from './legend-gr-jack-parts/jack-pal.mjs';
import { drawChair } from './legend-gr-jack-parts/jack-chair.mjs';
import { drawStand } from './legend-gr-jack-parts/jack-stand.mjs';
import { armArt } from './legend-gr-jack-parts/jack-arms.mjs';
import { drawTie } from './legend-gr-jack-parts/jack-tie.mjs';

export const POSES = ['chair', 'stand'];
export const WEARS = ['shirt', 'suit'];

export function jack(o = {}) {
  const opts = {
    x: o.x ?? 540,
    y: o.y ?? 1200,
    k: o.k ?? 300,
    yaw: o.yaw ?? 0,
    pose: o.pose ?? 'stand',
    wear: o.wear ?? 'shirt',
    ...o,
  };

  const r = rig(opts);
  const c = colours(r);
  const tieArt = drawTie(c);
  const layers = c.pose === 'chair'
    ? drawChair(c, armArt, tieArt)
    : drawStand(c, armArt, tieArt);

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
