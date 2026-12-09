// Character kit: skeleton (3 Dec 2026, SPEC.md). Proportion sets, bone lengths, 3D two-bone IK, solve(pose, prop) -> joints, projection.
// Figure space: unit = one head height (hh); origin = floor point under the pelvis at rest; +y up, +z the figure's forward,
// +x the figure's LEFT. Pure functions: no Math.random, no wall clock.
export const D2R = Math.PI / 180;
export const n = (v) => Math.round(v * 10) / 10;
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// joint heights at rest (hh) and the bone lengths they give. Bone lengths are FIXED per set.
const mk = (H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch) => ({ H, hip, knee, ankle, shoulder, neck, head, sw, hw, ua, fa, hand, foot, hunch });
export const PROPS = {
  adult: mk(7.0, 3.6, 1.95, 0.28, 5.75, 5.9, 6.5, 0.95, 0.6, 1.35, 1.2, 0.75, 1.0, 0),
  woman: mk(6.8, 3.5, 1.9, 0.27, 5.6, 5.75, 6.3, 0.82, 0.62, 1.3, 1.15, 0.7, 0.92, 0),
  child: mk(5.6, 2.75, 1.5, 0.24, 4.35, 4.45, 5.1, 0.7, 0.48, 1.0, 0.92, 0.6, 0.8, 0),
  elder: mk(6.8, 3.5, 1.9, 0.27, 5.55, 5.7, 6.25, 0.88, 0.6, 1.3, 1.15, 0.72, 0.95, 14),
  hag: mk(6.4, 3.3, 1.8, 0.26, 5.2, 5.3, 5.75, 0.8, 0.58, 1.3, 1.15, 0.75, 1.0, 34),
  tall: mk(9.5, 5.0, 2.7, 0.36, 7.9, 8.05, 8.75, 1.1, 0.7, 1.95, 1.75, 1.0, 1.3, 0),
  // the folklore first look (SKIN-RULES): slim bodies, longer limbs, smaller heads; slimmer drawing widths
  slim: mk(7.8, 4.05, 2.2, 0.3, 6.55, 6.7, 7.3, 0.92, 0.56, 1.55, 1.35, 0.75, 1.05, 0),
  slimWoman: mk(7.6, 3.95, 2.15, 0.29, 6.38, 6.52, 7.1, 0.8, 0.62, 1.5, 1.3, 0.7, 0.95, 0),
  slimChild: mk(6.4, 3.2, 1.75, 0.26, 5.15, 5.28, 5.9, 0.72, 0.5, 1.2, 1.08, 0.62, 0.85, 0),
};
for (const k of ["slim", "slimWoman", "slimChild"]) Object.assign(PROPS[k], { armW: 0.3, legW: 0.42, neckW: 0.28, pelvisBack: 0.27 });
// the crime look (4 Dec 2026, storyboards/series/crime/malloy/DESIGN-PEOPLE.md s1): 3.5 to 5 head people, one k for everyone. mk args + hunch, then the drawing widths armW, legW, neckW, torsoDepth.
// mikeBig = the charity coat (shoulders 0.78 half-w, armW 0.48, torsoDepth 0.85). Feet and hands are the sets' own (hand = wrist to fingertip in hh).
const mkc = (a, w) => ({ ...mk(...a), armW: w[0], legW: w[1], neckW: w[2], torsoDepth: w[3] });
PROPS.mike = mkc([3.45, 1.2, 0.68, 0.16, 2.14, 2.35, 2.95, 0.48, 0.42, 0.46, 0.42, 0.36, 0.52, 10], [0.33, 0.44, 0.42, 0.78]);   // r2 4 Dec: shoulders sloped (joint 0.21 hh under the neck), narrower, deeper belly
PROPS.mikeBig = { ...PROPS.mike, sw: 0.78, armW: 0.48, torsoDepth: 0.85 };
PROPS.tony = mkc([3.7, 1.3, 0.72, 0.16, 2.52, 2.6, 3.2, 0.8, 0.58, 0.52, 0.48, 0.44, 0.55, 0], [0.46, 0.48, 0.52, 0.9]);
PROPS.red = mkc([4.6, 1.95, 1.05, 0.18, 3.28, 3.35, 4.1, 0.5, 0.36, 0.75, 0.7, 0.38, 0.62, 6], [0.26, 0.32, 0.26, 0.45]);
PROPS.undertaker = mkc([5.0, 2.1, 1.12, 0.18, 3.72, 3.8, 4.45, 0.42, 0.36, 0.8, 0.75, 0.4, 0.6, 12], [0.24, 0.3, 0.24, 0.4]);
PROPS.fruit = mkc([3.5, 1.1, 0.6, 0.15, 2.34, 2.4, 3.0, 0.5, 0.72, 0.44, 0.4, 0.38, 0.5, 0], [0.34, 0.5, 0.46, 0.95]);
PROPS.plain = mkc([3.9, 1.5, 0.82, 0.16, 2.72, 2.8, 3.4, 0.45, 0.38, 0.55, 0.5, 0.34, 0.48, 0], [0.28, 0.34, 0.3, 0.5]);
// the two crime bases (9 Dec 2026, DESIGN-TALKER 1 and 5; the designer's final numbers): lean 7.5 heads, long leg, suit-cloth widths (not `slim`); compact 7.15 heads, short leg, soft column.
// `talker` is an alias of lean (the Talker stands on the lean base). Both are presets of the parametric bodies below (bodyOf), not the only options.
PROPS.lean = mkc([7.5, 3.9, 2.05, 0.3, 6.1, 6.30, 7.0, 0.88, 0.68, 1.4, 1.2, 0.70, 1.0, 0], [0.36, 0.62, 0.34, 0.5]);
PROPS.compact = mkc([7.15, 3.65, 1.95, 0.28, 5.83, 6.07, 6.65, 0.78, 0.80, 1.2, 1.08, 0.66, 0.95, 0], [0.40, 0.72, 0.32, 0.58]);
PROPS.talker = PROPS.lean;
export const CRIME_SETS = ["mike", "mikeBig", "tony", "red", "undertaker", "fruit", "plain"];
const DEF = { armW: 0.36, legW: 0.5, neckW: 0.32, torsoDepth: 0.55, pelvisFront: 0.28, pelvisBack: 0.31 };
// the hips (Fable 5.2 design, 3 Dec 2026, Jonny "the hips look weird"): each thigh is DRAWN from hipX, inside the hip joint, so the hips are no wider than the waist + 0.03 hh (the joints and moves keep hw), and the pelvis is one rounded
// bean in the bottom garment colour (body.mjs pelvisShape): front pelvisFront, seat pelvisBack behind the joint, half width hipX + legW * 0.44 + 0.03
// the waist rule (4 Dec 2026): the waist sits 0.7 hh above the hip, but never higher than 0.45 of the hip-to-shoulder run, so a 3.5-head set (Mike: hip 1.2, shoulder 2.28) keeps 0.54 hh of chest
// instead of 0.38; every 7-head set has run >= 1.6 hh, so they all keep exactly 0.7. A set may name its own `waistUp`.
export const waistUp = (P) => P.waistUp ?? Math.min(0.7, 0.45 * (P.shoulder - P.hip));
// a set by name, or a board's own object with the same fields; defaults for the drawing widths; derived bones
export function propOf(prop = "adult") {
  const P = typeof prop === "string" ? PROPS[prop] : prop;
  if (!P) throw new Error(`kit: unknown proportion set ${prop}`);
  if (P._d) return P;
  const Q = { ...DEF, ...P };
  Q.hipX = Q.hipX ?? Q.hw * 0.95 - Q.legW * 0.44;   // Jonny 3 Dec: the hips are never wider than the body: bean half width hipX + legW * 0.44 + 0.03 = the waist (hw * 0.95) + 0.03, the torso meets it flush
  Q.thigh = Q.hip - Q.knee; Q.shin = Q.knee - Q.ankle; Q.waistUp = Q.waistUp ?? waistUp(Q); Q.waistH = Q.hip + Q.waistUp; Q.upper = Q.shoulder - Q.waistH;
  Object.defineProperty(Q, "_d", { value: true });
  return Q;
}

// ---- parametric bodies (9 Dec 2026, Jonny: "different body types, not just repetitions of 2-3"). bodyOf(spec) -> a prop object propOf accepts (a board's `prop`, a clip's `prop`, a PROPS entry).
// spec = { base, ...fields }; base = a PROPS name or object (default "lean"); every field is omitted (= the base's own value) or given; each given field is CLAMPED to BODY_RANGE (the safe range,
// proven by tools/svg2d/kit-bodysweep.mjs: every kit move, four limb checks, no finding the base set does not have). Fields (hh = head heights; shares are of the total height H):
//   heads H in hh (adults 5.5-8.5)           legs hip/H            torso shoulder/H        shoulders sw (half width, hh)   waist hw (half width, hh)
//   hips  bean width x of flush (1 = the waist + 0.03; <= 1: Jonny 3 Dec "hips never wider than the body")      arms x on ua+fa (1 = base, x stature)   hands, feet x on hand / foot
//   chest / belly  torsoDepth (front-to-back of the torso in profile) -> the kit's torso outline has ONE depth for chest, waist and hip, so torsoDepth = chest, or belly, or the larger of both;
//                  `chestDepth` / `bellyDepth` are also stored (and pelvisFront / pelvisBack grow with the depth) for a later body.mjs that draws a separate belly; NOT drawn separately today
//   posture hunch deg (stoop, absolute)      shoulderRoll deg: the torso has no separate shoulder roll, so it is added to hunch at 0.5 deg per deg (documented mapping)
//   limbs x on armW and legW (armW / legW: the widths themselves, hh, win over limbs)     neck neckW (absolute, hh)       neckLen neck base - shoulder line (hh)       armSplit ua/fa      legSplit thigh/shin
//   headSize head size relative to the body (1 = base; >1 = bigger head, child-like): the kit draws the head at 1 hh, so the BODY shrinks by 1/headSize (every base length and width, H too, but NOT the hand and foot: a hand is about a face
//     long at any age, and handcheck's HAND_SIZE wants >= 0.45 head heights); explicit fields override it
// Joint heights derive from H and the shares: hip = legs H, knee = ankle + shin (thigh/shin = legSplit, default the base's ratio), shoulder = torso H (never closer than 1.05 hh + neckLen under the top:
// head - neck >= 0.55), neck = shoulder + neckLen, head = H - 0.5 (the base's offset). Same spec -> the same frozen object (memo by a key of the clamped, rounded inputs). bodyOf({}) = the lean base.
export const BODY_RANGE = {
  heads: [7.0, 7.5], legs: [0.48, 0.51], torso: [0.84, 0.86], shoulders: [0.88, 0.98], waist: [0.55, 0.68], hips: [0.97, 1.0], arms: [0.97, 1.0], hands: [0.97, 1.03], feet: [0.8, 1.1],
  belly: [0.4, 1.2], chest: [0.4, 1.2], posture: [-3, 1.5], shoulderRoll: [0, 4], limbs: [0.85, 1.05], armW: [0.28, 0.5], legW: [0.5, 0.7], neck: [0.28, 0.42], neckLen: [0.12, 0.3], armSplit: [1.17, 1.2], legSplit: [1.04, 1.08], headSize: [1.0, 1.005],
};
// 9 Dec 2026 (partly proven): GOAL ranges asked for = heads 4.2-8.5 (folklore 4.2-6.0), legs .44-.56, shoulders .7-1.15, waist .5-.85, hips .85-1.1, arms .9-1.1, limbs .8-1.35, armSplit 1.0-1.3, legSplit .95-1.2, headSize .9-1.25,
// posture 0-20, shoulderRoll 0-12. At the goal the sweep found 989 new findings in 85 of 156 bodies; the ranges above are the 3rd shrink, 80 findings left in 26 bodies. Open, by (kind, move, bodies that show it):
//   HAND_SNAP kneel-over-up (palm -> open while the fingertip moves 36-51 px; folkBroad, folkHeavySet, folkShortRound, folkSlim, longLegs, shortHeavy: example presets, clamped near the base)
//   ARM_POP/LEG_POP/HAND_POP/KNEE_BACK kneel-one + walk-run + stumble at compact heads=max (7.5), corners 2/5/6 (heads max + legs max); KNEE_BACK turn-180 at compact hips=min, limbs=max, folkHeavySet;
//   WRIST_BEND kneel-over folkLankyTeen @90; FOOT_SLIDE kneel-over lean/rand05; HAND_POP recoil and sit-up/down at heads <= 6 (the hand does not scale with the body: a fingertip turns with the forearm as it passes the view axis).
//   Causes found: crawl/fall/kneel-over palm flat on the floor vs a steep forearm of a short arm (3D bend 68-77 deg, > 80 deg on screen at yaw 45); recoil's raised palm hit the face on short bodies (FIXED, moves.mjs recoil).
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const BODY_MEMO = new Map();
export function bodyOf(spec = {}) {
  const raw = spec.base ?? "lean", name = typeof raw === "string" ? raw : null, R = name ? PROPS[name] : raw;
  if (!R) throw new Error(`kit: bodyOf: unknown base ${raw}`);
  const S = {};
  for (const [k, v] of Object.entries(spec)) {
    if (k === "base") continue;
    if (!BODY_RANGE[k]) throw new Error(`kit: bodyOf: unknown field ${k} (fields: ${Object.keys(BODY_RANGE).join(", ")})`);
    if (v == null) continue;
    if (!Number.isFinite(v)) throw new Error(`kit: bodyOf: ${k} is not a number`);
    S[k] = r4(clamp(v, ...BODY_RANGE[k]));
  }
  const key = JSON.stringify([name ?? R, Object.keys(S).sort().map((k) => [k, S[k]])]);
  if (BODY_MEMO.has(key)) return BODY_MEMO.get(key);
  const B = propOf(R), has = (k) => S[k] != null, f = 1 / (S.headSize ?? 1);
  const H = has("heads") ? S.heads : has("headSize") ? clamp(B.H * f, ...BODY_RANGE.heads) : B.H, g = H / B.H;
  const hip = has("legs") ? S.legs * H : B.hip / B.H * H, ankle = B.ankle * f;
  const neckLen = S.neckLen ?? (B.neck - B.shoulder) * f;
  const shoulder = Math.min(has("torso") ? S.torso * H : B.shoulder / B.H * H, H - 1.05 - neckLen);
  const ratio = S.legSplit ?? (B.hip - B.knee) / (B.knee - B.ankle), knee = ankle + (hip - ankle) / (1 + ratio);
  const arm = (B.ua + B.fa) * g * (S.arms ?? 1), aRatio = S.armSplit ?? B.ua / B.fa, lm = S.limbs ?? 1;
  const hw = S.waist ?? B.hw * f, d0 = B.torsoDepth * f, td = has("chest") && has("belly") ? Math.max(S.chest, S.belly) : S.belly ?? S.chest ?? d0;
  const P = {
    u: H / B.H, H, hip, knee, ankle, shoulder, neck: shoulder + neckLen, head: H - (B.H - B.head), sw: S.shoulders ?? B.sw * f, hw,
    ua: arm * aRatio / (1 + aRatio), fa: arm / (1 + aRatio), hand: B.hand * (S.hands ?? 1), foot: B.foot * (S.feet ?? 1),
    hunch: (S.posture ?? B.hunch) + 0.5 * (S.shoulderRoll ?? 0), armW: S.armW ?? B.armW * f * lm, legW: S.legW ?? B.legW * f * lm, neckW: S.neck ?? B.neckW * f, torsoDepth: td,
  };
  if (has("hips")) P.hipX = (hw * 0.95 + 0.03) * S.hips - 0.03 - P.legW * 0.44;
  else if (R.hipX != null) P.hipX = R.hipX;
  if (R.waistUp != null) P.waistUp = R.waistUp;
  if (has("chest") || has("belly")) {
    const grow = clamp(td / d0, 0.85, 1.25);
    P.pelvisFront = B.pelvisFront * grow; P.pelvisBack = B.pelvisBack * grow;
    if (has("chest")) P.chestDepth = S.chest; if (has("belly")) P.bellyDepth = S.belly;
  } else { P.pelvisFront = B.pelvisFront; P.pelvisBack = B.pelvisBack; }
  for (const k of Object.keys(P)) P[k] = r4(P[k]);
  BODY_MEMO.set(key, Object.freeze(P));
  return P;
}
// what a spec asks vs what bodyOf uses: [[field, asked, used]] for every field the range moved (the sweep prints it for the folklore presets)
export const bodyClamps = (spec) => Object.entries(spec).filter(([k, v]) => k !== "base" && BODY_RANGE[k] && v != null && r4(clamp(v, ...BODY_RANGE[k])) !== r4(v)).map(([k, v]) => [k, r4(v), r4(clamp(v, ...BODY_RANGE[k]))]);
// the folklore base's 21 parameters (BASES-SPEC 6.1, /mnt/project-files/base-folklore) -> a bodyOf spec. Their units: H = the standard head, hs scales the drawn head; the kit's unit is the DRAWN head, so every length / hs.
//   S -> heads (S / hs)   hs -> divides everything   nk -> torso (the shoulder line sits nk + 0.19 under the chin; neckLen = 0.19 / hs)   sw -> shoulders   ww -> waist (the visible torso width; the kit has one waist = hip-joint width)
//   hw -> hips = min(1, hw / ww) (the kit's hips are never wider than the waist; a wider hw is dropped)   cd + bk -> chest, bd + bk -> belly (kit torsoDepth = front + back depth, one symmetric outline)   ua + la -> arms (x the base's arm at that height), ua / la -> armSplit
//   aw -> armW   lw -> legW   hd -> hands   ft -> feet   ul + ll + ankle -> legs, ul / ll -> legSplit   st -> posture   sr -> shoulderRoll (10 deg per 1)
//   NO kit equivalent (list, no drawing change): cw (chest width: the kit's chest is the shoulder joint + 0.12), bk on its own (the kit's torso is symmetric front / back), fa (face age: the skin's head), the ankle height ah (the kit's ankle = the base's), the 3/4 belly bulge and shoulder roll radius.
export function folkloreSpec(F, base = "lean") {
  const hs = F.hs ?? 1, B = propOf(base), u = (v) => v / hs, H = F.S / hs, hipY = (0.2 + 0.42 * F.ft + F.ll + F.ul) / hs, shJ = (F.S - hs - F.nk - 0.19) / hs;
  return { base, heads: H, legs: hipY / H, torso: shJ / H, neckLen: u(0.19), shoulders: u(F.sw), waist: u(F.ww), hips: Math.min(1, F.hw / F.ww), chest: u(F.cd + F.bk), belly: u(F.bd + F.bk),
    arms: u(F.ua + F.la) / ((B.ua + B.fa) * H / B.H), armSplit: F.ua / F.la, hands: u(F.hd) / B.hand, feet: u(F.ft) / B.foot, armW: u(F.aw), legW: u(F.lw), legSplit: F.ul / F.ll, posture: F.st, shoulderRoll: 10 * F.sr };
}
export const FOLKLORE = {   // BASES-SPEC 6.1 (the three sheet presets) and 6.9 (the four test presets)
  folkBroad: { S: 5.0, hs: 1.0, nk: 0.2, sw: 0.96, cw: 0.9, ww: 0.94, hw: 0.88, cd: 0.52, bd: 0.74, bk: 0.6, ua: 0.65, la: 0.63, aw: 0.5, hd: 0.46, ul: 0.7, ll: 0.75, lw: 0.66, ft: 0.94, st: 0, sr: 0.3, fa: 1 },
  folkSlim: { S: 5.1, hs: 1.0, nk: 0.18, sw: 0.6, cw: 0.52, ww: 0.46, hw: 0.52, cd: 0.46, bd: 0.38, bk: 0.4, ua: 0.67, la: 0.63, aw: 0.28, hd: 0.44, ul: 0.9, ll: 0.95, lw: 0.36, ft: 0.6, st: 0, sr: 0, fa: 1 },
  folkChild: { S: 4.2, hs: 1.0, nk: 0.1, sw: 0.48, cw: 0.48, ww: 0.52, hw: 0.5, cd: 0.36, bd: 0.4, bk: 0.34, ua: 0.5, la: 0.46, aw: 0.32, hd: 0.4, ul: 0.5, ll: 0.51, lw: 0.4, ft: 0.68, st: 0, sr: 0.1, fa: 0 },
  folkTallThinElder: { S: 5.9, hs: 0.96, nk: 0.3, sw: 0.56, cw: 0.46, ww: 0.42, hw: 0.48, cd: 0.4, bd: 0.4, bk: 0.42, ua: 0.8, la: 0.74, aw: 0.26, hd: 0.46, ul: 1.1, ll: 1.15, lw: 0.32, ft: 0.66, st: 10, sr: 0.7, fa: 1.3 },
  folkShortRound: { S: 4.4, hs: 1.04, nk: 0.05, sw: 0.8, cw: 0.84, ww: 1.05, hw: 0.98, cd: 0.56, bd: 0.92, bk: 0.6, ua: 0.55, la: 0.5, aw: 0.44, hd: 0.4, ul: 0.52, ll: 0.55, lw: 0.62, ft: 0.76, st: 0, sr: 0.2, fa: 1 },
  folkLankyTeen: { S: 5.5, hs: 1.0, nk: 0.24, sw: 0.52, cw: 0.44, ww: 0.4, hw: 0.46, cd: 0.36, bd: 0.34, bk: 0.36, ua: 0.76, la: 0.74, aw: 0.24, hd: 0.5, ul: 1.05, ll: 1.12, lw: 0.3, ft: 0.9, st: 5, sr: 0.5, fa: 0.6 },
  folkHeavySet: { S: 5.6, hs: 1.0, nk: 0.08, sw: 1.1, cw: 1.0, ww: 1.12, hw: 1.02, cd: 0.64, bd: 0.96, bk: 0.68, ua: 0.74, la: 0.68, aw: 0.56, hd: 0.52, ul: 0.9, ll: 0.92, lw: 0.72, ft: 1.0, st: -3, sr: 0.4, fa: 1 },
};
// named bodies: addBody("name", spec) registers PROPS[name] = bodyOf(spec) (a name is taken once; the folklore base adds its presets the same way). BODY_SPECS keeps the spec for the sweep and the sheet.
export const BODY_SPECS = {};
export function addBody(name, spec) {
  if (PROPS[name] && !BODY_SPECS[name]) throw new Error(`kit: addBody: ${name} is an existing proportion set`);
  BODY_SPECS[name] = spec; PROPS[name] = bodyOf(spec); return PROPS[name];
}
// six example bodies across the ranges (bodyOf only, no new art): the variety proof; every one passes the sweep (kit-bodysweep.mjs)
addBody("tallThin", { heads: 8.3, legs: 0.54, torso: 0.8, shoulders: 0.78, waist: 0.56, belly: 0.42, limbs: 0.85, arms: 1.05 });
addBody("shortHeavy", { heads: 6.2, legs: 0.45, shoulders: 1.0, waist: 0.8, hips: 0.95, belly: 0.9, limbs: 1.3, neck: 0.42, arms: 0.95 });
addBody("broad", { heads: 7.2, shoulders: 1.12, waist: 0.72, chest: 0.8, belly: 0.6, limbs: 1.15, neck: 0.4 });
addBody("stoopedOld", { heads: 6.8, legs: 0.46, shoulders: 0.76, waist: 0.6, belly: 0.62, posture: 16, shoulderRoll: 8, arms: 0.95, limbs: 0.9, neckLen: 0.26 });
addBody("petite", { heads: 6.5, legs: 0.5, shoulders: 0.72, waist: 0.52, belly: 0.45, limbs: 0.82, hands: 0.9, feet: 0.88, arms: 0.92, neck: 0.26 });
for (const [n, F] of Object.entries(FOLKLORE)) addBody(n, folkloreSpec(F));
addBody("longLegs", { heads: 8.2, legs: 0.56, torso: 0.79, shoulders: 0.85, waist: 0.6, legSplit: 1.12, armSplit: 1.1 });

// ---- small 3D vector helpers (arrays [x, y, z])
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const dist3 = (a, b) => len(sub(a, b));
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// rotations as 3x3 row arrays; Ry(a) is the same turn the projection uses (+ turns +z toward +x)
const mat = (...r) => r;
export const Rx = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([1, 0, 0], [0, c, -s], [0, s, c]); };
export const Ry = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([c, 0, s], [0, 1, 0], [-s, 0, c]); };
export const Rz = (d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R); return mat([c, -s, 0], [s, c, 0], [0, 0, 1]); };
export const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
export const mv = (A, v) => [dot(A[0], v), dot(A[1], v), dot(A[2], v)];

// ---- IK: two bones of fixed length (the Villisca rule: a reaching arm is as long as the hanging one).
// A = start (shoulder / hip), T = target, pole = a point the middle joint bends toward. -> { joint, end, short }
// Past 0.995 (L1 + L2) the end stops on the line to the target at 0.995 (L1 + L2) and short = true; bones never stretch or shrink.
export const REACH = 0.995;
export function ik2(A, T, L1, L2, pole) {
  let d = sub(T, A), D = len(d), short = false;
  const max = REACH * (L1 + L2), min = Math.abs(L1 - L2) + 1e-3;
  if (D < 1e-9) { d = [0, -1, 0]; D = 1e-9; }
  let u = [d[0] / D, d[1] / D, d[2] / D];
  if (D > max) { D = max; short = true; } else if (D < min) D = min;
  const end = add(A, mul(u, D)), a = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let pv = sub(pole ?? [0, 0, 1], A); pv = sub(pv, mul(u, dot(pv, u)));
  if (len(pv) < 1e-6) { pv = cross(u, [1, 0, 0]); if (len(pv) < 1e-6) pv = cross(u, [0, 0, 1]); }
  const joint = add(add(A, mul(u, a)), mul(unit(pv), h));
  return { joint, end, short };
}

// ---- foot frame: ankle from the ball. heel-to-ball = 0.72 foot, ball-to-toe = 0.28 foot, ankle 0.25 foot ahead of the heel at
// ankle height. foot = { ball, pitch (heel up about the ball, deg), planted, yaw (deg, default 0) }
export function footFrame(foot, P) {
  const F = P.foot, p = (foot.pitch ?? 0) * D2R, c = Math.cos(p), s = Math.sin(p), yw = (foot.yaw ?? 0) * D2R;
  const f = [Math.sin(yw), 0, Math.cos(yw)];
  let ball = foot.ball.slice();
  // local (forward, up) offsets from the ball; the heel rises about the ball
  const loc = (a, b) => [a * c + b * s, -a * s + b * c];
  let heel = loc(-0.72 * F, 0), ank = loc(-0.47 * F, P.ankle), toe = loc(0.28 * F, 0);
  if (foot.planted !== false || foot.flat) toe = [0.28 * F, 0];         // a planted foot keeps ball and toe on the floor (foot.flat: a free foot keeps its forefoot flat too, e.g. a crawling toe-trail)
  else if (toe[1] + 0 < 0) { const lift = -toe[1]; ball[1] += lift; }  // a free foot never sinks its toe
  const at = (q) => [ball[0] + f[0] * q[0], ball[1] + q[1], ball[2] + f[2] * q[0]];
  return { ball, heel: at(heel), ankle: at(ank), toe: at(toe), f };
}

// ---- the torso: spine, shoulders, neck, head from the pose (no limbs). Returns the frames too.
export function torso(pose, prop) {
  const P = propOf(prop), root = pose.root ?? [0, P.hip, 0], ba = pose.breathAmp ?? 0.03, br = (pose.breath ?? 0) * ba, brS = (pose.breath ?? 0) * (pose.breathSh ?? ba);   // breathAmp: how far the chest rises (hh, default 0.03); breathSh: the shoulders (default the same)
  const bend = (pose.bend ?? 0) + P.hunch, Rl = mm(Rz(-(pose.side ?? 0)), Rx(pose.pitch ?? 0));
  const Ru = mm(mm(Rl, Rx(bend)), Ry(pose.twist ?? 0));
  const waist = add(root, mv(Rl, [0, P.waistUp, 0])), chest = add(add(waist, mv(Ru, [0, P.upper, 0])), [0, br, 0]);
  const neck = add(chest, mv(Ru, [0, P.neck - P.shoulder, 0]));
  const hd = pose.head ?? {}, hy = clamp(hd.yaw ?? 0, -80, 80), hn = clamp(hd.nod ?? 0, -40, 50);
  const Rh = mm(mm(mm(Ru, Rx(-0.6 * bend)), Ry(hy)), mm(Rz(-(hd.tilt ?? 0)), Rx(hn)));
  const head = add(add(neck, mv(Rh, [0, P.head - P.neck, 0])), [0, hd.dy ?? 0, 0]);   // hd.dy: the head bobs on the neck (hh, default 0)
  const sL = add(add(chest, mv(Ru, [P.sw, 0, 0])), [0, brS - br, 0]), sR = add(add(chest, mv(Ru, [-P.sw, 0, 0])), [0, brS - br, 0]);
  return { P, root, waist, chest, neck, head, sL, sR, Ru, Rl, Rh };
}

// ---- solve(pose, prop) -> { J, short }. J = named joints (figure space), short = limbs whose target was out of reach.
export function solve(pose, prop) {
  const T = torso(pose, prop), P = T.P, J = { pelvis: T.root, waist: T.waist, chest: T.chest, neck: T.neck, head: T.head, shoulderL: T.sL, shoulderR: T.sR }, short = [];
  const feet = pose.feet ?? {}, hands = pose.hands ?? {};
  for (const [S, sd] of [["L", 1], ["R", -1]]) {
    // leg
    const hip = add(T.root, mv(Rz(-(pose.roll ?? 0)), [sd * P.hw, 0, 0])), ft = footFrame(feet[S] ?? { ball: [sd * 0.3, 0, 0], planted: true }, P);
    const k = ik2(hip, ft.ankle, P.thigh, P.shin, add(hip, pose.legPoles?.[S] ?? (pose.legPole ? [sd * pose.legPole[0], pose.legPole[1], pose.legPole[2]] : [sd * 0.2, -0.4, 1])));   // pose.legPole: where the knees bend toward (x mirrored per leg; default forward)
    if (k.short) short.push("leg" + S);
    // the ankle that came out of the IK may be short of the target: the foot follows the ankle, so the shoe never floats off the leg
    const dA = sub(k.end, ft.ankle);
    J["hip" + S] = hip; J["knee" + S] = k.joint; J["ankle" + S] = k.end; J["heel" + S] = add(ft.heel, dA); J["ball" + S] = add(ft.ball, dA); J["toe" + S] = add(ft.toe, dA);
    if (feet[S]?.planted !== false && k.short) { J["heel" + S] = ft.heel; J["ball" + S] = ft.ball; J["toe" + S] = ft.toe; }
    // arm
    const sh = S === "L" ? T.sL : T.sR, h = hands[S] ?? {}, tgt = h.at ?? add(sh, [sd * 0.05, -(P.ua + P.fa) * 0.985, 0]);
    const e = ik2(sh, tgt, P.ua, P.fa, h.elbow ?? add(sh, [sd * 0.4, -1, -0.6]));
    if (e.short) short.push("arm" + S);
    J["elbow" + S] = e.joint; J["wrist" + S] = e.end;
  }
  return { J, short, T };
}

// ---- projection. p = [x, y, z] figure space; Y = at.yaw + pose.yaw (deg). -> [sx, sy, depth]. depth = cz (bigger = nearer).
// pivot = the figure point the whole-body roll at.rot turns about (the pelvis); default the origin.
export function project(p, at, Y = 0, pivot = null) {
  const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), k = at.k, dz = at.dz ?? 0;
  const one = (q) => { const cx = q[0] * c + q[2] * s, cz = -q[0] * s + q[2] * c; return [at.x + cx * k, at.y - q[1] * k + cz * k * dz, cz]; };
  const r = one(p);
  if (!at.rot) return r;
  const o = one(pivot ?? [0, 0, 0]), a = at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = r[0] - o[0], dy = r[1] - o[1];
  return [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca, r[2]];
}
// the inverse at a given depth cz (no roll): screen px -> figure point
export function unproject(px, at, Y, cz, y = null) {
  const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), k = at.k, dz = at.dz ?? 0, cx = (px[0] - at.x) / k;
  const yy = (at.y - px[1] + cz * k * dz) / k;
  return [cx * c - cz * s, y ?? yy, cx * s + cz * c];
}
// a figure point in WORLD (the frame of at.yaw = 0): used to compare planted feet while the figure turns
export const world = (p, Ytot) => mv(Ry(Ytot), p);
