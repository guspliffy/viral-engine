// Rawhead sets (B1) STUB, first commit: export names + signatures so B2/B3/B5/B6 can import. Replaced by the real file next commit.
export const VIEWS = {};
export const cam = (view, t = 0, over = {}) => { throw new Error("rawhead-sets stub"); };
export const room = (LK, c, t, st = {}) => ({ back: "", inside: "", leaf: "", front: "", at: {}, cam: c, toString() { return ""; } });
export const door = (LK, c, st = {}) => ({ inside: "", leaf: "", toString() { return ""; } });
// plain rectangle until the real mask lands: wrap(svg) returns svg unclipped
export const slitMask = (c, crack = 0.55, swing = 0) => ({ id: "rhslit", defs: "", d: "", wrap: (svg) => svg });
export const surfaces = (c, o = {}) => ({});
