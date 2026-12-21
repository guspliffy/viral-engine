# Kishi Codex image run, 10 Dec 2026

Codex CLI 0.167.0, `-m gpt-6-luna`, reasoning low, built-in image tool. The tool would not give 9:16: every image came back in another size (listed below).

| File | Size px | Seconds | What differs from the prompt |
|---|---|---|---|
| kishi-sheet.png | 1199x1312 | 141 | Near-square, not 9:16. There are more than six brass beads (about 9-10 per head), the back seam is barely visible, and the final hand has five simple fingers instead of a thumb and three lobes. Nothing on the re-run list is hit; kept. |
| kishi-key-I1.png | 1024x1536 | 130 | 2:3, not 9:16. The girl is mid-right rather than upper right, and she looks toward the viewer more than up at his face. Otherwise on brief (eyes in the hair, cream teeth glint, fire on her face, moon high left). Kept. |
| kishi-key-I6.png | 941x1672 | 178 | Close to 9:16. **The Kishi's body faces us** (tunic front, sash, arms toward us), so he reads as a hyena-headed man instead of a man seen from behind. The hyena face is fierce and on design; the girls, beads in the dust and fire are as asked. |
| kishi-key-I6-b.png | 1086x1448 | 182 | Re-run with one added sentence saying his body faces away. **Worse:** full front figure, wide arms, girls in the doorway behind him. Use I6 over I6-b. |
| kishi-key-I8.png | 1024x1536 | 169 | 2:3. The crack is wide (the middle half, not a narrow slit). **The Kishi's body faces the door** (front of tunic and wrap), so it reads as a hyena-headed man and not the back of his head. His grin is calm and closed as asked. |
| kishi-key-I8-b.png | 1024x1536 | 120 | Re-run with the same added sentence. Same front-facing body. The grin is wider and shows teeth, the wood grain is bolder and the crack is a little narrower. About equal to I8. |

## Notes
- keys-prompt.md points to the STYLE block in `CODEX-PROMPT.md`, which does not exist. I used the STYLE block from sheet-prompt.md. THE GIRL / THE PLACE paragraphs went after it (THE PLACE only for I8), then the key block.
- The image tool will not draw the Kishi's body from behind with the hyena face on the back of the head; it always turns the whole figure to face us (2 of 2 tries for each of I6 and I8). The sheet's back views of the head work, but only as head-and-shoulders crops. For the build: take the back-of-head states from the sheet (middle row), and draw the body from the sheet's back view in code instead of copying the body from I6/I8.
- No re-runs left under the brief (at most one per image).
