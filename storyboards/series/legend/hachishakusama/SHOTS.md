# Hachishakusama: shot list (H1 + A1 + F1 + E4, Jonny's picks 29 Nov 2026 21:28 Berlin)

Standard legend board like storyboards/series/legend/drude/ (dr.mjs, dr-render.mjs, dr-mix.mjs, dr-synth.py): copy that
structure as hs.mjs / hs-render.mjs / hs-mix.mjs / hs-synth.py. All La Llorona tension lessons apply and Jonny's calm
rule (29 Nov 22:08): three FELT calm beats before the big hits (SWIPE-REVIEW.md). Music + sound: SOL-MUSIC.md +
the tension map in SWIPE-REVIEW.md (follow the dropouts exactly; the bent-shadow moment is total silence).

Lines: `lines.json` (N narrator, P Grandpa, F fake Grandpa). Voices: out/legend-hachi/vo/<id>.wav + <id>.words.json
(tempo x1.15 already in). Her sound: out/legend-hachi/po/po-*.wav (VoxCPM takes "po.... po.... po."): cut single
syllables from them, place each "po" at UNEVEN gaps (0.55-1.1 s, never regular), slight downward pitch drift, never on a
music beat. Voice-led timing like drude/dr.mjs: each line starts after the previous line's last sound + a gap (0.15-0.35 s
in a scene, 0.4-0.6 s on a scene change; the holds named below win).
Design: tools/svg2d/lib/legend-hachi.mjs (HS; read its header API) + legend.mjs; every design call has an example in
tools/svg2d/scenes/hachi-sheet.mjs. Every frame: L.resetIds(); HS.resetIds(); HS.defs() + shot + HS.vignette(a) +
HS.grade(). Night vignette 0.85, day 0.4.
Rules: no banner, no lettering except subtitles; subtitles word by word (captions.mjs reveal), upper third, never over a
face or eyes (probe faces), re-timed from the final wavs; a new picture about every 2.5-3 s except the named holds; every
shot has motion (push-in, breath, hair sway, hat glide, fingers curl, charms tremble); after L10 the camera NEVER pulls
back (push-ins only); end HARD 0.3 s after the last "po" after L24. One export with subtitles. Export probe(t) for
tools/svg2d/framecheck.mjs.

| # | Line | Picture (HS call) | Motion | Sound |
|---|---|---|---|---|
| 1 | L01 | FRAME 0 `HS.window` (grandma's hand over Kenta's eyes, hat gliding above the hedge, fingers on the leaves). Held, no cut | push 0 -> 0.5; hat glide STARTS at 0.4 s; grip tightens on "Don't" | viola near-bridge D4 from 0.0; first "po" at 0.25 s far, 2nd + 3rd around N's stresses |
| 2 | L02 | `HS.hedge` camName "hat" (the hat close above the hedge, fingers curl) | push in; fingers curl tighter on "gone in days" | muted cello D under the name; viola thins to bow noise |
| 3 | L03 (CALM 1) | `HS.hedge` lane, Kenta big in frame with net + cage, bored; the white hat already small in the background gliding along the hedge top (viewer sees it first). NO calm wide opener (data 29 Nov: Drude lost viewers on a calm wide at 7-10 s) | slow drift, cicadas, Kenta swings the net | cicadas + koto house motif D-F#-E-D; on "Then he heard it" the cicadas STOP dead |
| 4 | L04 | `HS.hedge` with Grandpa far for scale, then hat close; Kenta looks up (lookUp, shock) | hat glides, Kenta's head tilts up | soft viola E-flat at the hat |
| 5 | L05 | `HS.engawa` cam cup: fall 0 -> 1 on "hit the floor" | the cup falls + breaks | cup break alone, no music |
| 6 | L06 | `HS.engawa` cam grandpa, mood pale | push in | low string |
| 7 | L07 | `HS.room` day/dusk wide: Grandpa sets the salt cones, charms on the window | push | one shamisen scrape |
| 8 | L08 | `HS.room` cam door, Grandpa in the doorway, stern | push in on his face | under: nothing but room tone; "Even if it's me." lands dry |
| 9 | L09 | `HS.stairs` creak: Grandpa limps down, hand on knee | camera holds from the top | CLEAN GAP: the knee creak, uneven two-part, twice, clearly audible (plant!) |
| 10 | (CALM 2, ~2.5 s, no voice) | `HS.room` night cam futon: Kenta lies awake, lantern, moonlight | barely-moving push, lantern flicker | crickets only, no music, then a high viola creeps up ~2 s, then 0.5 s REAL silence |
| 11 | L10 | `HS.room` cam window: TAP, charms tremble, a hand-shadow on the paper | push in | the tap; "po... po... po" uneven; one shakuhachi breath D |
| 12 | L11 | `HS.room` cam door: the paper door, the hallway light, a shadow arrives | push in | two-note koto pickup into L12 |
| 13 | L12 | `HS.shojiShadow` bend 0.4 -> the viewer SEES the bend before Kenta does | slow push | the fake voice exposed with room tone; koto ends on "Kenta?" |
| 14 | L13 | `HS.kentaClose` (lit from the door, her shadow sliding over his face) | push in | expected creak... nothing |
| 15 | L14 (THE MOMENT) | `HS.shojiShadow` bend 1, lean 0 -> 0.5, push to the head + hat brim, then `HS.kentaClose` breath (hand over mouth) | push in only | ALL SOUND CUT (voice only) from "bend" until the first salt grains |
| 16 | L15 | `HS.saltLine` pour 0 -> 1, black 0 -> 1 from the door side, her toe shadows in the gap | push | salt grains on wood, dry biwa scrape, D/E-flat pair as it blackens |
| 17 | L16 (CALM 3) | `HS.morning` dawn, Grandpa in the open door, every bowl black; hold ~2 s of dawn | slow push | birds, whole koto phrase, last D rings |
| 18 | L17 | `HS.van` cam wide: uncles packed, Kenta's eyes shut | push | engine starts under the line |
| 19 | L18 | `HS.van` cam hands/wide (uncles around him) | push | staggered cello + bass bows over tyres |
| 20 | L19 | `HS.van` cam window, scroll: the white dress walks beside the van, the long hand on the glass | push in | "po... po... po" outside, uneven |
| 21 | L20 | `HS.van` window, the hand presses (press 0 -> 1) | push | score + tails killed 0.5 s BEFORE "Look at me" |
| 22 | L21 | `HS.van` cam hands: Grandpa's real hand on Kenta's, Kenta's eyes squeezed shut | push in | silence, tyres |
| 23 | L22 | `HS.jizo` pass 0 -> 1 (the van drives past the statue) | the van passes | dead air 0.5 s at the statue, then ordinary tyre noise |
| 24 | L23 | `HS.paddies` dusk wide, a tiny white figure stands at the far edge of the fields, still | very slow push | one damped rin strike; viola slides D -> E-flat |
| 25 | L24 | `HS.homeDoor` (YOUR door, hallway light, the tall shadow bends under the frame, hat brim in it) | push in only | music out before L24; after L24 one exposed "po", HARD CUT 0.3 s after it |
