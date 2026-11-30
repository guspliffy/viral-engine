#!/bin/bash
# 1 fps contact sheet of a (1x) render: ll-sheet.sh <in.mp4> <out.jpg> [cols=10]
C=${3:-10}
ffmpeg -v error -y -i "$1" -vf "fps=1,scale=160:-1,tile=${C}x$(( (${4:-70} + C - 1) / C )):padding=3:color=0x111111" -frames:v 1 -q:v 3 "$2"
