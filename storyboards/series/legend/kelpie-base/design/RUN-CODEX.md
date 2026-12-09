# Kelpie design: Codex run on Jonny's PC (9 Dec 2026)

Prompts: `PROMPTS.md` (sheet panels 1-12, Fable) and `LADDER-PROMPTS.md` (look refs I1, I4, I7, I8, I10, Opus; prepend
its "Shared style block" and keep the THE KELPIE / THE CHILDREN lines in every ladder prompt). Recipe:
docs/rules/images.md. Codex use is pre-approved by Jonny (9 Dec 14:59).

- Output folder: `D:\viral engine\kelpie-base\codex\` (create it). Run every job with `-C "D:\viral engine\kelpie-base\codex"`
  and full paths; never a leading `cd`.
- Driver: the same cheap driver model used for today's base sheets (see the newest rollout in ~/.codex/sessions),
  reasoning low; never the default model. Prompt BEFORE `-i`. Driver line: "Generate one image. Set
  referenced_image_paths to the full paths of the attached files. Pass everything below the PROMPT START line to the
  image tool character for character. Save it as <name>.png in the working folder."
- Reference files: a path like `sheets/resi-sheet.png` or `target-folklore-cast.png` in the prompts = the file with
  that name in `storyboards/series/legend/kelpie-base/refs/` of this branch. "result of N" = the picked PNG of prompt N.
- Run each round's jobs in parallel (background processes), wait for all, check the session logs that the
  references were attached and the prompt passed unchanged.

## Rounds
1. P1 (K1 kelpie turnaround) x2 -> K1-a.png, K1-b.png; P4 (C1 Calum sheet) x2 -> C1-a.png, C1-b.png; P9 (M1 Mama
   shawl) -> M1.png.
   PICK per pair, by these checks only (no taste calls): every kelpie drawing has exactly 4 legs, legs and hooves
   separate (not merged or crossing), no extra legs, weed mane present, no text; Calum: hands hidden where the prompt
   says, both legs separate, no text. Copy the pick to K1.png / C1.png. Note the reason in RESULTS.md.
2. With K1.png attached: P2 -> K3.png, P3 -> K2.png, P11 -> K4.png. With C1.png attached: P5 -> C2.png, P6 -> B1.png,
   P8 -> X1.png, P10 -> C3.png. Ladder (attach K1.png, C1.png, target-folklore-cast.png, cabin-night-room.png):
   I1 -> kp-look-I1.png, I4 -> kp-look-I4.png, I7 -> kp-look-I7.png, I8 -> kp-look-I8.png, I10 -> kp-look-I10.png.
3. With B1.png attached: P7 -> B2.png, P12 -> B3.png.

## RESULTS.md (write it in the output folder)
One line per file: name, prompt, refs attached yes/no, prompt passed unchanged yes/no, leg/hand count check, anything
odd (text on the image, extra limbs, wrong colours). Last line: total images and ~% of the weekly Codex window used.
