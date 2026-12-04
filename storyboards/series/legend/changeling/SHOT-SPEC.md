# The Changeling: SHOT SPEC by part (director -> builders, 4 Dec 2026)

Format: `docs/templates/SHOT-SPEC.md`. Story: `STORY.md` v3 (LOCKED; picture, words, order decided there; this file adds
only time, camera, placement and the builder columns). Design: `DESIGN-SETS.md`, `DESIGN-BRIEF.md`, `FABLE-CHECK.md`
(items 18-21 staging are taken in below; item 9 = the mother's `fallen_back` becomes "seated on the hob").
Every number below is decided. If a line is missing, two lines disagree, or a named API does not exist, STOP and ask;
never pick a look, pose, camera or beat yourself. What the libs cannot draw yet is in **MISSING** (next section), each
with the fallback the board uses until it lands.

## MISSING (libs lack it; the board uses the fallback until the lib owner adds it)

| # | name (lib) | shot(s) | what it must look like | fallback until then |
|---|---|---|---|---|
| M1 | CC face `"scream"` + `o.flush 0..1` + `o.fists "up"` | 12 | FABLE-CHECK 20: the cackle mouth (wide D, 0.35 head high), eyes squeezed shut (two down-bowed creases), `M.chCheek` flush at 35 % on both cheeks, both fists up at ear height, beating down 3x per second | face `"cackle"` + `fingers: "fist"` + body bounce (block 12) |
| M2 | CC mouth talk `o.talk 0..1` on faces `grin` / `cackle` | 24 | the old-man mouth opens 0..0.25 head high on each spoken syllable of L20 (lip sync), lips stay grey, teeth small | face switches `grin` (closed) <-> `cackle` (open) on L20 word onsets (block 24) |
| M3 | CC `o.droneTip true` | 19b | r1 fix: ONE drone tip (dark wood, 2 bone rings, 40 px long at k 1.5) poking out from under the blanket edge by its right hand; the rest of the pipes hidden | not drawn (STORY's "pipes don't vanish" beat is lost until it lands) |
| M4 | CC `fairyReach({ from:[x,y], to:[x,y], k, ext 0..1, curl 0..1, t })` | 2 | one long grey forearm + hand out of the dark frame edge, 4 fingers 1.6x human length, the fairy grey of `fairyFingers`, flat, no nails; `ext` slides it along from->to, `curl` snaps the fingers shut on the recoil | `CC.fairyFingers({...})` in a `<g transform="rotate(-60 ...)">` entering from the right edge (block 2) |
| M5 | CS `prop("egg")` | 21, 22a | a whole hen's egg 5.5 x 4.3 u, cream-brown (`M.eggshell` key), lying on its side (origin bottom centre) or held (`hand` grip on its side) | two `CS.prop("eggshell")` halves rim to rim (one rotated 180 deg) |
| M6 | CS cradle `st.hoodOpen 0..1` | 22b | STORY v2 fix 4: the wicker hood tips back 8 deg on its side pivots (1 = 8 deg), creak | `opts.rock` one 3 deg swing + creak sfx (block 22b) |
| M7 | CSO halfDoor `o.lower 0..1`, `o.upper 0..1` (0 = closed) | 31 | both leaves start closed (dark planks, bolt), the lower leaf swings INWARD toward camera-left on its hinge (edge-on strip at 1), dawn field + frost beyond at `o.threat -0.8` | halfDoor as is (upper leaf open), the mother's push + the light flood (mood -0.5 -> -0.8) carry the beat |
| M8 | CP mother pose `bed_lie` | 16 | lying on her back in the box bed under the quilt, head on a bolster, legs under the quilt (no feet shown) | `bed_sit_up` with `pitch` override -75 (block 16) |
| M9 | CP `held(..., { heat: step, tl })` cooling ladder | 30 | the hot scissors in her hand cool over 1.5 s by `CS.ironState(33, tl)` (red -> dull -> grey) | `hot: 1` u < 1.5, `hot: 0` after |
| M10 | CSH hearthIron `at.coals` | 22b, 27 | screen point on the coal bed where the open scissors lie in the coals (ref 4), with `k` | `C0 = (at.hearth.x - 60, at.hearth.y + 60)`; CHECK on the still that C0 sits on the coal bed, else take the coal-bed centre |

**LIB STATUS (4 Dec ~02:20 Berlin): M1-M10 ALL LANDED** (read each lib's USAGE header for the exact API; use the real API, not the fallback; M10: use `at.coals`, the C0 fallback lies below the coal bed). `fallen_back` = alias of `seated_hob`.

**DIRECTOR DECISIONS (4 Dec ~02:10 Berlin):** D1 = the bonnet on the HEARTH FLOOR in 30 (CC smoke drops it there as it goes up
the flue in 29); the cradle bedding in 30 is empty, no bonnet on it. D2 = accepted (bed u 6.0, door u 4.6). D3 = L21 true end
2.89 s; shot 25 keeps its length (held chord tail), nothing moves. Part files: the board is split so parts build in parallel:
`cg.mjs` (infra + imports) + `cg-p1.mjs` / `cg-p2.mjs` / `cg-p3.mjs` (each exports its `shots` array); one owner per file.

**OPEN for the director (decisions, not lib work):**
- D1 Bonnet continuity 26 -> 30: the changeling leaps OUT of the cradle wearing the bonnet (26, I9 per FABLE 19), but STORY 30
  + FABLE 21 put the bonnet on the cradle bedding. Spec default = FABLE 21 (bonnet on the bedding, combined-sheets `s30`).
  The clean fix would be the bonnet snagging on the hood as it leaps (needs a CC `bonnet:false` head) or the bonnet on the
  hearth floor in 30 (CC smoke already drops it there). Director picks.
- D2 Scale of the bedroom painting: `at.bed.k` / `at.door.k` = 9.5 put a seated or crouched mother's head above the page (the
  painted door, 820 px, reads 4.6 px/u). Spec uses u 6.0 in bed (16) and u 4.6 at the door (17). Sets builder confirms.
- D3 L21: words.json ends "knew." at 2.89 s, the brief says 3.48 s. Spec times use 3.48 (cut at 80.40); if the true end is
  2.89, shot 25 keeps its length (0.99 s tail with the held chord), nothing moves.

## Header

**Files to create (pattern = the Banshee board `storyboards/series/legend/banshee/bn*.mjs`; copy the structure, not the shots):**
| file | job | copy from |
|---|---|---|
| `storyboards/series/legend/changeling/cg.mjs` | the board: voices, timeline, shots, captions, `parts / draw / probe / TIMELINE / LINE / DUR` | `bn.mjs` |
| `storyboards/series/legend/changeling/cg-render.mjs` | ONE export WITH subtitles (director: one subtitled version), `--from --to` | `bn-render.mjs` |
| `storyboards/series/legend/changeling/cg-mix.mjs` | voices + music + sfx -> `out/legend-changeling/mix.wav` | `bn-mix.mjs` |
| `storyboards/series/legend/changeling/cg-still.mjs` | stills at times | `bn-still.mjs` |
| `storyboards/series/legend/changeling/cg-strip.mjs` | 12 fps strip per shot id | `bn-strip.mjs` |
Out dir `out/legend-changeling/`. Libs: `CS` legend-changeling-sets.mjs (its `view()` also serves the CSH views
kitchenSlit / hearthIron / hearthCradle / flue), `CSO` legend-changeling-sets-out.mjs, `CP` legend-changeling-people.mjs,
`CC` legend-changeling-creature.mjs, `LK` legend-changeling-look.mjs, captions from `tools/svg2d/lib/captions.mjs`. No other drawing lib.

**Format.** 1080 x 1920, 30 fps, built on the 1x timeline. **Total 109.84 s at 1x = 101.70 s posted at 1.08x**
(`tools/svg2d/posted-speed.mjs`). 34 story shots (13 is CUT) in 45 framings (`a`/`b`/`c` = framings of one story shot,
each a separate `shot()` entry). Parts: **P1 shots 1-12 = 0.00-36.74 (posted 0.00-34.02); P2 shots 14-24 = 36.74-76.32
(posted 34.02-70.67); P3 shots 25-35 = 76.32-109.84 (posted 70.67-101.70).** Times below are 1x seconds; u = seconds
since the shot's (framing's) start, T = 1x time, `E(v) = ease(clamp(v))` (smoothstep), `lin(v) = clamp(v)`.

**Voices.** VO = `out/legend-changeling/voice/<id>.wav` + `.words.json` (`[word, start, end]`, 1x, after the x1.15 tempo).
Text from `lines.json` `lines` (captions use that text, never the `say` spelling). NO silence trim. Absolute starts `AT` (1x):
L01 0.00, L02 4.90, L03 7.74, L04 13.51, L05 16.64, L06 19.99, L07 24.84, L08 29.30, L30 31.96, L09 34.31, L11 36.94,
L12 40.94, L13 43.68, L14 48.20, L15 52.80, L16 56.08, L17 59.71, L18 63.97, L19 68.85, L20 71.06, L21 76.52, L22 80.50,
L23 83.40, L24 87.33, L25 91.12, L26 94.07, L27 96.39, L31 100.82, L29 104.65. `DUR = 109.84`.
Spoken end (s into the wav): L01 4.50 L02 2.24 L03 5.22 L04 2.83 L05 2.90 L06 2.85 L07 2.56 L08 1.91 L30 0.35 L09 1.98
L11 3.50 L12 2.24 L13 2.52 L14 4.00 L15 2.68 L16 3.18 L17 3.81 L18 3.93 L19 1.56 L20 4.76 L21 3.48 L22 2.50 L23 3.48
L24 3.29 L25 2.05 L26 1.27 L27 3.23 L31 1.13 L29 3.79. Silent shots: 7 (1.5 s), 9 (1.0 s), 17 (1.5 s), 33 (1.5 s).
The voice is never cut (every line plays whole); picture cuts inside a line are named per block (word or pause). If a computed start differs from
this list by > 0.05 s, stop and report.

**Camera `CAM {z, cx, cy}`** = the page point (cx, cy) is put at the screen centre (540, 960) and scaled by z:
`<g transform="translate(540 960) scale(z) translate(-cx -cy)">` around the whole picture (the view svg with its grade,
vignette, grain; accepted at z <= 2.3). `{1, 540, 960}` = identity. Every key below keeps the page covered:
cx in [540/z, 1080 - 540/z], cy in [960/z, 1920 - 960/z]. A move "A -> B over u0-u1" = per-field `A + (B - A) * E(...)`,
except shot 1a and every move marked `lin` (linear from u 0: frame 0 moves from frame 0). Screen = (page - c) * z + centre.

**Composition (copy VERBATIM from `combined-sheets.mjs`): `mom`, `seated`, `wise`, `clipY`, `babyIn`, `outView`, `ccK`,
`CK = 1.5`, `fin`, `page`.** CS/CSH views: `CS.resetIds(); CS.view(name, T, opts).svg` with the callbacks `behind /
cradleIn / people / over`. CSO views: `outView(CSO.<fn>, ...)` (back -> behind -> front -> people -> light -> fin).
Order per frame: `CS.resetIds(); CP.resetIds(); CC.resetIds()` then the view (it calls `LK.mood` itself); a threat override
goes in `opts.threat`. Seated mothers: `seated()` (pelvis on the seat x). Every figure gets `t: T` (breath and blinks run
continuously across cuts). Add one board helper: `mixPose(a, b, w)` = per-field lerp of two CP pose tables (numbers and
number arrays; strings/booleans from b once w >= 0.5); every "A -> B blend" below uses it with w = E over the named span.
CP `light` keys: in EM shots the people use `"NF"` (as the combined sheets do; CP has no EM). The real baby: `CP.baby`
(bonnet true, eyes closed in shots 2-10; bonnet false in 32-35); the changeling: `CC.changeling` (bonnet always).
Never draw the two babies in one frame except shot 9's swap (shadow bundles).

**Scale rule.** A figure's u = the view's own anchor k at its depth (combined-sheets). The changeling's k = `ccK(px per u)`
= 0.1046 x k, except the cradleNight / morning close views where k = `CK` 1.5 (FABLE 18). Exceptions are named per block.

**Captions.** `captions.mjs`: `align(sub, heard)` with `heard` = the line's `.words.json`; `phrases(words, text, cap)` with
the `|` splits given per block; `captionSvg(phr, u, { x, y, width, reveal: true })` (fixed layout of the whole phrase,
each word appears as spoken; 74 px Inter 900 house size). Default `{ x: 540, y: 430, width: 940 }` (upper third).
**LOW only in shot 1 (I1) and shots 26-28 (I9)** (director). Each block gives `CAP {x, y, width}` (y = the phrase block's
centre) and the phrase splits. Register every face box with `face(x, y, r)` for `probe()`; probe FAILS if a caption box
comes within 30 px of a face box. No other text anywhere (no lettering).

**Iron ladder.** The open scissors: cold iron in 1-21 and 31-35; `opts.heat` step 22 (laid in the coals, 22b) -> 28 (27)
-> 30/31 (28) -> 33 (29); NF cooling in 30 (M9). The iron never touches anything living: in every frame the scissors
stay >= 100 px (page) from the changeling, the baby and the fairy fingers; the probe logs the minimum distance per frame.
The real baby is never hurt: no shadow hand touches its face; in 9 only the bundle is lifted.

**Threat / mood.** View defaults (LK.STATE per light) unless a block says `threat`. **Shot 1 and shot 12: threat 0**
(FABLE 18 + 20, director 4 Dec: at 0.3 the skin goes grey).

**Music plan (NEW score; Irish pipes / fiddle / bodhran inside a recorded horror orchestra, never synth; the PIPE TUNE is the
motif). Cue ids for `cg-mix.mjs`; Sol writes them from this table (no library cue fits the motif).**
| cue | T in -> out (1x) | content | gain |
|---|---|---|---|
| cg-m01-hook | 0.00 -> 13.31 | the thin pipe tune, faint, from 0.00 (unseen threat in second 1); low strings swell at 4.75; string sting on "Forever." (11.84) | 0.45 (sting 0.7) |
| cg-m02-calm1 | 13.31 -> 23.14 | pipes out, one fiddle alone; one held string note from 16.64 | 0.40 |
| cg-m03-swap | 23.14 -> 28.80 | silence under the latch 23.14-24.64; orchestra builds under the rocking 24.64; stops dead at 28.80 (end of the whoosh) | 0.50 |
| cg-m04-false-hope | 31.86 -> 34.06 | one short warm chord ("Asleep."), cold high note on the 3 yellow frames (33.66) | 0.45 |
| cg-m05-scream | 34.06 -> 36.74 | low tremolo strings, one orchestra HIT at 36.50 cuts the scream | 0.50 (hit 0.8) |
| cg-m06-signs | 36.74 -> 46.50 | bodhran pulse starts 36.74 (66 bpm), low strings; pipe tune faint through the wall from 43.53 | 0.45 |
| cg-m07-jig | 46.50 -> 52.90 | the pipe tune louder (46.50), full jig on uilleann pipes + bodhran 48.00; CUTS DEAD at 52.90 | 0.55 -> 0.80 |
| cg-m08-hope | 55.88 -> 63.82 | fiddle, hopeful, light | 0.40 |
| cg-m09-test | 63.82 -> 76.32 | ticking pulse (clock), low strings; near silence in 23; pipes squeal 75.80 | 0.40 |
| cg-m10-attack | 76.32 -> 93.77 | one held orchestra chord (25), shriek + BRASS hit 82.15, driving strings 83.30, strings rise 87.18, release 93.20 | 0.50 (hit 0.8) |
| cg-m11-calm2 | 93.77 -> 99.92 | music out: only the fire (30); a single high fiddle note from 97.0 | 0.30 |
| cg-m12-home | 100.82 -> 104.35 | FIRST warm chord on the contact (100.82), fiddle + orchestra; settling under 33 | 0.50 |
| cg-m13-hum | 104.35 -> 109.84 | the baby's hum = the pipe tune (voice-like, small), strings very low; one pipe note 109.25 -> end; cut on it | 0.40 |

**SFX (library ids from `node tools/sound/find.mjs`; NEW = nothing in the library fits, the mix thread makes it):**
fire bed `campfire-crackle` loop 0.06 (all hearth/night interiors; 0.10 in 30); latch `bs-latch`; wind `winter-wind`;
cradle creak `sit`; whoosh `slowmo-air`; door `wood-door-creak`; clock `clock-tick` 0.12 (63.82-80.40); taps
`put-down`; clink `latch-click` 0.3; dawn birds `vl-m-morning` 0.04 (32-33). NEW: `cg-cry-far` (an infant's thin cry outside,
fading away; 10, 31), `cg-dog-growl` (a collie's low growl, close; 15), `cg-scream` (hoarse infant scream; 12),
`cg-egg-crack` (22a), `cg-bubble` (small pots bubbling in eggshells, loop; 22b-25), `cg-iron-hiss` (red-hot iron hiss; 27-29),
`cg-shriek` (an old man's shriek through a small throat; 26, 29; stand-in `tk-shriek` at 0.6), `cg-cackle` (dry old laugh; 24),
`cg-iron-ting` (a cold small iron ring, 2).

---------------------------------------------------------------------------------------------------------------------
# PART 1: shots 1-12 (0.00-36.74 at 1x; posted 0.00-34.02)

```
SHOT 1a  0.00-2.99 s  1b  2.99-4.75 s   (L01 at 0.00: "Fairies were never cute. In Ireland, they took your baby... and left this. A changeling.")
STORY: this is not a baby: an old man's face in a lace bonnet, and it turns to us.
THREAT SIGN: the changeling itself, centre, face ~470 px tall (>= 25 % of height) from frame 0.
BEFORE NEXT BEAT: the grin full-face at camera with yellow eyes, 1.0 s clear before the cut (3.75-4.75).
WHERE: view cradleNight; the changeling in the cradle (cradleIn, `clipY("cl1", 1730, ...)`): CC.changeling x 540, y 935
  (face centre; FABLE 18: bonnet top y 705, eyes y 919, bow 1130, hands y 1270-1450, hem 1680-1740), k 1.5, pose "sit_up",
  light "fire", t T. No people, no fingers.
LOOKS: 0-0.5 it looks screen-left at the fire (the room's light); 0.5-1.7 its eyes come round to the lens (it notices us);
  from 1.7 it stares into the lens to the end.
ACTING: u 0-0.5 face "stare", headTurn -0.6, headRot -8, eyeLook [-0.8, 0.1]; u 0.5-1.7 headTurn -0.6 -> 0, headRot -8 -> 0,
  eyeLook -> [0, 0] (E, the head leads by 4 frames: eyeLook span 0.62-1.7); u 1.7-2.99 stare + breath + finger twitch (t);
  1b (from 2.99, on "this"): face "grin", headRot 0 -> 6 over 2.99-4.75 (lin, a slow sly tilt), fingers "fan" with fan
  0 -> 0.6 over 3.96-4.50 ("A changeling").
PROPS: opts.thread false (NO scissors in this frame: iron keeps them out; the swap needs the scissors gone), fingers 0.
  Contacts: hands rest on the gown at y 1270-1450 (FABLE 18); its body is clipped at the rim y 1730.
CAMERA: 1a lin push {1.00, 540, 935} -> {1.12, 540, 935} over u 0-2.99 (moves from frame 0); 1b cut-in
  {1.35, 540, 935} -> {1.50, 540, 935} over 2.99-4.75 (E).
LIGHT/LOOK: NF, threat 0 (override), fire 1.
SOUND: cg-m01-hook pipe tune faint from 0.00; `campfire-crackle` 0.06 from 0.00.
CAP: LOW {x 540, y 1590, width 900}; phrases "Fairies were never cute.|In Ireland,|they took your baby...|and left this.|A changeling."
REF: ref/changeling-2-frame0.jpg; combined-sheets `heroFrame0` with FABLE 18 placement.
NOT: no scissors over the cradle; threat 0.3 (grey skin); no fingers or shadows (one subject); no caption over the face.
CHECK: 12 fps strip 0-2.5 s: onset of the head turn at 0.5 s, face + eyes travel visibly (target >= 150 px of feature
  travel by 1.8 s: eyes + bonnet edge); grin reads at 3.0; caption block >= 30 px below the bow knot (page y 1130; screen 1252 at z 1.5) in 1a and 1b.
```

```
SHOT 2  4.75-7.59 s   (L02 at 4.90: "Never take the iron scissors off a cradle.")
STORY: the iron scissors over a cradle are what keeps the fairies off a real baby.
THREAT SIGN: long grey fingers in frame from u 0.3 to 1.45 (upper right), and the scissors themselves.
BEFORE NEXT BEAT: the fingers gone back into the dark, the scissors still turning over the sleeping baby (u 1.5-2.84).
WHERE: view cradleNight; the REAL baby in the cradle: `babyIn(c)` with c = at.cradle {508, 1862, 17.4} (CP.baby bonnet true,
  eyes closed, light "fire"); clipY("cl2", c.y - 12 * c.k, ...). Fairy hand (M4 fallback): `CC.fairyFingers({ x: 980, y: 300,
  k: 1.0, over: [1,1,1,1], t: T })` inside `<g transform="rotate(-60 1080 300)">`, translated along its own axis by
  -260 * ext px (ext below), drawn in `over`.
LOOKS: the baby sleeps (eyes closed); the fingers aim at the scissors' rings.
ACTING: hand ext 0 -> 1 over u 0.3-1.15 (E): the fingertips stop 110 px from the near ring (never touch the iron);
  u 1.15-1.35 (on "iron", 1.19) the fingers curl shut and jerk back: ext 1 -> 0 (6 frames, ease-out) and gone by 1.45.
  Baby: breath (t). Scissors: turn = 40 * u deg (slow spin), + 18 * exp(-(u - 1.2) * 3) * sin((u - 1.2) * 14) from u 1.2
  (they shiver as the hand flinches; never touched).
PROPS: opts.thread true (red thread + open scissors hang from the hood hinge at.hood {508, 400}), opts.turn as above,
  fingers 0 (the sill fingers are not used here). The baby lies on the bedding (babyIn y = c.y - 46 * c.k).
CAMERA: {1.45, 520, 700} -> {1.55, 520, 720} over u 0-2.84 (lin).
LIGHT/LOOK: NF (view default threat).
SOUND: cg-m01 low strings swell from 4.75; `cg-iron-ting` (NEW) 0.4 at u 1.2.
CAP: {x 540, y 330, width 900}; phrases "Never take|the iron scissors|off a cradle."
REF: STORY I2; ref/changeling-2-frame0.jpg (cradle + thread).
NOT: the fingers never touch the iron or the baby; no changeling in this shot; no yellow eyes.
CHECK: still at u 1.15: fingertip-to-ring gap >= 100 px; baby face fully visible, lit warm from the left.
```

```
SHOT 3a  7.59-9.84 s   3b  9.84-13.31 s   (L03 at 7.74: "And if it stays... the real baby stays with the fairies. Forever.";
         cut 3a->3b at u 2.25 = in the pause "stays, | the" 1.13-2.10 of the wav)
STORY: if the changeling stays, the real baby is gone for good; the fingers are already at the window.
THREAT SIGN: four grey fingers curling over the window sill (3a); the scissors above the baby's face (3b).
BEFORE NEXT BEAT: 3b: the sleeping real baby's face, the fire dimming on "Forever." (u 2.0-3.47 of 3b).
WHERE: view cradleNight (3a and 3b, one render); real baby `babyIn(c)` as shot 2; sill fingers by the view (opts.fingers).
LOOKS: baby asleep; the fingers "look" in (they come over the sill toward the room).
ACTING: 3a: opts.fingers = E((u - 0.2) / 1.4) (0 = none, 1 = four fingers over the sill), finger tips life from t.
  3b: baby breath; scissors turn = 12 * sin(T * 1.3); opts.fire 1 -> 0.7 over 3b u 2.0-3.0 (on "Forever.").
PROPS: opts.thread true (scissors hang, cold). Baby on the bedding as shot 2.
CAMERA: 3a {1.25, 640, 770} -> {1.40, 690, 700} (E over 0-2.25); 3b {1.90, 520, 1040} -> {2.05, 520, 1060} (lin).
LIGHT/LOOK: NF.
SOUND: cg-m01; `winter-wind` 0.05 under 3a; string sting on "Forever." (T 11.84).
CAP: 3a {x 540, y 260, width 900}; 3b {x 540, y 330, width 900}; phrases "And if it stays...|the real baby|stays with the fairies.|Forever."
REF: ref/changeling-2-frame0.jpg (window top right, frost).
NOT: the fingers never come past the sill into the room; no changeling; the baby is not touched.
CHECK: 3a: fingers on screen at y ~460-500, x ~630-850 by u 1.6; 3b: baby face centred (screen ~ (528, 1000)), caption clear of the bonnet top.
```

```
SHOT 4  13.31-16.54 s   (L04 at 13.51: "That night, a mother was so tired...")
STORY: a tired young mother mends by a dying fire; her real baby sleeps in the cradle behind her.
THREAT SIGN: n/a (starts after 10 s posted); the scissors hang on the cradle hood (the rule still kept).
BEFORE NEXT BEAT: her head sinking (nod) on "so tired", 0.5 s clear.
WHERE: view chairWide (light EM); mother `seated("sit_mend", "NF", { x: at.chair.x 300, y: at.chair.y + 42 * at.chair.k
  = 1745, u: at.chair.k 11 })`, pose yaw 40 (faces 3/4 screen right); real baby `babyIn(at.cradle {790, 1430, 9.5})` in the
  cradle (clipY c.y - 12 * c.k), as combined `s04`.
LOOKS: she looks down at the sock in her hands (the mending) throughout.
ACTING: stitch loop: hands.R.at Y += 6 * |sin(u * PI * 0.9)| u (pulling the thread up, ~2 pulls); head nod 0 -> 8 over
  u 0-2.2 (lin), 8 -> 14 over 2.2-3.0 ("so tired"); expr open 1 -> 0.45 over 2.4-3.0 (heavy lids); breath (t).
PROPS: sock + darning needle with red thread in her hands (`CP.held` from the pose's hold: kind "sock"); the cradle's
  scissors hang on the thread (opts.thread true, cold); the mending basket by the chair foot (in the view).
  Contacts: pelvis on the seat (seated helper), both feet flat on the floor y 1745, the sock in both hands in her lap.
CAMERA: {1.00, 540, 960} -> {1.10, 500, 1000} over u 0-3.23 (lin).
LIGHT/LOOK: EM, opts.ember 0 -> 0.3 over the shot.
SOUND: cg-m02 fiddle alone; `campfire-crackle` 0.06.
CAP: {x 540, y 620, width 900} (her head is at page y ~290-460); phrases "That night,|a mother|was so tired..."
REF: combined-sheets `s04`; ref/changeling-4-iron.jpg (her face + clothes).
NOT: no fingers, no shadows yet; the baby stays still and asleep.
CHECK: caption block >= 30 px below her chin on every frame; the sock stays in both hands (handcheck).
```

```
SHOT 5  16.54-19.84 s   (L05 at 16.64: "she took the scissors down. Just to cut one thread.")
STORY: she breaks the rule: she unhooks the scissors; a grey fingertip is already waiting on the sill behind.
THREAT SIGN: n/a (after 10 s posted); the one grey fingertip on the window sill, top right, from u 0.
BEFORE NEXT BEAT: the empty red thread swinging from the hood, the fingertip a little further over the sill (u 2.0-3.3).
WHERE: view cradleNight (light EM, ember 0.4); mother `mom("reach_up", "NF", { x: 250, y: 1760, u: 9.5 })` (behind the
  cradle at its left, mostly left of frame at this zoom); real baby `babyIn(at.cradle)` as shot 2; ONE fingertip:
  `CC.fairyFingers({ x: at.fingers[0].x 757, y: at.sill.y 275, k: 1.0, over: [f, 0, 0, 0], t: T })` in `behind`, f below.
LOOKS: she looks at the scissors (her hand's target); the fingertip "waits".
ACTING: reach_up o.k 0.4 -> 0.8 over u 0-0.6; hands.R = { px: near ring of the hanging scissors (pivot + (-3, -6) * 17.4
  px rotated by the turn), pose "grip" } from u 0.6 (the hand closes on the ring u 0.74-0.95, "scissors"); u 0.95-1.35 lift
  off the hook (+40 px up) then down; u 1.35-2.0 the hand + scissors leave frame bottom-left (hands.R px lerp to (120, 1500));
  f = 0.3 -> 0.45 over u 1.2-3.3 (E).
PROPS: until u 0.95 opts.thread true (scissors hang); from u 0.95 opts.thread false and draw (a) the scissors with
  `CP.held(ch, p, a, { kind: "scissors", hand: "R", open: 39, rot: 180 + 22 * sin((u - 0.95) * 7) * exp(-(u - 0.95) * 2) })`
  (blades down, swinging from her grip), (b) the empty thread `CS.prop("thread", 508, 400, 17.4, { len: 12, sway: 8 *
  sin(u * 5) * exp(-(u - 0.95)) }, T)` in `over`. Contact: her R grip on the near ring from u 0.95; nothing else touches.
CAMERA: {1.60, 560, 640} -> {1.70, 600, 600} over u 0-3.3 (lin).
LIGHT/LOOK: EM.
SOUND: cg-m02 one string note held from T 16.64; `latch-click` 0.3 at u 1.0 (the ring leaves the hook).
CAP: {x 540, y 300, width 900}; phrases "she took|the scissors down.|Just to cut|one thread."
REF: STORY 5 (v2 fix 1); DESIGN-SETS cradle hinge.
NOT: no blur (whole frame sharp: the fingertip is small and dark, not soft); her face is not in frame; the fingertip never enters the room.
CHECK: grip frame u 0.95: ring inside the mitten (handcheck); fingertip visible at screen ~ (807, 500) on every frame.
```

```
SHOT 6  19.84-23.14 s   (L06 at 19.99: "The fire burned low. Her eyes closed.")
STORY: she falls asleep with the scissors forgotten in her lap; the fire sinks.
THREAT SIGN: n/a; the empty thread on the cradle hood (right).
BEFORE NEXT BEAT: the scissors in her lap filling the centre, her eyes shut (u 2.9-3.3).
WHERE: view chairWide (light EM); mother `seated("doze", "NF", { x: 300, y: 1745, u: 11 })`; real baby in the cradle as shot 4.
LOOKS: she looks down at her lap, lids falling.
ACTING: doze o.nod 0.2 -> 0.6 over u 0-2.0, 0.6 -> 1.0 over 2.29-3.0 ("Her eyes closed"); expr open 0.45 -> 0 over 2.3-2.9.
PROPS: the open scissors lie in her lap: `CS.prop("scissors", lap.x, lap.y, 11, { hang: false, open: 38, rot: -90 }, T)`
  with lap = midpoint(Jp.pelvis, midpoint(Jp.kneeL, Jp.kneeR)) - (0, 3 * 11) px, drawn after the figure; her R hand rests
  beside them (hands.R.at = lap point in figure space + (6, 0, 0) u, pose "palm"). The sock lies on her L knee (CP.prop
  "sock" at Jp.kneeL - (0, 2 * 11)). opts.thread false + the empty thread `CS.prop("thread", at.hood.x 790, at.hood.y 632,
  9.5, { len: 12, sway: 0 }, T)` in `over`. Contacts: scissors on the lap (both blades on the apron), hand palm on the lap.
CAMERA: {1.00, 540, 960} -> {1.45, 372, 1250} over u 0.3-3.3 (E): the push ends on the scissors.
LIGHT/LOOK: EM, opts.ember 0.3 -> 1.0 over u 0-3.3 (lin): the fire sinks.
SOUND: cg-m02; `snuff` 0.3 at u 1.3 ("low": the fire hiss).
CAP: {x 540, y 620, width 900}; phrases "The fire burned low.|Her eyes closed."
REF: combined-sheets `s08` (doze).
NOT: no scissors on the cradle (they are in her lap); no fingers in this shot.
CHECK: still u 3.2: scissors centred (screen ~ (540, 960) +- 120), resting on the lap (no float, contactcheck).
```

```
SHOT 7  23.14-24.64 s   (silent beat 1.5 s)
STORY: the window latch lifts by itself: something outside is opening the window.
THREAT SIGN: n/a; four grey fingers outside the panes.
BEFORE NEXT BEAT: latch fully up, fingers still, 0.6 s (u 0.9-1.5).
WHERE: view latch (EM); no people. Fingers by the view (opts.fingers 1, four fingers on the outer sill behind the panes).
LOOKS: none (no faces).
ACTING: opts.latch 0 (u 0-0.3) -> 1 over u 0.3-0.9 (E); finger life from t.
PROPS: the latch bar (view; at.latch {240, 942}); nothing held.
CAMERA: {1.00, 540, 960} -> {1.12, 482, 950} over u 0-1.5 (lin).
LIGHT/LOOK: EM (view default).
SOUND: cg-m03 silence; `bs-latch` 0.7 at u 0.3; `winter-wind` 0.12 fade in from u 0.35 (0.3 s), carries into 8 at 0.06.
CAP: none.
REF: STORY I3.
NOT: no hand on the inside of the latch (nobody is there).
CHECK: latch rises >= 60 px on screen within 0.6 s.
```

```
SHOT 8  24.64-27.80 s   (L07 at 24.84: "The cradle rocked. Nobody touched it.")
STORY: while she sleeps, the cradle rocks alone and tall thin shadows stand on the wall.
THREAT SIGN: n/a; the fairy shadows on the gable moon patch.
BEFORE NEXT BEAT: the cradle at the end of a swing, shadows leaning toward it (u 2.4-3.16).
WHERE: view chairWide (EM, ember 1); mother `seated("doze", "NF", { x: 300, y: 1745, u: 11, po: { nod: 1 } })` asleep;
  real baby `babyIn(at.cradle)` wrapped with the cradle's rock: `<g transform="rotate(rockDeg c.x c.y)">` where rockDeg =
  sin(T * 2.1) * opts.rock (the view's own formula); fairy shadows by the view (opts.shadows) in at.shadow [500, 300, 510, 540].
LOOKS: the mother asleep (eyes shut); the shadows face the cradle.
ACTING: opts.rock 0 (u 0-0.3) -> 6 over 0.3-0.8 (on "rocked" 0.67), hold 6; opts.shadows 0 -> 1 over u 0-0.8, then 1
  (their sway from t); expr open 0.
PROPS: opts.thread false + the empty thread prop at at.hood (rotating with the cradle: same rotate group); scissors stay in
  her lap as shot 6 (same lap formula, same contacts).
CAMERA: {1.00, 540, 960} -> {1.08, 560, 960} over u 0-3.16 (lin).
LIGHT/LOOK: EM.
SOUND: cg-m03 orchestra builds from u 0.2; `sit` (creak) 0.5 at each swing end: T 25.54, 27.04.
CAP: {x 540, y 640, width 700}; phrases "The cradle rocked.|Nobody touched it."
REF: combined-sheets `s08`; FABLE 17 (shadows = three thin people).
NOT: no fingers, no hands on the cradle; the mother does not wake.
CHECK: the baby rotates WITH the cradle (no slide inside the bowl); caption block clear of her head (page y ~290-460, x ~200-400).
```

```
SHOT 9  27.80-28.80 s   (silent 1.0 s)
STORY: shadow hands lift one bundle out of the cradle and lower another in: the swap.
THREAT SIGN: n/a; the shadow hands.
BEFORE NEXT BEAT: the second bundle down in the cradle at u 0.95; cut at 1.0 on the swap.
WHERE: view chairWide (EM, ember 1, shadows 1, rock 3); two `CC.shadowHands` calls in `over` at the cradle bowl:
  x 790, y = at.cradle.y - 46 * 9.5 = 993 (bundle centre), k 1.0.
LOOKS: none.
ACTING: real baby drawn (babyIn) only for u < 0.2; call 1 (lift): u 1 -> 0 over u 0.2-0.45 (bundle true: the real baby goes
  up, ~420 px); call 2 (lower): drawn from u 0.5, u 0 -> 1 over 0.5-0.95 (bundle true); from u 0.95 the changeling lies in the
  cradle: `CC.changeling({ x: 790, y: 1010, k: ccK(9.5) = 0.99, pose: "lie", face: "sleep", headTurn: -0.8, light: "fire" })`
  in cradleIn (clipY c.y - 12 * c.k).
PROPS: thread empty (as 8). The hands touch only the bundles, never a face.
CAMERA: {1.60, 743, 1150} hold (cut-in on the cradle).
LIGHT/LOOK: EM.
SOUND: `slowmo-air` 0.5 from u 0, CUT at u 1.0 ("breath-like whoosh, stop"); cg-m03 stops dead at 28.80.
CAP: none.
REF: STORY 9.
NOT: no faces of the fairies; no baby face visible during the lift (the bundle only).
CHECK: 12 fps strip: bundle up by 0.45, second bundle down by 0.95; never two babies drawn uncovered.
```

```
SHOT 10a  28.80-30.05 s   10b  30.05-31.46 s   (L08 at 29.30: "She woke. Her baby was right there."; cut at u 1.25 = in the
          wav pause "woke. | Her" 0.30-0.77)
STORY: a baby's cry outside, fading toward the hill, wakes her; she runs to the cradle and her baby is there.
THREAT SIGN: n/a; the cry outside (sound) + the empty thread.
BEFORE NEXT BEAT: 10b: she stops at the cradle and looks down into it, relief, 0.4 s (u 2.2-2.66 of the shot).
WHERE: 10a view chairWide (EM, ember 1, shadows 0, rock 0): mother `seated("doze", "NF", { x: 300, y: 1745, u: 11 })`
  -> waking; the changeling in the cradle as shot 9 end (lie, sleep, headTurn -0.8).
  10b view cradleNight (light EM, ember 1, thread false + empty thread prop at at.hood {508, 400}, k 17.4, fingers 0):
  mother `mom("run", "NF", { x: X, y: 1700, u: 9.5 })` with X = -250 -> 200 over 10b u 0-0.95 (E out), pose yaw 75
  (faces screen right); the changeling in the cradle `CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "lie", face: "sleep",
  headTurn: -0.8, light: "fire" })`, clipY("cl10", 1730).
LOOKS: 10a: eyes snap open at u 0.6 and she looks screen right toward the window and cradle (the cry came from outside);
  10b: she looks at the cradle while running, then down into it.
ACTING: 10a: doze nod 1 -> 0 over u 0.5-0.7 (head jerks up), expr open 0 -> 1 over 0.55-0.65, brow 0.8, head yaw +30 at 0.7;
  u 0.9-1.25 she rises: mixPose(doze, run k 0, E over 0.9-1.25) (the root lifts off the seat).
  10b: run o.k = (u * 1.6) % 1 over u 0-0.95; then mixPose(run, lean_cradle with o.expr { smile: 0.2 }, E over 0.95-1.4)
  = she stops and bends to look in; expr brow 0.8 -> 0.2 over 1.1-1.4 ("right there").
PROPS: the open scissors in her L hand (`CP.held(..., { kind: "scissors", hand: "L", open: 39, rot: 180 })`, taken from
  her lap as she rises in 10a u 0.9-1.25: CP.held from u 1.05). Contacts: 10a pelvis on the seat until u 0.9; 10b feet
  on the floor y 1700 (run cycle: the support foot on y 1700 each frame); the L hand grip on the near ring.
CAMERA: 10a {1.00, 540, 960} -> {1.10, 580, 1000} over u 0-1.25 (lin); 10b {1.00, 540, 960} -> {1.08, 500, 980} (lin).
LIGHT/LOOK: EM.
SOUND: `cg-cry-far` (NEW) from u 0.0, 0.5 -> 0.05 by u 1.2 (fading toward the hill); `sit` 0.3 at u 1.0 (chair);
  `step-concrete` 0.15 at each run footfall in 10b.
CAP: 10a {x 540, y 640, width 900}; 10b {x 540, y 620, width 900} (her head box page y ~140-390); phrases "She woke.|Her baby|was right there."
REF: combined-sheets `s11` (mother placement in cradleNight).
NOT: the changeling's face stays hidden by the bonnet frill (headTurn -0.8); no fingers; she does not touch the baby.
CHECK: 10b: no foot slides on the floor (footlog); the scissors stay >= 100 px from the changeling.
```

```
SHOT 11a  31.46-33.66 s   11b  33.66-34.06 s   (L30 at 31.96: "Asleep.")
STORY: false hope: she smiles, hangs the scissors back and turns away; behind her the baby's eyes open yellow for 3 frames.
THREAT SIGN: n/a; the 3 yellow frames (11b).
BEFORE NEXT BEAT: 11b: the 3 yellow frames, then 9 frames of the shut old-man eyes.
WHERE: 11a view hearthCradle (light NF; FABLE 20), cradle at.cradle {640, 1408, 11.5}; mother `mom(pose, "NF", { x: 340,
  y: 1468, u: 11.5 })` at the hood's left side (u = at.cradle.k, FABLE 20); the changeling in the cradle
  `CC.changeling({ x: 640, y: 1408 - 48 * 11.5 = 856, k: ccK(11.5) = 1.20, pose: "lie", face: "sleep", headTurn: -0.8,
  light: "fire" })` in cradleIn, clipY("cl11", 1408 - 14 * 11.5 = 1247).
  11b view cradleNight (NF, thread true, fingers 0): the changeling alone, `CC.changeling({ x: 540, y: 1100, k: 1.5, pose:
  "lie", headTurn: 0, light: "fire" })`, clipY 1730.
LOOKS: she looks down into the cradle (u 0-1.0), at the hook as she hangs the scissors (1.0-1.7), then away screen left (1.7-2.2).
  11b: its eyes look straight into the lens.
ACTING: 11a: pose "lean_cradle" u 0-1.0 (FABLE 12: face DOWN into the cradle, head nod +35, R hand on the hood rim
  (hands.R px = rim point (640 - 26 * 11.5, 1408 - 40 * 11.5) = (341, 948), pose "palm"), never on the baby); expr smile
  0 -> 0.6 over u 0.4-0.7 ("Asleep." at 0.5); u 1.0-1.35 mixPose(lean_cradle, hang_scissors); hang_scissors hands.L/R px =
  (610, 580) / (670, 580) (either side of the hook point at.hood + (0, 12 * 11.5)); u 1.7-2.2 she turns away: at.yaw 28 -> -60
  (E), head leads by 3 frames.
  11b: frames 0-2 (u 0-0.1) face "wide_eyes_flash"; frames 3-11 face "sleep".
PROPS: u 0-1.7 the scissors in her L hand (CP.held as 10b); u 1.0-1.7 both hands bring them to the hook; from u 1.7
  opts.thread true (the scissors hang again, turn 0, cold) and CP.held off. Contacts: 11a feet on y 1468; R palm on the rim
  u 0-1.0; both grips on the scissors 1.35-1.7.
CAMERA: 11a {1.00, 540, 960} -> {1.08, 560, 940} (lin); 11b {2.00, 540, 1100} hold.
LIGHT/LOOK: NF (view default threat).
SOUND: cg-m04 short warm chord from u 0.4; cold high note at 11b u 0 (T 33.66); `latch-click` 0.25 at u 1.7 (the ring on the hook).
CAP: 11a {x 540, y 650, width 900}; phrase "Asleep."; 11b none.
REF: FABLE-CHECK 20; combined-sheets `s11`.
NOT: never jaw or teeth here; her hand never on the baby's face; no fingers or shadows.
CHECK: 11a still u 0.5: her head top <= 250 px above the hood top (page y >= 192), face not visible behind the frill;
  11b: exactly 3 frames of yellow eyes.
```

```
SHOT 12  34.06-36.74 s   (L09 at 34.31: "But by morning, it would not stop screaming.")
STORY: twist: by morning the baby screams and will not stop.
THREAT SIGN: n/a; the screaming old-man face.
BEFORE NEXT BEAT: the scream at full, cut by the music hit at u 2.45.
WHERE: view morning (MO), threat 0 (director + FABLE 20); the changeling in the cradle `CC.changeling({ x: 540, y: 935,
  k: 1.5, pose: "sit_up", light: "fire" })`, clipY("cl12", 1730) (frame-0 placement, FABLE 18).
LOOKS: eyes squeezed shut (M1) / fallback: its eyes up and to the left [-0.3, -0.6].
ACTING: M1 face "scream" + flush 0.35 + fists up beating 3/s; FALLBACK: face "cackle", fingers "fist", body bounce
  y + 8 * |sin(u * PI * 3)| px, headRot 6 * sin(u * PI * 6); from u 0.
PROPS: opts.thread true (the scissors hang, cold, turn 6 * sin(T)).
CAMERA: {1.00, 540, 960} -> {1.20, 540, 935} over u 0-2.68 (lin).
LIGHT/LOOK: MO, threat 0.
SOUND: `cg-scream` (NEW) 0.5 from u 0 to u 2.45, cut on the cg-m05 orchestra HIT at u 2.45 (T 36.51).
CAP: {x 540, y 420, width 900}; phrases "But by morning,|it would not|stop screaming."
REF: FABLE-CHECK 20; combined-sheets `s12` (but face scream, NOT jaw).
NOT: no jaw face, no teeth (the jaw is the 80 s reveal); threat 0.3 (grey skin).
CHECK: caption block >= 30 px above the bonnet top (page y 705; screen 684 at z 1.2).
```

---------------------------------------------------------------------------------------------------------------------
# PART 2: shots 14-24 (36.74-76.32 at 1x; posted 34.02-70.67). Shot 13 is CUT (r1 fix).

```
SHOT 14  36.74-40.79 s   (L11 at 36.94: "And out there, on the fairy hill... was her real baby.")
STORY: her real baby is out on the fairy hill, where small cold lights move.
THREAT SIGN: n/a; the rath and its cold lights through the window, the cradle hood dark in the foreground.
BEFORE NEXT BEAT: her hand pressing the sill on "real baby", the lights still walking (u 3.0-4.05).
WHERE: view ratWindow (FH .7) via `outView(CSO.ratWindow, {}, { behind: ... })`; mother in `behind`:
  `mom("window_look", "FH", { x: 300, y: 2079, u: 11 })` (FABLE 21: x 300, 3/4 back, head top level with the window top
  y 275: ground y = 275 + 164 * 11; CHECK the head top at 275 +- 15 and shift y by the error); the cradle = the default CS
  cradle in r.front (box [0, 1330, 660, 1920]).
LOOKS: she looks out at the rath (her real baby is there), head tilted toward the lights.
ACTING: window_look; hands.R = { px: [430, 1100] (on the sill at.sillY), pose "palm" } (FABLE 12: palm flat ON the sill);
  head tilt 0 -> 6 over u 1.5-2.1; at u 3.0-3.3 ("real baby") hands.R pose "palm" -> "grip" (fingers curl on the sill edge),
  pitch +4 (she leans in); breath (t).
PROPS: none held. Contacts: R palm on the sill y 1100; feet below the page.
CAMERA: {1.00, 540, 960} -> {1.15, 600, 835} over u 0-4.05 (lin).
LIGHT/LOOK: FH (view default).
SOUND: cg-m06 bodhran pulse starts at T 36.74; `winter-wind` 0.05.
CAP: {x 700, y 400, width 620} (clear of her head on the left; the right 60 % of the window stays readable below it);
  phrases "And out there,|on the fairy hill...|was her real baby."
REF: FABLE-CHECK 21; combined-sheets `s14`; ref/changeling-2-frame0.jpg (frost).
NOT: her head never covers the rath or a light (right 60 % of the window clear); no faces at the window.
CHECK: the rath + all 6 lights visible on every frame; caption box >= 30 px right of her head box.
```

```
SHOT 15  40.79-43.53 s   (L12 at 40.94: "The dog would not go near the cradle.")
STORY: the dog is afraid of the cradle.
THREAT SIGN: n/a; the cradle's dark hood mouth.
BEFORE NEXT BEAT: the push ends on the cradle hood with the moon patch on it (u 2.2-2.74).
WHERE: view dogCorner (FH); dog `CP.dog({ x: 890, y: at.dog.y 1620, k: at.dog.k 9, flip: -1, pose: "cower", light: "moon",
  t: T })` (FABLE 21: x 780-1000, rump at the wall-dresser joint, facing the cradle at screen left); the cradle by the view at
  at.cradle {230, 1450, 8.4} (hood {230, 744}); FABLE 21's moon patch on the hood is a sets fix (view).
LOOKS: the dog stares at the cradle (eye white on the cradle side, FABLE 11).
ACTING: cower with tremble from t; at u 1.5 the ears pin flatter and the body presses 4 px lower (y + 4 over 0.2 s).
PROPS: none. Contacts: the dog's 4 feet + belly on the floor y 1620, rump at the wall.
CAMERA: {1.00, 540, 960} hold to u 0.6, then -> {1.20, 450, 930} over 0.6-2.74 (E): from the dog to the hood.
LIGHT/LOOK: FH.
SOUND: `cg-dog-growl` (NEW) 0.4 from u 0.3 to 2.6; cg-m06.
CAP: {x 540, y 420, width 900}; phrases "The dog|would not go near|the cradle."
REF: FABLE-CHECK 11 + 21; combined-sheets `s15`.
NOT: the changeling is not shown (only the dark hood); no growl pose (cower).
CHECK: the dog reads as a collie at 360x640; caption clear of the hood top (page 744).
```

```
SHOT 16  43.53-46.50 s   (L13 at 43.68: "Then one night she heard music in the kitchen.")
STORY: one night she hears music from the kitchen and sits up.
THREAT SIGN: n/a; the moonlit door crack.
BEFORE NEXT BEAT: she sits up, head turned to the door crack, 0.5 s (u 2.4-2.97).
WHERE: view bedroom (MK); mother in bed: `seated("bed_sit_up", "MK", { x: 230, y: at.bed.y 800, u: 6.0 })` (D2: u 6.0, the
  painting's scale; y = the quilt top), legs under the quilt (CHECK on the still: no legs drawn over the quilt).
LOOKS: u 0-1.9 asleep (eyes shut); u 1.9 eyes open; u 2.1-2.6 she looks screen right at the door crack (the music).
ACTING: M8 fallback: bed_sit_up with po.pitch -75 (lying) until u 1.5, then pitch -75 -> -8 over 1.5-2.2 (E) ("music" at
  1.91); expr open 0 -> 1 over 1.9-2.0; head yaw 0 -> 40 over 2.1-2.6; breath (t).
PROPS: none held. Contacts: pelvis on the quilt top y 800 (the seated helper's pelvis), both hands on the quilt
  (hands.L/R pose "palm" at the quilt line y 800 +- 0, x = pelvis +- 60 px).
CAMERA: {1.00, 540, 960} -> {1.12, 482, 900} over u 0-2.97 (lin).
LIGHT/LOOK: MK.
SOUND: cg-m06 + the pipe tune faint through the wall from T 43.53 (muffled, low-pass).
CAP: {x 680, y 420, width 680} (her head is at x ~230); phrases "Then one night|she heard music|in the kitchen."
REF: DESIGN-SETS bedroom; ref/changeling-4-iron.jpg (her face).
NOT: no changeling here; no light change.
CHECK: her head box fully on the page at every frame; caption box >= 30 px right of it.
```

```
SHOT 17  46.50-48.00 s   (silent 1.5 s)
STORY: she creeps to the door crack and puts her eye to the gap.
THREAT SIGN: n/a; the music + tapping feet behind the door.
BEFORE NEXT BEAT: her eye at the crack, still, 0.4 s (u 1.1-1.5).
WHERE: view bedroom (MK); mother `mom("creep", "MK", { x: X, y: 1250, u: 4.6 })` (D2: u 4.6 = the painted door's scale), X =
  450 -> 610 over u 0-1.0 (E), pose yaw 82 (profile, faces screen right to the crack at x 694).
LOOKS: at the crack (the music is behind it).
ACTING: creep (crouched) all shot; the travel is the root X (u 0-1.0); u 1.0-1.5 pitch +6, head forward so her eye lands at
  (688, 760) +- 6 px (the crack line x 694).
PROPS: none. Contacts: hands.R = { px: [690, 820], pose "palm" } on the door edge from u 0.8; feet on the floor y 1250.
CAMERA: {1.00, 540, 960} -> {1.35, 650, 800} over u 0-1.5 (E).
LIGHT/LOOK: MK; the moon line of the crack lights her eye side.
SOUND: cg-m07 pipe tune louder (from T 46.50) + `put-down` taps 0.2 every 0.2 s (feet on the table, through the wall).
CAP: none.
REF: STORY 17.
NOT: she does not open the door.
CHECK: eye within 8 px of the crack line at u 1.2; R palm on the door edge (handcheck).
```

```
SHOT 18  48.00-52.70 s   (L14 at 48.20: "Her baby stood on the table, playing the pipes... and dancing.")
STORY: SIGNATURE: through the crack, the baby stands on the table in moonlight, playing tiny pipes and dancing a jig.
THREAT SIGN: n/a; the changeling dancing.
BEFORE NEXT BEAT: the jig at full with the grin, 1 s (u 3.7-4.7).
WHERE: view kitchenSlit (MK; door slit x 467-995, leaves on top); the changeling in `people`: `CC.changeling({ x: at.table.x
  + 20 = 754.5, y: at.table.y - 630 * 0.92 = 880, k: 0.92, pose: "stand", face: "grin", pipes: true, light: "moon", t: T,
  ...CC.jig(u) })` (combined `heroJig`; FABLE 14 changes the gown, not the placement).
LOOKS: it looks out at nobody (eyes half shut in the music), grinning.
ACTING: CC.jig(u) 12-frame loop all shot (local u); bagScale from jig.
PROPS: the pipes (bag under its left elbow), the crock + tipped jug on the table (view default). Contacts: the support foot of
  each jig key on the table top (at.tableTop y 1460) every frame.
CAMERA: {1.00, 540, 960} -> {1.15, 610, 1000} over u 0-4.7 (lin).
LIGHT/LOOK: MK.
SOUND: cg-m07 full jig (uilleann pipes + bodhran) from T 48.00; `put-down` 0.35 on every heel beat of CC.jig (frames 0 and 6 of
  the 12-frame loop, i.e. every 0.2 s from T 48.00).
CAP: {x 540, y 400, width 900}; phrases "Her baby|stood on the table,|playing the pipes...|and dancing."
REF: ref/changeling-3-jig.jpg; combined-sheets `heroJig`; FABLE-CHECK 14.
NOT: no mother in frame (this is her view); no bonnet off.
CHECK: support foot on the table every frame (footlog); caption clear of the bonnet top.
```

```
SHOT 19a  52.70-54.35 s   19b  54.35-55.88 s   (L15 at 52.80: "It saw her. And went limp in a blink."; cut at u 1.65 = in the
          wav pause "her | and" 0.70-1.60: the cut lands at wav 1.55)
STORY: it sees her; next frame it lies limp in the cradle, eyes shut.
THREAT SIGN: n/a; its stare into the lens.
BEFORE NEXT BEAT: 19b: limp, one arm swinging to a stop (u 0.6-1.53 of 19b).
WHERE: 19a kitchenSlit as 18 (same placement). 19b view cradleNight (light MK, opts.fire 0.4, thread true): the changeling
  `CC.changeling({ x: 540, y: 1100, k: 1.5, pose: "limp", face: "sleep", light: "moon", t: T, ...CC.limpBlink(u + 0.27) })`
  in cradleIn, clipY("cl19", 1730).
LOOKS: 19a: u 0.2 its head snaps to the door (= the lens): it sees her.
ACTING: 19a: CC.jig(4.7 + u) (the loop continues from 18) until u 0.2, then frozen on that key; face "stare", headTurn -> 0 in 2 frames (CC.limpBlink(u - 0.2)
  snap + hold); 19b: limpBlink's limp phase (one arm hanging and swinging, damped), face "sleep". M3 drone tip: see MISSING.
PROPS: 19a pipes true; 19b pipes false (+ M3 droneTip when it lands). The scissors hang over the cradle (cold).
CAMERA: 19a {1.15, 610, 1000} hold; 19b {1.30, 540, 1150} -> {1.40, 540, 1150} (lin).
LIGHT/LOOK: 19a MK; 19b MK.
SOUND: cg-m07 CUTS DEAD at T 52.90 (u 0.2, with the head snap); then only `campfire-crackle` 0.04.
CAP: 19a {x 540, y 400, width 900}; 19b {x 540, y 420, width 900}; phrases "It saw her.|And went limp|in a blink."
REF: STORY 19; ref/changeling-1-sheet.jpg.
NOT: no in-between of it climbing into the cradle (it is a cut).
CHECK: 19a frame u 0.2-0.27: head snap in exactly 2 frames; 19b: arm swing decays to still by u 1.5.
```

```
SHOT 20  55.88-59.56 s   (L16 at 56.08: "The wise woman said: you can't be sure. Make it talk.")
STORY: hope: the wise woman at the half door says make it talk; the cradle stays in frame behind the mother.
THREAT SIGN: n/a; the cradle hood, lower left.
BEFORE NEXT BEAT: the wise woman's look down at the cradle on "Make it talk", 0.5 s (u 2.8-3.68).
WHERE: view halfDoor (WW) via `outView(CSO.halfDoor, {}, { behind, people, opts: { cradle: (box) => CS.prop("cradle", 210,
  1900, 8.5, {}, T) } })` (combined `s20`). behind: `wise("lean_halfdoor", "WW", { x: 420, y: at.edgeY 972 + CP.LEAN_DOOR_Y
  * 8.5 = 1805, u: 8.5 })`; people: `mom("stand", "WW", { x: 820, y: 1900, u: 8.5, yaw: -90 })` (FABLE 21: profile toward
  the wise woman, not covering her shoulder).
LOOKS: mother -> the wise woman all shot (listening); wise woman -> the mother u 0-2.8, then down-left to the cradle u 2.8-3.68
  (the "it" she means).
ACTING: wise: lean_halfdoor (FABLE 12: two forearms folded on the edge, mitten hands); expr talk 0.6 (mouth from t) over
  u 1.54-2.39 and 2.79-3.38 (she mouths her words under the narrator); head yaw -30 + nod 15 over u 2.8-3.1. Mother: stand,
  hands.R = { at: [-4, 128, 14], pose "palm" } (hand at her chest, FABLE 21); expr brow 0.5; head nod 8 over u 2.8-3.1.
PROPS: the cradle (CS.prop, thread true by default: the scissors hang, cold). Contacts: wise woman's forearms on the edge
  y 972 (CP.doorEdgeY); mother's feet on y 1900; her palm on her chest.
CAMERA: {1.00, 540, 960} -> {1.10, 560, 900} over u 0-3.68 (lin).
LIGHT/LOOK: WW.
SOUND: cg-m08 fiddle, hopeful; `bs-day` 0.05 (outside, day).
CAP: {x 540, y 320, width 900}; phrases "The wise woman said:|you can't be sure.|Make it talk."
REF: FABLE-CHECK 12 + 21; combined-sheets `s20`.
NOT: no changeling face (the cradle hood only); the mother's hand never crosses the wise woman's shoulder.
CHECK: caption block >= 30 px above both head boxes (both start ~ page y 460-520).
```

```
SHOT 21a  59.56-61.97 s   21b  61.97-63.82 s   (L17 at 59.71: "Boil water in eggshells. A changeling can't hold its tongue.";
          cut at u 2.41 = the word "A")
STORY: her test: boil water in eggshells; a changeling cannot keep quiet at that.
THREAT SIGN: n/a; the cradle, lower left in 21b.
BEFORE NEXT BEAT: 21b: her clouded eye looking at the cradle on "tongue" (u 1.3-1.85 of 21b).
WHERE: view halfDoor (WW), cradle callback as 20; the wise woman `wise("tap_egg", "WW", { x: 420, y: 1805, u: 8.5 })`
  in `behind` (as 20: she is outside, behind the closed lower leaf; her hand and the egg are above its edge y 972). The egg
  (M5; fallback two eggshell halves) in `people`: bottom centre (470, 972), lying on the rail. The mother is out of frame.
LOOKS: 21a she looks at the egg (the plan); 21b she looks down-left at the cradle (the changeling) from u 0.3 of 21b.
ACTING: tap_egg; hands.R = { px: [470, 935 - lift], pose: "point", crook: 1 } with lift = 25 px except during a tap
  (4 frames down to lift 0, 4 frames up) starting at shot u 0.15, 1.05, 2.53, 3.71 ("Boil", "eggshells", "changeling",
  "tongue"); 21b: head yaw -30 + nod 18 over 21b u 0.3-0.7 (looks at the cradle).
PROPS: the egg (M5) on the rail top y 972; the crooked index touches the egg top (935) on each tap. Cradle as 20.
CAMERA: 21a {1.80, 470, 1060} -> {1.85, 470, 1050} (lin); 21b {1.35, 420, 760} -> {1.42, 420, 740} (lin).
LIGHT/LOOK: WW.
SOUND: cg-m08; `put-down` 0.2 on each tap frame (the knuckle on the shell).
CAP: 21a {x 540, y 440, width 900}; 21b {x 540, y 330, width 900}; phrases "Boil water|in eggshells.|A changeling|can't hold its tongue."
REF: STORY 21; FABLE-CHECK 12 (wise woman hands + face lines).
NOT: no lettering on the egg; the egg never breaks here.
CHECK: 21a: caption block >= 30 px below her chin (her face box enters the top of frame); fingertip on the egg on each tap frame.
```

```
SHOT 22a  63.82-65.94 s   22b  65.94-67.52 s   22c  67.52-68.25 s   (L18 at 63.97: "She set twelve eggshells on the
          fire... and the open scissors in the coals."; cuts at u 2.12 = the pause "fire | and" 1.97-2.52, and u 3.70 =
          end of "coals" in the wav)
STORY: she sets twelve eggshells over the fire and lays the open scissors in the coals; behind her the cradle creaks.
THREAT SIGN: n/a; the cradle (22c).
BEFORE NEXT BEAT: 22c: the cradle's creak, the shells steaming in front (0.7 s).
WHERE: 22a + 22b view hearthIron (IR, threat 0.6, opts.shells false, opts.candle 0.3, opts.cradle false); mother u 6.6
  (FABLE 19 scale for this view). 22a: `mom("crack_egg", "IR", { x: 760, y: 1452, u: 6.6 })` (yaw 16). 22b:
  `mom("lay_in_coals", "IR", { x: 820, y: 1452, u: 6.6, yaw: -80 })` (kneels, faces the hearth on screen left).
  22c view hearthCradle (IR, threat 0.7, candle 0.3, thread false): the cradle at at.cradle {640, 1408, 11.5}; the changeling
  hidden (lying low: `CC.changeling({ x: 640, y: 1408 - 40 * 11.5 = 948, k: 1.20, pose: "lie", face: "sleep", headTurn: -0.8 })`,
  clipY 1247: only the frill shows).
LOOKS: 22a at the egg, then at the ledge as she places the shells; 22b at the coals; 22c none (the creature is hidden).
ACTING: 22a: crack_egg; the egg (M5) in both hands at the pose's bowl height (page y ~832); u 0.3-0.45 crack (hands apart
  0 -> 6 u), u 0.45-1.0 the two halves part; u 1.0-1.6 hands.R px -> at.griddle (666, 473) and back (places half 1);
  u 1.6-2.0 hands.L px -> (700, 473) and back (half 2). 22b: lay_in_coals o.k 0 -> 1 over u 0-1.2; hands.R px -> C0 (M10)
  over 0.6-1.2; release at u 1.58 ("coals"). 22c: opts.rock 0 -> 3 -> 0 (one swing, sin over u 0-0.6) (M6 fallback).
PROPS: eggshells on the ledge: `CS.prop("eggshells", 666, 473, 9.5, { count: n }, T)` in `over`, n = 10 (u < 1.6), 11
  (1.6-2.0), 12 (from 2.0; 12 in 22b/22c). Scissors: 22b u 0-1.58 `CP.held(..., { kind: "scissors", hand: "R", open: 39,
  rot: -90, hot: 0 })`; from u 1.58 the view's iron: opts.heat 22, opts.ironAt C0 (no CP.held); before 1.58 opts.heat is
  NOT set (no iron in the coals). Contacts: 22a both grips on the egg; 22b knees + feet on y 1452, R grip on the near ring
  until 1.58, the scissors lie ON the coal bed after.
CAMERA: 22a {1.15, 610, 900} -> {1.25, 640, 880} (lin); 22b {1.00, 540, 960} -> {1.12, 560, 980} (lin);
  22c {1.25, 640, 1100} hold.
LIGHT/LOOK: IR (hearth), heat 22 from 22b u 1.58.
SOUND: cg-m09 begins (ticking pulse); `clock-tick` 0.12 from T 63.82; `cg-egg-crack` (NEW) 0.5 at 22a u 0.35;
  `cg-bubble` (NEW) loop 0.2 from 22b u 0; `put-down` 0.15 at 22a u 1.6 and 2.0 (shell on the ledge); `sit` 0.4 at 22c u 0.1
  (the cradle's creak).
CAP: 22a {x 540, y 230, width 900} (her head top is at screen ~350); 22b {x 540, y 420, width 900}; 22c {x 540, y 420,
  width 900}; phrases "She set|twelve eggshells|on the fire...|and the open scissors|in the coals."
REF: ref/changeling-4-iron.jpg; DESIGN-SETS hearth; FABLE-CHECK 4 (coals).
NOT: her hand never in the coals (the grip releases above the bed at C0); the scissors open (38-39 deg), never closed.
CHECK: 22b release frame: scissors on the coal bed, no float; 12 shells visible by the end of 22a.
```

```
SHOT 23  68.25-70.91 s   (L19 at 68.85: "The baby sat up.")
STORY: I8: the baby sits up in the cradle, slowly, staring at the steaming shells; the candle has burned down by half.
THREAT SIGN: n/a; the changeling rising.
BEFORE NEXT BEAT: it sits fully up staring at the shells, 0.5 s (u 2.0-2.66).
WHERE: view hearthCradle (IR, threat 0.7, candle 0.5, thread false); the changeling `CC.changeling({ x: 640, y: Y, k: 1.20,
  pose: "sit_up", face: "stare", eyeLook: [0.3, 0.7], light: "fire", t: T })` in cradleIn, clipY("cl23", 1247), Y = 1060 ->
  695 (= c.y - 62 * c.k) over u 0.3-2.0 (E): it rises from behind the rim (bonnet top first).
LOOKS: at the shells in the front (the test it cannot resist).
ACTING: the rise; idle life (t); no blink.
PROPS: 12 shells on the griddle in front (view, k 24, steaming); the candle (burn 0.5). Contacts: its body inside the bowl
  (clip at the rim).
CAMERA: {1.00, 540, 960} -> {1.15, 600, 860} over u 0-2.66 (E).
LIGHT/LOOK: IR.
SOUND: cg-m09 near silence; `cg-bubble` 0.25; `clock-tick` 0.12.
CAP: {x 540, y 330, width 900}; phrase "The baby sat up."
REF: STORY I8; DESIGN-SETS hearthCradle.
NOT: no mother in frame; no grin yet (stare).
CHECK: caption block >= 30 px above the bonnet top at the end (screen ~517).
```

```
SHOT 24a  70.91-73.89 s   24b  73.89-76.32 s   (L20, the CHANGELING, at 71.06: "Fifteen hundred years I've been in this
          world... and I never saw a brewery of eggshells!"; cut at u 2.98 = the end of "and" (wav 2.83))
STORY: it talks: Croker's line, in an old man's voice, laughing: it is the changeling.
THREAT SIGN: n/a; its face, close.
BEFORE NEXT BEAT: 24b: the cackle with the head tipped back, 0.5 s after the last word (u 4.91-5.41).
WHERE: view cradleNight (light IR, threat 0.7, opts.fire 0.15, thread false, fingers 0); the changeling `CC.changeling({
  x: 540, y: 935, k: 1.5, pose: "sit_up", light: "fire", t: T, ...CC.cackle(u) })`, clipY("cl24", 1730).
LOOKS: 24a at the mother (off screen left) eyeLook [-0.5, 0]; 24b straight into the lens [0, 0] (sly, to us).
ACTING: M2 fallback: face "cackle" while a word sounds (from each L20 word start to start + 0.6 x its length, word times
  from L20.words.json + 0.15), face "grin" otherwise; CC.cackle(u) all shot (head tips back, shoulders shake), at full
  after "eggshells" (u 4.91-5.41).
PROPS: none (the scissors are in the coals). Contacts: body in the bowl (clip at the rim y 1730).
CAMERA: 24a {1.50, 540, 935} -> {1.60, 540, 925} (lin); 24b {2.00, 540, 935} -> {2.10, 540, 930} (lin).
LIGHT/LOOK: IR (warm from the left, the coals).
SOUND: L20 (voice C); `cg-cackle` (NEW) 0.5 at u 4.91; cg-m09 pipes squeal at u 4.91 (T 75.82).
CAP: 24a {x 540, y 330, width 900}; 24b {x 540, y 300, width 900}; phrases "Fifteen hundred years|I've been in this world...|and I never saw|a brewery of eggshells!"
REF: ref/changeling-1-sheet.jpg (faces); Croker 1825.
NOT: no jaw face (that is 26); no teeth showing wider than the cackle mouth.
CHECK: face moving in every 0.5 s window (strip); caption block >= 30 px above the bonnet top (screen 487-615).
```

---------------------------------------------------------------------------------------------------------------------
# PART 3: shots 25-35 (76.32-109.84 at 1x; posted 70.67-101.70)

```
SHOT 25  76.32-80.40 s   (L21 at 76.52: "Now she knew. And it knew she knew.")
STORY: mother and changeling lock eyes: she knows, and it knows she knows.
THREAT SIGN: n/a; the changeling sitting up, staring at her.
BEFORE NEXT BEAT: its slow grin back at her, 0.8 s (u 2.5-4.08).
WHERE: view hearthCradle (IR, threat 0.7, candle 0.6, thread false); over her shoulder: mother `mom("stand", "IR", { x: 150,
  y: 2500, u: 12.5, yaw: 135 })` (3/4 back, head + shoulders lower left, ground below the page); the changeling
  `CC.changeling({ x: 640, y: 695, k: 1.20, pose: "sit_up", face: "stare", eyeLook: [-0.7, -0.1], light: "fire", t: T })` in
  cradleIn, clipY("cl25", 1247).
LOOKS: she looks at it (head yaw toward the cradle, the back of her head to us); it looks at her (eyeLook to screen left-up).
ACTING: mother: breath in, shoulders rise 4 px over u 0.5-1.0 (pitch -2), still after; changeling: headRot 0 -> 8 over u
  1.71-2.2 ("And it knew"), face "stare" -> "grin" at u 2.5.
PROPS: 12 shells steaming in front (view); the candle 0.6. Contacts: none touching.
CAMERA: {1.00, 540, 960} -> {1.20, 520, 860} over u 0-4.08 (E): push in on both.
LIGHT/LOOK: IR.
SOUND: cg-m10 one held chord from T 76.32; `cg-bubble` 0.15; `clock-tick` 0.12 to T 80.40, then stops.
CAP: {x 540, y 300, width 900}; phrases "Now she knew.|And it knew|she knew."
REF: STORY 25.
NOT: no jaw yet; the mother's face is not shown (back 3/4).
CHECK: caption block >= 30 px above her head top (screen ~468) and its bonnet top.
```

```
SHOT 26  80.40-83.30 s   (L22 at 80.50: "Its mouth opened wider than a baby's ever could.")
STORY: I9 DANGER: its jaw opens far too wide, small grey teeth, and it leaps out of the cradle at her.
THREAT SIGN: n/a; the jaw.
BEFORE NEXT BEAT: it is in the air leaving the cradle toward screen left (u 1.8-2.9).
WHERE: view hearthCradle (IR, threat 0.9, candle 0.6, thread false); the changeling `CC.changeling({ x: 640, y: 695, k: 1.20,
  pose: "sit_up", face: "jaw", flip: -1, light: "fire", t: T })` in cradleIn with clipY 1247 until u 1.77, then in `people`
  without clip (it leaves the bowl).
LOOKS: at her (off screen left), eyeLook toward screen left (flip -1 mirrors the model: use eyeLook [0.7, 0]; CHECK pupils
  point screen-left on the still).
ACTING: jaw 0 -> 1 over u 0.1-1.3 (E); u 1.6: `...CC.lunge(u - 1.6)` (its jaw already open; the arc 5-13 frames, hands
  first, fingers fan), pose "lunge_air" from u 1.77; the arc carries it to the left frame edge by u 2.3 (CHECK; if the lib's
  dx is shorter, scale dx x (needed / given)).
PROPS: shells + candle (view). Nothing touches it; the mother is out of frame.
CAMERA: {1.20, 630, 800} -> {1.35, 640, 780} over u 0-1.6 (E), hold; jolt cy + 12 for 4 frames at u 1.77.
LIGHT/LOOK: IR, threat 0.9.
SOUND: `cg-shriek` (NEW; stand-in `tk-shriek` 0.6) at u 1.75 (T 82.15) + cg-m10 BRASS hit at the same frame.
CAP: LOW {x 540, y 1650, width 900}; phrases "Its mouth opened|wider than|a baby's ever could."
REF: ref/changeling-1-sheet.jpg (face 4 = jaw); FABLE-CHECK 15.
NOT: no gore, no red in the mouth beyond Sol's colours; no contact with the mother in this shot.
CHECK: 12 fps strip 1.6-2.3: jaw open before the leap; caption box clear of its face box on every frame.
```

```
SHOT 27  83.30-87.18 s   (L23 at 83.40: "She wrapped her apron round her hand... and grabbed the scissors from the coals.")
STORY: knocked back onto the hob, she wraps her apron round her hand and pulls the red-hot scissors out of the coals.
THREAT SIGN: n/a; the crawling changeling, jaw open, coming at her.
BEFORE NEXT BEAT: the red-hot scissors out of the coals, pointed at it, 0.6 s (u 3.0-3.88).
WHERE: view hearthIron (IR, threat 0.95, candle 0.9, heat 28); mother pose "fallen_back" (= FABLE 9 "seated on the hob";
  use the revised pose, or `seat_hob` if the people round renames it), "IR", u 6.6, placed so Jp.pelvis = (880, 1180)
  (probe the joints, shift x and y; FABLE 19: head box x 802-986, y 625-832, feet y 1452 at x 500-640); the changeling
  `CC.changeling({ x: X, y: 1166, k: 0.69, flip: -1, pose: "crawl", face: "jaw", jaw: 0.8, light: "iron", ironSide: 1, t: T,
  ...CC.crawl(u) })` in `people`, X = 150 -> 245 over u 0-0.9 (in the crawl bursts) (FABLE 19: bonnet box x 113-377,
  y 1040-1406, hands on the floor y 1450-1590).
LOOKS: she looks down at the changeling (FABLE 9: head turned and tipped down to it), then at the coals u 1.8-2.45, then back
  at it; it looks at her (pupils screen right-up; CHECK on the still).
ACTING: u 0-0.3 she lands: root Y +4 u -> 0, pitch -10 -> the pose's own (E); u 0.5-1.0 hands.R -> her apron at the lap
  (pose "grip"), u 1.3 wrap: 1 (FABLE 9: one fold, <= 1.3 hand widths); u 1.8-2.2 hands.R px -> C0 (M10) (the scissors' near
  ring); grip at u 2.2-2.45 ("grabbed"); u 2.45-3.0 the pull: hands.R px C0 -> the held point where the pivot = (520, 965),
  tips left-down at it (FABLE 19). Free L hand palm down on the hob edge by her hip (FABLE 9) all shot; mouth a small "o"
  (expr part 0.4) from u 2.45.
PROPS: the scissors (iron ladder step 28): lying open at C0 until u 2.45 (opts.ironAt C0), then opts.ironAt = Jp.gripR each
  frame (the view draws the hot iron at the grip; no CP.held). Contacts: pelvis on the hob, both feet on the floor y 1452,
  L palm on the hob edge, R (apron-wrapped) grip on the near ring from u 2.2; the crawler's hands on the floor y 1450-1590.
CAMERA: {1.00, 540, 960} -> {1.08, 560, 980} over u 0-3.88 (lin).
LIGHT/LOOK: IR, threat 0.95.
SOUND: cg-m10 driving strings from T 83.30; `cg-iron-hiss` (NEW) 0.5 at u 2.45, then a 0.2 loop; `cg-bubble` 0.1.
CAP: LOW {x 540, y 1720, width 900} (nothing but floor below 1600, FABLE 19); phrases "She wrapped her apron|round her hand...|and grabbed the scissors|from the coals."
REF: ref/changeling-4-iron.jpg; combined-sheets `heroIron` with FABLE 9 + 19.
NOT: no bare hand on the iron (the apron wrap is on before the grab); the iron never touches the changeling (>= 100 px).
CHECK: grab frame: ring inside the wrapped hand (handcheck); iron-to-changeling min distance logged >= 100 px every frame.
```

```
SHOT 28a  87.18-88.93 s   28b  88.93-91.02 s   (L24 at 87.33: "Cold iron keeps them out. Red-hot iron drives them out.";
          cut at u 1.75 = in the wav pause "out. | Red" 1.13-1.65)
STORY: the red iron lights her face; the changeling stops mid-crawl and cowers.
THREAT SIGN: n/a; the changeling, the jaw.
BEFORE NEXT BEAT: 28b: it cowers back trembling, 0.8 s (u 2.9-3.84 of the shot).
WHERE: view hearthIron (IR, threat 0.95, candle 0.9), placements as 27's end: mother on the hob (pelvis (880, 1180), u 6.6),
  the scissors held (ironAt = Jp.gripR, pivot ~ (520, 965)); the changeling at x 245, y 1166, k 0.69, flip -1.
LOOKS: she glares down at it; it looks at the iron (pupils toward the glow, screen right-up).
ACTING: 28a: expr brow -0.6, part 0.4, open 1 -> 0.7 over u 0.8-1.1 ("out."); hand tremble: hands.R px + (2 sin(T 53),
  2 cos(T 41)) px. 28b: the crawl freezes on its last key at u 1.75; from u 1.85 pose "cower", face "cower"; recoil X 245 -> 205,
  y 1166 -> 1180 over u 1.85-2.15 (E); tremble +-2 px at 12 Hz.
PROPS: iron step 30 in 28a, 31 from u 1.75 ("Red-hot"); its glow lights her face (CP light IR red cheek + chin patch).
  Contacts: as 27 (seated, L palm on the hob edge, R grip).
CAMERA: 28a {1.90, 700, 820} -> {2.00, 690, 820} (lin); 28b {1.00, 540, 960} -> {1.06, 540, 980} (lin).
LIGHT/LOOK: IR, threat 0.95.
SOUND: `cg-iron-hiss` loop 0.25; cg-m10 strings rise from T 87.18.
CAP: LOW; 28a {x 540, y 1650, width 900}; 28b {x 540, y 1720, width 900}; phrases "Cold iron|keeps them out.|Red-hot iron|drives them out."
REF: ref/changeling-4-iron.jpg; FABLE-CHECK 9, 16, 19.
NOT: the iron does not move toward it in this shot; no contact.
CHECK: 28a: her face box fully in frame (screen x ~740-1080), the iron glow visible lower left; 28b iron-to-changeling >= 100 px.
```

```
SHOT 29a  91.02-92.07 s   29b  92.07-93.77 s   (L25 at 91.12: "It shrieked... and went up the chimney like smoke.";
          cut at u 1.05 = the end of "and" (wav 0.95))
STORY: she lunges with the iron; it shrieks, turns to grey smoke and pours up the chimney.
THREAT SIGN: n/a; the smoke rope with the yellow eyes.
BEFORE NEXT BEAT: 29b: the yellow eyes at the head of the smoke reach the sky square at the top of the flue (u 1.4 of 29b).
WHERE: 29a view hearthIron (IR, threat 0.95, heat 33); mother mixPose(seated pose, "lunge", E over u 0-0.35), "IR", u 6.6,
  ground y 1452, x 880 -> 760 over u 0-0.35 (she rises and steps at it); the changeling at x 205, y 1180, k 0.69, flip -1,
  pose "cower", face "jaw", jaw 1 (the shriek) u 0.1-0.6, smoke 0 -> 0.8 over u 0.1-1.05 (stays < 0.85: the bonnet does not
  drop on screen), smokeTo = [(597 - 205) / 0.69 x -1, (700 - 1180) / 0.69] = [-568, -696] (the hearth mouth; flip -1
  mirrors x).
  29b view flue (IR .8); the rope: `CC.changeling({ x: 540, y: Y, k: 1.0, pose: "sit_up", smoke: 1, smokeTo: [(590 - 540) /
  1.0, (614 - Y) / 1.0], light: "fire", t: T })` with Y = 2100 -> 1500 over u 0-1.4 (E): the eyes travel up to the sky square
  at.w1 (590, 614).
LOOKS: she glares at it; its eyes stay on her until they leave (29a), then upward (29b).
ACTING: lunge (hold scissors hot): the iron held low-forward, pivot at (430, 1050), tips down-left; the smoke rope streams
  up-right to the hearth, ABOVE the iron (rope at x 430 ~ y 905: 145 px clear).
PROPS: the scissors step 33 (hottest) at the grip (ironAt = Jp.gripR). Contacts: lunge feet on y 1452; R grip.
CAMERA: 29a {1.00, 540, 960} -> {1.06, 520, 960} (lin); 29b {1.00, 540, 960} -> {1.10, 560, 900} (lin).
LIGHT/LOOK: 29a IR .95; 29b IR .8 (the flue's own).
SOUND: `cg-shriek` 0.7 at u 0.1, fading up the flue to 0 by u 2.4; cg-m10 release at T 93.20.
CAP: 29a {x 400, y 260, width 640} (her standing head top at page ~370); 29b {x 540, y 330, width 900};
  phrases "It shrieked...|and went up the chimney|like smoke."
REF: STORY 29; DESIGN-SETS flue.
NOT: the iron never touches the smoke or the body (>= 100 px, logged); no fire flare-up.
CHECK: 29b: eyes visible every frame from u 0.2 to 1.4; caption never over the eyes.
```

```
SHOT 30  93.77-96.24 s   (L26 at 94.07: "The cradle was empty.")
STORY: low beat: the cradle is empty, the bonnet left behind, still rocking; she stands with the scissors shaking.
THREAT SIGN: n/a; the empty bonnet.
BEFORE NEXT BEAT: the cradle rocking down to still, her shaking hand, 0.9 s after the line (u 1.57-2.47).
WHERE: view hearthCradle (light NF, threat 0.2); cradleIn = combined `s30` VERBATIM (CC sit_up, smoke 1, smokeTo
  [-3000, -3000]: only the bonnet stays, on the bedding; FABLE 21: full frill above the lowered rim, ties over it; see D1);
  mother `mom("stand_shaking", "NF", { x: 150, y: 1700, u: 9.5, yaw: 45 })` (FABLE 21: x 150, looking at the cradle).
LOOKS: she stares at the empty cradle (where her baby should be).
ACTING: stand_shaking o.tremble 1.2 (from t); hands.R px = (300, 798) (hip height; FABLE 21: <= x 420 and >= 150 px clear of
  the hood outline: CHECK, move x left until true); expr part 0 -> 0.5 + brow 0.9 over u 1.2-1.5 ("empty").
PROPS: the scissors in her R hand: `CP.held(..., { kind: "scissors", hand: "R", open: 39, rot: -150, hot: u < 1.5 ? 1 : 0 })`
  (M9). opts.rock = 4 * exp(-u / 1.5). Contacts: feet on y 1700; R grip on the ring.
CAMERA: {1.00, 540, 960} -> {1.10, 589, 1000} over u 0-2.47 (lin).
LIGHT/LOOK: NF, threat 0.2.
SOUND: cg-m11 music out; `campfire-crackle` 0.10 only.
CAP: {x 640, y 560, width 760}; phrase "The cradle was empty."
REF: combined-sheets `s30`; FABLE-CHECK 21.
NOT: no smoke left in the room; nothing in the cradle but the bonnet.
CHECK: scissors >= 150 px from the hood outline every frame; caption clear of her head (page y ~142-390).
```

```
SHOT 31  96.24-99.92 s   (L27 at 96.39: "Then, from the door... a cry.")
STORY: a thin cry outside; she throws the door open to the dawn.
THREAT SIGN: n/a; (the cry: is her baby out there?).
BEFORE NEXT BEAT: the door flung open, cold dawn light flooding in, 0.6 s (u 3.1-3.68).
WHERE: view halfDoor via `outView(CSO.halfDoor, {}, { people, opts: { threat: TH, lower: L (M7), cradle: (box) =>
  CS.prop("cradle", 210, 1900, 8.5, { thread: false }, T) } })`; mother in `people`: u 0-1.6 `mom("run", "DS", { x: X, y: Yg,
  u: 8.5, yaw: 140 })` (3/4 back, going to the door), X 900 -> 620 and Yg 1900 -> 1822 over u 0.6-1.6 (E), run o.k = (u * 1.4)
  % 1; from u 1.6 `mom("open_door", "DS", { x: 620, y: 1822, u: 8.5 })` (3/4 back, R hand on the handle at 104 u).
LOOKS: she looks at the door from u 0.2 (the cry came from there).
ACTING: u 0-0.6 she turns from the cradle side (yaw 60 -> 140, head first); walk-run 0.6-1.6; open_door from 1.6; the pull
  u 2.8-3.1: root X -20 px, pitch -8 (the pose's lean back); M7 L 0 -> 1 over u 2.8-3.1 (fallback: no leaf swing).
PROPS: the scissors are NOT in her hands (she laid them on the hob, off screen). Contacts: feet on the floor (run support
  foot each frame; then y 1822); R hand on the handle / leaf edge from u 1.6.
CAMERA: {1.00, 540, 960} -> {1.10, 540, 900} over u 0-3.68 (lin).
LIGHT/LOOK: halfDoor read at TH = -0.5 until u 2.8, then -0.5 -> -0.8 (DS) over 2.8-3.3: the dawn floods in.
SOUND: `cg-cry-far` (NEW) 0.12 at u 0.0 (faint, short) and 0.35 at u 3.0 ("a cry", closer); `wood-door-creak` 0.5 at u 2.8;
  cg-m11 one high fiddle note from T 97.0.
CAP: {x 540, y 300, width 900} (her head top page ~428); phrases "Then,|from the door...|a cry."
REF: CSO halfDoor; STORY 31.
NOT: no baby visible yet; the light change only on the open.
CHECK: her head box clear of the caption by >= 30 px; feet never slide.
```

```
SHOT 32  99.92-102.85 s   (L31 at 100.82: "Her real baby.")
STORY: I10 TOUCHING: her real baby lies on the frosty step, its tiny hand reaching up; her hand meets it.
THREAT SIGN: n/a.
BEFORE NEXT BEAT: the two hands touching, 2.0 s held with life (u 0.9-2.93).
WHERE: view doorstep (DS) via `outView(CSO.doorstep, {}, { people })` (combined `heroStep` + FABLE 10): the baby
  `CP.baby({ x: 237, y: 1250, k: 3, rot: -90, wrap: "loose", reach: R, eyes: "open", look: [0.4, -0.8], bonnet: false,
  light: "dawn", t: T })`; the mother's hand `CP.handDown({ x: 512, y: Yh, k: 9, from: [848, -40], light: "DS" })`.
LOOKS: the baby looks up at her hand (pupils top-right, FABLE 10); she is off frame (only her arm).
ACTING: Yh 760 -> 1085 over u 0-0.9 (E out): the hand comes down to the contact (512, 1085) (FABLE 10); R (reach) 0 -> 1 over
  u 0.3-0.9; contact from u 0.9: Yh + 3 * sin((u - 0.9) * 3) px (a soft squeeze), baby breath; doorstep life from t.
PROPS: none. Contacts: her fingertips on the baby's hand at (512, 1085) from u 0.9 (contact log); the baby on the step (swaddle
  on the flagstone, the folded blanket pillow under its head per FABLE 10).
CAMERA: {1.00, 540, 960} -> {1.10, 500, 1047} over u 0-2.93 (lin).
LIGHT/LOOK: DS (view).
SOUND: cg-m12 FIRST warm chord at u 0.9 (T 100.82), fiddle + orchestra; `vl-m-morning` 0.04.
CAP: {x 540, y 420, width 900}; phrase "Her real baby."
REF: ref/changeling-5-step.jpg; FABLE-CHECK 10.
NOT: not the changeling (no grey skin, no yellow eyes, no old face; the one auburn curl at the brow); no bonnet.
CHECK: contact frame u 0.9: fingertips meet within 6 px; caption clear of the baby's head box [83, 1100, 308, 300].
```

```
SHOT 33  102.85-104.35 s   (silent 1.5 s; no line)
STORY: she hangs the open scissors back over the cradle and ties the red thread twice.
THREAT SIGN: n/a.
BEFORE NEXT BEAT: the second knot pulled tight, the scissors hanging and turning (u 1.4-1.5); the hum starts on the cut.
WHERE: view morning (MO; the frame-0 room in the morning), opts.thread false; the real baby in the cradle
  `babyIn(at.cradle, { baby: { bonnet: false, light: "dawn" } })` (eyes closed); mother `mom("tie_thread", "MO", { x: 250,
  y: 1700, u: 9.5 })` (behind the cradle at its left, as 10b).
LOOKS: at the knot in her fingers.
ACTING: hands.L px = (508 - dx, 440), hands.R px = (508 + dx, 440), pose "pinch", dx = 30 + 25 * |sin(u * PI * 1.33)| (two
  pulls: knot 1 at u 0.75, knot 2 at u 1.4).
PROPS: in `over`: the thread `CS.prop("thread", 508, 400, 17.4, { len: 12, knot: u < 0.75 ? 0 : u < 1.4 ? 1 : 2 }, T)`; the
  two loose thread ends = a red line from Jp.gripL to Jp.gripR (4 px, `M.thread`); the scissors `CS.prop("scissors", 508,
  609, 17.4, { hang: true, open: 38, turn: 10 * sin(u * 2) }, T)` (cold). Contacts: both pinches on the thread ends.
CAMERA: {1.60, 520, 640} -> {1.70, 520, 620} over u 0-1.5 (lin).
LIGHT/LOOK: MO (view default).
SOUND: cg-m12 warm, settling; no sfx.
CAP: none.
REF: STORY 33.
NOT: no line, no caption; her hands never touch the baby.
CHECK: the thread ends between her pinches on every frame (no float).
```

```
SHOT 34  104.35-107.25 s   (L29 at 104.65, words "But some nights her baby hums a tune." = wav 0-2.12; cut at u 2.90 = wav
         2.60, in the pause "tune. | Nobody" 2.12-2.75)
STORY: I11: some nights her baby hums a tune, its little fingers tapping.
THREAT SIGN: n/a; the open scissors above.
BEFORE NEXT BEAT: the fingers tapping and the hum, 0.6 s after "tune" (u 2.4-2.9).
WHERE: view cradleNight (NF, thread true, turn 15 * sin(T * 0.8), fingers 0); the real baby `babyIn(at.cradle, { baby: {
  bonnet: false, eyes: "closed", hum: 1, fingerTap: true, wrap: "loose" } })` (CP.fingerTap(t) drives the 3 lobes).
LOOKS: asleep.
ACTING: hum 1 from u 0 (on the cut); fingerTap; breath.
PROPS: the scissors hang open over the cradle (cold). Contacts: the tapping hand rests on the blanket at the chest.
CAMERA: {1.45, 508, 1030} -> {1.60, 508, 1060} over u 0-2.9 (lin).
LIGHT/LOOK: NF.
SOUND: cg-m13 the baby's hum = the pipe tune, from T 104.35.
CAP: {x 540, y 650, width 900} (between the blade tips above and the baby's head top below; CHECK both >= 30 px);
  phrases (L29) "But some nights|her baby hums a tune...|nobody ever taught it."
REF: STORY I11; ref/changeling-5-step.jpg (the baby).
NOT: never yellow eyes, never the old face; no fairy fingers.
CHECK: the tap reads at 360x640 (lobes lift >= 6 px on screen); the caption clears the blades and the head.
```

```
SHOT 35  107.25-109.84 s   (L29 continues: "nobody ever taught it." = wav 2.75-3.79 -> T 107.40-108.44)
STORY: the last twist: nobody ever taught it that tune; the open scissors turn slowly above.
THREAT SIGN: n/a; the scissors.
BEFORE NEXT BEAT: (end) the last pipe note, cut on it at 109.84.
WHERE: view cradleNight (NF, thread true, turn = 40 * u / 2.59 deg, slowly turning); the real baby as 34 (hum 1 until
  u 2.3, then hum 0; fingerTap false: the hand is out of frame).
LOOKS: asleep.
ACTING: hum mouth; breath; nothing else.
PROPS: the scissors (blade tips at screen ~406, rings above the frame). Contacts: as 34.
CAMERA: {2.20, 508, 1000} -> {2.30, 508, 1010} over u 0-2.59 (lin).
LIGHT/LOOK: NF.
SOUND: cg-m13 hum to u 2.3; one pipe note u 2.0-2.59; the cut on its end (T 109.84). Nothing after.
CAP: {x 540, y 580, width 900}; phrase "nobody ever taught it." (the last phrase of L29).
REF: STORY 35.
NOT: no end card, no text, no freeze; no hold past the note.
CHECK: face box (head top screen ~837) and blade tips (~406) both >= 30 px from the caption block.
```

## Framing count and totals
P1 16 framings (1a 1b 2 3a 3b 4 5 6 7 8 9 10a 10b 11a 11b 12) 36.74 s; P2 16 (14 15 16 17 18 19a 19b 20 21a 21b 22a 22b
22c 23 24a 24b) 39.58 s; P3 13 (25 26 27 28a 28b 29a 29b 30 31 32 33 34 35) 33.52 s. 45 framings.
**Total 109.84 s at 1x = 101.70 s posted (1.08x).** Longest single framing: 18 (4.70 s, the jig loop moves every frame).
