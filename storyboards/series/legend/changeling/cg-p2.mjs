// The Changeling board, PART 2: shots 14-24 (36.74-76.32 at 1x; shot 13 is CUT).
// Owner: the part builder. cg.mjs concatenates the three parts' `shots` arrays (P1, P2, P3) into the timeline.
// Shot object shape (full contract + the kit K in the header of cg.mjs):
//   { id: "14", at: 36.74, end: 40.79, fn: (u, x) => svgString /* one full <svg> page; x = { t: T, u, dur, s, K } */,
//     cam: (u, x) => ({ z, cx, cy }) /* spec CAMERA */, cap: { x, y, width, ph: "A|B|C" } | null /* spec CAP + phrase splits */ }
// Each framing is its own entry; the first starts at 36.74 and the last ends at 76.32 (the board checks the gaps).
// Register faces with x.K.face(x, y, r) (page px), the iron / living bodies with x.K.iron / x.K.alive. Use x.K.fig / mom / seated / wise / clipY / babyIn / outView / mixPose.
export const shots = [];
