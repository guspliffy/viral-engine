# Hand of Glory Codex image run, 10 Dec 2026

Codex CLI 0.167.0, `-m gpt-6-luna`, reasoning low, built-in image tool, run from `run.ps1` in this folder
(`-C` set to this folder, refs attached with `-i`). Sheet first, then the four keys as four parallel `codex exec` runs.
Every image came back at 941x1672 (close to 9:16, not 1080x1920). Codex used no re-runs (one try each).

| File | Size px | Seconds | What differs from the prompt (Codex's own line) |
|---|---|---|---|
| hand-of-glory-sheet.png | 941x1672 | 144 | "the hand has five fingers instead of four; the sheet includes unintended background props and dividers." |
| hog-key-I1.png | 941x1672 | 166 | "follows the prompt closely; the main difference is the thief's hand is oversized and prominently in front of his face." |
| hog-key-I5.png | 941x1672 | 164 | "the main difference is that the thief's face is visible under the bonnet brim." |
| hog-key-I7.png | 941x1672 | 154 | "the girl's nightdress is detailed with buttons and a belt; otherwise it follows the prompt." |
| hog-key-I9.png | 941x1672 | 125 | "the sleeve ends in a small pale dangling shape below the wrapped wrist, so the 'hand is gone' detail isn't fully clear." |

## Notes (mine, from looking at the images)
- Sheet: the "five fingers" Codex lists is four fingers plus a thumb, which is what the design asks for. The blaze
  view has separate tall flames rather than one joined comb; the far view shows five small flames on a dark block
  rather than floating free. There are small set props at the band edges (window, barrel, basket, bushes). No
  lettering, no gore, thumb dark in every lit view, thief plain and not a joke, the girl reads as a child.
- I1: on brief. The slit eye with the flame reflections is the eye toward us; his lower face shows under the brim
  shadow with a faint smile.
- I5: on brief; the four flames sit under her sole and the muddy hobnailed boot shows.
- I7: on brief: one tall blaze to the beams, thumb dark, hatted silhouettes at the window. The beer looks like
  melted wax and spreads over the table.
- I9: the arm is a sleeve hanging straight down from the beam (no rope or body, as asked). The pale blob under
  the rag can read as a stump end. If that is unwanted, I9 still has its one allowed re-run.
