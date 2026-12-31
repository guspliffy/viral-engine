// SomeOnesCrime, the Setagaya family murder, ROUGH DRAFT 1. Full-episode board: timeline from the voice files (L01-L35), shots S01a-S35
// (SHOTS.md + the story v2 table), word-by-word captions in the upper third. Builder only: framings, actions and cues come from the table;
// where it was unclear the simplest reading is marked "READ:". Renderer: sg-render.mjs, mix: sg-mix.mjs, one command: sg-make.sh.
// The picture comes from tools/svg2d/lib/crime-setagaya.mjs (3D rooms: SGL.SHOTS[id] = { set, cam:[from,to], o(u,t), over }); this file only times it
// and adds the camera travel (an orbit / push / crane / drift on top of the lib's own camera, in 3D, so there is parallax) and a life layer
// (dust, light flicker) so that nothing is ever a still: NO still shots (Jonny's newest complaint).
import { readFileSync, existsSync } from "node:fs";
import { DEPTH_DEFS, n, lerp, clamp, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as SGL from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { align, phrases, captionSvg } from "../../../../tools/svg2d/lib/captions.mjs";
export const W = 1080, H = 1920, FPS = 30;
export const HEAD = `<style>@font-face { font-family: Inter; font-weight: 900; src: url(data:font/otf;base64,${readFileSync("assets/fonts/Inter-Black.otf").toString("base64")}); }</style>`;
const VO = "out/sg-voice", SPEC = JSON.parse(readFileSync("storyboards/series/crime/setagaya/lines.json", "utf8"));
const KEY = /^(killed|family|didn't|leave|fridge|ice|cream|four|dead|setagaya|murder|midnight|gone|park|four|window|fence|conditioner|knife|broke|over|cut|hand|drawers|bathtub|online|computer|minutes|stayed|silent|cups|behind|jacket|hat|gloves|fingerprints|blood|dna|weeks|sweatshirt|130|korea|cologne|sand|desert|european|asian|name|reward|yen|nobody|tonight|bathroom)$/i;   // READ: key words picked by the builder

// ---------------------------------------------------------------- voice: durations + word times
function wavDur(p) {
  const b = readFileSync(p); let o = 12, byteRate = 88200, sz = 0;
  while (o < b.length - 8) { const id = b.toString("ascii", o, o + 4), s = b.readUInt32LE(o + 4); if (id === "fmt ") byteRate = b.readUInt32LE(o + 16); if (id === "data") { sz = Math.min(s, b.length - o - 8); break; } o += 8 + s + (s & 1); }
  return sz / byteRate;
}
// hand-set caption phrases (2-4 words, "|" splits)
const CAP = {
  L01: "He killed|a whole family|in their home.", L02: "Then he|didn't leave.", L03: "He opened|their fridge.|And ate|their ice cream.", L04: "Four of them.|Right at their|kitchen table.",
  L05: "Upstairs, the mom,|the dad, and|their two little kids|were already dead.", L06: "Japan calls it|the Setagaya|family murder.", L07: "Tokyo. The 30th|of December, 2000.|Just before midnight.",
  L08: "Their house stood|at the edge|of a dark park.|Almost every house|around it was gone.", L09: "Only four|were left.|Nobody close|enough to hear.", L10: "He climbed|the fence.|Stepped onto|the air conditioner.|And slid open|the bathroom window.",
  L11: "The little boy|was asleep|in his room.", L12: "Downstairs, the father|must have heard it.|He ran up|the stairs.", L13: "The killer's|own knife broke.|So he took one|from their kitchen.",
  L14: "By five past midnight,|it was over.", L15: "But he'd cut|his own hand.", L16: "So he opened|their first aid kit.|And patched|himself up.", L17: "Then he went|through their drawers.|And dumped|their papers|in the bathtub.",
  L18: "He drank four bottles|of their tea.|And ate|a melon.", L19: "At 1:18|in the morning,|someone went online|on the family computer.", L20: "For five minutes.", L21: "Then he stayed.|Maybe until morning.",
  L22: "At 10:40|the next morning,|Grandma came|to visit.", L23: "The house|was silent.|The ice cream cups|were still|on the table.", L24: "And the killer|had left|almost everything|behind.", L25: "His jacket.|His hat.|His gloves.|His knife.",
  L26: "His fingerprints.|His blood.|His DNA.", L27: "Police were sure|they'd have him|in weeks.", L28: "His sweatshirt?|Only 130 like it|were ever sold|in Japan.", L29: "His shoes were made|in South Korea.|His handkerchief|smelled of cologne.",
  L30: "In his bag,|there was sand.|From a desert|in America.", L31: "His DNA said|his mother|was European.|And his father,|East Asian.", L32: "Every clue|pointed somewhere.|Not one pointed|to a name.",
  L33: "Every year,|police still go back|to that house.|The reward is|twenty million yen.", L34: "And still,|nobody knows|who he is.", L35: "So tonight...|check your|bathroom window.",
};
export const LINE = Object.fromEntries(SPEC.lines.map(([id, who, text]) => [id, { id, who, text }]));
export const ORDER = SPEC.lines.map((l) => l[0]);
for (const ln of Object.values(LINE)) {
  const ws = ln.text.split(/\s+/), has = existsSync(`${VO}/${ln.id}.wav`), hw = existsSync(`${VO}/${ln.id}.words.json`);
  ln.real = has && hw;
  ln.len = has ? wavDur(`${VO}/${ln.id}.wav`) : ws.length / 3.0;
  if (hw) { const heard = JSON.parse(readFileSync(`${VO}/${ln.id}.words.json`, "utf8")); ln.words = align(ws, heard); ln.len = Math.min(ln.len, heard[heard.length - 1][2] + 0.2); }   // trailing silence of a take overlaps the next line (no audio is cut)
  else ln.words = ws.map((w, i) => [w, i * ln.len / ws.length, (i + 0.9) * ln.len / ws.length]);
  ln.phrases = phrases(ln.words, ln.text, CAP[ln.id]);
}
const GAP = Object.fromEntries(ORDER.map((id) => [id, 0.22]));   // gap BEFORE the line
GAP.L02 = 0.12; GAP.L03 = 0.12; GAP.L04 = 0.12; GAP.L05 = 0.12;   // hook: tight
GAP.L06 = 0.25; GAP.L07 = 0.3; GAP.L09 = 0.3; GAP.L10 = 0.3; GAP.L11 = 0.3; GAP.L12 = 0.3;
GAP.L15 = 0.8;                       // after "it was over": the music is dead, the light under the door is out
GAP.L17 = 0.25; GAP.L19 = 0.35;
GAP.L20 = 0.8;                       // the held 1:18 screen
GAP.L21 = 0.6; GAP.L22 = 0.7;        // the calm beats
GAP.L23 = 0.3; GAP.L33 = 0.6; GAP.L35 = 0.45;
{ let prev = null; for (const id of ORDER) { const ln = LINE[id]; ln.at = prev ? prev.at + prev.len + GAP[id] : 0.05; ln.end = ln.at + ln.len; prev = ln; } }
export const LINES_AT = Object.fromEntries(ORDER.map((id) => [id, +LINE[id].at.toFixed(3)]));
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// absolute time of the word matching re in line id (k-th match), start or end; falls back to 50 % of the line
export const wordT = (id, re, k = 0, end = false) => { const ln = LINE[id], xs = ln.words.filter((q) => re.test(nw(q[0]))); const x = xs[k] || xs[0]; return ln.at + (x ? x[end ? 2 : 1] : ln.len * 0.5); };
export const L35_END = LINE.L35.at + LINE.L35.words[LINE.L35.words.length - 1][2];
export const DUR = +(L35_END + 0.3 + 0.5).toFixed(2);   // + the caption clearing (0.3) + 0.5 s, then hard cut

// ---------------------------------------------------------------- camera: the lib's own path + travel on top (3D, so the rooms show parallax)
const ease = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
const ramp = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
const l3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// travel presets, progress r (0-1, linear so the camera never stops): o orbit deg around the look-at point, p push (share of the distance), c crane (m up), s truck (m sideways), z zoom
const MOVE = {
  push: { o: [-2, 2], p: [0, 0.16], c: [0, 0], s: [0, 0], z: [0, 0.04] },
  orbit: { o: [-8, 8], p: [0, 0.05], c: [0, 0], s: [0, 0], z: [0, 0.02] },
  crane: { o: [0, 0], p: [0, 0.07], c: [-0.07, 0.12], s: [0, 0], z: [0, 0.02] },
  drift: { o: [3, -3], p: [0, 0.05], c: [0, 0], s: [-0.07, 0.07], z: [0, 0.03] },
  wide: { o: [-14, 14], p: [0, 0.24], c: [0, 0], s: [0, 0], z: [0, 0.06] },   // the high wide shots (S09): a long travel, the lib's camera barely moves
  crane2: { o: [-10, 10], p: [0, 0.09], c: [0, 0.5], s: [0, 0], z: [0, 0.04] },   // S08: orbit + a rising crane over the lots
  side: { o: [0, 0], p: [0, 0], c: [0, 0], s: [-0.07, 0.07], z: [0, 0.05] },   // a truck sideways with a slow zoom, for shots whose camera is already against a surface (S05b)
  slow: { o: [-1.5, 1.5], p: [0, 0.07], c: [0, 0], s: [0, 0], z: [0, 0.02] },   // shots whose lib camera already travels a lot
};
// a NEW angle for the pieces k > 0 of a split shot: a different orbit side + a tighter lens
const ANGLE = [{ o: 0, p: 0, z: 0 }, { o: 17, p: 0.12, z: 0.1 }, { o: -19, p: 0.2, z: 0.16 }, { o: 11, p: 0.3, z: 0.22 }];
function cameraOf(D, u, mv, r, k = 0, flip = 1, alt = null, clampX = null) {
  const a = D.cam[0], b = D.cam[1] || a, e = ease(u), A = ANGLE[k % ANGLE.length];
  const C0 = alt ? alt.C : l3(a.C, b.C, e), T = alt ? alt.T : l3(a.T, b.T, e), f0 = alt ? alt.f : lerp(a.f3, b.f3, e);   // alt: a different camera position for a piece (a real new angle, not a punch-in)
  const m = (k) => lerp(mv[k][0], mv[k][1], r);
  const ang = (flip * m("o") + A.o) * Math.PI / 180, sc = 1 - m("p") - A.p;
  let vx = C0[0] - T[0], vy = C0[1] - T[1], vz = C0[2] - T[2];
  const cs = Math.cos(ang), sn = Math.sin(ang), rx = vx * cs + vz * sn, rz = -vx * sn + vz * cs;   // orbit around the vertical axis through T
  const C = [T[0] + rx * sc + flip * m("s"), T[1] + vy * sc + m("c"), T[2] + rz * sc];
  if (clampX) C[0] = clamp(C[0], clampX[0], clampX[1]);   // a camera in a narrow room (the stairs) stays inside its walls: no black wedge beyond them (Sol r1 #17)
  return mkCamLocal(C, T, f0 * (1 + m("z") + A.z));
}
const mkCamLocal = (C, T, f3) => SGL.mkCam(C, T, f3);
// the lib's shot(id, u, t, ov) with our camera: same set / o / over, so the picture is exactly the designed one
function drawShot(id, u, t, ov, mv, r, k, flip, alt, clampX) {
  const D = SGL.SHOTS[id]; if (!D) return `<rect width="1080" height="1920" fill="#333"/>`;
  if (D.draw) return D.draw(u, t);   // READ: three lib shots draw their own camera (S22 door, S26 inserts, S27 board): the 2D punch-in in zoomed() travels them instead
  const K = cameraOf(D, u, mv, r, k, flip, alt, clampX);
  return D.set(K, t, { ...(D.o ? D.o(u, t) : {}), ...(ov || {}) }) + (D.over && !(ov && ov.noOver) ? D.over(K, u, t) : "");
}

// ---------------------------------------------------------------- the life layer: dust in the light, light flicker (fridge glow, screens, fluorescent tubes), never a still
const hh = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
function life(t, kind, seed) {
  let s = "";
  if (kind !== "none") {
    const warm = kind === "warm", day = kind === "day";
    for (let i = 0; i < 18; i++) {
      const sp = 6 + 14 * hh(i, 1 + seed), x = ((hh(i, 2 + seed) * 1200 + t * sp * (hh(i, 3 + seed) > 0.5 ? 1 : -1)) % 1200 + 1200) % 1200 - 60, y = ((hh(i, 4 + seed) * 2000 - t * (4 + 8 * hh(i, 5)) + 60 * Math.sin(t * 0.5 + i)) % 2000 + 2000) % 2000 - 40;
      const r = 1.6 + 3.4 * hh(i, 6), op = (day ? 0.28 : 0.42) * (0.45 + 0.55 * Math.sin(t * (0.8 + hh(i, 7)) + i * 2)) ** 2;
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${day ? "#ffffff" : warm ? "#ffe2b0" : "#cfe0ff"}" opacity="${n(Math.max(0, op) * 100) / 100}" style="mix-blend-mode:screen"/>`;
    }
  }
  const fl = kind === "warm" ? [255, 190, 110, 0.035 * (0.5 + 0.5 * Math.sin(t * 7.3)) * (0.6 + 0.4 * Math.sin(t * 2.1 + 1))]   // fridge / lamp breathing
    : kind === "tube" ? [210, 235, 255, 0.02 * (0.55 + 0.25 * Math.sin(t * 9.1 + seed) * Math.sin(t * 2.3) + 0.2 * Math.sin(t * 4.1))]   // fluorescent tube: a slow shimmer (a hard flicker read as a SNAP)
      : kind === "blue" ? [120, 170, 255, 0.03 * (0.5 + 0.5 * Math.sin(t * 3.1))] : null;   // moonlight / screen glow
  if (fl) s += `<rect width="${W}" height="${H}" fill="rgb(${fl[0]},${fl[1]},${fl[2]})" opacity="${n(fl[3] * 1000) / 1000}" style="mix-blend-mode:screen"/>`;
  return s;
}
// 2D punch-in (only for the lib shots that draw their own camera, and the pieces of those)
const zoomed = (svg, z, piv, pan) => (z > 1.0005 ? g(svg, { x: piv[0] + pan[0], y: piv[1] + pan[1], sx: z, sy: z, px: piv[0], py: piv[1] }) : svg);
const PIECE2D = [{ piv: [540, 1000], z0: 1.0 }, { piv: [430, 880], z0: 1.14 }, { piv: [660, 1080], z0: 1.06 }, { piv: [500, 820], z0: 1.18 }];

// ---------------------------------------------------------------- shots
// shot(id, lib id, first line, start fn, opts): opts.mv = travel preset, opts.pieces = n equal pieces (new angle each), opts.ov(c) = lib option overrides,
// opts.kind = life layer, opts.t0 = shot-time offset, opts.u = lib u (0-1) as a function of the shot progress, opts.capY
const SHOTS = [];
const shot = (id, first, start, o = {}) => SHOTS.push({ id, first, start, ...o });
const L = (id, d = 0.1) => () => LINE[id].at - d;
const W_ = (id, re, d = 0.08, k = 0) => () => wordT(id, re, k) - d;
const MVS = ["push", "orbit", "crane", "drift"];

// HOOK L01-L05: a new angle at most every 2.6 s, real action in each
shot("S01a", "L01", () => 0, { mv: "push", kind: "blue", flip: 1 });                   // window slides at 0.3 s, glove lands, the hat brim rises
shot("S01b", "L01", () => 1.2, { mv: "orbit", kind: "blue", flip: -1 });                // his sneaker steps down past the cup of toothbrushes
shot("S02", "L02", L("L02", 0.06), { mv: "drift", kind: "blue", flip: 1 });             // his shadow slides over the two doors
shot("S03", "L03", L("L03", 0.06), { mv: "push", kind: "warm", pieces: 2, alt: { 1: { C: [2.3, 1.05, 2.2], T: [1.45, 1.2, 3.0], f: 1100 } } });   // piece 2: from the right, low, at the spoon hand
shot("S04", "L04", L("L04", 0.06), { mv: "orbit", kind: "warm", pieces: 2, flip: -1, alt: { 1: { C: [-0.1, 0.95, 1.5], T: [0.0, 0.8, 2.0], f: 2200 } } });  // cups appear one by one
shot("S05", "L05", L("L05", 0.06), { mv: "slow", kind: "blue" });                       // crane up the dark stairs (lib camera)
shot("S05b", "L05", W_("L05", /^and$/, 0.06), { mv: "side", kind: "warm", flip: -1 });  // the photo's four faces
shot("S06", "L06", L("L06", 0.1), { mv: "drift", kind: "blue" });
shot("S07", "L07", L("L07", 0.1), { mv: "push", kind: "warm" });
shot("S08", "L08", L("L08", 0.1), { mv: "crane2", kind: "blue", flip: -1 });
shot("S09", "L09", L("L09", 0.1), { mv: "wide", kind: "blue" });
shot("S10a", "L10", L("L10", 0.1), { mv: "orbit", kind: "blue" });
shot("S10b", "L10", W_("L10", /^stepped$/, 0.1), { mv: "push", kind: "blue", flip: -1 });
shot("S10c", "L10", W_("L10", /^and$/, 0.1), { mv: "drift", kind: "blue" });
shot("S11", "L11", L("L11", 0.1), { mv: "crane", kind: "warm" });
shot("S12", "L12", L("L12", 0.1), { mv: "orbit", kind: "blue", pieces: 3, t0: 0.5, restart: true, clampX: [-0.4, 0.4] });   // READ: the climb is one step up; three angles, each restarts the climb: strings rush
// Sol r1 #18: the block alone ("The killer's"), then a 1.0 s insert of the broken knife halves on the hall floor on "own knife broke" (lib S13b), then the block
// and his glove on "So he took one" (the hand slides in after the insert and closes on the handle; the pull is unchanged). One camera push runs through the two block pieces.
shot("S13", "L13", L("L13", 0.1), { mv: "push", kind: "warm", cut: (s) => { const a = wordT("L13", /^own$/) - 0.02 - s.at; return [a, a + 1.0]; }, libs: [null, "S13b", null],
  ov: (c) => ({ knifePull: ease(ramp(c.u, c.tTook - 0.5, c.tTook + 0.5)), handIn: ease(ramp(c.u, c.cutEnd + 0.02, c.tTook - 0.55)) }) });
shot("S14", "L14", L("L14", 0.1), { mv: "drift", kind: "warm", ov: (c) => ({ gap: 1 - ramp(c.u, c.tOver + 0.05, c.tOver + 0.2) }) });   // Sol r1 #20: the light under the parents' door goes out ON "over" (and the threshold is in frame)   // the light under the door goes out on "over"
shot("S15", "L15", L("L15", 0.05), { mv: "push", kind: "blue" });
shot("S16", "L16", L("L16", 0.1), { mv: "orbit", kind: "warm", flip: -1 });
shot("S17", "L17", L("L17", 0.1), { mv: "crane", kind: "blue" });
shot("S18", "L18", L("L18", 0.1), { mv: "push", kind: "warm" });
shot("S19", "L19", L("L19", 0.1), { mv: "drift", kind: "blue" });
shot("S20", "L20", L("L20", 0.1), { mv: "push", kind: "blue", flip: -1 });
shot("S21", "L21", L("L21", 0.15), { mv: "drift", kind: "day", flip: -1 });
shot("S22", "L22", L("L22", 0.1), { mv: "push", kind: "day" });
shot("S23", "L23", L("L23", 0.1), { mv: "push", kind: "day", flip: -1 });
shot("S24", "L24", L("L24", 0.1), { mv: "crane", kind: "day" });
shot("S25a", "L25", L("L25", 0.1), { mv: "push", kind: "tube" });                       // READ: one item beat per word, the jacket / hat / gloves / knife
shot("S25b", "L25", W_("L25", /^hat$/, 0.12), { mv: "orbit", kind: "tube", flip: -1 });
shot("S25c", "L25", W_("L25", /^gloves$/, 0.12), { mv: "drift", kind: "tube" });
shot("S25d", "L25", W_("L25", /^knife$/, 0.12), { mv: "push", kind: "tube", flip: -1 });
shot("S26", "L26", L("L26", 0.1), { mv: "push", kind: "tube", insert: 0 });             // print (fingerprints), swab (blood), card (DNA)
shot("S26", "L26", W_("L26", /^blood$/, 0.12), { mv: "drift", kind: "tube", insert: 1, tag: "S26.2" });
shot("S26", "L26", W_("L26", /^dna$/, 0.12), { mv: "push", kind: "tube", insert: 2, tag: "S26.3", flip: -1 });
shot("S27", "L27", L("L27", 0.1), { mv: "push", kind: "tube" });
shot("S28", "L28", L("L28", 0.1), { mv: "orbit", kind: "tube" });
// Sol r1 #33: opens on the plaster shoe-print cast (lib S29b) over "His shoes were made in South Korea", cut to the detective just before "His handkerchief"; the detective's own clock (the hanky lift on "smelled") keeps running from the shot start
shot("S29", "L29", L("L29", 0.1), { mv: "push", kind: "tube", flip: -1, cut: (s) => [wordT("L29", /^handkerchief$/) - 0.1 - s.at], libs: ["S29b", null] });
shot("S30", "L30", L("L30", 0.1), { mv: "drift", kind: "warm" });
shot("S31", "L31", L("L31", 0.1), { mv: "crane", kind: "warm" });
shot("S32", "L32", L("L32", 0.1), { mv: "push", kind: "tube" });
shot("S33", "L33", L("L33", 0.1), { mv: "orbit", kind: "day", pieces: 2, capY: 230, flip: -1 });
shot("S34", "L34", L("L34", 0.1), { mv: "slow", kind: "tube" });
shot("S35", "L35", L("L35", 0.1), { mv: "push", kind: "blue" });

// ---------------------------------------------------------------- timeline
SHOTS.forEach((s) => { s.at = s.start(); });
SHOTS.forEach((s, i) => { s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].at : DUR; s.d = s.end - s.at; });
SHOTS.forEach((s) => { if (s.cut) s.split = s.cut(s); });
// cue times for the lib's shots, in shot time (seconds since the shot's own start), from the voice words
{ const at = (id) => SHOTS.find((q) => q.id === id).at; SGL.CUE.ate = wordT("L03", /^ate$/) - at("S03"); SGL.CUE.melon = wordT("L18", /^ate$/) - at("S18"); SGL.CUE.went = wordT("L19", /^went$/) - at("S19"); }
const PIECES = [];
SHOTS.forEach((s, si) => {
  // opening rule: every shot of the hook (up to S05b) is cut into pieces of at most 2.6 s, each a new camera angle
  const opening = si <= SHOTS.findIndex((q) => q.id === "S05b"), np = Math.max(s.pieces || 1, opening && s.d > 2.6 ? Math.ceil(s.d / 2.6 - 1e-9) : 1);
  if (s.split) {   // a shot cut at given shot-times: the same camera path runs through it, a piece may show another lib shot (a cutaway) on its own clock
    const b = [0, ...s.split, s.d];
    for (let i = 0; i < b.length - 1; i++) PIECES.push({ ...s, tag: s.tag || s.id, pid: i ? `${s.tag || s.id}.${i + 1}` : (s.tag || s.id), at: s.at + b[i], end: s.at + b[i + 1], d: b[i + 1] - b[i], k: 0, n: b.length - 1, sat: s.at, sd: s.d, si, lib: s.libs[i], own: !!s.libs[i], cutEnd: s.split[s.split.length - 1] });
    return;
  }
  for (let k = 0; k < np; k++) PIECES.push({ ...s, tag: s.tag || s.id, pid: k ? `${s.tag || s.id}.${k + 1}` : (s.tag || s.id), at: s.at + s.d * k / np, end: s.at + s.d * (k + 1) / np, d: s.d / np, k, n: np, sat: s.at, sd: s.d, si });
});
export const TIMELINE = PIECES.map(({ pid, first, at, end }) => ({ id: pid, first, at, end }));
const shotAt = (t) => { let s = PIECES[0]; for (const q of PIECES) if (t >= q.at) s = q; return s; };

// ---------------------------------------------------------------- one frame of a shot
function picture(s, t) {
  const sh = t - s.sat, r = clamp(sh / Math.max(1e-6, s.sd)), pr = clamp((t - s.at) / Math.max(1e-6, s.d));   // whole-shot progress, progress in the piece
  const restart = s.restart || s.own ? (t - s.at) : sh, tt = restart + (s.t0 || 0);
  const mv = MOVE[s.mv] || MOVE.push, flip = s.flip || 1;
  const c = { u: tt, d: s.sd, tTook: s.first === "L13" ? wordT("L13", /^took$/) - s.sat : 0, cutEnd: s.cutEnd, tOver: s.first === "L14" ? wordT("L14", /^over$/) - s.sat : 0 };
  const ov = s.ov ? s.ov(c) : null;
  const u = s.insert != null ? [0.15, 0.5, 0.85][s.insert] : r;
  const id = s.lib || s.id.replace(/^S26\..*/, "S26");
  const D = SGL.SHOTS[id];
  // the camera travels over the piece (linear), the angle changes with k; the 3D lib shots that draw their own camera get a 2D punch-in instead
  const pieceR = s.k ? pr : r;
  let body = drawShot(id, u, tt, ov, mv, s.restart || s.k || s.own ? pr : r, s.k, flip, s.alt && s.alt[s.k] ? s.alt[s.k] : null, s.clampX);
  if (D && D.draw) { const P = PIECE2D[s.k % PIECE2D.length], z0 = Math.max(1.03, P.z0), zz = z0 + 0.1 * pieceR * (s.mv === "slow" ? 0.6 : 1); body = zoomed(body, zz, s.k ? P.piv : [540, 1000], [flip * (-18 + 36 * pieceR), 0]); }
  return body + life(t, s.kind || "blue", s.si);
}

// ---------------------------------------------------------------- captions: upper third, word by word
const OPT = { key: KEY, keyColor: "#ffc04a", maxFs: 74, width: 940, wrapAt: 19, reveal: true };
const lineAtTime = (t) => { let k = null; ORDER.forEach((id, i) => { const ln = LINE[id]; const nxt = i + 1 < ORDER.length ? LINE[ORDER[i + 1]].at - 0.02 : 1e9; if (t >= ln.at - 0.04 && t < Math.min(nxt, ln.end + 0.3)) k = ln; }); return k; };
function captions(t, y, x = 540, wrapAt = OPT.wrapAt) {
  const ln = lineAtTime(t); if (!ln) return "";
  const u = t - ln.at; let pi = -1; for (let i = 0; i < ln.phrases.length; i++) if (u >= ln.phrases[i].at - 0.04) pi = i;
  return pi < 0 ? "" : captionSvg(ln.phrases, u, { ...OPT, y, x, wrapAt });
}
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEPTH_DEFS}${SGL.DEFS}</defs>${inner}`;
export const THROWN = [];
export function parts(time) {
  const t = Math.min(time, DUR - 1e-6), s = shotAt(t); setInk(1); SGL.resetIds();
  // READ: a design-module frame can throw. Draw the nearest frame that works (<= 0.3 s away), but LOG every throw ("THROW ..." in the render log):
  // the make script fails on any such line.
  let body = null;
  for (const off of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -9, 9]) { const tt = clamp(t + off / FPS, s.at, s.end - 1e-4); try { SGL.resetIds(); body = picture(s, tt); break; } catch (e) { setInk(1); if (off === 0) { const m = `THROW t=${t.toFixed(2)} shot=${s.pid}: ${String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")}`; THROWN.push(m); console.log(m); } } }
  if (body == null) throw new Error("no drawable frame near " + t); setInk(1);
  return { pic: frame(body), cap: captions(t, s.capY ?? 330, s.capX ?? 540, s.capWrap ?? OPT.wrapAt), shot: s.pid };
}
export const draw = (time) => { const p = parts(time); return p.pic + p.cap + "</svg>"; };
export function probe(time) { const s = shotAt(time), ln = lineAtTime(time); let w = null; if (ln) { const u = time - ln.at; for (const q of ln.words) if (u >= q[1]) w = q[0]; } return { t: time, shot: s.pid, shotAt: +s.at.toFixed(2), shotEnd: +s.end.toFixed(2), line: ln?.id ?? null, word: w }; }
