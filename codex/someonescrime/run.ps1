# SomeOnesCrime channel art: fetch refs + prompts, run 3 Codex image jobs one after another, then letter.
$ErrorActionPreference = "Continue"
$D = "C:\Users\jonas\Downloads\viral engine\codex-image-trial\out\someonescrime"
New-Item -ItemType Directory -Force -Path $D | Out-Null
Set-Location $D
$base = "https://raw.githubusercontent.com/guspliffy/viral-engine/tmp-thumb-someonescrime/codex/someonescrime"
foreach ($f in "cat-ref.png","style-1.jpg","style-2.jpg","IM_Fell_English_SC.ttf","letter.py","prompt-profile-1.md","prompt-profile-2.md","prompt-banner.md","driver-profile-1.md","driver-profile-2.md","driver-banner.md") {
  Invoke-WebRequest -Uri "$base/$f" -OutFile (Join-Path $D $f) -UseBasicParsing
}
foreach ($k in "profile-1","profile-2","banner") {
  $drv = Get-Content (Join-Path $D "driver-$k.md") -Raw
  codex exec --skip-git-repo-check --sandbox workspace-write -m gpt-6.2-sol -c model_reasoning_effort="medium" $drv *> (Join-Path $D "codex-$k.log")
  if (Test-Path (Join-Path $D "$k.png")) { "OK $k" } else { "MISSING $k (see codex-$k.log)" }
}
python letter.py
