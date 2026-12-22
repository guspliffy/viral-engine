# The Dullahan (Ireland): delivery, 22 Dec 2026

WATCH: `final/dullahan-1.08x.mp4` (1080x1920, 30 fps, subtitled, posted speed 1.08x). All files in
/mnt/project-files/videos/folklore-legend/dullahan/. Cover: `cover/dullahan-cover-9x16.jpg` (1080x1920, Codex painted all of it incl. the title, one try, 134 s, about 1 % of the 5-hour limit).

## Post pack (TikTok)
- Title: Never answer the headless rider (alternates: He knows your name / Would you answer him?)
- Caption line 1: Never answer the headless rider. The Dullahan, a legend from Ireland.
- Caption line 2: Which one are you, stay silent or say your name?
- Hashtags: #folklore #animation #dullahan
- Poll: Which one are you? / I stay silent / I say my name
- Playlist: Folklore. Slot: 11:00-15:00 Berlin. Not back to back with Dark River (also a dead rider at night).
- TikTok's "AI-generated" switch: on (the voices are synthetic).
- Never tell in title, cover or a pinned comment that Grandma goes.

## The test of this video: silence as music
Each call of "Kate." stops one sound and its picture: rain, fire, clock. Compare viewers left at 3 s and 10 s (goal 45 % at 10 s on
TikTok) and look at the graph at 1-2, 42, 51 and 63 s of the posted file (the three calls, the wrong heart).

## Yours to judge by ear (Claude can only measure sound)
- The rider's "Kate." (deep and calm) and the four girl's lines. Grandma's "One night, one Kate."
- The music: horror strings before each call, one fiddle that belongs to Grandma only. 139 sound effects, all real recordings.
- Stand-ins: his leather arm is a chair creak, the bridle is beads, Tom's sob is a pitched voice.

## Checks
- Limb gate PASS: 46 findings, all meant (camera moves, the lunge, forearms that point at us), each looked at as a strip.
- framecheck PASS (893 samples), opening check PASS, no silent stretch, no frozen picture. Mix -15.2 LUFS, peak -1.0 dBTP.
- Fresh design check: FIX 15, all done. The Codex frame check could not run (ChatGPT limit, then PC off): the thread looked through the
  film at 2.5 pictures a second itself. Fixed: Tom had no arms at 42 s, Kate's hand let go of the bolt, captions ran over full stops.

## Left over (named, not hidden)
- 22.5 s (1x): Grandma's cup drops out of the picture in 4 frames; quick, but it has its sound.
- 28 (67.6 s): for two frames Grandma's arms cross while she grabs his wrist.
- The hoofbeats are heard, not matched step by step to the horse at 76 s.

## Cost (get_session)
| Phase | Actual | Target |
|---|---|---|
| Story thread (with the five legend ideas) | $9.20 | - |
| Design: rider, horse, family, cottage, yard, first mix | $29.4 | $25 |
| Shots and movement, coded by the designers | $11.3 | $35 |
| Checks and the one fix pass | $6.0 | $23 |
| Render, delivery, the next-fix tool | $5 (estimate for the last step) | $5 |
| **Total** | **~$61 (build ~$52 + story $9.20)** | $80-110 told |

Why design ran a little over: it holds the first sound mix and the start of the thread.
Time: story lock 08:53, look OK 10:15, build 10:16, delivery 12:30 Berlin (18 min lost to the usage limit).

## Stock
- New and reusable: simple hands and arms (`cast/dul-hands.mjs`: start new films from these), family puppets, the rider and his head,
  `folklore/stillness.mjs` (rain, fire, pendulum that stop and go), the sets dullahan-cottage and dullahan-yard.
- Reused: the black horse grew from Dark River's Faxi; talk, light, voice and mix tools.

## Improvement loop
- Fix on test: PR 526 (designers' own code goes straight into the film). Verdict: holds a second time: design + shots $40.7
  (Kuntilanak $41.5, Black-Eyed Children $79).
- Next fix offered: `patch-render.mjs`: after the first render, a fix redraws only the changed parts instead of the whole film.

Jonny 22 Dec 22:39 Berlin: "well done. i like the character design from the recent videos a lot. you can merge it"
