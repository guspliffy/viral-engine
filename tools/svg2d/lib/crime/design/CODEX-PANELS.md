# Crime base: Codex action panels (9 Dec 2026)

Why: the crime people switch to the folklore method Jonny approved for Resi, Mama and Papa: every pose is traced from a
sheet drawing. These panels add the poses the model sheets don't draw, in the same style. Jonny's standing OK
("always feel free to create what you need in codex"). Run the jobs in parallel. Each job makes one image.

## How to run (Jonny's PC, official Codex CLI only)
- Copy refs/ from this folder to `D:\viral engine\codex-image-trial\references\crime-base\` and write outputs to
  `D:\viral engine\codex-image-trial\out\crime-base\`, then copy the PNGs back to
  `/mnt/project-files/base-crime/codex/out/` under the job name (e.g. `talker-actions.png`).
- Command, prompt BEFORE the -i flags, full paths, no leading cd:
  `codex exec --skip-git-repo-check --sandbox workspace-write -C "D:\viral engine\codex-image-trial" -m gpt-6-luna -c model_reasoning_effort="low" "<DRIVER + PROMPT>" -i <ref1> <ref2>`
- DRIVER (put in front of each prompt): "Generate one image with the built-in image tool (it IS the gpt-image-2 tool; call
  it as it is, no model field). Set referenced_image_paths to the full paths of the attached images. Pass everything below
  the line PROMPT START to the image tool character for character, do not rewrite it. Landscape 1536x1024. Save the PNG to
  D:\viral engine\codex-image-trial\out\crime-base\<job>.png. PROMPT START"
- Check the rollout log that the refs were passed and the prompt is verbatim.

## Shared style line (part of every prompt)
STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration,
thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same
faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure
full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly
spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light.

## Jobs (refs in brackets)
1. talker-actions [ref-C-talker-sheet.png, ref-C-movement-grips.png, ref-C-interior-poses.png]
   "Character action sheet of THE TALKER from the attached sheet (dark brown buttoned suit, rust tie, wavy dark hair),
   four poses in a row, left to right: (1) kneeling on one knee in three-quarter view, reaching forward with the right hand
   to pull a thin folder from a low shelf, left hand resting on his raised knee, like the kneeling pose on the movement
   sheet; (2) sitting on a plain wooden chair at a plain wooden desk in three-quarter view, right hand resting flat on the
   desk top, left hand on his thigh, like the desk-rest pose on the interior sheet; (3) carrying a cardboard file box with
   both hands at belt height, forearms level, three-quarter view, walking; (4) standing in profile facing right, holding
   out a cream envelope with the right hand at chest height, giving it. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
2. teller-actions-1 [ref-C-teller-sheet.png, ref-C-movement-grips.png]
   "Character action sheet of THE TELLER from the attached sheet (red-brown sweater vest with belt band, cream blouse,
   high-waisted grey-brown pleated trousers, dark flats, brown bob with gold earrings), three poses in a row: (1) climbing
   a stone stair in three-quarter view, right hand on a wooden handrail with brass balusters, one foot a step higher,
   like the stair pose on the movement sheet; (2) kneeling on one knee in three-quarter view reaching to a low shelf for a
   thin folder, like the kneeling pose; (3) walking in three-quarter view holding a dark umbrella over her head by its
   shaft with the right hand at chest height, like the umbrella walk pose. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
3. teller-actions-2 [ref-C-teller-sheet.png, ref-C-interior-poses.png]
   "Character action sheet of THE TELLER from the attached sheet, three poses in a row: (1) sitting on a plain wooden
   chair at a plain wooden desk in three-quarter view, one hand resting flat on the desk top, like the desk-rest pose on
   the interior sheet; (2) carrying a cardboard file box with both hands at belt height, forearms level, three-quarter
   view; (3) standing in profile facing left, reaching out the right hand at chest height to take a cream envelope by
   its end. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
4. talker-walk [ref-C-talker-sheet.png]
   "Walk cycle of THE TALKER from the attached sheet, in profile facing right, four poses in a row, the classic animation
   walk keys: (1) contact: front heel touching down, back toe pushing off, arms swung opposite; (2) down: weight on the
   front leg, knee bent, body lowest; (3) passing: standing leg straight under the body, the other leg passing with the
   knee forward and the foot lifted, arms near the body; (4) up: pushing off the back toe, body highest. Relaxed open
   hands. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
5. teller-walk [ref-C-teller-sheet.png]
   The job-4 prompt with "THE TALKER" replaced by "THE TELLER".
6. lean-actions [ref-C-bases.png, ref-C-movement-grips.png, ref-C-interior-poses.png]
   "Action sheet of the LEAN ADULT body base from the attached base sheet (bald neutral head with closed eyes, dark brown
   suit with tie), four poses in a row, the same poses as the bald figure on the attached pose sheets but on a plain
   background: (1) climbing a stair, hand on a handrail (draw the stair and rail simply); (2) umbrella walk; (3) two-hand
   box carry; (4) standing in profile facing right giving a cream envelope. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
7. compact-actions [ref-C-bases.png, ref-C-movement-grips.png, ref-C-interior-poses.png]
   "Action sheet of the COMPACT ADULT body base from the attached base sheet (bald neutral head with closed eyes, grey-brown
   sweater vest, cream shirt, brown trousers), three poses in a row on a plain background: (1) kneeling low reach to a
   shelf; (2) desk rest seated at a desk; (3) standing in profile facing left taking a cream envelope. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
8. lean-walk / 9. compact-walk [ref-C-bases.png]: as job 4 for the lean and the compact base.

In every prompt replace "STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light." with the full shared style line above.

Refs on GitHub (public): https://raw.githubusercontent.com/guspliffy/viral-engine/base-crime/tools/svg2d/lib/crime/design/<ref name>

## Round 2 jobs (cycles for the moving actions)
10. teller-umbrella-walk [ref-C-teller-sheet.png, ref-C-movement-grips.png]
   "Walk cycle of THE TELLER from the attached sheet holding a dark open umbrella over her head by its shaft with the right hand at chest height (like the umbrella walk pose on the movement sheet), in three-quarter view walking toward screen-right, four poses in a row, the classic animation walk keys: (1) contact: front heel touching down, back toe pushing off; (2) down: weight on the front leg, knee bent, body lowest; (3) passing: standing leg straight under the body, the other leg passing with the knee forward and the foot lifted; (4) up: pushing off the back toe, body highest. The umbrella hand and umbrella stay steady, the free arm swings opposite the legs. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
11. talker-carry-walk [ref-C-talker-sheet.png, ref-C-interior-poses.png]
   "Walk cycle of THE TALKER from the attached sheet carrying a cardboard file box with both hands at belt height, forearms level, elbows by the body (like the two-hand carry pose on the interior sheet), in three-quarter view walking toward screen-right, four poses in a row: (1) contact; (2) down, body lowest; (3) passing, the other leg passing with the knee forward and the foot lifted; (4) up, body highest. The box and arms move with the body only. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
12. teller-stair-climb [ref-C-teller-sheet.png, ref-C-movement-grips.png]
   "Stair climb cycle of THE TELLER from the attached sheet in three-quarter view, climbing a stone stair toward screen-right, right hand sliding on a wooden handrail with brass balusters, four poses in a row on IDENTICAL stair drawings: (1) right foot lifting onto the next step; (2) right foot on the next step, pushing up, left foot leaving the lower step; (3) standing tall on the right foot, left foot passing up; (4) left foot landing on the following step. Draw the same stair and rail in each pose at the same place, the figure moves up. STYLE: exactly the same character design and drawing style as the attached model sheets: clean storybook illustration, thin even warm dark-brown outline, flat colours with one soft cel-shade tone, 1930s clothing, same proportions, same faces and hair as the sheet. Plain warm cream paper background, no scenery, no text, no labels, no frames. Each figure full body, the same size as the full-body figures on the model sheet, standing on one shared thin ground line, evenly spaced, nothing overlapping, nothing cut off. Props drawn simply in the same style. Neutral even light."
