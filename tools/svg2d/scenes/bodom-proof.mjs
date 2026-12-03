// Lake Bodom 2.5D PROOF scene (T4, 3 Dec 2026): one plate shot per render, PROOF_SHOT = 1 | 3 | 11 | 18 | 21 (default 1); the shot's own seconds.
// USAGE (the director reads this):
//   PROOF_SHOT=11 node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-proof.mjs out/bodom/proof/shot11.mp4 --force "proof: no captions"
//   PROOF_SHOT=11 node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-proof.mjs x.mp4 --stills 0,1.2,2.4 --dir out/bodom/proof/s11
//   then node tools/svg2d/oldcel-finish.mjs in.mp4 out.mp4. Rows + people: tools/svg2d/lib/bodom-p25-shots.mjs. No sound, no captions.
import { shotFrame, shotDur } from "../lib/bodom-p25-shots.mjs";
const ID = +(process.env.PROOF_SHOT || 1);
export const W = 1080, H = 1920, FPS = 30, DUR = shotDur(ID);
export const TIMELINE = [{ id: `shot${ID}`, at: 0, end: DUR }];
export function draw(t) { return shotFrame(ID, Math.min(t, DUR - 1e-6), { bg: process.env.PROOF_BG }); }
export const probe = () => null;
