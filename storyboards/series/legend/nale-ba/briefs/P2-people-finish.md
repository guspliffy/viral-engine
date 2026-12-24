# P2: finish Asha, Ravi and Mom
stage: design
The drawing is done and good (heads, clothes, 8-side turn: keep them). The designer was cut off before the checks. Read: briefs/COMMON.md, briefs/P1-people.md, SHOT-SPEC.md (the shots with people), headers of BASE/moves-nale-ba.mjs, BASE/people/nale-ba.mjs, CAST/nb-heads.mjs, BASE/README.md; look at out/p1/{turn,faces,keys}.jpg and design/ref/key-i1-v3.jpg, key-i7-v2.jpg.
OWN: CAST/nb-heads.mjs, BASE/people/nale-ba.mjs, BASE/moves-nale-ba.mjs, BASE/people/nale-ba-proof.mjs, your lines in BASE/cases.mjs.
FIX
1. The proof prints THROUGH notes: `holdMouth` (Asha's left upper arm .11 hh inside Ravi's head; Ravi's right arm .08-.10 inside Asha's skirt, always), `catchBack` at 1.2 and 2.6 (their arms cross), `tug` at 2.2 and 3 (their arms cross). Repair the staging, not the threshold. In `catchBack` one clear arm round his chest is better than two tangled ones.
2. `holdMouth` beside key-i1-v3: the hand over the mouth is long and flat; make it a short soft cupped hand with a thumb; the second arm reads as round him and ends in a visible hand or leaves behind him. Ravi's eyes wide, looking up at the shadow.
3. The 8-side turn: at 235 degrees the face edge is a flat plate beside the hair on all three; give it cheek, ear and hair edge, or say which yaw range the composers must avoid.
4. Ravi's horror (27) and `proud` (18) must read at 180 px. Mom's shoulder line under the sari at 325 degrees shows a skin notch: close it.
5. `node tools/svg2d/basecheck.mjs <move> --views 6 --step 0.2` printed nothing for ten moves at once: run it per move, three at a time in parallel, output to files, and read them. Clean, or each finding named with numbers.
DONE WHEN: sheets people-turn, people-faces, people-keys (holdMouth beside key-i1-v3; hugBack + horror beside key-i7-v2), people-moves (each new move, 5 moments, in its shot's camera). A person at k 200 <= 90 KB. Time target 30 minutes, one round.
