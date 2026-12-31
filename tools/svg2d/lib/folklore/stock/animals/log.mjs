// The animals' own leg log: the proof check (../proof/animals-check.mjs) reads it. Off in a normal render.
export const LIMBS = { on: false, list: [] };
export const logLimb = (e) => { if (LIMBS.on) LIMBS.list.push(e); };
