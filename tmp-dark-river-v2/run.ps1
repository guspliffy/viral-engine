param([string]$Job, [string]$Suffix = "")
$d = "D:\viral engine\dark-river\codex\v2"
$k = "D:\viral engine\kishi\codex"
$refs = @("$k\style-ref-lechuza-nm.png", "$k\lineup-v1.png")
if ($Job -ne "deacon-v2-sheet") { $refs += "$d\deacon-v2-sheet.png" }
if ($Job -eq "key-I1-v2") { $refs += "D:\viral engine\dark-river\codex\key-I1.png" }
$out = "$d\$Job$Suffix.png"
$refList = $refs -join " ; "
$msg = "Use your built-in image tool. Make ONE image, one call. Set referenced_image_paths to these full paths, in this order: $refList. Pass everything below the line 'PROMPT START' of $d\$Job-prompt.md to the image tool character for character, as a tall portrait 9:16 image (1080x1920 or the nearest tall size). Read the file as UTF-8. Do not edit the prompt file or any other existing file, and do not add text to the prompt. Save the result as $out (this path replaces the save path in the file). Paint it once only. When the image is saved, tell me in one line what differs from the prompt, and the image size in px."
$t0 = Get-Date
& codex exec --skip-git-repo-check --sandbox workspace-write -C "D:\viral engine" -m gpt-6-luna -c model_reasoning_effort="low" -o "$d\last-$Job$Suffix.md" $msg -i @refs *> "$d\run-$Job$Suffix.log"
$code = $LASTEXITCODE
"$Job$Suffix seconds $([int]((Get-Date)-$t0).TotalSeconds) exit $code"
if (Test-Path "$d\last-$Job$Suffix.md") { Get-Content -Raw "$d\last-$Job$Suffix.md" }
