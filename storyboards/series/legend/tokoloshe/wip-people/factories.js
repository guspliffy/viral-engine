// =====================================================================================================================================================
// FACTORIES, POSES
export const girl = (o = {}) => ({ name: "girl", prop: SETS.girl, o, look: "legend" });
export const gogo = (o = {}) => ({ name: "gogo", prop: SETS.gogo, o, look: "legend" });
export const PEOPLE_KEYS = { girl, gogo };
const blinkOf = (t, seed, noBlink) => { if (noBlink) return 0; const ph = (t + seed * 1.37) % 4.6; return ph < 0.16 ? Math.sin(Math.PI * ph / 0.16) : 0; };
const SEED = { girl: 0.3, gogo: 2.9 };
const LEG0 = { L: { hip: 0, knee: 0 }, R: { hip: 0, knee: 0 } };
// standing pose (kit-compatible name): t drives breath; o.blinks = [times] forces blinks instead of the automatic ones
export function stand(t = 0, o = {}, who = "girl") { const bl = (o.blinks ?? []).reduce((m, b) => Math.max(m, 1 - Math.abs(t - b - 0.06) / 0.06), 0); return { t, blink: Math.max(0, bl, o.blinks ? 0 : blinkOf(t, SEED[who], o.noBlink)), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0 }, expr: o.expr ?? {} }; }
const base = (who, t, o, p) => ({ t, blink: blinkOf(t, SEED[who], o.noBlink), legs: LEG0, hands: {}, head: { yaw: 0, tilt: 0, nod: 0, ...(o.head ?? {}) }, ...p, expr: { ...(p.expr ?? {}), ...(o.expr ?? {}) }, ...(o.at || o.flip ? { at: { ...(p.at ?? {}), ...(o.at ?? {}), ...(o.flip ? { flip: true } : {}) } } : {}) });
const sw = (a, b, k) => a + (b - a) * k;   // blend
export const POSES = {
  girl: {
    stand: (t, o) => base("girl", t, o, { at: { yaw: 40 }, expr: { brow: 0 } }),
  },
  gogo: {
    stand: (t, o) => base("gogo", t, o, { at: { yaw: 40 }, pitch: 8, expr: { brow: 0 } }),
  },
};
export const POSE_NAMES = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, Object.keys(v)]));
export function pose(who, name, t = 0, o = {}) { const g = POSES[who]?.[name]; if (!g) throw new Error(`TP.pose: no pose ${who}.${name} (have ${POSE_NAMES[who]?.join(", ")})`); return g(t, o); }
