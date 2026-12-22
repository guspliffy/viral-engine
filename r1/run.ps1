$d = "D:\viral engine\dark-river\sol\r1"
$imgs = @(Get-ChildItem "$d\*.jpg" | Sort-Object Name | ForEach-Object { $_.FullName })
$t0 = Get-Date
$msg = "Read $d\prompt.md and $d\beats.txt (UTF-8) and do exactly what prompt.md says. The attached pictures are the jpg files of that folder in name order (shot-S01-00.jpg to shot-S25-00.jpg). Look at every picture. Write the list to $d\answer.md and give the same list as your final answer. Change no other file."
& codex exec --skip-git-repo-check --sandbox workspace-write -C "D:\viral engine" -c model_reasoning_effort="high" -o "$d\last.md" $msg -i @imgs *> "$d\run.log"
"exit $LASTEXITCODE seconds $([int]((Get-Date)-$t0).TotalSeconds)"
