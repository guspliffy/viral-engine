// Rig for characters traced from their model sheets (traced.mjs). Joints sit where the sheet's body bends; a pose is a
// set of joint angles (deg, relative to the sheet pose). Rigid parts follow one bone; a limb part (sleeve, leg) is skinned
// over its two bones with a smooth blend at the elbow / knee, so its traced outline bends as one piece without a seam.
const rad = (d) => (d * Math.PI) / 180;
const rot = (p, c, a) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// R: rig data of one view: { joints: {name: [x, y]}, bones: {name: [parentBone|null, pivotJoint]}, bind: {part: bone | [upper, lower, blend]} }
// pose: { bone: deg } rotations about each bone's pivot, accumulated down the chain; pose.at = [dx, dy] moves the root;
// pose[bone + "S"] = 0..1 shortens that bone (a thigh pointing at the camera, a leg lifting in the front view).
export function solve(R, pose = {}) {
  const T = {};   // bone -> (p) => p'
  const order = Object.keys(R.bones);
  for (const b of order) {
    const [parent, pj] = R.bones[b], piv = R.joints[pj], a = rad(pose[b] ?? 0);
    const up = parent ? T[parent] : (p) => [p[0] + (pose.at?.[0] ?? 0), p[1] + (pose.at?.[1] ?? 0)];
    const sc = pose[b + "S"] ?? 1;   // foreshortening: the bone's part squashed toward its pivot along the sheet's vertical
    T[b] = sc === 1 ? (p) => up(rot(p, piv, a)) : (p) => up(rot([p[0], piv[1] + (p[1] - piv[1]) * sc], piv, a));
  }
  const parts = {};
  const lerp = (u, v, w) => [u[0] * (1 - w) + v[0] * w, u[1] * (1 - w) + v[1] * w];
  for (const [part, how] of Object.entries(R.bind)) {
    if (typeof how === "string") { parts[part] = T[how]; continue; }
    if (how.dangle) {   // hangs from its parent: the top stays put, the lower end follows its own bone (braid, cape)
      const [pa, b] = how.dangle, { y0, y1 } = how;
      parts[part] = (p) => lerp(T[pa](p), T[b](p), smooth(y0, y1, p[1])); continue;
    }
    if (how.skirt) {    // a skirt / tunic hem: follows the torso at the waist and, lower down, swings by k x the mean thigh angle
      const [pa, bN, bF] = how.skirt, { y0, y1, k = 0.7 } = how;
      const hN = R.joints[R.bones[bN][1]], hF = R.joints[R.bones[bF][1]], mid = [(hN[0] + hF[0]) / 2, (hN[1] + hF[1]) / 2];
      const a = rad(k * ((pose[bN] ?? 0) + (pose[bF] ?? 0)) / 2), s = (pose[bN + "S"] ?? 1) + (pose[bF + "S"] ?? 1) - 1;
      parts[part] = (p) => {
        const w = smooth(y0, y1, p[1]); if (w <= 0 || (a === 0 && s === 1)) return T[pa](p);
        const q = rot([p[0], mid[1] + (p[1] - mid[1]) * (1 - (1 - s) * w)], mid, a * w);
        return T[pa](q);
      };
      continue;
    }
    // two-bone skin: blend weight by position along the limb across the middle joint
    const [b1, b2, r = 0.09] = how, A = R.joints[R.bones[b1][1]], B = R.joints[R.bones[b2][1]];
    const ax = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(ax[0], ax[1]), d = [ax[0] / L, ax[1] / L];
    parts[part] = (p) => { const s = (p[0] - B[0]) * d[0] + (p[1] - B[1]) * d[1], w = smooth(-r, r, s), u = T[b1](p), v = T[b2](p); return [u[0] * (1 - w) + v[0] * w, u[1] * (1 - w) + v[1] * w]; };
  }
  return { bone: T, parts, joint: (j, b) => T[b](R.joints[j]) };
}

// building blocks for a character rig (resi-rig.mjs is the worked example)
export const BONES = {
  pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"],
  thighN: ["pelvis", "hipN"], shinN: ["thighN", "kneeN"], footN: ["shinN", "ankleN"],
  thighF: ["pelvis", "hipF"], shinF: ["thighF", "kneeF"], footF: ["shinF", "ankleF"],
  armN: ["torso", "shoulderN"], foreN: ["armN", "elbowN"], handN: ["foreN", "wristN"],
  armF: ["torso", "shoulderF"], foreF: ["armF", "elbowF"], handF: ["foreF", "wristF"],
  braidN: ["head", "braidN"], braidF: ["head", "braidF"], capeN: ["torso", "capeN"], capeF: ["torso", "capeF"],
};
// hanging and draped parts: braids swing from the nape, the cape flutters from the shoulders, the tunic hem follows
// the thighs (sitting, striding); y0 = where the part stops following its parent, y1 = where it fully follows its bone
export const DANGLE = (b, y0, y1, pa = "head") => ({ dangle: [pa, b], y0, y1 });
export const SKIRT = (y0 = 2.0, y1 = 1.62, k = 0.6) => ({ skirt: ["torso", "thighN", "thighF"], y0, y1, k });
export const LIMBS = {
  sleeveN: ["armN", "foreN"], sleeveF: ["armF", "foreF"], handN: "handN", handF: "handF",
  legN: ["thighN", "shinN"], legF: ["thighF", "shinF"], bootN: "footN", bootF: "footF",
};
export const HEAD = (parts) => Object.fromEntries(parts.map((p) => [p, "head"]));
export const TORSO = (parts) => Object.fromEntries(["backing", ...parts].map((p) => [p, "torso"]));
