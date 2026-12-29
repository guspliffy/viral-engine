# Building paper: folklore channel (v9, 29 Dec 2026)

The one paper a folklore video is built from, with the run card of its thread (`docs/rules/cards/README.md`). It
replaces every older rule line for folklore (the old texts are in `docs/archive/`, never read for a video).

**How it changes:** only at the review after every 3 folklore videos (`docs/rules/workflow.md` "The review"), with
Jonny's OK and a new version number (v2, v3). Nothing is added between reviews; a video finishes on the version it
started with. A finding that would also help crime (limbs, props, cuts, light, cost) goes on the shared list
`/mnt/project-files/rules-draft/SHARED-FINDINGS.md` for the crime review; a look never crosses channels.

## 1. What we make

- One folklore legend as a short scary story, 90-120 s at posted speed, only if every beat is interesting: never
  padding; a retention drop is a story problem, never "make it shorter".
- Audience EU + US (TikTok mostly DACH): the first 3 s must read without English.
- What works best (data 2 Dec): a person at home at night, the danger already inside (bed, door, stairs, mirror, a
  foot out of bed); far, outdoor and object tales do worse. Ideas: everyday moments people feel watched + their
  legend; friendly today, creepy back then.
- Show the threat's presence, never the violence; cartoon impacts only. Respect living beliefs: no mocking, no human
  "witch" as the villain; a creature never reads as a caricature of people.
- Other channels give lessons, never copies; a story another channel did is fine when it is famous on its own.
- Every choice step (topic, hook, anchor, ending, cover) shows Jonny 3-4 options, one starred.

## 2. Story (locked shot by shot before any build)

- Spine: a scene, the legend's name and its rule told by the story by ~6 s (a command, warning or consequence, never
  "there is one rule"), stakes, the twist hidden and teased, an ending that pays off the rule.
- One cause-and-effect chain "X, so Y, so Z" to the last frame: every cause shown on screen first, each beat one
  action a child could name, the motive said aloud, the hero acts.
- Curiosity chain: every answer opens a bigger question; a new hope or twist about every 10 s; every strange thing
  pays off or goes, and something hidden early returns in the last shot.
- Middle = a ladder: three or more attempts, offers or appearances, each worse than the last, counted in words or on
  screen; never a walk through events.
- Narration: one idea per sentence; the normal part first, the strange part at the end of the sentence; actions
  instead of states ("it was still scratching at 3 a.m.", not "it would not leave").
- The danger never leaves: backstory one line at most; the threat or its sign in every shot until 10 s and after the
  turn; at the climax it reaches the hero.
- Tension rhythm: 2-3 calm beats (1.5-3 s) right before big hits, never two calm beats in a row, every calm beat
  builds tension, no hold over 2.5 s.
- No false ending (Jonny, 28 Dec 2026): in the last 30 s nothing feels solved before the final picture. A hug, a laugh, a
  morning or a "she's gone" keeps the danger in the SAME shot, seen or heard; no black, no white-out, no closing line.
- Image ladder: 8-10 signature images (hooking or touching) with one moment worth sending; the strongest 2-3 in the
  first 10 s, one just before every point viewers could get bored. A title line a stranger can picture.
- The film stops on its last picture (Jonny, 29 Dec 2026: viewers left in the black last second of Pesta): no black shot,
  no fade to black, no empty tail. The last move or word is the end; the last sound rings out under that picture.
- Ending: fast, on the payoff, inside the same story, a bit unexpected; no turn to another time or place, no "you"
  moment, no epilogue. Someone who doesn't know the story can say what it means (`docs/templates/STRANGER-CHECK.md`).
- Lock: a fresh reviewer (not the writer) runs the swipe-risk pass on this section (`docs/templates/SWIPE-REVIEW.md`);
  Jonny locks the story; a logic fix after the lock goes to him as a question with a default.
  The reviewer also lists the 3-5 questions the opening makes a viewer ask and the second each is answered; seconds
  that answer none are cut or reworked.

## 3. Opening (first 10 s)

- Frame 0: the whole threat acting on a person (it reaches, takes, enters, stands over), never only a part of it (a
  hand, an eye in a gap, a palm on glass); one strong, slightly weird image, readable by 1 s, subject at least 1/4 of
  the frame height (480-520 px), moving from 0.3-0.8 s (travels 150 px+ in 1.8 s), never frozen.
- Line 1: a claim that flips what the viewer already believes about the creature or the home ("Fairies were never
  cute."), or its rule as a command on a power word; one detail the viewer can picture. By 10 s the viewer holds one
  concrete question that only the ending answers.
- First words: open on the threat and its name; by ~3 s the words name what the picture shows plus a command on a
  power word (Never, Not, Don't); no number in the first line, the command or claim before any question; no opening line explains
  the rule, show it working. The hook works cold (common knowledge, ideally aimed at "you"); nothing between the hook and
  the threat.
- The legend's sound: when the threat has one (bells, tik-tik, a scissors snip, a rhyme, a crackle), line 1 names or
  plays it, and the ending pays it off, never as a fixed formula such as "it comes back".
- No place, date or backstory before ~20 s unless it plays over the threat. The country may be the very first words
  when it is part of the rule sentence ("In Austria, if you hear bells at night, don't open the door."). This is allowed,
  never a template: every video gets its own hook, and no two videos in a row open the same way. A flashback lands on
  someone who wants something ("That night, a mother was so tired...") (`node tools/svg2d/hookcheck.mjs` on the script checks 0-10 s;
  read 10-20 s by hand). No lettering of ours burned in; no banner, no title card.

## 4. The look (locked; never mixed with crime)

The La Lechuza / Night Marchers / Erlking look (Jonny 3 Dec: "painterly ... designed by a human ... love to the
detail"). Reference sheets (project files): `videos/folklore-legend/ep02/ep02-lechuza-final-sheet.jpg`,
`videos/folklore-legend/night-marchers/final/night-marchers-final-sheet.jpg`, the Erlking final.

- Painterly by hand: 2-3 hand-cut tone patches inside every shape, seeded paper or brush grain, line weight that
  swells and thins, edges that wobble; never a flat vector block, straight tube or perfect circle; no glossy
  gradients, perfect symmetry or generic glow.
- Colour by the beat: one MOODS table (relief / calm / threat values), `mood(threat)` along the tension curve,
  `grade()` and vignette over the whole picture. Warm relief drains to cold threat.
  The room and the light turn cold, people and monster keep their own colours: `node tools/svg2d/moodcheck.mjs <look>` before the designers start.
- Painted light: warm windows and lamp pools with a soft falloff (`dressSet` melts the hard-edged `lightBlobs` discs of older sets), a big moon with
  halo. Night: mean luminance 22 %+ (25-40 % in the first 8 s), near-black at most 30 %; a dark threat on a pale
  patch with a 3-4 px rim; light follows its cause.
- Love in every frame: hand-placed pattern and story detail, at least 3 story props per set, every mark seeded; no
  frame is an empty dark field; no foreground grass layer; the whole frame sharp; animals real.
- Close and medium shots carry the film; a wide only to place the threat.
- Built from the folklore look code (`tools/svg2d/lib/legend.mjs`, `legend-mexico.mjs`, `legend-hawaii.mjs`, the
  Erlking lib), never from crime code (`oldcel`, kit skins, inks). A sheet that mixes the two looks is a FIX.
- Sol paints only the main scary creature (one sheet) and the 3-5 strongest images, each with a build prompt in
  svg2d terms; every Sol prompt carries the style-ref sheet `style-ref-lechuza-nm.png` (else Sol paints realistic).
  No Sol plates per shot, no tracing. Sol art never looks imported and never stands still.
- Look freeze: designed once before the board; after that only fixes of real breakage. A new look idea waits for the
  next video unless Jonny asks (the card then shows the extra $ and hours).

## 5. People, creatures, limbs

- People: the legend.mjs way (`limb`, `headPath`, `eye`), simple mitten hands (one silhouette, clear thumb, 3-4 short
  lobes, no knuckles, nails or finger lines; every figure, also puppets, monsters and close-ups, even when the painted
  sheet shows more: Jonny 1 + 22 Dec), heads on necks, real feet; face shading, hair strands, cloth folds.
- Limbs from the shared folklore limb module (plan step 2; until it lands, `legend.mjs` `limb`) only: knees never bend backwards, elbows below the shoulder when the hand
  is low, feet planted with a real foot shape, hips as wide as the waist. No video writes its own arm or leg code.
- The monster is real danger: in shadow, or from Sol's design; never code-only, never cute. Creature detail at the
  Lechuza owl's level (feather by feather, scale by scale), big in frame.
- Sizes on the phone (frame / 3): under 150 px is a blob, a line under 6 px is gone. Acting face 30 %+ of the width,
  acting hand 150 px, hero prop 220 px, key detail 70 px, lines 6-9 px; dead area at most 20 %, 60 px edge margin;
  nothing brighter than the subject. Adult head : height 1 : 6.4, child 1 : 5.
- Characters act in every shot (head, breath, hands, cloth, blinks, weight); a body move between poses comes from a
  move already proven on the character's motion sheet.
- Reuse sets, props, side people and light from earlier folklore videos when they fit the story; the creature and
  what the story needs new are designed new (Opus designs all of it).

- Stock cast (recipe A, Jonny 9 Dec 2026): every person is drawn in code from the stock cast in
  `tools/svg2d/lib/folklore/stock/` (child, woman, man, elder on folkFigure, Lechuza look). A video makes its people with
  `makeStock(kind, { owner, head, hair, face, garment, palette })` (new identity only, never a new body or redraw) and moves
  them only with the approved actions in `stock/ACTIONS.md`. A new action or slot joins the stock with its own proof board.
- Base v2 (11 Dec 2026): the story thread picks sets from the set bank at lock (`/mnt/project-files/videos/folklore-legend/base-v2/proof/set-bank.png`,
  `tools/svg2d/lib/folklore/sets/README.md`); a video builds a set only when the bank has none. Every board takes mouths from
  `folklore/talk.mjs`, light from `folklore/light.mjs` (pools on the floor under people, never a shape over a face), and moves people
  only with the stock actions plus turnTo / reachTo / holdProp / carry / walkTo / onSurface / stairs: a slice never sets a yaw jump, a
  hand spot or a body slide by hand. Every person is drawn through `live()` (`stock/life.mjs`, 21 Dec 2026: head leads, moves
  settle, cloth trails, listeners react); a monster's back, neck or tentacle bends through its `chain()`.
  Poses, running and two people together (hiding, kneeling, hugs, hand in hand) come from the pose library (`stock/ACTIONS.md`,
  21 Dec 2026): look there before a slice makes a pose of its own; running is runTo / runPast / runDeep, never A.run.
- Finish (21 Dec 2026, Jonny: more detail in characters, monsters and scenes): every new video makes its people with `fine: true`
  and gives them the shot's light (`fine: { light: { from, col, a } }`, `stock/fine.mjs`); every set goes through `dressSet(svg, look.M)`
  and `lightRoom()`, every person throws a `castShadow()`, air moves (`motes` / `embers` / `mist`), and the monster's hide comes from
  `dress()` (fur, scales, skin, wet, bark), all in `folklore/finish.mjs`. Order in a frame: the header of `finish.mjs`.

## 6. Sound, voice, captions

- Music from 0.0, one score per film levelled once: a recorded-sounding orchestra that fits the legend's country and the mood; never synth
  or hum; a cue per shot (build, hold, silence, sting, release), under the voice (~0.45), turning at the turn, first
  warm chord on the payoff. Library first: `node tools/sound/shelf.mjs <mood> <event>` (sorted, real recordings, measured; never
  the sounds it refuses), then `tools/sound/find.mjs`; generate only what neither has, and sort it into `assets/sfx/horror-moods.txt`. Before the
  first mix: `node tools/sound/licencecheck.mjs <mix script>` (CC0 only, else a credit line in the post).
- Realistic sounds only; ambience ~0.06 under a voice; -14 LUFS, peak at or below -1 dBTP, lines 6 dB+ over the rest
  in the phone band.
- Voices come from the voice base by name (`"cast": "girl"`, `engine/voice/cast.json`); no new voice when one fits the age.
- Voices: the usual narrator (role N) in every film, also when a character carries the story, on nearly every scene,
  read 15 % faster, clean (denoised), one tone per character; never two at once; never cut except in measured silence. Claude can't hear: Gemini listens before the render (`tools/filmcheck/README.md`), Jonny judges sound at the `qa/risky.mjs` times.
- Captions: upper third (y ~200-640), never over a face, word by word in the fixed layout of a 2-4 word phrase,
  timed from the FINAL voice files. No call to action, no cast names on screen, no freeze, no reaction symbols.
  Line breaks: `capGroups(text)` from `lib/captions.mjs`, never a copied splitter (it cut one word before a sentence end).

## 7. How it is built

- The base: once plan step 2 lands, every video is built on the folklore base (look module, base bodies with the shared
  limbs, set bank, light timeline, cut-state table) and builds only its main creature (from Sol's design), the 1-3 sets the
  bank doesn't have, and its board; until then from the look code in section 4. A base fix goes into the base with a
  guard, never into one board.
- 2 threads: T1 story + look, T2 build + delivery (`docs/rules/cards/`); one check pass, one fix pass. The draft is the final;
  full renders on the board-render farm.
- Pace: every shot a picture worth looking at, with a real set behind and push or drift on every shot; a new framing at least every 2.5 s
  with real action; no shot over ~1.8 s in the first half unless something moves; the peak gets body motion + line +
  camera shake.
- Cuts: write what carries over (hands, props, doors, light); a new shot starts from the last pose; one rig with
  moving keys, never a cross-dissolve; prop changes on `cut(t)` or earlier. A prop still bad after one fix round is cut.
- Glitches are stopped by code, not by reading: the limb module, the contact helpers (`gripTarget`, `heldProp`, `restOn`,
  `plantFeet`; never placed by eye), the light timeline, the cut-state table. Checks that block a render: precheck,
  armcheck, handcheck, contactcheck, cutcheck (legcheck and the limb gate join when the base lands). Each warning is
  fixed or marked "intended: <why>"; preflight-clean is not glitch-free, and a known glitch is never shown silently.
  A builder's FIXED names its strip frame; a glitch Jonny reports is described back (time, what, why), fixed, and
  shown in a before/after strip.
- Recipe A per video (Jonny 9 Dec 2026, target 2-3 % of his week): the legend's look module (Lechuza way: one lib, beat
  colour moods); people = stock cast + new identity only; the monster designed AND coded by Opus (`creative-director`) from the Codex
  sheet Jonny OKed, on a creatures skeleton (never a Sonnet builder; Jonny 21 Dec 2026: Fable is out for now), one fresh design check; limbgate + armcheck/legcheck `--every 0.1` + facecheck at 0 before the render;
  one check pass, one fix pass, 2 threads.
- A fresh `creative-director` checks the combined design sheets once, side by side with the reference sheets; "below Lechuza" is a FIX.

## 8. Delivery

- Final = Jonny's OK'd draft at 1.08x, one subtitled version, the same file to TikTok and Reels; YouTube Shorts only
  for a video with a good TikTok retention graph. Claude posts nothing.
- Cover: its own idea from this story (a motif, viewpoint or object only this video has, never the last covers' layout),
  painted whole in Codex on Jonny's PC, the title lettered by Codex to fit the topic (Jonny 10 Dec 2026); bone lettering
  here (`tools/cover-title.py`) only as the fallback; plus a clean copy.
- Post pack (`docs/rules/posting.md`): title, caption, tags `#folklore #animation` + one legend tag (never `#funnyanimation`), poll, playlist, slot, the 0 s AI label.
- Ledger row with real numbers. No fix PR and no new rule per video.
