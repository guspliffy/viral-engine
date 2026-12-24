# Frame check, Red or blue? (one pass, 24 Dec 2026, by the director)

Looked at: whole film at 3 fps, 64 enlarged frames, quickdraft, limbgate, headcheck, framecheck, purecheck. The film is good. Keep staging, light, timing and
everything not named here. Files: scenes in `tools/svg2d/lib/legend-am-scene-a.mjs` / `-b.mjs`, people `legend-am-people.mjs`. The board is the director's (captions).
See a moment: `node tools/svg2d/film.mjs storyboards/series/legend/aka-manto/board.mjs out/am/fix/x --w 470 --cols 4 --at 18.55,20.0`. A move: `--fps 12 --from a --to b`.

BLOCKING
1. **S07, 18.45-21.0, Kiyo from behind, arms.** 18.55: the far (left) arm is drawn over her back with the hand on her own elbow; it belongs behind the body. The near
   sleeve shows a hard "hook" line on the back (also 20.0 and 20.7): the shoulder seam must run into the sleeve, not stop as a hook. 20.0-20.7: both hands hang
   from broken wrists out of short sleeves ("begging paws"). How: run-in, near hand slaps the handle, both hands fly up (that pose is good at 19.2), then the
   arms come DOWN to a simple end pose: elbows slightly out, forearms in line with the hands, hands closed at waist height or in front of the body (hidden). No wrist over 60 deg.
2. **S13B 37.0-38.1 and S14A 38.2-40, Kiyo sitting on the floor.** Reads broken: a grey ball with a white triangle for the thigh, a floating shin, feet under a
   torso. How: she sits with the skirt as ONE clear shape: skirt + apron spread over drawn-up knees (a soft dome from the waist to the shins), two socks + sandals
   coming out of its hem on the floor, one hand flat on the floor beside her, the other on her knee. Same drawing in both shots.
3. **Rain on faces, S20-S24 (61-73 s), Kiyo and the man.** The drops sit in and under the eyes and run down in lines: both look as if they cry. How: no drop or streak
   inside an eye or below it on the cheek; at most 3-4 small beads: brow edge, jaw, tip of the nose / cap brim. Also 64-67 (S22).
4. **S23A 67.5-68.5, both people's hands.** Kiyo's hands are thumbs-up mitts beside the coat, one is a hand + cuff with no arm (67.8, 68.0). After she has the coat the man
   still holds both fists up at his shoulders. How: Kiyo's arms reach from her shoulders INTO the collar, fingers closed over the collar edge (grip hand, thumb hidden), and
   pull it to her chest; both sleeves visibly connected. The man lets go and his arms sink to his sides within 0.4 s.
5. **S24 70.4-73.8, the man.** He walks behind her with both hands raised at shoulder height for the whole shot. How: arms hanging, small walk swing, calm. Head smile stays.
6. **S12 33.4-35.7, her hands on the edge.** Flat mitts turned 175 deg. How: fingers curl over the rim towards us (four rounded finger lobes over the edge, thumb behind),
   forearm above the hand, in line. She clings. Same hands in S11B 31.4-33.3.
7. **S22 64.1-64.7, the reaching arm.** Comes in as a bare arm from the frame edge while her own sleeve hangs beside it: looks like someone else's arm. How: the green
   sleeve with cuff is in frame from the first moment and starts at her right shoulder; no second sleeve on that side.

SHOULD
8. **S19 56.2-57.4.** She smiles at the ceiling and walks past the camera while the line says "out of the door... ahead of her". How: she sees the wet trail, turns
   (base turn or a back view) and takes 2-3 quick steps along it to the open door; the trail reaches the threshold before she does.
9. **Keys** always in the same hand: the one of S21/S23 (screen left). S24: that hand (may be hidden behind her). S28: hang and fall from that hand, the clink time stays 85.317.
10. **S17 51.0-51.3 and S17/S18**: colour change is meant. Nothing to do. **S08 24.07-24.17 and S21 62.57-62.83**: motioncheck reports a jump; look at 12 fps, smooth it if it is a pose
    or camera jump, leave it if it is a cut or caption.
11. **S14A 38.2-41.0** is nearly still in its last second: let the slit close a last bit, the hem breathe.

THEN: `slicecheck.mjs` on the changed shots, `purecheck.mjs`, one enlarged look at every changed shot. Frame weight stays under 700 KB. Do NOT write `intended` lines: list
the findings you think are meant, with why, in the report.
