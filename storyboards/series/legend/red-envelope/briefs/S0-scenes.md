# S0: the film itself: full pictures and their movement (three composers: SA, SB, SC)
stage: design
WHY: this is where the film is made or lost: people IN the room, hands ON the ring, light ON the faces, and every shot understood at 360x640 with the sound off. What you write goes straight into the film; nobody polishes it after you.
READ whole: CLIP/briefs/COMMON.md, CLIP/SHOT-SPEC.md (head + your part), the USAGE HEADERS of LIB/legend-re-look.mjs, legend-re-plan.mjs, legend-re-home.mjs or legend-re-lane.mjs, legend-re-props.mjs, CAST/paper-bride.mjs, re-paper.mjs, re-heads.mjs, re-hands.mjs, re-bodies.mjs, re-parents.mjs, re-closeups.mjs; the kit in CLIP/board.mjs (header + kitAt). Look at the key(s) of your shots in CLIP/design/ref and at the designers' sheets of the parts you use (/mnt/project-files/videos/folklore-legend/red-envelope/sheets/). Their proof files show working calls: start from them. Example of the job done well: LIB/legend-kun-scene-mat.mjs (tk / ex / go / seg helpers, `lit`, stateOf + frame), by 60-line slices.
OWN: SA = LIB/legend-re-scene-lane.mjs (shots 1-10) · SB = LIB/legend-re-scene-hug.mjs (11-24) · SC = LIB/legend-re-scene-fire.mjs (25-35), each with CLIP/proof/<name>.limb-warns notes if needed. Contract: `export const HAS = [shots done]; export function draw(shot, t, x) -> svg body` (set, people, light; the board adds mood, grade, vignette, grain, captions). Commit each shot when it stands, add it to HAS, so the film grows in the board.
BUILD: one function per framing taking a plain STATE object (all numbers with good defaults), and `stateOf(shot, t, x)`: the motion typed from SHOT-SPEC into keyed states (ease, lead, lag, settle), pure functions of x.s (seconds in the shot), x.word(id, n), x.voEnd(id). timing.json still has guessed voice times and WILL be rewritten: never type an absolute board time, never a shot length; use x.d, x.s, x.u and the words.
  Shots with the same camera share one function (12 + 26: SB writes `two(st)` and exports it within its first 20 minutes, SC imports it; 1 + 3; 5A + 7 + 8 + 9 + 10A; LAMPSIDE; FACE; EXIT). Push / drift = one <g transform> round everything (RP.push).
  Mouths: `talk: x.talk(id, t)` for the speaker, only for lines of this person; Mei never moves her lips.
  Light: one pass over the people: a violet shadow side away from the lamp (or lantern / fire / moon) + one 4 px rim on its side; never a veil over a face. Contact shadows under feet, bowls, lamp.
RULES OF THE PICTURE: caption band y 150-420 free of faces (crowns from y 440); nothing that matters below y 1640; the thing the shot is for is the brightest or the clearest and at least a third of the frame; ring 70 px+ when it matters; no body through an object; no floating hands; a cropped arm leaves the frame, it never ends in it; dead area under 20 %; near-black under 30 %; a frame <= 700 KB. Same person, same clothes, same side of the braid across cuts; Lin's paper state as in the head of SHOT-SPEC.
A part that fails or looks wrong: a small fault in a file whose owner has finished = fix it there and say so (others use it too: only make it better, never change its defaults); a big one = stage round it and report it with numbers.
CHECK as you go: `node tools/svg2d/film.mjs CLIP/board.mjs out/<you>/f --from <a> --to <b> --fps 3 --w 147` (your shots as a contact sheet), and `--fps 12` for your three hardest moves; every shot once at 540 px wide. Then one pass of fixes. `node tools/svg2d/limbgate.mjs CLIP/board.mjs --from <a> --to <b>` (see its header): 0 or "intended: <why>" lines sent in your report.
DONE WHEN: all your shots stand in the board and move; sheets film-<SA|SB|SC>.jpg (3 fps, <= 1200 px) and the hero frames beside their keys (hero-<name>.jpg: SA 1; SB 16; SC 26, 35) are saved.
REPORT <= 180 words: per shot OK / weak (why), KB max, what is still below the key.

Director's notes on the sets and parts (after looking at the sheets):
- CRACK (2): the three faces behind the door must be nearly dark, only wet eyes catching the light, slit no wider than a hand (crack about 0.35): not a row of heads. The palm and the ring are in front, big.
- LANETWO / SHRINE: the mourning cloth hangs in the caption band; keep it dim there.
- HUG (16): Lin's braid hangs on screen right (`shoulder: "right"`), as in key-I4; keep her braid on the same shoulder of HER body in every shot.
- LAST (35): the table edge and bowls low in front; the hands lie on the table: draw them after the set's `mid`.
- Half-paper Lin reads best at yaw 8-14.

More notes after the last sheets (facts from the designers + the director's eye):
- Being polished right now by their designers, exports unchanged: re-bodies.mjs (duoHug: Lin lower so Jun's face is free; duoBack: her arms from behind him; kneel yaw) and the lace in paper-bride.mjs. Do not edit those two files until about 09:15 UTC; just use them.
- HANDS stay simple (Jonny said it again today): soft mitt shapes, thumb, few short lobes. Mei = plain white mitten. If a hand would be small or odd in your framing, let it leave the frame or hide it behind a sleeve.
- `duoPropose`: pass `woman: RP.VIEWS.TWO.people.woman`. `duoTear` moves about 1 hh left: start Jun further right or Lin leaves the frame. `lthrow` is a fast swing: limbgate says ARM_POP, note it "intended".
- Jun looking up in `kneel`: head yaw no further than duoPropose uses (the far eye must not stand beyond the nose).
- Mei: `hold` needs his hand between `hands.under` and `hands.over`; `cover: true` drops her sleeve over both hands (29). The gap in her hair is in the SCREEN-LEFT wing. `tall: 1` for 16. She is 116-190 KB: with a set of 160 KB that fits, but do not draw her twice.
- Close-ups: the ring's tear is small on a phone: start `pull` at about 1.3 and push in; `ringSlides`: check that glove and fingers do not overlap; `burnBoth`: keep the whole lamp in the frame; `creep`: paper edge must be easy to read.
- Heads: use at.earL / at.earR (at.ear changes side at yaw 0). Pass `past` for the braid's lag.
- Parents' run is a shuffle: show it from the knees up or cut in while they arrive. `burst` starts with the arms half up.
- Shot 30: `lampOn: false, lampFrom: [x, y]` so the room is lit from the lamp in her fist. A full lamp dip takes the frame to 20 % luminance: dip at most 60 %, and not for longer than 0.5 s.
- Threat scenes must stay readable on a phone in daylight: faces are never darker than the room.
