#!/bin/bash
# Fresh takes from the project folder -> out/legend-bn/vo-src, words laid on the voice, then timing.json. L29 was timed by hand (the check splits its long "Shh").
cd "$(dirname "$0")/../../../../.." || exit 1
S=/mnt/project-files/videos/folklore-legend/succubus-house/new-story-2026-12-27/vo; O=out/legend-bn/vo-src; mkdir -p $O; cp $S/L*.wav $S/L*.json $O/
node tools/svg2d/wordcheck.mjs $O --fix | tail -1
echo '[["Shh.",0.12,0.9],["That'"'"'s",1.96,2.18],["our",2.18,2.36],["secret,",2.36,2.78],["little",2.78,3.1],["one.",3.1,3.46]]' > $O/L29.words.json
python3 storyboards/series/legend/bride-no-ring/make-timing.py
