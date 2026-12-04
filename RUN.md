# Adze cover run (2 images, Codex on 6JGB9)
Folder: D:\viral engine\codex-image-trial\out\cover-adze (this branch cloned there). Use full paths and -C; never a leading cd.
For X in A, B (one after the other, never in parallel):
  codex exec --skip-git-repo-check --sandbox workspace-write -C "D:\viral engine\codex-image-trial\out\cover-adze" -m gpt-6-luna -c model_reasoning_effort="low" "<the whole text of prompt-X.txt>" -i <refs of X>
  refs A: "D:\viral engine\codex-image-trial\out\cover-adze\adze-look-3-true-shape.jpg" "D:\viral engine\codex-image-trial\out\cover-adze\frame-shot18.jpg"
  refs B: "D:\viral engine\codex-image-trial\out\cover-adze\adze-look-2-frame0.jpg" "D:\viral engine\codex-image-trial\out\cover-adze\frame-shot1.jpg"
The prompt goes BEFORE -i. Result: adze-cover-A.png and adze-cover-B.png in that folder.
