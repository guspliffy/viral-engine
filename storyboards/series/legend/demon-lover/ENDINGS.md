# The two endings (28 Dec 2026)
Jonny: after "Then the bubbles stopped." the viewer may think the film is over; end there, or make it cleaner after it.
PICKED by Jonny 28 Dec 16:53 Berlin: `stopped`.

- `ENDING=stopped python3 make-timing.py` (default, in timing.json): 24 shots, ends on that sentence, black. 108.3 s at 1x, 100.3 s posted.
- `ENDING=knocking python3 make-timing.py`: a knock at once on her still face, then "The knocking didn't.", two knocks. 111.5 s at 1x, 103.2 s posted.
- Picture: frames before shot 24 (105.07 s) are the first full render; only shots 24-25 were rendered again.
- Sound: cut from the finished mix of the first ending, not from `dl-mix.mjs`. That script and `sound/score.py` still
  describe the first ending (shot 25, `knock25`, L34) and stop on these timings. The finished mixes are in the project
  folder: `videos/folklore-legend/demon-lover/ending-options/mix-1x-ending-A.wav` and `-B.wav`.
