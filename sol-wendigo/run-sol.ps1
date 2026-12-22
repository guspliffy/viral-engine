$d = $PSScriptRoot
$pics = Get-ChildItem "$d\*.jpg" | Sort-Object Name | ForEach-Object { $_.FullName }
$t0 = Get-Date
Get-Content -Raw -Encoding utf8 "$d\prompt.md" | & codex exec --skip-git-repo-check --sandbox read-only -C "$d" -m gpt-6.2-sol -c model_reasoning_effort="medium" -o "$d\SOL-R1.md" -i @pics - *> "$d\run-sol.log"
"exit $LASTEXITCODE seconds $([int]((Get-Date)-$t0).TotalSeconds) pictures $($pics.Count)"
Get-Content -Raw "$d\SOL-R1.md"
