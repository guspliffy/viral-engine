import * as WX from "./legend-wen-props.mjs";
export const SHOTS = [32];
export const shot = (n, t, x) => WX.bowlShot({ t, u: x.u, growl: (t - x.cues.growlJosie) / 1.3 });
