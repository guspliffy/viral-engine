#!/bin/bash
# 1.12x export of a muxed cut as a whole: picture setpts=PTS/1.12, sound atempo=1.12 (pitch kept).
#   storyboards/series/legend/llorona/ll-export.sh <in.mp4> <out.mp4>
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]setpts=PTS/1.12[v];[0:a]atempo=1.12[a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k "$2"
