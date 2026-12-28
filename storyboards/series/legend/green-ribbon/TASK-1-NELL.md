# Task 1: Nell alone
Read `GEMINI-BRIEF.md` in this folder first (its reading list too; for this task you can skip STORY.md's shots after 3 and there is no SHOT-SPEC.md or timing.json yet). This task is ONLY the creature. No board, no room, no Jack.
## Write
1. `tools/svg2d/lib/legend-gr-look.mjs`: the film's colours and painter's marks on `folklore/look.mjs` (see how `legend-pc-look.mjs` does it): moods `tv` (blue-white from low in front, black behind), `morning`, `dinner`, `kitchen` (moon through a window), `road`. Every colour of the film comes from here.
2. `tools/svg2d/lib/legend-gr-nell.mjs`: the one rig. Its head comment documents the call. It needs at least:
   - `nell({ x, y, k, yaw, pose, head, ribbon, light, wear, t, ... })` -> layers `{ back, front, hands, head }` as strings, so a scene can put a chair, a table or Jack between them, plus the points a scene needs (both hands, collar, chin, eyes). k = px per head height.
   - `head`: its own position, turn (yaw), tilt and look. Modes: `on` (sits on the neck), `side` (hangs past the shoulder), `chest`, `backDown` (down her back), `ear` (upside down over the shoulder), `held` (between her hands above the neck), `off` (no head at all: black opening), `floor` (head alone, lying on its cheek on the carpet, hair over the face 0..1).
   - `swing(track, t)`: the head follows the body a third of a second late and swings out, computed from time alone (no state between frames).
   - poses of the body: `stand`, `kneelPull` (kneels, both hands on something in front of her at two given points), `walk`, `bend`, `lunge` (over a table), `hugFromBehind`, `kneelLean`; both hands always go to given points.
   - faces: `tender`, `smile` (closed lips, small), `still`, `fear`, `cry`, `dead`; mouth opens with `talk` 0..1; eyes take a point to look at and never blink.
   - `wear`: `house` (dusty pink dress) and `wedding` (white satin, short veil, soaked, mud at the hem).
3. `tools/svg2d/lib/legend-gr-nell-proof.mjs`: makes the sheets below with `storyboards/series/legend/green-ribbon/tools/snap.mjs`.
## Sheets (into out/legend-gr/nell/)
- `sheet.jpg`: twelve views on a very dark room, television light from the lower left: head on, front, tender · side · back · hanging sideways, kneeling, both hands pulling (as in shot 1) · head in front of the chest · head down her back, walking, from behind and from the front · upside down at an ear · held above the neck, from behind · headless, standing · headless, arms closing round somebody (from in front) · head on the carpet with hair over it, and with the hair moved aside · wedding dress, kneeling in rain light.
- `face.jpg`: her head large (at least 700 px high) in `tender`, `still`, `fear`, `dead`, upright and hanging sideways.
- `beside.jpg`: your best three views, each next to the same view cut from design/ref/s1-nell.jpg, and design/bar/izanami-mouth.jpg at the same size.
- `swing.jpg`: 12 pictures, one second, the body stops and the head swings out.
## Finished means
Look at your own sheets, enlarged, and fix what is simpler, emptier or tamer than the painting or the bar pictures, as often as needed. Then report: files, what you are sure of, every known fault. Then stop.
