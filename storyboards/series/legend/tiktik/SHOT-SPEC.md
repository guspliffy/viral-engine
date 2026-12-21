# Tiktik: SHOT SPEC for the board + rough draft (director -> builder, 2 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY-v4.md` (LOCKED; picture, words, order, tension decided there).
Every number below is decided. If a line is missing, two lines disagree, or a named API does not exist, STOP and ask;
never pick a look, pose, camera or beat yourself. Things the libs cannot draw yet are in **MISSING** at the end, each
with the fallback the rough draft uses until it lands.

## Header

**Files to create (pattern: `storyboards/series/legend/hidebehind/hb*.mjs`, copy the structure, not the shots):**
| file | job | copy from |
|---|---|---|
| `storyboards/series/legend/tiktik/tk.mjs` | the board: voices, timeline, shots, captions, `parts / draw / probe / TIMELINE / LINE / DUR` | `hb.mjs` |
| `storyboards/series/legend/tiktik/tk-render.mjs` | 2 silent exports (subs / no subs), `--from --to` | `hb-render.mjs` (import `./tk.mjs`) |
| `storyboards/series/legend/tiktik/tk-mix.mjs` | voices + music + sfx -> `out/legend-tiktik/mix.wav` | `hb-mix.mjs` |
| `storyboards/series/legend/tiktik/tk-still.mjs` | stills at times | `hb-still.mjs` |
| `storyboards/series/legend/tiktik/tk-strip.mjs` | 12 fps strip per shot id | `hb-strip.mjs` |
Out dir `out/legend-tiktik/` (voices already in `out/legend-tiktik/vo/L01..L26.wav + .words.json`).
Libs: `import * as TS from tools/svg2d/lib/legend-tiktik-sets.mjs`, `import * as T from tools/svg2d/lib/legend-tiktik-people.mjs`,
`{ P } from tools/svg2d/lib/legend.mjs`, captions from `tools/svg2d/lib/captions.mjs`. No other drawing lib.

**Format.** 1080 x 1920, 30 fps, built on the 1x timeline; delivery speeds it to 1.05x. **Total 107.17 s at 1x = 102.07 s posted.**
42 story shots; 11 of them have two framings (`a` = the block's first time, `b` named in the block) to keep the swipe holds.

**Voices (tk.mjs top, as hb.mjs).** VO = `out/legend-tiktik/vo`; text from `lines.json` `lines` (captions use that text,
never the `say` spelling). Keep hb's silence trim (pauses >= 0.5 s at < -55 dBFS shortened to 0.3 s) for every line
EXCEPT `NOTRIM = ["L18", "L20", "L24"]` (their pauses are the drama). Resulting lengths: L01 4.27, L02 4.60, L03 2.62,
L04 3.88, L05 1.43, L06 5.63, L07 3.10, L08 4.60, L09 3.27, L10 2.90, L11 0.83, L12 2.27, L13 0.53, L14 6.70, L15 4.07,
L16 2.61, L17 4.07, L18 6.77, L19 0.80, L20 1.50, L21 2.40, L22 2.14, L23 4.84, L24 4.14, L25 3.83, L26 2.00 s.
`GAP` (s after the previous line's end): L02 0.56, L03 0.5, L04 1.61, L05 0.45, L06 0.6, L07 0.6, L08 0.4, L09 0.5,
L10 0.6, L11 0.5, L12 1.0, L13 0.7, L14 2.2, L15 0.35, L16 1.0, L17 0.5, L18 0.6, L19 0.7, L20 0.8, L21 0.5, L22 0.8,
L23 0.9, L24 1.1, L25 0.9, L26 1.4. `DUR = L26.end + 1.6`. Line starts (1x): L01 0, L02 4.83, L03 9.93, L04 14.16,
L05 18.49, L06 20.52, L07 26.75, L08 30.25, L09 35.35, L10 39.22, L11 42.62, L12 44.45, L13 47.42, L14 50.15, L15 57.20,
L16 62.27, L17 65.38, L18 70.05, L19 77.52, L20 79.12, L21 81.12, L22 84.32, L23 87.36, L24 93.30, L25 98.34, L26 103.57.
If a computed start differs from this list by > 0.05 s, stop and report (the trim did something else).

**Shot anchors.** Each block's header gives the anchor expression (`WD(id, word, k)` = line start + word start, as hb).
Hang every shot on the last line that STARTED at or before the shot's start, so hb's `ln.at - 0.12` clamp never fires.
Shot `b` framings are separate `shot()` entries (ids `5b`, `11b`, ...).

**Board helpers (in tk.mjs; no new look):** copy `svg`, `at`, `ell`, `feetShadow`, `prop`, `hull`, `behind`, `all`,
`creaturePlace`, `CONTACTS`, `crownPx`, `K0`, `BEDY` and `frame0(ts, still)` VERBATIM from
`tools/svg2d/scenes/tiktik-combined-sheet.mjs` (frame 0 is the approved v3 look); `cam(k, cx, cy, dx, dy, fn)` and `face()`
from hb.mjs. Add `camAt(X, Y, Z, s, ys = 960, z = -1.3) => ({ x: X, y: Y, z, f: s * (Z - z), h0: ys })` (screen point of
(X, Y) at depth Z = (540, ys), s px per metre there). `E(v) = ease(clamp(v))`. u = seconds since the shot's start; T = 1x time.
- `LIA(st)` = `T.lyingLia(st)` with the grey `bedProp()` prefix stripped (as frame0 does), placed `at(c, -0.85, 0.47, 3.0, ell(88,3,90,3.2,0.3) + ...)`.
  Lia's lying points (u, her local, x to the feet, y down): face (13,-11) = world (-0.72, 0.58); belly apex (84,-36) =
  (-0.01, 0.83); belly dome over X 0.1 = local (95,-26) = world (0.10, 0.73).
- `BOWL` = Lia's coconut salt bowl, `TS.prop("bowl")` k = 1, drawn in her group at local (56, 0) = world (-0.29, 0.47, 3.0):
  the mattress front edge, just past the pillow, a hand's reach (decision: in her plane so the hand meets it on screen).
- Night shots: draw order back -> contact shadows -> people/creature -> front -> light -> `TS.grade()` -> `TS.vignette()`.
  Day (`mood("day")`) and morning (`mood("morn")`) shots: no grade (as castD/castE).
- Blinks: `blinkAmt(T, [times])` with the times named in the block; no other blinks.
- Breath: every person `breath: 1`, `t: T` (continuous across cuts) unless the block says 0.
- Faces/threat registered with `face(x, y, r)` for `probe()`; every block fixes the caption centre `capY` (shot.capY).
  Caption style: hb `OPT` with `KEY = /tiktik|quiet|someone|upside|salt|baby|silence|bandage|smiles|nothing|scream/i`.

**Tik schedule (one array `TIKS`, [T, vol], used by the picture AND the mix):**
`[0.12,.9],[0.54,.6],[1.00,.35],[1.50,.15]` (shot 1, DESIGN-PEOPLE 8) · `[3.05,.10]` (2) · `[5.00,.08],[6.10,.06]` (3) ·
far loud pairs `[39.00,1],[39.125,1],[40.30,1],[40.425,1],[41.12,1],[41.245,1],[42.15,1],[42.275,1]` (17) ·
`[44.65,.45],[44.775,.45],[45.45,.35],[45.575,.35]` (19) · `[46.25,.15],[46.95,.08]` (20) · your room
`[98.24,.3],[98.365,.3],[99.44,.3],[99.565,.3],[100.64,.3],[100.765,.3],[101.84,.3],[101.965,.3]` (41). Nothing else ticks:
night 2 has NO tik at all (story v4). Picture: `env = T.tikEnv(T - tt, vol)` of the last tik within 0.5 s.

**Music + sfx plan (tk-mix.mjs, hb-mix pattern: `M(id, t0, t1, gain, fadeIn, fadeOut, extra)` loops/cuts a manifest piece;
`one(id, t, gain, len, k)` = one sfx; `lp()` = a looped bed). Score ~0.45 under speech, up to 0.8 in gaps (Sol).
`extra` duck = `volume='if(between(t,a,b),g,1)':eval=frame,` with a, b in seconds from the cue start.**
| cue | file (s) | T in -> out (1x) | gain | fades in/out | notes |
|---|---|---|---|---|---|
| tk-01-roof | 7.99 loop | 0.00 -> 12.90 | 0.45 | 0.02 / 0.30 | duck x0.35 from 8.30 to 9.63 ("it goes quiet") |
| tk-02-porch | 7.60 | 12.90 -> 18.54 | 0.70 | 0.05 / 0.25 | duck x0.64 from 1.26 (narration) to end; stops under "When is..." |
| tk-03-reflection | 30.0 | 18.34 -> 30.10 | 0.45 | 0.30 / 0.40 | |
| tk-04-vigil | 10.69 | 30.10 -> 38.82 | 0.45 | 0.20 / 0.30 | |
| tk-05-far-call | 3.98 | 38.82 -> 42.47 | 0.55 | 0.02 / 0.30 | |
| tk-06-breath | 4.00 | 42.47 -> 44.35 | 0.60 | 0.10 / 0.40 | warm release |
| tk-07-closer | 12.67 | 44.35 -> 47.62 | 0.45 | 0.20 / 0.60 | ends before shot 21 settles: silence 47.62 -> 50.00 |
| tk-08-claw | 7.58 | 50.00 -> 57.10 | 0.50 | 0.01 / 0.20 | |
| tk-09-bolo | 3.53 | 57.10 -> 60.63 (file end) | 0.60 | 0.01 / 0.50 | piece is shorter than Sol's 6.0 s: wings carry 60.6-62.1 |
| tk-10-wait | 32.67 | 62.07 -> 76.92 | 0.40 | 0.30 / 0.60 | duck x0.6 from 12.92 (shot 32b) to end |
| tk-11-face | 7.98 | 76.92 -> 83.62 | 0.50 | 0.05 / 0.15 | duck x0.5 from 2.20 to 3.70 (the "Shh" whisper) |
| tk-12-waking | 3.89 | 83.62 -> 86.91 | 0.50 | 0.05 / 0.30 | |
| tk-13-morning | 14.55 | 86.91 -> 97.84 | 0.45 | 0.20 / 0.40 | lullaby, cold note at the end (in the piece) |
| tk-14-ceiling | 12.67 | 97.84 -> 102.77 | 0.40 | 0.30 / 0.60 | then NOTHING to the cut |
| sfx | id | T (1x) | gain | len s |
|---|---|---|---|---|
| tik | `tk-tik` (k = index % 4); fallback `clock-tick` (ai), then `kenney/interface/tick_001.ogg` | every TIKS entry | 0.12 + 0.78 x vol | 0.2 |
| crickets | `night-insects` (library ai) bed | 32.29 -> 38.82 (fo 0.6); 65.18 -> 76.92 (fi 0.6, fo 1.6) | 0.18; 0.24 | loop |
| drop | `drip` (library ai) | 12.09 (5b lands) | 0.6 | 0.5 |
| thatch | `tk-thatch-tear` | 50.15 (k0, len 2.0); 58.80 (k1, len 1.0) | 0.8; 0.6 | |
| tongue | `tk-wet-slide` | 52.38 (k0, len 3.0); 54.44 (k1, len 1.2) | 0.7; 0.5 | |
| bolo | `tk-bolo-swing` | 57.65 | 0.9 | 0.3 |
| shriek | `tk-shriek` | 58.80 (k0); 83.72 (k1) | 0.85 | 1.68 |
| wings | `tk-wings` | 60.56 / 61.01 / 61.46 / 61.91 (k 0-3) | 0.8 / 0.55 / 0.35 / 0.18 | 0.62 |
| salt | `tk-salt` | 82.48 | 0.9 | 2.0 |
| dogs | `tk-dogs` | 85.22 (len 2.0, fo 0.4) | 0.6 | 2.0 |
| rooster | `tk-rooster` | 86.95 | 0.6 | 2.6 |
Not approved by ear, behind ONE switch `PENDING = true` in tk-mix (Jonny judges, one line removes them): `dr-breath` 2.6
(0.35, len 1.6; Lia's breath, shot 2) and 79.0 (0.3, len 1.2; the face breathes, 34); `golem-attic-thud` 68.81 (0.6; the bolo
hits the floor, 30b); `birds-peck` 12.90 -> 18.34 bed (0.25); `bb-breath` 59.05 (0.5; Lia's gasp, 27). Voices gain 1.0
(S and G 1.1 as hb). Master `loudnorm=I=-14:TP=-1.5` as hb.

**Light/luminance (DESIGN-SETS):** night mean 22-40 %, >= 25 % in the first 8 s, near-black <= 30 %; only `mood()` /
`lightState()` values named in the blocks; no other colours.

**Render order of work (phase card "Board + rough draft"):** stills of each shot's first + middle frame (`tk-still.mjs`,
contact sheet) -> fix the framing numbers only if a CHECK fails -> draft render -> mix -> mux -> 12 fps strips of every shot
-> send for the story check. At most 3 check-fix rounds.

---

## Shot blocks (times 1x; [posted = 1x / 1.05])

```
SHOT 1  0.00-2.49 s [0.00]  anchor L01 0  (L01 "If the tapping on your roof gets quieter...")
STORY: something with wings is crouched on the roof right above a pregnant woman in bed, and it is listening to her.
BEFORE NEXT BEAT: creature head >= 150 px lower than at 0.00 (sink 1 at 1.8 s), Lia's eyes open, hand on her belly.
WHERE: SET 2 cutaway (CAM.cutaway); creature on the ridge via creaturePlace() (K0 4.3, 3/4 right); Lia lyingLia back at (-0.85, 0.47, 3.0) under the net.
LOOKS: creature head down at the gap/Lia from 0.54 s (it sinks to listen, because she is below); Lia eyes up to the roof 0.95-1.1 s, because the tik.
ACTING: frame0(u, false) exactly (tiks 0.12/0.54/1.00/1.50, sink 0.54->1.8 s, Lia eyes 0.4-1.1, hand slide 1.0-1.8, breath held from 2.0, listening finger 2.1-2.5).
PROPS: none held; set props of SET 2 (lamp, cradle, santo, net) as drawn.
CAMERA: cam(lerp(1.0, 1.06, E(u/2.3)), 540, 900): 6 % push, ease inOut. capY 250.
LIGHT/LOOK: lightState("night-calm"), gap 0.15 (frame0 code); moon behind the creature as frame0-full-v3.
SOUND: tk-01-roof in at 0.00; tk-tik at 0.12/0.54/1.00/1.50 (vol .9/.6/.35/.15).
REF: frame0-full-v3.jpg, frame0-full-strip-v3.jpg.
NOT: no title, banner or lettering in the picture; no change to frame0 numbers; creature never cute, never glitching.
CHECK: frame 0 still = frame0-full-v3; lum >= 25 %; strip: no frozen run > 3 frames; caption box clear of the creature top (y >= 378 after the push).
```

```
SHOT 2  2.49-4.73 s [2.37]  anchor WD(L01, "the", 1) - 0.1  (L01 "...the Tiktik is already above your bed.")
STORY: she is awake, terrified, and protecting the baby.
BEFORE NEXT BEAT: her wide eye and her hand gripping the belly, both on screen 0.6 s.
WHERE: SET 1 room; LIA at (-0.85, 0.47, 3.0) pose back; nobody else.
LOOKS: Lia lookY -1 (up at the roof, where the sound was), open 1.15, brow 0.6, no blink.
ACTING: hand already on the belly (frame 0 slid it); grip 0 -> 0.7 at u 0.3-0.9 (fingers tighten); breath 1 with t = T*1.6 (fast, shallow).
PROPS: BOWL not yet (she gets it on day 1).
CAMERA: camAt(-0.37, 0.66, 3.0, 1000, 1050) (f 4300): face ~(190, 1130), belly ~(900, 880); push cam(lerp(1, 1.1, E(u/2.24)), 300, 1100). capY 330.
LIGHT/LOOK: lightState("night-threat"), gap 0.15, opening 1 (net front tied back), sway 1.
SOUND: tk-tik 3.05 (vol .10); tk-01-roof continues; PENDING dr-breath 2.6.
REF: cast-in-sets-v3 cell a (Lia in bed), people-poses-v3 (Lia).
NOT: not a top-down view (MISSING 4); no slide of the hand (it is already there in frame 0); no scream, mouth closed.
CHECK: face and hand both inside 80-1000 x; lum >= 25 %; strip shows the grip tightening.
```

```
SHOT 3  4.73-7.01 s [4.50]  anchor L02.at - 0.1  (L02 "Far away, it ticks loud.")
STORY: her view up: the roof over the bed moves with each tik; something is up there.
BEFORE NEXT BEAT: two visible leaf dips on the tiks at 5.00 and 6.10 with dust falling.
WHERE: SET 1 room, roof underside only (rafters, purlins, nipa rows, the closed gap at (0.1, 3.34, 3.0)); no people.
LOOKS: none (POV).
ACTING: dip = 0.15 + 0.45 * clamp(env.bob / 3) (env from TIKS); dust 0.2 constant (flakes fall continuously).
PROPS: none.
CAMERA: { x: 0.1, y: 1.0, z: -1.3, f: 3010, h0: 2538 } (shift lens up: gap at (540, 900), s 700); push cam(lerp(1, 1.08, E(u/2.28)), 540, 900). capY 330.
LIGHT/LOOK: lightState("night-threat") then TS.mood(0.5) (brighter roof for the first 8 s), gap 0, rim 1.
SOUND: tk-tik 5.00 (.08), 6.10 (.06); tk-01-roof.
REF: sets-sheet-v3 SET1 night-threat (top half), phone-sets-v3.
NOT: no creature visible; no camera tilt tricks other than this shift lens.
CHECK: lum >= 25 %; dip visible on the strip at 5.0-5.2 and 6.1-6.3; no frozen run > 3 frames.
```

```
SHOT 4  7.01-9.63 s [6.68]  anchor WD(L02, "right") - 0.1  (L02 "Right above you, it goes quiet.")
STORY: the leaves part a finger's width and a yellow eye glints in the gap, and the ticking has stopped.
BEFORE NEXT BEAT: the glint in the gap held clear 0.8 s (8.8-9.63).
WHERE: SET 1 room roof underside, tight on the gap (0.1, 3.34, 3.0); creature only as the glint the set draws at gap 0.4.
LOOKS: the glint looks down at the camera (= at Lia), because she is the target.
ACTING: gap 0 -> 0.4 from T 8.01 to 8.41 (on "you", ease out); dip 0.3 -> 0.6 over u 0-1.0; dust 0.1.
PROPS: none.
CAMERA: { x: 0.1, y: 3.34, z: -1.3, f: 6880, h0: 960 } (s 1600 at the gap); push cam(lerp(1, 1.4, E(u/2.62)), 540, 960): a strong continuous push, never a still hold. capY 330.
LIGHT/LOOK: lightState("night-threat") then TS.mood(0.6); rim 1.
SOUND: no tik (silence beat in the picture's sound); tk-01-roof ducked x0.35 from 8.30.
REF: sets-sheet-v3 SET1 night-threat gap .4; held-face-v3 for the yellow (iris #e8b820).
NOT: no face yet, no claw yet; do not open the gap wider than 0.4.
CHECK: glint >= 12 px tall on screen at 9.0 s; lum >= 22 %; caption box clear of the gap.
```

```
SHOT 5  9.63-12.90 s [9.17]  anchor L03.at - 0.3 on L02; 5b at L03.at + 1.2 = 11.13  (L03 "And in the daytime... it's someone you know.")
STORY: the eye in the roof is a HUMAN woman's eye with friendly laugh lines; a wet drop falls toward the belly.
BEFORE NEXT BEAT: 5a: the laugh lines readable 0.8 s; 5b: the drop lands on the blanket over the belly at 12.09, 0.8 s before the cut.
WHERE: 5a full-frame eye (Sela's); 5b SET 1 room, LIA at (-0.85, 0.47, 3.0), the drop on X 0.1, Z 3.0.
LOOKS: 5a the eye looks down-left at Lia (drift 0 -> 0.5); 5b Lia lookY -1 at the gap, because the eye.
ACTING: 5a T.eyeEcu({ lola: false, pupil: 70, drift: 0.5*E(u/1.2), twitch: 0.3*E((u-0.6)/0.5) }) (blink: MISSING 3); 5b drop forms u 0-0.25 at Y 3.30, falls Y = 3.30 - 4.9*(u-0.25)^2 to Y 0.76 at u 0.96, then gone; Lia grip 0.7, open 1.15.
PROPS: 5b TS.prop("drop", x, y, s/100, { r: 3.5 }) at the projected point.
CAMERA: 5a full frame, cam(lerp(1.15, 1.0, E(u/1.5)), 540, 1000) (pull back to reveal the laugh lines); 5b camAt(-0.44, 1.85, 3.0, 630, 960) (f 2709): drop path x ~887, Lia face ~(364, 1760). capY 330 both.
LIGHT/LOOK: 5a TS.mood(0.8) + TS.grade() + vignette over the eye (cold night on human skin); 5b lightState("night-threat"), gap 0.4, opening 1.
SOUND: tk-01-roof back to full at 9.63 (Sol: cello pizz on the drop); drip at 12.09 (0.6).
REF: eye-v2.jpg (the eye, laugh lines), cast-in-sets-v3 a.
NOT: the 5a eye is NOT the creature's yellow eye and not Lola's reflection (lola: false); the drop does not splash.
CHECK: 5a three laugh lines on screen; 5b drop visible every frame of its fall (>= 14 px), lands within 3 cm of the dome; caption box x-range clear of x 887.
```

```
SHOT 6  12.90-14.06 s [12.29]  anchor L03.end + 0.35 on L03  (no words)
STORY: DAY: a smiling woman with the same laugh lines: is it her?
BEFORE NEXT BEAT: the smile with teeth and the eye crinkle held 0.5 s.
WHERE: SET 4 porch (mood "day"); Sela at (-0.2, 0.46, 3.3) turn 0.75 (faces right), standing on the platform.
LOOKS: Sela look 0.5 toward Lia (off right), because she has come to visit.
ACTING: smile 0.6 -> 1 at u 0.1-0.7; blink at u 0.8 (blinkAmt [T 13.70]); tilt 6; sway 0.3.
PROPS: pot held at chest: mid prop("pot", 16, -104, { steam: 1 }, T) with castD arms.
CAMERA: { x: -0.15, y: 1.93, z: 0, f: 4620, h0: 1000 } (K 14, head ~(470, 958)); push cam(lerp(1, 1.1, E(u/1.16)), 470, 1000). capY 1500.
LIGHT/LOOK: TS.mood("day"), porch view "porch"; no grade.
SOUND: tk-02-porch in at 12.90 (0.70); PENDING birds-peck bed.
REF: cast-in-sets-v3 cell d / g (Sela day), people-sheet-v3.
NOT: no creature hint by day (no yellow, no grey); no caption over her face.
CHECK: laugh lines visible at the eye corner on the 13.6 s still; face inside the frame at k 1.1.
```

```
SHOT 7  14.06-16.67 s [13.39]  anchor L04.at - 0.1  (L04 "Lia was eight months pregnant when the nicest woman")
STORY: the friendly neighbour climbs up with soup; Lia, heavily pregnant, smiles back.
BEFORE NEXT BEAT: Sela's head above the platform edge, Lia smiling, 0.6 s.
WHERE: SET 4 porch; Sela on the ladder at (-0.65, Y, porchLadderZ(Y)) castD legsJ, Y 0.162 -> 0.312; Lia on the bench (0.45, 0.46, 3.35) SEAT_BENCH, turn -0.75, armsAbs, castD arms.
LOOKS: Sela at Lia (look 0.6), because greeting; Lia at Sela (look 0.6) from u 0.6, because she arrives.
ACTING: Sela root Y 0.162 -> 0.312 over u 0.3-1.6 (E), a 2 u dip-and-rise bob at u 0.4 and 1.4 (climb: MISSING 6); smile 1. Lia smile 0.2 -> 0.6 at u 0.8-1.2, near hand stays on the belly.
PROPS: pot in Sela's mid at (16,-104), steam 1 (castD); Sela's hands round it (castD arms).
CAMERA: CAM.porch; push cam(lerp(1, 1.06, E(u/2.61)), 540, 1100). capY 1660.
LIGHT/LOOK: TS.mood("day"), porch; no grade.
SOUND: tk-02-porch (ducked x0.64 under the narration); PENDING birds.
REF: cast-in-sets-v3 cell d.
NOT: no feet in the air: both soles on rungs every frame (legsJ as castD); no extra props.
CHECK: strip: sole-to-rung gap <= 2 px; faces clear of y 1574-1746.
```

```
SHOT 8  16.67-18.34 s [15.88]  anchor WD(L04, "in") - 0.15  (L04 "...in the village brought her soup.")
STORY: she sets the soup down, and her hand drifts toward Lia's belly.
BEFORE NEXT BEAT: the pot standing on the bench and Sela's open hand moving toward the belly.
WHERE: SET 4 porch; Sela standing at (-0.2, 0.46, 3.3) turn 0.75; Lia seated on the bench (0.45, 0.46, 3.35) turn -0.75.
LOOKS: Sela at the pot (lookY 0.6) to u 0.7, then at Lia's belly (look 0.7, lookY 0.6), because the baby; Lia at Sela's face.
ACTING: Sela lean 0 -> 30 at u 0.1-0.6, hands (armsAbs) W n [33,-56], f [39,-56] on the pot at u 0.6; release u 0.7 (pose palm); lean 30 -> 14 at u 0.7-1.1; near hand pose open, W moves to 25 u from Lia's belly apex (compute from her seated rig + T.ap(1)) by u 1.67.
PROPS: pot in Sela's hands to u 0.7, then TS.prop("pot") at world (0.15, 0.86, 3.35) (bench seat top), steam 1.
CAMERA: { x: 0.1, y: 1.2, z: 0, f: 2600, h0: 1000 } (s 788); push cam(lerp(1, 1.05, E(u/1.67)), 540, 900). capY 1660.
LIGHT/LOOK: TS.mood("day"); no grade.
SOUND: tk-02-porch; PENDING birds.
REF: cast-in-sets-v3 d + g.
NOT: the pot never floats: on the hands' palms, then on the bench top; Lia does not stand up.
CHECK: pot base on bench top (gap <= 2 px) from u 0.7; both faces in frame.
```

```
SHOT 9  18.34-20.42 s [17.47]  anchor L05.at - 0.15 on L04  (L05 "When is the little one coming?")
STORY: the hand stops an inch above the belly, fingers spread: she wants the baby.
BEFORE NEXT BEAT: the open hand 6 u above the belly, still, 1.0 s; Lia leaning back.
WHERE: SET 4 porch; Sela at (0.0, 0.46, 3.3) lean 30 turn 0.75; Lia seated on the bench (0.45, 0.46, 3.35) turn -0.75.
LOOKS: Sela lookY 0.6 at the belly the whole shot, because the baby; Lia at Sela's face, open 1.1, because unease.
ACTING: Sela near hand (armsAbs, pose open, fingers spread) reaches its stop (belly apex + 6 u up) at u 0.5 and holds; E hint = W + (-22, +10); talk = TALK(x, "S"); smile 1. Lia lean 0 -> -8 at u 0.9-1.4; smile 0.6 -> 0.1.
PROPS: none held (pot stays on the bench, out of frame left).
CAMERA: { x: 0.2, y: 1.05, z: 0, f: 4400, h0: 1200 } (s ~1330, the REACH_CAM lens); push cam(lerp(1, 1.06, E(u/2.08)), 600, 1200). capY 1700.
LIGHT/LOOK: TS.mood("day"); no grade.
SOUND: tk-02-porch out by 18.54 ("lullaby stops"); tk-03-reflection in at 18.34.
REF: cast-in-sets-v3 cell g (the reach; here Lia is seated, the hand gap is the same 6 u).
NOT: the hand never touches the belly; no hugging pose from cell g.
CHECK: hand >= 150 px across; gap hand-belly 20-30 px on screen; both faces clear of the caption box.
```

```
SHOT 10  20.42-22.77 s [19.45]  anchor L06.at - 0.1  (L06 "Lia's grandmother looked into the woman's eyes...")
STORY: Lola comes in close and stares into the neighbour's eyes.
BEFORE NEXT BEAT: Lola's face a hand's width from Sela's, both faces clear, 0.6 s.
WHERE: SET 4 porch; Lola at (-0.62, 0.46, 3.3) turn 0.75 (enters from the house side, frame left; SET 4 has no doorway); Sela at (-0.05, 0.46, 3.3) turn -0.75 (turned to Lola).
LOOKS: Lola lookY -0.4, look 0.6 into Sela's eyes, because she suspects; Sela lookY 0.3 down at Lola, smiling, because she is caught.
ACTING: Lola lean 0 -> 18 at u 0.2-1.4, headDx +5, brow -0.5, open 1.1, no blink; Sela smile 1 -> 0.85, blink at T 21.45.
PROPS: none.
CAMERA: { x: -0.3, y: 1.75, z: 0, f: 3600, h0: 1000 } (s 1091; Lola head ~(191, 978), Sela ~(813, 771)); push cam(lerp(1, 1.08, E(u/2.35)), 500, 880). capY 330.
LIGHT/LOOK: TS.mood("day"); no grade.
SOUND: tk-03-reflection.
REF: people-poses-v3 (Lola), cast-in-sets-v3 d.
NOT: Lola does not slide in (feet planted; only lean and head move); no glance to camera.
CHECK: both heads whole in frame; feet contact shadows under both.
```

```
SHOT 11  22.77-26.60 s [21.69]  anchor WD(L06, "and") - 0.1; 11b WD(L06, "upside") - 0.1 = 25.05  (L06 "...and saw her own reflection. Upside down.")
STORY: in the neighbour's eye Lola's reflection hangs upside down.
BEFORE NEXT BEAT: 11b: the upside-down Lola in the pupil, full size, 1.0 s.
WHERE: full-frame eye T.eyeEcu (Sela day eye, Lola in the pupil).
LOOKS: the iris drifts toward Lola (drift), because Lola is close.
ACTING: eyeEcu({ lola: true, grow: E(u/3.83), pupil: lerp(70, 52, E((u-1.2)/0.4)), drift: E(u/2.0), twitch: 0.4*E((u-2.6)/0.4) }) (u from 22.77 through 11b).
PROPS: none.
CAMERA: 11a cam(lerp(1, 1.08, E(u/2.28)), 540, 1036), capY 330; 11b cam(lerp(1.7, 1.85, E(u/1.55)), 540, 1036) (punch onto the reflection), capY 250.
LIGHT/LOOK: day, no grade (eye-v2 colours).
SOUND: tk-03-reflection (Sol: inverted lullaby at 23.0 posted).
REF: eye-v2.jpg.
NOT: the sky and floor in the eye stay right way up; only Lola is inverted (lib does it); no extra drawing.
CHECK: 11b reflection >= 400 px tall on screen; caption box above the brow.
```

```
SHOT 12  26.60-28.25 s [25.33]  anchor L07.at - 0.15 on L06  (L07 "That's a Tiktik.")
STORY: Lola turns to Lia and names it, low and certain.
BEFORE NEXT BEAT: Lola's mouth moving on "Tiktik", Lia's smile gone.
WHERE: SET 4 porch; Lola at (-0.25, 0.46, 3.3) turn 0.75; Lia seated on the bench (0.45, 0.46, 3.35) turn -0.75.
LOOKS: Lola look -0.5 -> 0.5 at u 0-0.3 (from where Sela went to Lia), because the warning is for her; Lia at Lola.
ACTING: Lola talk = TALK(x, "G"), brow -0.3, smile -0.3; Lia smile 0.2 -> -0.4 at u 0.6-1.0, open 1 -> 1.2, near hand to the belly (armsAbs W at the belly apex) at u 0.8-1.3.
PROPS: none.
CAMERA: { x: 0.05, y: 1.6, z: 0, f: 3600, h0: 900 } (Lola head ~(213, 714), Lia ~(970, 750)); push cam(lerp(1, 1.06, E(u/1.65)), 400, 760). capY 1450.
LIGHT/LOOK: TS.mood("day"); no grade.
SOUND: tk-03-reflection (space for the line).
REF: people-poses-v3.
NOT: no shouting face; Lola is calm and certain.
CHECK: both faces clear of the caption box; mouth open frames on the voice.
```

```
SHOT 13  28.25-30.10 s [26.90]  anchor WD(L07, "she'll") - 0.15  (L07 "She'll come for the baby tonight.")
STORY: the neighbour, at her gate across the road, looks back, and the smile drops.
BEFORE NEXT BEAT: the dropped (flat) mouth held 0.5 s.
WHERE: SET 4 view "path" (CAM.path); Sela at (0.3, 0, 9.0), view "b" (back to us), ~470 px tall.
LOOKS: Sela glances back over her shoulder at the house (headFx 0.75, headFace true), because she heard / she knows.
ACTING: head turn u 0.3-0.7 (headFx 0 -> 0.75); smile 1 -> -0.4 at T 29.29 ("baby"), 0.25 s; brow -0.6; no walk (MISSING 5: she stands).
PROPS: none.
CAMERA: CAM.path; push cam(lerp(1, 1.25, E(u/1.85)), 627, 700) toward her head. capY 1450.
LIGHT/LOOK: TS.mood("day"), porch({ view: "path" }); no grade.
SOUND: tk-03-reflection (Sol: 2 col legno attacks on the smile dropping, in the piece).
REF: sets-sheet-v3 SET4 path insert.
NOT: no gliding body (feet planted); no sinister glow by day.
CHECK: face >= 60 px wide at the end of the push; smile change visible on the strip.
```

```
SHOT 14  30.10-32.29 s [28.67]  anchor L08.at - 0.15 on L07  (L08 "Keep this salt by your bed.")
STORY: Lola gives Lia the salt and closes her fingers round it: it is Lia's weapon.
BEFORE NEXT BEAT: the bowl in Lia's hands with Lola's hand over them, 0.6 s.
WHERE: SET 4 porch; Lola standing (-0.15, 0.46, 3.3) turn 0.75; Lia seated on the bench (0.45, 0.46, 3.35) turn -0.75, armsAbs.
LOOKS: Lola at Lia's eyes, because it is an order; Lia at the bowl to u 1.2, then at Lola.
ACTING: Lola lean 0 -> 14 at u 0-0.6, both hands (armsAbs) carry the bowl to world (0.25, 1.26): Lola W n [34,-80] f [40,-78] by u 0.6; Lia W n/f to [20,-80] (her coords, +x = facing) by u 0.8, pose grip at u 1.0; Lola's far hand (palm) on top of Lia's hands u 1.0-1.8; talk TALK(x, "G").
PROPS: TS.prop("bowl") k 1 (salt heap) in Lola's mid at (40,-80) to u 1.2, then in Lia's mid at her hands; drawn behind the fingers.
CAMERA: { x: 0.15, y: 1.25, z: 0, f: 3300, h0: 1000 } (s 1000; bowl ~(640, 990)); push cam(lerp(1, 1.08, E(u/2.19)), 640, 990). capY 1500.
LIGHT/LOOK: TS.mood("day"); no grade.
SOUND: tk-04-vigil in at 30.10.
REF: props-v3 (salt bowl), cast-in-sets-v3 c.
NOT: the bowl is never held by nobody (hand-over frame: both pairs of hands on it); no salt spilt.
CHECK: bowl centre within 6 px of the hands' midpoint every frame; Lola drawn last (her hand on top).
```

```
SHOT 15  32.29-35.25 s [30.75]  anchor WD(L08, "if") - 0.15; 15b WD(L08, "throw") - 0.1 = 33.44  (L08 "If it comes... throw it in its face.")
STORY: NIGHT: Lia keeps the salt right by her; Lola hangs garlic at the window.
BEFORE NEXT BEAT: 15a the bowl at rest beside her; 15b the braid on the nail and Lola's hand leaving it.
WHERE: 15a SET 1, LIA at (-0.85, 0.47, 3.0) pose back; 15b SET 1, Lola at (1.15, 0, 4.3) turn -0.75 (faces the nail at (0.82, 1.38, 4.57)).
LOOKS: 15a Lia at the bowl (look 0.5, lookY 0.4), because she places it; 15b Lola lookY -0.5 at the nail.
ACTING: 15a handW [56,-32] -> [56,-8] at u 0-0.6 (bowl under the hand), release u 0.7, handW back to the belly ([79.5,-28.2]) u 0.8-1.1; 15b Lola armsAbs n W (30,-110) -> (33,-138) (+x = the way she faces) at u 0.2-1.2, pose grip, E hint (18,-122); release u 1.3 (palm), W -> (14,-90) by u 1.8; tilt 10.
PROPS: BOWL at local (56,0) from u 0.6 (with the hand before); 15b room garlic 0 -> 1 over u 0.2-1.2 (the set's braid on the nail).
CAMERA: 15a camAt(-0.45, 0.75, 3.0, 900, 1000) (face ~(297, 1153), bowl ~(684, 1252)); 15b LOLA_CAM { x: 0.9, y: 1.1, z: 1.0, f: 1520, h0: 1194 }; both push 1 -> 1.05. capY 330 both.
LIGHT/LOOK: lightState("night-calm"), salt 1 (the sill line glitters), gap 0, garlic as above.
SOUND: tk-04-vigil; night-insects bed in at 32.29 (0.18).
REF: cast-in-sets-v3 c (Lola at the window), props-v3.
NOT: the bowl does not go on the sill (Lola's sill bowl stays there, it is hers); the garlic never floats (on the hand, then on the nail).
CHECK: lum 22-40 %; bowl base on the mattress line; braid top on the nail point (<= 3 px).
```

```
SHOT 16  35.25-38.82 s [33.57]  anchor L09.at - 0.1; 16b WD(L09, "all") - 0.1 = 37.08  (L09 "So Lia's husband sat up all night with his knife.")
STORY: her husband guards her all night with his bolo; the empty cradle sways beside him.
BEFORE NEXT BEAT: 16b the bolo across his knees and the swinging cradle in one frame.
WHERE: SET 1; Ben on the stool at (TS.STOOL.X, 0, TS.STOOL.Z) SEAT_STOOL, armsAbs, BOLO_ARMS; LIA in bed (pose side, open 0.4).
LOOKS: Ben look 0.5 at Lia, lookY 0.2, because he watches over her; at u 1.4 he lifts his eyes to the roof (lookY -0.6) for 0.6 s and back.
ACTING: Ben weight 0, tilt -6; breath; blink T 36.4, 38.2. Lia breath, open 0.4.
PROPS: bolo = prop("bolo", -6, -44, {}, T, 35) in Ben's midAbs (castB); set cradle swing 4.
CAMERA: 16a castB lens { x: -0.7, y: 1.2, z: -1.3, f: 1300, h0: 1300 }, push 1 -> 1.06 about (360, 1250); 16b camAt(-1.1, 0.95, 2.6, 650, 960) (Ben x ~215, cradle x ~444), push 1 -> 1.05. capY 330.
LIGHT/LOOK: lightState("night-calm"), gap 0, garlic 1, salt 1, cradle 4.
SOUND: tk-04-vigil; night-insects to 38.82 (fo 0.6).
REF: cast-in-sets-v3 cell b.
NOT: blade over the dark shorts toward the bed side, not over the white pillow (castB rule); cradle never still here.
CHECK: bolo handle in the hand (grip centre on the palm) every frame; lum 22-40 %.
```

```
SHOT 17  38.82-42.47 s [36.97]  anchor L10.at - 0.4 on L09; 17b WD(L10, "loud") - 0.1 = 40.58  (L10 "Near midnight it started. Loud. Far away.")
STORY: outside, far away in a tall tree, a dark hunched shape ticks loudly.
BEFORE NEXT BEAT: 17b the shape on the acacia bobbing on a loud pair.
WHERE: SET 3 exterior (CAM.exterior), house on stilts, palms; far creature = T.crouch({ view: "q", moon: null, detail: 0, rim: false, t: T, bob: env.bob }) at r.tik, K 110/134, filter brightness(0) (sets-sheet recipe).
LOOKS: the shape faces the house.
ACTING: bob on every TIKS pair (39.00, 40.30, 41.12, 42.15); window glow 1 steady.
PROPS: none.
CAMERA: 17a CAM.exterior, push 1 -> 1.05 about (540, 900); 17b cam(lerp(1.0, 1.6, E(u/1.89)), r.acacia.x, r.acacia.y). capY 1600.
LIGHT/LOOK: lightState("night-calm") (exterior calm, lum ~34 %).
SOUND: tk-05-far-call in at 38.82; tk-tik loud pairs (vol 1).
REF: sets-sheet-v3 SET3 exterior night-calm, far tik.
NOT: the shape stays small and black (no detail, no face); no flight yet.
CHECK: shape >= 40 px tall at 17a, >= 64 px at the end of 17b; lum 22-40 %.
```

```
SHOT 18  42.47-44.35 s [40.45]  anchor L11.at - 0.15 on L10  (L11 "They breathed again.")
STORY: the ticking is far away, so they relax; he smiles at her (the calm before the storm).
BEFORE NEXT BEAT: both relaxed faces and his smile, 1.0 s.
WHERE: SET 1; Ben on the stool (STOOL, SEAT_STOOL, BOLO_ARMS); LIA pose back.
LOOKS: Ben lookY 0.4 at Lia, Lia look -0.6 at Ben (lyingLia look), because shared relief.
ACTING: Ben lean 0 -> -4 at u 0.2-0.8 (sags), smile 0.15 -> 0.7 at u 0.5-1.0; Lia smile 0.1 -> 0.5 at u 0.6-1.1, open 1; both exhale (breath 1, t = T).
PROPS: bolo across Ben's knees (as 16).
CAMERA: { x: -1.15, y: 0.9, z: -1.3, f: 2200, h0: 1100 } (Ben head ~(286, 953), Lia face ~(760, 1264)); push 1 -> 1.04. capY 330.
LIGHT/LOOK: lightState("night-calm"), gap 0, cradle 4.
SOUND: tk-06-breath at 42.47 (0.60).
REF: cast-in-sets-v3 a + b.
NOT: no creature anywhere in frame; no tik.
CHECK: both faces in frame, smiles visible on the 43.6 s still.
```

```
SHOT 19  44.35-45.94 s [42.24]  anchor L12.at - 0.1  (L12 "Then it got softer...")
STORY: the ticking gets softer, and his smile fades: it is coming closer.
BEFORE NEXT BEAT: his eyes up to the roof, 0.5 s.
WHERE: SET 1; Ben on the stool (as 18), close.
LOOKS: Ben lookY 0.4 -> -1 at u 0.5-1.0 (to the roof), because the soft tik.
ACTING: smile 0.7 -> 0 at u 0.1-0.5; brow 0 -> 0.5; open 1 -> 1.15; breath 0 from u 0.6 (holds it).
PROPS: bolo across his knees (lower frame edge).
CAMERA: camAt(-1.55, 1.12, 2.6, 1500, 1000) (f 5850, head ~(465, 1000)); push 1 -> 1.05. capY 330.
LIGHT/LOOK: lightState("night-threat").
SOUND: tk-07-closer in at 44.35; tik pairs 44.65 (.45), 45.45 (.35).
REF: people-poses-v3 (Ben).
NOT: no camera shake; no cut-in to the roof here.
CHECK: eyes reach the top lid line by 45.4 s.
```

```
SHOT 20  45.94-47.32 s [43.75]  anchor WD(L12, "softer", 1) - 0.15  (L12 "...And softer.")
STORY: the lamp flame bends toward the roof and the cradle stops: something is right above.
BEFORE NEXT BEAT: flame fully bent and the cradle still, 0.4 s.
WHERE: SET 1 corner: lamp shelf (LAMP), cradle (CRADLE), Santo Nino; no people.
LOOKS: none.
ACTING: bend 0 -> 1 at u 0.1-0.8; flame 1 -> 0.8; cradle swing 4 -> 0 over u 0.2-1.1 (decay).
PROPS: set lamp, cradle, santo.
CAMERA: camAt(-1.55, 1.3, 4.2, 900, 960) (f 4950: lamp ~(280, 1133), cradle ~(773, 1053), santo ~(194, 527)); push 1 -> 1.05. capY 330.
LIGHT/LOOK: lightState("night-threat", { bend, flame, cradle }).
SOUND: tk-07-closer; tik 46.25 (.15), 46.95 (.08).
REF: sets-sheet-v3 SET1 silence (flame bent), props-v3.
NOT: the cradle does not stop with a jerk (decay); no creature.
CHECK: flame tip points to +X on the last frame; cradle angle < 0.3 deg after u 1.1.
```

```
SHOT 21  47.32-48.15 s [45.07]  anchor L13.at - 0.1  (L13 "Then nothing.")
STORY: silence; his knuckles whiten on the bolo handle.
BEFORE NEXT BEAT: the tightened grip and the tremble, 0.4 s.
WHERE: SET 1; Ben's near hand on the bolo handle at his lap (world ~(-1.66, 0.46, 2.6)).
LOOKS: none in frame.
ACTING: near hand pose "hold" -> "grip" at u 0.1; wrist tremble W +0.4 u * sin(2*PI*9*T) (no random); (white knuckles: MISSING 10).
PROPS: bolo (castB prop), handle in the fist.
CAMERA: camAt(-1.66, 0.46, 2.6, 2600, 960) (f 10140); push 1 -> 1.04. capY 330.
LIGHT/LOOK: lightState("night-threat").
SOUND: tk-07-closer fades out by 47.62; then silence.
REF: props-v3 (bolo), cast-in-sets-v3 b.
NOT: no music hit, no tik.
CHECK: handle inside the fist every frame; lum >= 22 %.
```

```
SHOT 22  48.15-50.00 s [45.86]  anchor L13.end + 0.2 on L13  (no words: 2 s of silence)
STORY: the roof gap above the net: still, then the leaves bulge down: it is right there.
BEFORE NEXT BEAT: the bulge at full dip 0.3 s before the cut.
WHERE: SET 1 roof underside over the bed, the gap closed (0.1, 3.34, 3.0); the net top at frame bottom edge.
LOOKS: none.
ACTING: dip 0 -> 1 at u 0.9-1.85 (ease in), dust 0 -> 0.15 at u 1.3; everything else still except net sway.
PROPS: none.
CAMERA: { x: 0.1, y: 3.2, z: -1.3, f: 4300, h0: 900 } (gap ~(540, 760)); push cam(lerp(1, 1.06, E(u/1.85)), 540, 760). capY 330.
LIGHT/LOOK: lightState("silence"), gap 0.
SOUND: SILENCE: no music, no tik, no sfx 47.62-50.00.
REF: sets-sheet-v3 SET1 silence.
NOT: no creature part visible; no sound "to fill" the silence.
CHECK: lum >= 22 %; the bulge reads on the 12 fps strip.
```

```
SHOT 23  50.00-52.28 s [47.62]  anchor L14.at - 0.15  (L14 "A clawed hand pulled the leaves apart.")
STORY: a clawed grey hand pushes through the thatch and tears the gap open.
BEFORE NEXT BEAT: the hand at the torn gap edge, gap 1, 0.5 s.
WHERE: SET 1 roof (as 22); the creature hand (MISSING 1: T.clawHand) at the gap, wrist up through the opening, claws down.
LOOKS: none.
ACTING: hand enters through the gap u 0.15-0.5 (wrist from Y 3.45 to 3.20, clipped above the gap's top edge); u 0.6-1.6 it hooks the left edge and pulls to X -0.05, gap 0.4 -> 1 (ease), dip 1 -> 0.4, dust 0.6; claws curl 0.5 Hz.
PROPS: none.
CAMERA: same lens as 22; push cam(lerp(1.06, 1.15, E(u/2.28)), 540, 760). capY 330.
LIGHT/LOOK: lightState("silence"), gap as above.
SOUND: tk-08-claw in at 50.00; tk-thatch-tear 50.15 (0.8, len 2.0).
REF: held-face-v3 (the hand: grey, knuckle bumps, long black hooked claws), creature-sheet-v3.
NOT: never a floating hand (wrist always inside the gap); no ink between lobes; not cute.
CHECK: claws over the leaf edge (<= 2 px) while pulling; hand >= 160 px long.
```

```
SHOT 24  52.28-55.63 s [49.79]  anchor WD(L14, "and") - 0.1; 24b WD(L14, "toward") - 0.1 = 54.44  (L14 "And something long and wet slid down toward Lia's belly.")
STORY: a long wet tongue slides down through the gap and through the net toward her belly.
BEFORE NEXT BEAT: 24b the tongue tip 3 cm above the belly dome.
WHERE: SET 1; tongue root at the gap (0.1, 3.34, 3.0); LIA pose back at (-0.85, 0.47, 3.0) under the net, opening 1.
LOOKS: Lia lookY -1, eyes open 1.2, frozen.
ACTING: T.tongue({ root, len, sway: 0.4, hl: T*18, t: T, w0: 2.0, w1: 0.9, px: s/100 }) drawn in u at K = s/100: 24a len 0 -> 0.95 over u 0.15-2.16; 24b len 0.95 -> 1.72 over u 0-1.0 (ease out), tip Y = 3.34 - 1.5*len -> 0.76.
PROPS: none.
CAMERA: 24a camAt(-0.41, lerp(2.75, 1.75, E(u/2.16)), 3.0, 700, 960) (tilt-follow; tongue at x ~900); 24b camAt(-0.41, 1.25, 3.0, 650, 900) (tip ~(872, 1218), Lia face ~(338, 1335)). capY 330.
LIGHT/LOOK: lightState("silence"), gap 1, dip 0.3, dust 0.2.
SOUND: tk-08-claw; tk-wet-slide 52.38 (0.7, len 3.0), 54.44 (0.5, len 1.2).
REF: creature-sheet-v3 (tongue colour #7a0f22, wet line), held-face-v3.
NOT: the tongue never passes through the mesh where there is no opening; never touches her.
CHECK: tip within 2-4 cm above the dome at u 1.0 of 24b; tongue width >= 5 px; caption box x-range clear of x 872-900.
```

```
SHOT 25  55.63-57.10 s [52.98]  anchor WD(L14, "she") - 0.15  (L14 "She couldn't even scream.")
STORY: Lia is awake and frozen: the tongue tip an inch above her belly, her hand an inch from the salt, not moving.
BEFORE NEXT BEAT: face, tip and the hand-near-bowl in one frame, 1.0 s.
WHERE: SET 1; LIA pose back; BOWL at local (56,0); tongue as 24b end (len 1.72).
LOOKS: Lia lookY -0.6 at the tongue tip, because it is on her baby.
ACTING: Lia open 1.25, brow 0.8, talk 0.35 (mouth open, no sound), breath 0; handW [58,-12] (2.5 cm above the bowl rim), grip 0, no motion; tongue tip waver: tongue wave 0.5.
PROPS: BOWL.
CAMERA: camAt(-0.31, 0.75, 3.0, 950, 1050) (f 4085: face ~(150, 1211), tip ~(930, 1040), bowl ~(312, 1316)); push 1 -> 1.05 about (540, 1150). capY 330.
LIGHT/LOOK: lightState("silence"), gap 1.
SOUND: tk-08-claw (narrowed, in the piece).
REF: cast-in-sets-v3 a.
NOT: her hand does NOT touch the bowl on night 1 (she acts on night 2); no tear, no scream.
CHECK: hand-bowl gap 20-30 px; tip-dome gap 20-40 px; all three inside the frame.
```

```
SHOT 26  57.10-58.75 s [54.38]  anchor L15.at - 0.1  (L15 "Her husband swung at the hand,")
STORY: the husband springs up and swings the bolo up at the hand.
BEFORE NEXT BEAT: the blade tip at the claws on screen at u 0.60, the follow-through visible.
WHERE: SET 1; Ben standing at (-1.0, 0, 2.15) turn 0.75 (faces the bed); LIA in bed behind the net; hand (MISSING 1) hanging in the gap, claws at Y 2.95; tongue len 1.72.
LOOKS: Ben look 0.6, lookY -1 at the hand, because he attacks it.
ACTING: u 0-0.35 straighten lean 25 -> -8; bolo hand W [10,-100] -> chamber [0,-150]; u 0.35-0.60 swing W -> [30,-200], bolo rot 35 -> -70 (blade up-right); u 0.60-1.65 recoil to [22,-185], brow 0.8, talk 0.5 (a grunt face).
PROPS: bolo in Ben's near hand (prop("bolo") origin = grip centre at W), pose hold.
CAMERA: { x: -0.4, y: 0.9, z: -1.3, f: 1500, h0: 1409 } (Ben feet y ~1800, gap ~(714, 558)). capY 330.
LIGHT/LOOK: lightState("silence"), gap 1.
SOUND: tk-09-bolo in at 57.10; tk-bolo-swing 57.65 (0.9).
REF: cast-in-sets-v3 b (Ben, bolo), people-bursts-v2.
NOT: no blood shown; never show the blade passing the hand without contact (cut at the hit, 58.75).
CHECK: at u 0.60 blade tip within 30 px of the claw tips; both soles on the floor.
```

```
SHOT 27  58.75-60.46 s [55.95]  anchor WD(L15, "something") - 0.1  (L15 "...something on the roof screamed...")
STORY: the hand and tongue whip up and out; leaves and dust rain on Lia, who finally gasps.
BEFORE NEXT BEAT: dust falling over her and her open-mouthed gasp, 0.6 s.
WHERE: SET 1; LIA pose back; gap 1.
LOOKS: Lia lookY -1 at the gap, because it fled through it.
ACTING: tongue len 1.72 -> 0 over u 0-0.25 (ease in); hand up out of the gap by u 0.2; dust 0 -> 1 over u 0.1-1.7; Lia talk 0 -> 0.8 at u 0.3 (gasp), open 1.25, breath 1, grip 0.
PROPS: BOWL (untouched).
CAMERA: camAt(-0.2, 1.9, 3.0, 560, 960) (f 2408: gap ~(708, 154), Lia face ~(249, 1699)); push 1 -> 1.04. capY 1250.
LIGHT/LOOK: lightState("silence"), gap 1, dip 0.6.
SOUND: tk-shriek 58.80 (k0, 0.85); tk-thatch-tear 58.80 (k1, 0.6, len 1.0); tk-09-bolo; PENDING bb-breath 59.05.
REF: sets-sheet-v3 SET1 gap 1 dip dust.
NOT: no creature body in frame; the caption never over the tongue's exit (it is gone by u 0.25).
CHECK: dust visible on 10+ frames; mouth open on the gasp frames.
```

```
SHOT 28  60.46-62.07 s [57.58]  anchor WD(L15, "and") - 0.1  (L15 "...and was gone.")
STORY: outside, a winged shape flaps away across the moon.
BEFORE NEXT BEAT: the flyer leaving the moon disc, 0.4 s.
WHERE: SET 3 exterior (CAM.exterior), exterior({ creature: cu, glow: 0.7 }); T.flyer at r.creatureAt, K 2.24 (430 px span, sets-sheet recipe).
LOOKS: none.
ACTING: cu 0.12 -> 0.92 over the shot (linear); flap = sin(2*PI*2.2*T); moon passed to flyer as in the sheet recipe; bg TS.M.moon.
PROPS: none.
CAMERA: CAM.exterior; push 1 -> 1.04 about (600, 560). capY 1600.
LIGHT/LOOK: lightState("night-threat") (exterior threat, lum ~26 %).
SOUND: tk-09-bolo (release); tk-wings 60.56 / 61.01 / 61.46 / 61.91 (0.8 / 0.55 / 0.35 / 0.18).
REF: sets-sheet-v3 SET3 exterior threat (flyer).
NOT: no glide without flaps; the red membrane only where it crosses the moon (lib rule).
CHECK: flyer crosses the moon disc on the strip; lum >= 22 %.
```

```
SHOT 29  62.07-65.18 s [59.11]  anchor L16.at - 0.2 on L15  (L16 "But a Tiktik never gives up a baby it has chosen.")
STORY: the torn gap with a smear of its blood: it is hurt, and it will come back.
BEFORE NEXT BEAT: the smear on the leaf edge clear 1.0 s.
WHERE: SET 1 roof underside, gap 1 torn (0.1, 3.34, 3.0).
LOOKS: none.
ACTING: dip 0.3 steady, a few strands move (sway 1), dust 0.05; blood smear (MISSING 2; fallback: none).
PROPS: none.
CAMERA: { x: 0.1, y: 3.34, z: -1.3, f: 4300, h0: 960 } (s 1000); push cam(lerp(1, 1.25, E(u/3.11)), 470, 960) (toward the left edge where the smear sits). capY 330.
LIGHT/LOOK: lightState("night-threat"), gap 1.
SOUND: tk-10-wait in at 62.07 (Sol: jaw-harp motif low, in the piece).
REF: sets-sheet-v3 SET1 gap 1.
NOT: no creature; no fresh dripping blood (a dried smear only).
CHECK: lum >= 22 %; continuous push (no still run > 3 frames).
```

```
SHOT 30  65.18-69.85 s [62.08]  anchor L17.at - 0.2 on L16; 30b WD(L17, "her") - 0.1 = 67.91  (L17 "The next night, after no sleep at all, her husband's eyes fell shut.")
STORY: the next night the exhausted husband falls asleep; the bolo slides off his knees to the floor.
BEFORE NEXT BEAT: 30b the bolo lying on the floor, his hand hanging, 0.5 s.
WHERE: SET 1; Ben on the stool (STOOL, SEAT_STOOL); 30b his knees, hands and the floor below the stool.
LOOKS: Ben lookY 0.3 -> eyes shut.
ACTING: 30a tilt -14 -> -35 at u 0.6-1.0 (nod), jerk back to -10 at u 1.2-1.4, drop to -40 at u 2.0-2.6; open 1 -> 0.4 -> 0.7 -> 0.3; 30b blink 1 from T 68.49 (eyes shut), near hand (armsAbs) W [-6,-45] -> [-12,-30] pose open at u 0.3-0.9.
PROPS: bolo in Ben's midAbs until u 0.4 of 30b, then a world prop: from (-1.66, 0.44, 2.55) rot 35 sliding to (-1.45, 0.02, 2.45) rot 8 over u 0.4-0.9 (ease in), bounce rot +-4 at u 0.9-1.05, rest.
CAMERA: 30a { x: -1.3, y: 0.9, z: -1.3, f: 2300, h0: 1150 } (Ben head ~(363, 997)), push 1 -> 1.05; 30b camAt(-1.55, 0.3, 2.6, 1300, 960) (f 5070; knees ~y 765, floor ~y 1350). capY 330.
LIGHT/LOOK: lightState("night-calm"), gap 1 (the hole stays), cradle 2, garlic 1, salt 1.
SOUND: tk-10-wait; night-insects bed in at 65.18 (0.24); PENDING golem-attic-thud 68.81.
REF: cast-in-sets-v3 b.
NOT: no tik anywhere on night 2; the bolo never floats (on the knees, then sliding, then on the floor slats).
CHECK: bolo on the floor line (<= 2 px) from u 0.9 of 30b; Ben's eyes closed from 68.49.
```

```
SHOT 31  69.85-72.97 s [66.52]  anchor L18.at - 0.2 on L17  (L18 "Lia lay awake, waiting for the ticking.")
STORY: Lia lies awake with the salt beside her, listening for the ticking.
BEFORE NEXT BEAT: her open eyes and the bowl in one frame, 1.0 s.
WHERE: SET 1; LIA pose back; BOWL.
LOOKS: Lia lookY -0.6 (toward the roof, listening), blink T 71.25.
ACTING: hand on the belly (default), breath 1; brow 0.4; open 1.
PROPS: BOWL.
CAMERA: camAt(-0.45, 0.75, 3.0, 800, 1100) (f 3440: face ~(324, 1236), bowl ~(460, 1324)); push cam(lerp(1, 1.08, E(u/3.12)), 330, 1230). capY 330.
LIGHT/LOOK: lightState("night-calm", { lamp: 0.6, flame: 0.6 }), gap 1.
SOUND: night-insects (crickets only); tk-10-wait low.
REF: cast-in-sets-v3 a.
NOT: no tik, no creature; Ben not in frame.
CHECK: lum 22-40 %; blink frames 71.25-71.37 only.
```

```
SHOT 32  72.97-76.92 s [69.50]  anchor WD(L18, "it") - 0.4; 32b WD(L18, "all") - 0.1 = 74.99  (L18 "It never came. All night... nothing.")
STORY: time passes, the lamp burns down, and no ticking ever comes; she is still awake.
BEFORE NEXT BEAT: 32b her unblinking open eyes, crickets gone, 0.8 s.
WHERE: 32a SET 1 whole room (lamp left, window right, Lia in bed, Ben asleep on the stool); 32b LIA close.
LOOKS: 32b Lia lookY -0.2 (into the dark, not up yet), no blink.
ACTING: 32a flame 0.6 -> 0.3, lamp 0.6 -> 0.4 over u 0-2.02; Ben tilt -40 asleep, breath; net sway; (moon across the window: MISSING 7); 32b eyes open 1.0, look drift -0.1 -> 0.1 over 1.9 s.
PROPS: BOWL; bolo on the floor (as 30b end).
CAMERA: 32a CAM.bedroom, push 1 -> 1.05 about (540, 1300); 32b camAt(-0.62, 0.66, 3.0, 1300, 1000) (face ~(410, 1104)), push 1 -> 1.06. capY 330.
LIGHT/LOOK: lightState("night-calm", { lamp, flame }) with the values above; gap 1.
SOUND: night-insects fades out 75.3-76.9 (fo 1.6: they stop); tk-10-wait ducked x0.6 from 74.99.
REF: sets-sheet-v3 SET1 night-calm.
NOT: lamp never below 0.4 (luminance); no tik.
CHECK: lum >= 22 % at 74.9 s; 32b no blink.
```

```
SHOT 33  76.92-78.62 s [73.26]  anchor L19.at - 0.6 on L18  (L19 "She looked up.")
STORY: a grain of dust falls past her; she slowly turns her eyes up.
BEFORE NEXT BEAT: her eyes fully up, 0.4 s.
WHERE: SET 1; LIA pose back; one dust flake from the gap (room dust 0.09 = 1 of 12).
LOOKS: Lia lookY -0.2 -> -1 at u 0.3-1.3, because the dust fell from above.
ACTING: brow 0 -> 0.7, open 1 -> 1.2, breath 0 from u 0.8; (head turn: MISSING 9).
PROPS: BOWL.
CAMERA: camAt(-0.3, 0.95, 3.0, 900, 1250) (low: face ~(162, 1583), dust path x ~900); push 1 -> 1.04. capY 330.
LIGHT/LOOK: lightState("silence"), gap 1, dust 0.09.
SOUND: tk-11-face in at 76.92 (pp).
REF: sets-sheet-v3 SET1 silence.
NOT: no face yet in the roof; no sound for the dust.
CHECK: the flake visible on >= 8 frames; lum >= 22 %.
```

```
SHOT 34  78.62-81.02 s [74.88]  anchor L19.end + 0.3 on L19  (L20 "Shh. Don't wake him.")
STORY: HELD MOMENT: the neighbour's face hangs upside down through the gap right above her and whispers.
BEFORE NEXT BEAT: the full face, eyes, teeth, drop, 0.8 s after the whisper.
WHERE: T.heldFace full frame with its own back, roof and the hand on the eave pole (held-face-v3).
LOOKS: the face looks at Lia (look 0.15, lookY 0), because it chose her baby.
ACTING: heldFace({ t: u, tongue: 0.14, drop: 0.85, lens: 2.6 - 0.6 * TALK(x, "S") }); blink is the lib's own (u 1.2-1.5); the swing (breath) is the lib's.
PROPS: none.
CAMERA: full frame; push cam(lerp(1, 1.04, E(u/2.4)), 540, 1010). capY 1560 (over the hair, below the chin line).
LIGHT/LOOK: heldFace's own colours; TS.mood(1) + TS.grade() + vignette.
SOUND: tk-11-face (ducked x0.5 for the whisper); PENDING dr-breath 79.0.
REF: held-face-v3.jpg (exactly this).
NOT: no glitch, no jump scare cut, no tongue longer than tongueMax; nothing over the face.
CHECK: lum 22-40 %; face 523 px wide; hand claws on the pole.
```

```
SHOT 35  81.02-82.13 s [77.16]  anchor L21.at - 0.1  (L21 "Lia grabbed the salt...")
STORY: this time she moves: her hand closes on the salt bowl.
BEFORE NEXT BEAT: the fist round the bowl rim, 0.4 s.
WHERE: SET 1; LIA pose back (hand + bowl insert); BOWL.
LOOKS: none in frame.
ACTING: handW [70,-20] -> [57,-7] at u 0-0.3 (fast), grip 0 -> 1 at u 0.3-0.6.
PROPS: BOWL.
CAMERA: camAt(-0.29, 0.5, 3.0, 1600, 1000) (f 6880, bowl ~(540, 1048)); push 1 -> 1.05. capY 330.
LIGHT/LOOK: lightState("silence"), gap 1.
SOUND: tk-11-face (build).
REF: props-v3.
NOT: no slow motion; the bowl does not move before the grip.
CHECK: fingers over the rim (<= 2 px) from u 0.6.
```

```
SHOT 36  82.13-83.62 s [78.22]  anchor WD(L21, "threw") - 0.12  (L21 "...and threw it straight into that face.")
STORY: she throws the salt straight up into the face; it sparkles in the lamp light.
BEFORE NEXT BEAT: the sparkle band hitting the head and its eyes shut, 0.4 s.
WHERE: SET 1; LIA pose back; the hanging head = T.nightHead upside down (rotate 180, gravRot for the flower) at head centre (0.1, 2.95, 3.0), K = s/100 (scalable heldFace: MISSING 11).
LOOKS: the head at Lia until the salt (open 0.7), then eyes shut.
ACTING: handW [57,-7] -> [48,-72] at u 0-0.35 (throw), grip 1 -> 0 at u 0.3 (release); flash 0 -> 1 at u 0.3-0.5, hold to 0.8, -> 0 by 1.3; head open 0.7 -> 0 and lens 0.8 -> 3.4 at u 0.75-0.9 (shriek face).
PROPS: BOWL (tips over at u 0.35: rot 0 -> -60 about its base, stays on the mattress).
CAMERA: camAt(-0.2, 1.95, 3.0, 640, 960) (f 2752: head ~(732, 320), Lia face ~(207, 1837)). capY 1150.
LIGHT/LOOK: room(c, T, { ...TS.lightState("silence"), gap: 1, flash }) with flash from ACTING (the band's start point: MISSING 8).
SOUND: tk-11-face (hit on the throw, in the piece); tk-salt 82.48 (0.9).
REF: sets-sheet-v3 SET1 salt-flash, held-face-v3 (the face).
NOT: no white-out frame; salt sparkle stays the set's star look.
CHECK: band reaches the head by u 0.5; lum <= 45 % at the flash peak.
```

```
SHOT 37  83.62-86.91 s [79.64]  anchor L21.end + 0.1 on L21; 37b WD(L22, "woke") - 0.15 = 85.02  (L22 "The scream woke the whole village.")
STORY: the face shrieks and jerks up out of the gap, the husband jolts awake, and the whole village wakes.
BEFORE NEXT BEAT: 37b the last village lamp on, 0.4 s.
WHERE: 37a SET 1 wide: Ben on the stool (left), LIA in bed, the gap (head rising out); 37b SET 3 exterior, house + village huts.
LOOKS: 37a Ben lookY -1 at the gap, Lia lookY -1, because the scream.
ACTING: 37a head (nightHead, as 36, eyes shut, lens 3.4) rises Y 2.95 -> 3.6 at u 0-0.25, clipped to below the gap's top edge (disappears into the hole); dust 1; Ben tilt -40 -> 0 and lean -10 -> 8 at u 0.1-0.25 (jolt), open 0.3 -> 1.2, brow 0.6; Lia talk 0.6, handW back to the belly by u 0.8; 37b lights 0 -> 1 over u 0.1-1.5, glow 1.
PROPS: BOWL tipped (as 36 end); bolo on the floor.
CAMERA: 37a { x: -0.6, y: 1.2, z: -1.3, f: 1300, h0: 1300 } (Ben ~(207, 1313), gap ~(751, 654)), capY 330; 37b CAM.exterior, push 1 -> 1.05 about (540, 900), capY 1600.
LIGHT/LOOK: 37a lightState("silence", { flash: 0 }), gap 1; 37b lightState("night-calm").
SOUND: tk-12-waking in at 83.62; tk-shriek 83.72 (k1, 0.85); tk-dogs 85.22 (0.6, len 2.0).
REF: sets-sheet-v3 SET3 exterior lights 1 (22b).
NOT: no head drawn above the roof line; nothing pops between 36 and 37a except the cut.
CHECK: head gone by u 0.25; huts' lamps light one by one on the strip.
```

```
SHOT 38  86.91-90.03 s [82.77]  anchor L22.end + 0.45 on L22  (L23 "In the morning, the nice neighbour waved from her gate.")
STORY: MORNING: the nice neighbour waves from her gate across the road, smiling.
BEFORE NEXT BEAT: the waving hand above her head, 0.5 s.
WHERE: SET 5 gate (mood "morn"); Sela at (TS.HAND.X - 0.2, 0, TS.STAND.gate.Z) turn -0.75 (castE).
LOOKS: Sela at the house (camera), smiling, because she pretends.
ACTING: smile 1; near arm (castE: W [-20,-154], E [-22,-128], pose open, bandage true) waves: W.x + 8*sin(2*PI*1.6*u) from u 0.4; blink T 88.9; weight 0.6.
PROPS: the bandage is part of her arm (person arms bandage: true; not TS.prop("bandage")).
CAMERA: gateCam(lerp(0, 0.12, E(u/3.12))). capY 1650.
LIGHT/LOOK: TS.mood("morn"); no grade.
SOUND: tk-13-morning in at 86.91; tk-rooster 86.95 (0.6).
REF: cast-in-sets-v3 cell e, sets-sheet-v3 SET5.
NOT: no dark look, no hint of the creature; the bandage is small here (the push in 39 reveals it).
CHECK: full figure ~45 % of frame height; soles on the ground.
```

```
SHOT 39  90.03-92.70 s [85.74]  anchor WD(L23, "gate") + 0.1  (L23 "Her hand was wrapped in a bandage.")
STORY: her raised hand is wrapped in a bandage with a red spot: it was her.
BEFORE NEXT BEAT: bandage >= 150 px, the red spot clear, 0.45 s still on the hand (camera at u 1).
WHERE: SET 5 gate; Sela as 38 (hand raised, wave stopped at u 0.3).
LOOKS: Sela smile 1, at the camera.
ACTING: wave decays to 0 by u 0.3; hand still from u 0.3.
PROPS: bandage (person arms bandage).
CAMERA: gateCam(lerp(0.12, 1, E(u/2.2))) then gateCam(1) to the end. capY 1650.
LIGHT/LOOK: TS.mood("morn"); no grade.
SOUND: tk-13-morning (Sol: pizz D4-Eb4 on the bandage, in the piece).
REF: cast-in-sets-v3 e, props-v3 (bandage).
NOT: no zoom beyond gateCam(1); the bandage is the brightest white in frame.
CHECK: bandage height >= 150 px at u 2.2; caption below the hand.
```

```
SHOT 40  92.70-97.84 s [88.29]  anchor L23.end + 0.5 on L23; 40b WD(L24, "she") - 0.15 = 94.75  (L24 "And the neighbour? She still smiles at every pregnant woman she meets.")
STORY: the baby is safe with the family; but outside the window the neighbour smiles in.
BEFORE NEXT BEAT: 40b her smiling face in the window, 1.0 s.
WHERE: SET 1 (light "warm"); Lia with the newborn at (-0.85, 0, 2.2) (castF); Ben at (-0.25, 0, 2.45) turn -0.75; Lola at (-1.45, 0, 2.6) turn 0.75; Sela outside at (1.35, -0.3, 5.4) view "f", clipped to the projected WINDOW rect (only head and shoulders show).
LOOKS: Lia, Ben, Lola at the baby (lookY 0.6), because joy; Sela into the room at Lia (headFx 0.75 -> 0.05 at u 0.3-0.7 of 40b).
ACTING: Lia castF pose (newborn in her arms, smile 0.7), newborn yawn 0 -> 1 -> 0 at u 0.4-1.4; Ben and Lola smile 0.6, breath; Sela smile 1, blink none.
PROPS: newborn (castF mid); cradle 0 (still), garlic 1, salt 1.
CAMERA: 40a CAM.bedroom, push 1 -> 1.04, capY 330; 40b lerp every field from CAM.bedroom to camAt(1.35, 1.15, 4.6, 700, 900) over u 0-1.6 (E), then hold with push 1 -> 1.03 (Sela's head ~124 px), capY 330.
LIGHT/LOOK: lightState("warm", { cradle: 0, garlic: 1, salt: 1 }); Sela drawn with her day colours.
SOUND: tk-13-morning (lullaby, then the cold note).
REF: cast-in-sets-v3 cell f, people-sheet-v3.
NOT: Sela never inside the room; no creature features on her by day.
CHECK: 4 faces + baby readable in 40a; Sela's face fully inside the window rect in 40b.
```

```
SHOT 41  97.84-102.77 s [93.18]  anchor L24.end + 0.4 on L24; 41b WD(L25, "tapping") - 0.1 = 100.00  (L25 "So tonight, if you hear tapping far away... sleep.")
STORY: YOU: your own bedroom ceiling at night, a faint tapping far away.
BEFORE NEXT BEAT: 41b the crack centred, the last far tik, 0.5 s.
WHERE: SET 6 yourRoom(null, T, { drop: 0 }) (screen space).
LOOKS: none (your POV from the pillow).
ACTING: moon stripes as drawn; nothing else moves but the push.
PROPS: none.
CAMERA: 41a cam(lerp(1, 1.06, E(u/2.16)), 540, 900); 41b cam(lerp(1.15, 1.35, E(u/2.77)), 640, 860) (the crack). capY 1500.
LIGHT/LOOK: TS.mood(0) (sets-sheet SET6 colours), grade + vignette.
SOUND: tk-14-ceiling in at 97.84; far tik pairs 98.24 / 99.44 / 100.64 / 101.84 (vol .3).
REF: sets-sheet-v3 SET6 your bedroom drop 0.
NOT: no creature, no person; no logo or text.
CHECK: lum 22-40 %; the lamp never under the caption box.
```

```
SHOT 42  102.77-107.17 s [97.88]  anchor L25.end + 0.6 on L25  (L26 "It's the silence you should worry about.")
STORY: the tapping stops; a drop forms on the crack and falls toward you; cut.
BEFORE NEXT BEAT: (end) the drop at 0.98 filling the lower frame on the last frame.
WHERE: SET 6 yourRoom, drop on the crack tip (750, 968).
LOOKS: none.
ACTING: drop 0 -> 0.7 over T 103.07-105.57 (forms), hold 0.7 to T 105.90, 0.7 -> 0.98 over T 105.90-106.90, 0.98 -> 1 to the cut at 107.17.
PROPS: the set's drop.
CAMERA: cam(lerp(1, 1.12, E(u/4.4)), 750, 968). capY 1500.
LIGHT/LOOK: TS.mood(0), grade + vignette.
SOUND: tk-14-ceiling out by 102.77; then SILENCE to the end (no tik, no drip).
REF: sets-sheet-v3 SET6 drop .6 / .88 / .98.
NOT: no end card, no text; no sound on the drop.
CHECK: the caption is gone (L26.end + 0.3 = 105.87) before the fall starts; last frame = drop 0.98-1.
```

## MISSING (the libs do not draw this yet; owner of the lib file adds it; Jonny approves anything that is new art)

| # | API wanted | shots | rough-draft fallback until it lands |
|---|---|---|---|
| 1 | `T.clawHand(st)` people lib: export of the held-face hand `hfHand` (same drawing) in u, origin = wrist, fingers +y; `st { t, grip 0..1 (0 open, 1 hooked), rot deg }` | 23, 26, 27 | none good: tongue only and the gap tearing by itself (the "clawed hand" line and the bandage payoff lose their picture) |
| 2 | `TS.room(c, t, { blood: 0..1 })`: a dried smear (#a3122e mixed toward nipaS) on the leaf at the gap's left edge, kept in later night shots | 29 (30a, 31, 32a) | no smear |
| 3 | `T.eyeEcu({ blink: 0..1, night: true })`: an upper lid that closes; night = thatch-leaf edges framing the box + no day sky in the eye | 5a | lola: false + drift/twitch under TS.grade at mood 0.8; no blink |
| 4 | `T.liaFromAbove(st { t, open, lookY, brow, grip, breath })`: Lia's face, shoulders, belly and hand on pillow + mat from straight above, net mesh over, screen px | 2 | profile close of lyingLia (spec above) |
| 5 | `T.walkLegs(phase, view)` -> legsJ for a walk cycle (q and b views) | 13, 40b | she stands (glance back / smile in the window) |
| 6 | `T.climbLegs(u)` -> legsJ for one ladder step (rung n to n+1) | 7 | castD legs held, root rising one rung |
| 7 | `TS.room(c, t, { winMoon: 0..1 })`: the moon disc crossing the window sky | 32a | lamp and flame fade only |
| 8 | `TS.room(c, t, { flashFrom: [X, Y, Z] })`: the salt band's start point (Lia's hand at ~(-0.25, 1.0, 3.0)) | 36 | default band from (-1.2, 1.0, 2.9) |
| 9 | `T.lyingLia({ headTurn: deg })`: head rotation on the pillow | 33 | eyes and brow only |
| 10 | person arms `{ white: 0..1 }`: knuckle blanch on a grip | 21 | hold -> grip + tremble |
| 11 | `T.heldFace({ k })`: the held face at any px per u (with the hanging hair mass), so it can sit in the room at room scale | 36, 37a | `T.nightHead` upside down (no hanging hair) |

**Director decision (2 Dec, 16:45 Berlin):** BUILD 1, 2, 3, 5, 6, 7, 8, 9, 10, 11 in the approved look (no new style: same
outline, palette and simple hands as the v3 sheets; a walk/climb cycle is motion, not new art). SKIP 4: shot 2 uses the
fallback (profile close of lyingLia). The board builder starts on the fallbacks behind one switch per item
(`HAVE = { clawHand, blood, eyeBlink, walk, climb, winMoon, flashFrom, headTurn, white, heldK }`) and flips each switch
when the lib builder reports it landed. Held face = shot 34 (not 40).
