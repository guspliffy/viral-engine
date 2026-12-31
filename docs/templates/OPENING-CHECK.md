# Opening check: would a stranger swipe in the first 10 seconds? (Jonny, 25 Dec 2026: "strict check with pictures, twice")

Why: 68 % of all TikTok leavers are gone by 10 s, but only 15 % of our review notes were about those seconds, and our own
hook check passed 57 of 64 ideas. This replaces that self-check: the thread never passes its own opening.

**Two looks, each by a NEW agent** (Opus `helper`, foreground) that did not work on the film:
1. **Before the shots are built:** the opening shots exist only as rough pictures (grey-box set, rough people and monster in the
   right place and size, final lines). Fix what it finds here, where it is cheap.
   Same turn: a second new agent gives the number for seconds 5 to 10 (`SECONDS-5-10.md`); fix both in one go.
2. **After the fix pass, before the farm render:** the finished opening.

**Picture:** `node tools/svg2d/film.mjs <board.mjs> <out>/opening --at 0.02,1.08,2.16,3.24,4.32,5.4,6.48,7.56,8.64,9.72,10.8 --w 180 --cols 11`
= one picture per posted second (1.08x), 0 to 10 s. Beside it `spoken.txt`: the lines of those seconds, nothing else.
Never name the legend, the plan or an earlier result in the spawn. Send this, only the paths filled:

```
Read <opening-00.jpg>, <spoken.txt> and docs/templates/opening-refs.jpg, nothing else: no other file, no search. You are a
bored viewer on TikTok with your thumb on the screen, not a critic. The first picture is the first 10 seconds of a short scary
cartoon, one picture per second; spoken.txt has the words. opening-refs.jpg shows four films with the real share of viewers
still watching. Judge what happens, not how well it is drawn or how finished it is: real viewers stayed as long with flat
drawings (B) as with rich ones. If you recognise the legend, don't use what you know. Under 20 lines, no praise:
1. What do you think is happening, second by second?
2. At which second would you swipe, and what makes you swipe? Name the next-weakest second too.
3. Which two references does it lie between, and why? Your guess: percent still watching at 5 s and at 10 s.
4. One concrete change for each of the two seconds: a picture, a line or a cut.
```

**What the thread does:** a swipe second before 8, or a guess under 45 % at 10 s = change those seconds, once per look. After look
2 there is no third: what is left goes on Jonny's draft card in one line with the guess ("a stranger would swipe at 6 s,
guess 41 %"). The guess of look 2 goes into the ledger notes as `opening guess 41`; the channel read puts the real number beside it.

**How far to trust the guess** (tried 25 Dec 2026 on 7 films with known numbers): 4 within 5 points (Painted Skin 47 for 49,
Kuchisake 50 for 48, Hand of Glory 38 for 36, Santa Compana 39 for 34), 3 older flat-looking films 11 to 16 points too low
(Erlking, Jorogumo, Jersey Devil). So the seconds and reasons are the result; the number warns, it never blocks a render.
