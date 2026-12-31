# Hinterkaifeck shot list (Opus design, 29 Nov 2026). Builder: build exactly this, no creative changes.
Design kit: tools/svg2d/lib/crime-hk.mjs (sets, cast, props, nightGrade) + oldcel3d.mjs. Lines: lines.json; voice
timings out/hk-voice/<id>.wav + .words.json. Each shot spans its lines (start 0.15 s before the first word, gaps between
lines 0.25 s unless noted, a held beat = 0.6 s). Cuts are hard cuts on the line start unless "whip" (6-frame zoom-whip as in
the test v4) or "black" (cut to HK.nightD-free pure #0c0a14 only where written). One camera move per shot, eased, never
static: push, crane, track or orbit as written. Night shots: nightGrade(lights, amt) with the lantern as light 0 (project
its 3D position every frame). Witness cat (witness()) appears ONLY where written, small (<= 6 % frame height), never moves
except the tail. Captions: the board's standard word-by-word captions in the upper third (never over faces), no other text.

| # | Lines | Set / camera | Action |
|---|---|---|---|
| S1 | L01-L02 | setHatch + camHatch(t) push (9 s) | Frame 0 = the eye already there at 0.0, held still; the eye blinks once at the end of L01 ("alone"), then looks straight at camera. Lantern flicks. nightGrade(hatchLights, 0.45). |
| S2 | L03 | setAttic, camera at the floor hatch looking up the ladder into the attic: mkCam([0.85,-0.9,-0.6],[0.6,1.6,2.5]) rising to y -0.3 | Andreas (back view, lampUp) climbs out of the hatch: his card rises 1.4 m over the line; the lantern lights an empty attic (hay piles, no hollow yet). |
| S3 | L04 | setFarm night, smoke 0, all windows dark; slow push from far: mkCam([-30,3,-40],[8,3,4]) -> 20 % closer | The farm small and dark in the snow, one lit window that goes dark on "dead". Music out. |
| S4 | L05 | setFarm DAWN, crane down from high over the forest (y 25) to eye level near the yard, ending on the house front | Establishing. No people. Prints off (prints: 0). |
| S5 | L06 | stube, plane() push 1.0 -> 1.12 | Family at the table: Andreas (noHat, hold), wife, Viktoria (hold), girl (looks at Viktoria). The small boy is NOT shown (a cradle edge at frame right is fine). Witness cat sitting on the stove top, far left, tail swinging. |
| S6 | L07-L08 | stube corner -> old maid close (head 45 % width) | Old maid (arms mouth) looking UP at the ceiling; on L08 her eyes go to shock 1.2; dust sifts from a board gap. |
| S7 | L09 | setFarm dawn, low camera on the trail (y 0.5) at the forest edge, track along the prints toward the farm (12 m) | Fresh prints in the foreground big, leading to the far house door. |
| S8 | L10 | setFarm dawn, Andreas (down, look down) at the door, camera behind him looking out to the field | He looks for prints going away: the snow beside the trail is untouched. Crane up slightly on "There were none." |
| S9 | L11-L12 | setFarm dawn -> night (crossfade 0.5 s on L12) same angle, slow pull back | R1: relief shot; on "Until that night." the sky turns night, music out. |
| S10 | L13 | bedroom, dust 1 on "Footsteps", push to Andreas's face | Eyes open, look [0,-1]. Wife asleep. Board creak sounds. |
| S11 | L14 | setHatch (camHatch from the floor, lantern held by Andreas card below frame) | Andreas's hand + lantern rise into frame, he pushes the hatch open (open 0 -> 0.6). Eye NOT there (eye: false). |
| S12 | L15-L16 | setAttic, camera behind Andreas (back, lampUp), slow orbit left 25 deg | "Who's there?" held, 0.6 s silence. Hay. Beams. Nothing. On "pressed flat" push in to the middle hay pile, hollow fades 0 -> 1 over 1.5 s. Witness cat on the collar beam at the left, half in shadow (one gold eye readable). |
| S13 | L17 | setFarm dawn yard: newspaper() lying on the snow near the door, no prints around it; low push to it | Paper fills 40 % width at the end. |
| S14 | L18 | flat: plaster wall + keyNail (empty) -> whip -> brokenLock on the machine shed door (plank door, flat) | Two quick pushes, one whip between them. |
| S15 | L19 | setFarm dawn, Andreas + neighbour (neighbour arms reach) at the fence line, two-shot | Neighbour offers; Andreas shakes head (head r -6 / +6 twice). |
| S16 | L20 | bedroom window seen from outside? NO: close on Andreas's face at the stube window at dusk, plane push | Honest aside: hold on him, tired, looking out. Music out. |
| S17 | L21 | setFarm dusk (night 0.4), the new maid walks in from the left with the suitcase (walk cycle), camera tracks with her to the door | She looks up at the house, small hopeful smile. On "also her last" the door closes behind her (cut on the sound). |
| S18 | L22 | setFarm night, camera low near the barn door (barnOpen 0.3); one lantern figure after another walks from the house into the barn (Viktoria back view, then Andreas back view lantern) | Cows heard. Nobody comes out. Slow push on the dark barn gap. NO music. |
| S19 | L23 | same, the barn door swings shut (barnOpen 0.3 -> 0) then BLACK (#0c0a14) 1.2 s | Total silence on black. |
| S20 | L24 | black -> setFarm night, camera far, very slow push | R3. |
| S21 | L25 | barn inside? NO: cow() in the stable, flat stall, chewing; then stube table with a torn loaf | Cow chewing is the first sound. |
| S22 | L26-L27 | setFarm (night 0.2, overcast day), smoke 1, slow crane up to the chimney | Smoke rises. Hold on L27. |
| S23 | L28 | setFarm day, three neighbours (one with an axe handle down, never raised) at the barn door, from behind | Grave. No bodies shown. Hay at the door edge only. |
| S24 | L29-L31 | flat: gendarme at a desk with a stack of papers; quick pushes over four suspect portraits (neighbour heads with different seeds/colours, a soldier silhouette for "her husband", a stranger with collar up, faces in shadow) | Portraits as cards pinned on a board, no text. |
| S25 | L32 | black 0.3 s -> setAttic, empty, dust, slow push to the floor | R4 reopen; dry board creak after the line. |
| S26 | L33-L34 | setAttic day, workers' hands lifting floorboards (two boards rotate up), bundle() in the gap between joists, push in | On "Right where Andreas had heard the footsteps" cut to setHatch from below (S1 angle) with NO eye: the slit is empty. |
| S27 | L35 | setFarm day, the farm with no people, slow pull back to wide; snow falling | Heavy. |
| S28 | L36 | setHatch modern (modern: true, open 0), camHatch from the hall, night, a phone screen glow light | Today. Closed white hatch. |
| S29 | L37 | same angle, open 1 (the hatch hangs open), dust motes, push in 3 % | HARD CUT on the last word, sound to silence. |
