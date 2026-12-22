param([string]$Job, [string]$Suffix = "")
# $Job = sandman-sheet | key-I1 | key-I2 | key-I5 | key-I7 ; $Suffix = "" (first try) or ".try2" (second try)
$d = "D:\viral engine\sandman-v2\codex"
$refs = @("D:\viral engine\kishi\codex\style-ref-lechuza-nm.png")
if ($Job -eq "sandman-sheet") { $refs += "D:\viral engine\teke-teke-friends\codex\danger-ref-tiktik.png" } else { $refs += "D:\viral engine\kishi\codex\lineup-v1.png"; $refs += "$d\sandman-sheet.png" }
$out = "$d\$Job$Suffix.png"
$refList = $refs -join " ; "
$msg = "Use your built-in image tool; call it as it is, it has no model field. Make ONE image, one call. Set referenced_image_paths to these full paths, in this order: $refList. Pass everything below the line 'PROMPT START' of $d\$Job-prompt.md to the image tool character for character (never rewrite, shorten or improve the prompt), as a tall portrait 9:16 image (1080x1920 or the nearest tall size). Read the file as UTF-8. Do not edit the prompt file or any other existing file, and do not add text to the prompt. Save the result as $out (this path replaces the save path in the file). Paint it once only. When the image is saved, tell me in your chat reply (never inside the image, no caption strip) in one line what differs from the prompt, and the image size in px."
$t0 = Get-Date
& codex exec --skip-git-repo-check --sandbox workspace-write -C "D:\viral engine" -m gpt-6-luna -c model_reasoning_effort="low" -o "$d\last-$Job$Suffix.md" $msg -i @refs *> "$d\run-$Job$Suffix.log"
$code = $LASTEXITCODE
$t1 = Get-Date
"$Job$Suffix start $t0 end $t1 seconds $([int]($t1-$t0).TotalSeconds) exit $code" | Out-File -Append -Encoding utf8 "$d\runtime-$Job.txt"
Get-Content "$d\runtime-$Job.txt" -Tail 1
if (Test-Path "$d\last-$Job$Suffix.md") { Get-Content -Raw "$d\last-$Job$Suffix.md" }
