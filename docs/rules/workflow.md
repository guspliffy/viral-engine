# Workflow: roles, gates and the order of work

Adopted from Jonny's motion studio kit on 8 Nov 2026 (copy: `/mnt/project-files/engine/motion-studio-kit/`),
adapted to this engine. Files are the shared memory: every agent starts empty, so anything not in a file is
re-explained and re-paid. Keep CLAUDE.md <= 60 lines and docs/STATE.md <= 40 lines.

**Cost per video (Jonny, 2 Dec 2026, ON TRIAL): read `docs/rules/cost.md` first.** Builders build all the code while Opus and Fable instruct and review, a fresh, small context per phase, design once and freeze the look after the rough draft, and run cards (`docs/rules/cards/README.md`, 4 threads a video, HANDOFF.md) instead of whole rule files. Where this file says otherwise, the cards and cost.md win.

## The eight rules: every video cheaper or better than the last (Jonny, 10 Nov 2026)

Jonny: "our videos just get more and more expensive without significant rise in quality, this should change". No
fixed budget per video (length and new things differ too much): the workflow removes wasted work, and the waste is
counted the same way every time. Where a section below says otherwise, these eight win.

1. **Fixed order, no skipping back.** Story outline, staging stills, rough draft, Jonny's story OK, polish, checks on
   the draft, the Sol check (at most two rounds, "The Sol check" below, on trial), one full render, delivery. A step back
   is named with its reason in the clip's notes. For the first clip of a new series the outline is six lines of "X, so
   Y, so Z" and goes to Jonny before anything is built (Fight, Flight or Freeze 01: three of five drafts rebuilt the
   story, about a third of its cost).
2. **Decide first, polish last.** The rough draft (`--draft`: story, timing, cameras, captions; only fails that hide
   a beat are fixed) goes to Jonny before any hand or foot polish, on every clip. Nothing is polished that he might
   still cut; a retiming after polish breaks the hands again (Share or Steal EP01). It is his story check: the
   message says so, and that glitches are hunted after his OK (the Sol check). His OK on the draft replaces review B.
   Send it and end the turn: no polish while it waits.
3. **Look a name up once.** The vocabulary sheet and the clip's notes come before any search of the engine, and a
   name found by search goes into the notes (Survive it EP1: about 230 of 853 steps were lookups).
4. **Batch, don't loop.** Fit all cameras in one pass (`node qa/camfit.mjs`), then lay out once; fix every finding of
   a check run before the next run (Survive it EP1: 40 layout runs for 8 panels).
5. **Two rounds, then restage.** A hand, foot or contact finding that survives two fix rounds gets a simpler grip,
   another camera or a cut that hides it, not a third round of tuning (Share or Steal EP01: 20 check rounds).
6. **Prove new things small.** A new prop a hand holds passes the grip bench, a new flash or effect a one-second
   draft (`--draft --from --to`), a new set its own preflight, before it enters the clip.
7. **One full render, no waiting steps.** Strips, cut sheets, flash checks and the Sol check run on the draft; the
   full render starts only after Sol passed it. A second full render needs its reason in DELIVERY.md. Start a render
   with one background command and end the turn; titles, merges and post packs happen in a short thread, not in the
   clip's long one (every step there re-reads the whole thread).
8. **Count the waste and fix the biggest.** Every video gets one row in `docs/LEDGER.md` with the same five counts:
   lookups, layout runs, check-fix rounds, full renders, waiting steps (counted from the thread's own tool calls and
   the clip's notes, the same way each time), and Jonny's score out of 10 when he gives one. What is done with the
   row is "The improvement loop" at the end of this file: one fix per video, tested on the next one. A lesson that
   does not become a tool, a check or a template line is dropped, and a new line in a rule file replaces or merges
   an old one.

## Roles

| Role | Who | Model, effort | Does |
|---|---|---|---|
| Director | the thread's own session | Opus 5.5, **xhigh** (project setting) | plan, PANELS.md, **the decisions for staging, camera, acting, timing, written as a shot spec** (from 2 Dec 2026 trial a builder writes the code, `docs/rules/cost.md`), briefs, integration, checks, review, PR, delivery |
| Creative director | `creative-director` | Fable 5.2, **xhigh** | new character and creature designs from the drawn panel sheet, and the one check of the combined design sheets (`docs/rules/design-brief.md`; sets, props and light are the Opus director's); reviews A and B, BOARD numbers when asked; never code |
| Builder | `builder` | Sonnet 5.5, high (Jonny, 8 Nov) | one specced task with exact numbers: a props file + its bench, a painted plate or env set, a grip test, a sound pick list, a mechanical fix the director measured. 2 Dec 2026 trial (`docs/rules/cost.md`): builds all the code, the board too, from the director's shot spec and Fable's design spec, and fixes from numbered lists; makes no creative choice of its own |
| Senior builder | `builder` with model opus, effort high | Opus 5.5 | rig, physics, shaders, VFX, render pipeline, timeline, new checks, bug fixes in existing systems |
| Reviewer | `reviewer` | Opus 5.5 | fresh-eyes review of engine PRs only (engine/, qa/, render.yml, storyboards/lib/) |
| Code locator | `Explore` | Haiku 5.5 | sweeps across many files |

**Model split** (Jonny, standing rule since 14 Nov 2026, after a three-video trial): every thread, video directors
included, runs on Opus 5.5. Fable 5.2 is used only for design work (the design split below): a thread hands just
that to a Fable 5.2 subagent. Sonnet builders only build and make no creative decisions.
**Design split** (Jonny's pick, 1 Dec 2026: "Fable designs people, Opus sets"; from the next new video): Fable 5.2
designs the characters and creatures, Opus designs the sets, props and light, and Fable checks the combined sheets
once before anything is built (`docs/rules/design-brief.md`). Why: in the Opus design trial of 1 Dec (Opus designs
everything, Fable reviews the sheet early) Fable's first round came back with 13 and 15 fixes, then, with the design
guide, with 13, 15, 8 and 15, a second round every time. Sets, rooms and light came out well; people and creatures
did not. Videos already in production finish the way they started. Each video's ledger row counts the items of
Fable's check, people and sets apart.
**The design guide** (Jonny, 1 Dec 2026: "let fable create a written design paper ... and let opus then execute"):
`docs/rules/design-guide.md`. It missed its trial mark (7 fixes or fewer, no second round) and stays as the living
how-to for the Opus set work and for the Sol glitch kinds: the designers get it with the brief (Part A), the builder
gets Part B (glitches to design out before Sol) with the board brief. Right after Fable's check and right after
Sol's round 1, the director adds each new kind of item as one how-to line with the number that fixed it, tallies the
kinds that came back, and fills the video's scoreboard row (the guide's Part C; ten minutes, in the video's own pull
request, copy to the project files).

Spawning: when the repo's agent types are loaded, use them by name (`subagent_type: "creative-director"` etc.). When
they aren't (the repo root isn't registered), spawn a general-purpose agent with the role's model and effort
(creative director: `model: "fable"`, `effort: "xhigh"`; builder: `model: "sonnet"`, `effort: "high"`) and start its prompt with
"Follow .claude/agents/<role>.md in /path/to/viral-engine". Never spawn an untyped agent without a model: it runs on
Opus. At most three builders at once. Small edits (under ~15 lines in a file you already hold) you make yourself:
a spawn costs more than the edit.

## Why the director writes the clip (8 Nov 2026 head-to-head)

Never Has Money EP03 was built twice from the same brief and panels. The new-workflow cut came out faster but Jonny
judged the old one better in quality and logic. Two causes, so two rules:

1. **The staging was frozen before anyone looked at a frame.** The BOARD was written in 10 minutes and three builders
   started at once. Its camera, looking across the bar from the bartender's side, hid the cast behind the bar. The
   friends' getaway was "two heads sliding behind a bar" (review B), the peek didn't show the empty seats, and the
   friends in the window were small and half covered. The old thread tried its staging in layouts and stills first,
   and gave each departure from the panels a reason tied to what the frame must show. For example, it stood the
   friends at a belly-high table so the faces sit level in the two-shot, and raised the street 45 cm so the friends
   show above the heads.
2. **The story logic was delegated.** A Sonnet builder wrote the whole generator, and that is where the logic gets
   made: who looks where and why, what the viewer must see before the next beat, cause and effect. The old thread made
   those calls itself, for example a glance up to the window so the viewer finds the friends, and the empty table seen
   from the peek.

So the clip is written by the director, Opus 5.5 at xhigh, never by a builder (Jonny, 8 Nov). Builders make the
parts that have a right answer someone else can check: props, plates, benches and measured fixes.

EP04 "your birthday" was then built three ways: the old workflow, v2 with the director writing, and v2 with Fable 5.1
xhigh writing (old 338 min / $64, director 323 min / $73, Fable 527 min / $169). Jonny (9 Nov): Fable as writer is
out, its cut isn't better by enough for 2.3x the cost. The director's cut has the better cut and scene management,
but the old cut has cleaner hands, and the director's hug spins Gunslinger's face away from us. The rules for both
are in "The story chain" and "Check windows" below. Fable stays the creative director (reviews A and B at xhigh).

## Gates (Jonny signs off each one)

- **Gate A, brief**: Jonny's brief (ENGINE-PROMPT, video-scripts, storyboard panels) or a BOARD.md he approved. No
  renders before his go when he said so for a series.
- **Animatic gate, every clip (rule 2 above)**: the draft render (`--draft`: real timing, draft look, scratch
  sound) goes to Jonny for a story check before any polish or full render. His OK replaces review B.
- **Sol gate, every clip (on trial, "The Sol check" below)**: after his story OK and the polish, Sol checks the
  draft for glitches and logic issues, every item is fixed, Sol checks again; after round 2's items are fixed (or a
  PASS) the full render starts. A third round runs only on Jonny's own OK.
- **Look gate, new characters, sets or looks only**: 2-3 style frames (draft stills at the final look), checked by the
  creative director against the design, then Jonny. An existing look skips it.
- **Staging proof, every clip, before any builder starts** (director + creative director, about 30-40 min): write
  PANELS.md from `docs/templates/PANELS.md`: a numbered checklist of what the panels stand on (8-12 lines, with numbers
  and "never" where the default goes wrong), the Numbers table read off each panel before any code, a reason for every
  departure, and the story chain (below). Block the clip in
  the generator: cast, camera per shot, set from boxes or existing props, placeholder props at their real sizes.
  Check every staging edit on the floor plan first (`node qa/clear.mjs <sb>`, 1-2 s) and try cameras and subtitle
  spots with `node qa/camfit.mjs` (a second each) before a layout pass; fix rounds lay out only the seconds they
  changed (`--layout --from --to`, docs/rules/fast-cheap.md).
  Render the draft stills at one time per panel, run `qa/panels.mjs` against Jonny's board and
  `node qa/panelfit.mjs <sb> --panels <PANELS.md>` (each panel graded by number: size, eye line, x, faces, camera), grade
  every checklist line yes, partial or no against the panel image (not against memory), and get review A on those
  stills plus the panels. Grade the checklist again before the full render; the grades live in PANELS.md. Fix staging until review A has no note that a story beat can't be seen. Only then write the
  BOARD's numbers and brief the builders: they build to proven positions, not guessed ones.
- **Delivery gate**: full render (after Sol's PASS) + checks (+ review B only when Jonny did not see the draft), the gate report + post pack, Jonny's go, PR, "merge it" only
  when every check on the head is green.
  **One go per video for both pull requests** (Jonny, 1 Dec 2026: "sounds good"): the delivery asks once, and his
  go for that video ("merge it", "add them", or both) covers the clip's PR and its improvement-loop fix PR. Each still
  merges only with main merged in first (conflicts only in a manifest.json: `node tools/merge-manifests.mjs`) and
  every check on its head green; one that is red waits and is reported.

## Look a name up once (10 Nov 2026, trial)

In a sampled stretch of a build 84 of 163 tool calls were greps of the engine for a name: which verbs exist and what
they take, expressions, poses, easings, effects, sounds, helpers, prop kinds. Every one re-reads the whole thread
(about 6 cents and 20 s at 300k tokens), and the same burst came back after each compaction.
- **Look a name up on the vocabulary sheet before any grep** of `engine/` or `storyboards/lib/`. ON TRIAL from 25 Nov
  2026 (engine audit; the full sheet is ~25,000 characters a read): at the start and after a compaction read
  `node tools/vocab.mjs --index`, then only the sections the step needs (`--section camera,sounds`) or one name
  (`--find cup`). The full `docs/VOCAB.md` stays the fallback. The ledger row's `lookups` decides the trial: kept if
  they don't rise over two videos. The tool rewrites the sheet from the code each run (a second). It has names and
  parameters; what a thing does is in `docs/STORYBOARD.md` at the heading and line the sheet's last section gives.
- **Keep `NOTES.md` next to the generator** (from `docs/templates/NOTES.md`): where the build stands, the cast's
  places, the props and who holds them how, each camera, decisions with their reason, what was tried and dropped, and
  any name you did have to look up. Update it at each step. After a compaction read it before anything else: it is
  what the summary loses.
- **A builder's prop or set file starts with a usage header** (BRIEF "DONE WHEN"): the kinds, each spec key with its
  default, the size, where the origin is, where a hand holds it. The director reads the header, not the file.
- **`node qa/peek.mjs <sb> --at <s> [--ids a,b]`** prints where the cast and props are in the last layout (boxes,
  eyes, hands, who holds what, what is in what): no throwaway script to open the layout JSON.

## Reuse before you build (9 Nov 2026)

Every Never Has Money episode so far built a new room and new props. In the director's EP04 build that was two builder
tasks, about 290k tokens and 42 min of builder time (the props 11 min, the painted room 31 min), before any acting.
Jonny's MrBeast playbook already says to reuse sets (approved 8 Nov). So, before the plan:
- **Start from the series' last set** when the brief's place fits (the same flat, the same café): copy the set block,
  plate and props from the last episode's generator and change the dressing (bunting, a cake table), not the room.
- **Look for the prop before briefing one**: `grep -l "<kind>" engine/page/props-*.js` (a gift box, a crate, a table).
  A different size is a number in the generator; only a prop the library hasn't got is a builder task.
- A new room or a new prop is for a place or a panel the library can't give. PANELS.md names which, and why.
- **Reuse, but never instead of a needed design** (Jonny, 1 Dec 2026: "we can reuse yes but new designs should also be
  created if needed"). Rooms, props and side characters from the series' earlier clip libs (`tools/svg2d/lib/<series>-*.mjs`)
  are reused where they fit the story, which saves a design and review pass. When the video needs something the
  library hasn't got, or a reused piece would weaken the story or the look, it gets a new design (by the design
  split above). Reuse is never a reason to skip a needed design; PANELS.md names what is reused and what is new.

## Briefs and the work loop with builders

1. **Plan**: cut the work into tasks of ~30-200 changed lines with disjoint file ownership (one `props-<x>.js`,
   one plate or env, one bench). The generator is the director's. Shared files are the director's: `storyboards/lib/*`, `engine/page/stage.js`, the
   `props3d.js` registry/imports, `qa/*`, templates. A plan for Jonny shows one line per task (agent, model,
   minutes), what it saves and which risk it guards, and waits for "go" when it changes the engine.
2. **Brief** each builder with `docs/templates/BRIEF.md`. Point to sources (BOARD sections, panel numbers, file
   paths) instead of paraphrasing them. A vague brief costs a build, a review and a fix round.
3. **Dispatch** independent tasks in one message; don't wait idle (review finished tasks or write the next brief).
   This box has 4 cores: only one job at a time may run layout, preflight or a render (a layout pass went from ~2 to
   7-10 min with three builders sharing it). Props benches, plates and sound picks can run beside it. Full renders go
   to the render farm.
4. **Verify** yourself: `node qa/preflight.mjs <sb>`, `--layout`, the draft stills contact sheet at half scale. Read
   only the tails of outputs. A bench with a cast is judged by CI's episode preflight like an episode (two clips in
   a row went red on their benches, 10 Nov 2026): its cast stands clear of each other (1.2 m or more side by side),
   and the director gives it the same worn-prop windows as the episode.
5. **Review the diff**, not the files: `git diff --stat`, then `git diff -- <task files>`. Check the DONE WHEN list,
   nothing outside OWN, determinism, Jonny's rules (docs/rules/*), and accept or reject each listed assumption.
6. **Fix**: numbered fixes to the same builder (SendMessage keeps its cache warm), two builder rounds at most; after
   that the spec was wrong, so re-spec or fix it yourself. Check-fix rounds on a clip stay at 3 (step 4 below).
7. **Commit** each approved task on its own: `git commit -m "T<id>: <summary>"`.

The creative director is called once per gate, never per task: collect every open design question and send one
batch (current state in 1-3 lines, numbered questions, constraints, which BOARD sections to fill). It answers with
numbers (frames, seconds, hex, px at 1080x1920, metres), not adjectives.

## The story chain (in PANELS.md, checked at the staging proof and in review A and B)

Write the clip as a chain of beats, one line each: **what happens -> what the viewer must see for it to read -> the
shot that shows it -> the feeling it should give** (story.md, on trial since 15 Nov). Every cause is on screen before its effect, and every place change has a visible path. EP03's
chain, for example:
- the friends decide (a nod, both faces), then they leave (coats on, walking out, readable size);
- he peeks, and we see what he sees (the empty seats in the same frame);
- the bill comes from somewhere (the bartender picks up the reader before he pushes it);
- the friends outside are found because he looks there.

**Cause and effect across the whole clip** (Jonny, 10 Nov 2026, on Survive it EP1: "its just different scenes", "must
make sense and should have a logical cause and effect. elsewise the viewer is just wondering why he watched the
video"): every beat happens BECAUSE of the beat before it. Write the chain as "X, so Y, so Z" from the first second
to the last frame. A beat that can only be joined with "and then", a time jump or a card is rewritten or cut. One
mistake or one want starts the clip and the last frame answers it; a stranger can retell the clip in one sentence.
Review A checks this before anything else, and a brief or series format that asks for separate gags goes back to
Jonny as an outline first (Survive it's three-fails shape did).

A beat whose "must see" is hidden by the set, too small at 360 px or off frame fails the chain. Fix it by re-staging
(camera side, positions, a cut). It is never a note "on the brief", and it never waits for the next cut.

**The payoff keeps its faces to us, start to end.** In EP04 (director's cut) the hug was staged so both faces were
3/4 to us, then a 1.6 s "happy sway" turned the pair until Gunslinger's face left the camera for most of a second,
and the wink after it sat under his hat brim. Viking's face in the hug was in profile, one eye showing. The checks
passed because a `see()` window counts a face as seen up to about 78° off camera (`VISIBLE.facing` 0.2 in
`qa/framing.mjs`), and the sway's window didn't list Gunslinger's face at all. So:
- every `see()` window from the payoff's first frame to the end lists the faces that carry it, including the moves
  between shots;
- a turn, spin or carry never takes a payoff face past 3/4 (about 45° off camera) while it is on screen; when a
  later beat needs a back to us (a wink over a shoulder), cut to it;
- a face under a hat brim, a hood or a hand during its line or its reaction is not seen; look at the 15 fps strip of
  every payoff beat, and say in PANELS.md which way each payoff face turns.

`payoff-face` (qa/framing.mjs, a visible glitch) checks this from the payoff's first frame to the end, for every face
that acts from then on or that a "visible" window names: a turn inside a shot past 45° off camera, or a line or a
reaction past 45° or under its own brim or a hand, for 0.2 s or more. On the three EP04 cuts it found the director's
hug (Viking 6.3-7.0 s, Gunslinger 7.8-8.8 s, Reaper 7.1-8.6 s) and passed the old and Fable cuts.

## Hands: every move gets the frames its distance needs (EP04, 9 Nov)

Jonny on EP04: "old has cleaner hand movements and hands are less glitchy". It was not the engine: the old branch's
anime-timing fix, applied to the director's clip, moved its hands by 2° at most. It was how the hands were written.
The director's cut had 12 frames where Gunslinger's hand turned over 60° against the old cut's 4, at the beats
everyone watches: "And yours?" (1.2 s), the pocket slap (1.6 s), the coupon reveal (4.0 s) and the hug (5.6-6.1 s).
Most are hand jumps: a hand sent 24-68 cm in 2-3 frames; the palms-up turn on "And yours?" flips both hands 81° in
one frame (the hand-cause tool in the open PR #128, `handcause.mjs`, names the cause of each pop).
- A hand move gets at least one frame per 10 cm it travels: a 66 cm reach is 7 frames (0.23 s), not 0.08 s.
- Go straight from one hold to the next. Dropping a hand to `rest` and taking the next hold 0.06 s later sent the
  left mitten 68 cm and back in 3 frames (the coupon reveal).
- A palm turn (palms up for "And yours?", a flip onto a prop) spreads over 6-8 frames, the same palm side through it.
- Every hand-pop on a subject's hand on screen is fixed before the full render, even under the 90° flip gate.
  "Fine if hidden" means hidden: off frame, behind a body, or smeared by a fast move, as the check says.

Three rig facts that cost Share or Steal EP01 about 20 check rounds (10 Nov), each found by trial:
- A free arm pose `{ o: [out, up, fwd] }` counts `out` from that side's flank, mirrored per side: 0 is at the body's
  side, a negative value crosses the body (the hand lands on the face), a large one hides behind a costume's
  shoulders. `up` is a fraction of the body's height, `fwd` is metres in front. `{ x: [x, up, fwd] }` is the signed
  body position (`handTarget` in `engine/page/potato.js`). Check a new pose with one draft still before a layout.
- A hand lying flat on a table or a card needs `palm: [x, y - 0.4, z]`, a point below the grip. `palm: true` faces
  the prop's own axis at the grip's height, which is sideways for anything flat, and the palm flips on the way.
- `animeTiming` draws on 2s on one frame grid for the whole clip (`drawingNo` in `engine/page/drawn.js`). Moving a
  beat by an odd number of frames changes which frames are drawn after it, and a passage that was clean can pick up
  slides. Retime in steps of 2 frames (0.067 s), and hide a sit or a step-out behind a cut instead of tuning it.

Four more from Share or Steal EP02 (11 Nov), each measured in a layout:
- A hand that leaves a lap beside a table goes through the table's edge on a straight line. Send it over the edge
  first: a `{ world: [...] }` point 18 cm above the top, beside the face (never between face and camera), first leg
  ease "in", second leg "linear". "in" into "out" puts 20-40 cm into one drawing at the join.
- An arm pose change scheduled on a cut turned the palm 62-75 degrees four frames before the cut, still in the old
  shot. Keep the pose through the cut and change it half a second later, or not at all.
- A still at a rounded time is not the video's frame: 4.267 s is after frame 128 (4.2667 s). A prop swap two
  hundredths before a cut showed for one frame in the outgoing shot. Judge cut frames on the render's `--cuts` sheet.
- A seated character follows a moving chair with `ride` (`prop`, `off: [0, 0.3, 0.03]`); `drop` falls on its own curve.

`qa/hands.mjs` checks these numbers on screen, unsmeared and inside a shot: `palm-turn` (a turn of 60° or more in fewer
than 6 frames) is a visible glitch; `hand-jump` (a move 2 or more frames short of one frame per 10 cm) is a warning
with its one-line reason in the delivery. On the EP04 cuts: palm turns old 1, director 12, Fable 12; hand jumps old 13,
director 30, Fable 21, the same order as Jonny's "old has cleaner hands".

## Check windows (`allowClip`): only the director adds them

In the 8 Nov head-to-head, the new-workflow cut had 8 check warnings against the old cut's 32, yet it showed more
glitches. Its builder had added 41 windows, against the old cut's 25, and several of them waived contact on screen.
Gunslinger squeezed through a toilet door narrower than his body, in and out, because the BOARD had guessed it at
0.5 m. The old cut built that door 1.25 m wide because the hat brim is wider. The Samurai also had a hand-and-arm
waiver for the whole clip.
- A window may cover only (a) contact the beat needs, like a hand on what it holds or a hug, or (b) a moment no
  camera sees, like inside the shut toilet or off frame on a cut. Never a body through a door, a wall, furniture or
  another body on screen: resize the prop or re-stage.
- A hand flip (`hand-turn`, `palm-turn`), a rig jump or a foot slide on screen is never waived: change the move (see "Hands"
  below). In EP04 the director's cut waived two hand flips on screen; the old cut waived none.
- Only the director writes windows. A builder reports the fail instead.
- The delivery lists every window that is on screen, with its 15 fps strip. When clips are compared, count those
  windows next to the warnings.
- Preflight counts them (10 Nov 2026, `qa/waivers.mjs`): how many windows are in frame, for how long, and which
  findings they take out of the verdict. `node qa/waivers.mjs <sb> --md` writes the table for DELIVERY.md. Over 10
  windows in frame (`GATE.waiverBudget`; EP04: the clean-hands cut had 7, the others 30 and 31), look at a 15 fps
  strip of each before the full render. The count goes in the clip's ledger row, so the budget can be set from
  Jonny's notes on the next five clips.

## The order of work for a clip: creative review and cheap checks first, then the full render

1. **Layout + draft stills** (about a minute): `node engine/render.mjs <sb> --layout`, then
   `node engine/render.mjs <sb> --stills beats --draft --safe`. Look at them scaled down (≤ 360 px wide).
   `node qa/motion.mjs <sb>` (under a second) finds hands, bodies or wings that jump between two frames, straight
   from the storyboard. Fix those before any render. `--layout` also prints the contact results (overlap, grips,
   arms through staffs or brims, hand pops), and fixes for them come first too. Look at a 10–15 fps draft strip of
   every grab, release, raise and contact. `node qa/readability.mjs <sb>` (about a minute) warns when a character
   melts into the set or into another character at a beat, and draws each beat as a frame with the lost outline in
   red above all characters as black silhouettes: a pose that doesn't read in black won't read in a feed.
   `node qa/colour.mjs <sb>` (about 35 s) warns when a beat's light turns a character's own colours into others
   (Delta E 2000 against the character file, per beat).
2. **Creative director review A (storyboard)**: Fable (`.claude/agents/creative-director.md`, effort xhigh) reviews the storyboard, a contact sheet of the draft stills and
   the readability sheet.
   See `qa/REVIEW.md`. **Default for every new clip**, one round. Give it Jonny's brief: the brief wins, and
   notes against it are dropped without a round. Apply the notes, then go to step 3.
3. **Draft render + checks** (~2 min): `node engine/render.mjs <sb> --draft`, then
   `node qa/check.mjs out/<id>-draft.mp4 --sb <sb> --layout out/<id>.layout.json`.
4. **Fix loop**: fix what failed, then repeat step 3. **At most 3 rounds.** If it still fails after the third, stop
   and send Jonny the check output and what you tried. Warnings don't block, but mention them.
   **One-frame pops** (Survive it EP1, Share or Steal 02 and Doomscroll 01 each lost farm renders to them): every
   `--draft` render prints its own `pops` line since 11 Nov 2026, a `--from/--to` window too. `pops FAIL` there means
   the full render's check fails: fix it before the farm. Usual causes: an instant change written exactly on a cut
   (it lands one frame late: write it 0.03 s before the cut), a flash at its peak one frame before a dark card
   fades in at the same spot (start the flash two frames earlier).
5. **Strips and review B on the passing draft, before the full render** (trial from 10 Nov 2026, Jonny; before, both
   came after the full render). `node qa/contact.mjs out/<id>-draft.mp4 --sb <sb> --contacts` cuts a 15 fps strip of
   every grab, release and drop and of whatever appears or vanishes inside a shot (`--at 3.8,11.3` adds a raise or a
   touch, `--every 1` shows every frame); look at every row yourself first. Then **creative director review B (cut)**
   on the draft's contact sheet, cut strips and phone sheet (`node qa/contact.mjs <draft> --sb <sb>`, then
   `--cuts --phone`), one round, told that it is a draft (the look is not final: no notes on line quality or grain).
   Apply the notes that are cheap (timing, framing, captions), draft again, and cut the strips again where you
   changed something. Bigger notes go into the next cut or to Jonny. Why: What if EP03 (9 Nov) found four one-frame
   glitches that every check had passed (a trophy alone in the air for two frames, an arm stepping back, eyes opening
   late, Viking gone 0.2 s early) on the strips and in review B after full render 1: four more farm renders, 42 min.
6. **The Sol check, at most two rounds** (on trial, see "The Sol check" below): Sol gets the passing draft's sheets
   and strips, every glitch and logic issue it lists is fixed, the draft and strips are made again, and Sol checks
   again. Its PASS, or round 2's items fixed, opens step 7. A third round runs only on Jonny's own OK.
7. **Full render, once** on GitHub's free runners (`gh workflow run render.yml -f storyboard=<sb>`, see below) or in
   the background here (fetch the branches again right before it), `qa/check.mjs --ears` on the final MP4
   (earshot listens: hits on their frame, footsteps on the right floor, a synth music bed in a dramatic clip). Look at its contact sheet and phone sheet
   yourself for what only the final look shows (lines, grade, blur, a caption's edge). No second review B unless the
   cut changed after the one on the draft. Count the farm renders after review B in the ledger row: the target is one.
   The farm's first job runs `qa/preflight.mjs` on a full render and stops before any shard on a FAIL (not on
   `--draft`, a range or `--force`): run it yourself on the head commit first, the farm is only the net.
   The background command of rule 7: `until [ "$(gh run view <id> --json status -q .status)" = completed ]; do
   sleep 30; done`, no check-ins beside it (about 100 of Survive it EP1's 853 steps only waited). Open the pull
   request when the final clip has passed, not during the build (each check event wakes the thread), and run
   `node qa/preflight.mjs <bench> --quick` on every bench the branch adds before that push.
8. **Deliver** (see "Delivery" below): the MP4, its cover and a `DELIVERY.md` next to it with the one-line check result and Fable's notes in one line each, marked
   applied or not, Sol's rounds (items found, fixed, its last verdict), plus the five timestamps to check with headphones (`node qa/risky.mjs <clip> --sb <sb>`) and the
   viewer read ("would you finish, where would you stop") from review B, and the twelve self-review answers
   (`qa/REVIEW.md`, "Delivering a clip"). For a motion change, add a labelled close-up strip of the moments that changed. Don't post anywhere: Jonny posts by hand.

Fable is the creative director, Jonny is the producer: premise, characters, look, and anything that needs new art
are his call. Skip the reviews only for pure engine tests, and say so.

## Delivery: the gate report

The message to Jonny is the gate report, at most 200 words, plus the post pack. Everything longer (the
self-review's twelve answers, Fable's notes, `qa/risky.mjs` timestamps, check tails, warnings with reasons) goes into
`DELIVERY.md` next to the video in the project files (a fork without a shared project folder: `out/deliver/<clip>/`,
see `START-HERE.md`), and is attached. The post pack follows `docs/rules/posting.md`.

```
WATCH: <video path> (+ close-up crop)
CHANGED: <up to 5 bullets>
BROKEN / UNKNOWN: <warnings left, what Claude can't judge (sound)>
DECIDED (reversible): <choices made without asking>
QUESTIONS: <numbered, each with a default>
POST PACK: title, caption (line 1 situation, line 2 "Which one are you..."), #funnyanimation #animation +1 tag,
comment poll, playlist + slot (reach rules v2)
```

## First 10 seconds, checked at the script stage (Jonny, 1 Dec 2026, ON TRIAL)

Folklore and crime openings lose most viewers between 3 and 10 s, and 15 of 16 cut there from the threat to a new place
or time with a name, country, date or backstory line (read of 1 Dec, project files
`analytics/2026-12-01-first-10s-hooks/README.md`). So before anything is built, run
`node tools/svg2d/hookcheck.mjs lines.json --shots SHOTS.md` on the outline. Every PLACE, TIME, BACKSTORY or AWAY
finding before 10 s posted moves after 10 s or plays over the threat in the hook's place (write that next to the shot);
a NAME note is fine only over the threat in the same place. Staying with the threat never means staying still
(Jonny, 1 Dec: "the first 10 seconds shouldnt get too still just because of this"): a new framing at least every 2.5 s
and real action in each (a character moves, the threat moves closer), as "Pace" in story.md asks. Judged on the next two videos at 24 h: kept if they keep
at least 35 % at 10 s and 60 % of 3 s viewers to 10 s.

## The Sol check: glitches and logic before the full render (Jonny, 18 Nov 2026, on trial)

> **Since 3 Dec 2026 (Jonny, ON TRIAL from the next new video): Sol per part, before the draft; no Sol round after
> it; the draft is the final.** Jonny: "id like to have most item fixed before the first sol round. maybe we should
> cut the post draft sol rounds because they seem really expensive we should catch all bugs and glitches already
> before the draft. optimally the first draft is glitch free and we can use the draft to upload because i rarely see
> a difference in quality between the draft and the full render." Why: the story is locked shot by shot before any
> build (2 Dec), so Sol no longer risks checking something he will change; Sol itself costs no Claude tokens, while
> every post-draft round paid fresh builders to reload the board and libs. The order now:
> 1. **Per part (~15 shots):** the part's builder runs armcheck, headcheck and precheck on its shots, renders the
>    part's strips (`tools/svg2d/strips.mjs`, shot cache) including the cut into the next part's first shot, and a
>    Sol run checks them with `docs/templates/SOL-PROMPT.md` (scope: these shots + Jonny's watch list). A fresh
>    fix batch (builders with the LEARNED bullets, `docs/rules/cards/board.md`) fixes the list, each item PASS/OPEN with its burst sheet (`tools/svg2d/solcheck.mjs`).
>    One go from Jonny, asked with the story lock, covers every part check of the video.
> 2. **The draft:** `board-render.mjs` (the same crf 17 as any full render), the final mix, the posted speed (1.08x), precheck clean
>    over the whole film (CUT_POP and the other cross-shot checks). It goes to Jonny as the video, not as a rough cut.
> 3. **No Sol round after the draft** unless Jonny asks or sees a glitch himself; then only the named shots are fixed
>    and re-rendered from the cache.
> 4. **His OK on the draft = delivery:** no separate full render; covers, post pack and PRs follow.
> The steps below stay for a video started before 3 Dec and for a Sol round Jonny asks for.

Jonny, 18 Nov 2026: "rough draft to me for story check, if the story is approved, send it to codex sol xhigh to check
for bugs, glitches and logic issues. then fix the bugs, glitches, send to sol again, if approved full render." The
same day a draft reached him with 27 glitches a Sol check had already listed "for polish", and he asked why they were
ignored. So his check stays early and cheap (the story, on a rough draft), and nothing gets a full render until Sol
has passed it. The order:

1. **Rough draft -> Jonny, story check** (rule 2). Sol does not run before it. No glitch list goes along "for polish".
2. **Story OK -> polish and the draft checks** (steps 3-5 of the order of work), so Sol sees the version that would
   be rendered.
3. **Sol checks the draft** for bugs, glitches and logic issues. Sol is GPT-6.2 Sol on xhigh in the Codex CLI on the
   producer's PC, signed in to ChatGPT (no Claude tokens; about 10-15 min), run through a Remote Control session:
   `codex exec --skip-git-repo-check --sandbox workspace-write -m gpt-6.2-sol -c model_reasoning_effort="xhigh" -o answer.md -`
   with the prompt on stdin. In the Remote Control session it is ONE command with full paths and codex's own
   `-C "<pack folder>"`, no `cd` and no `;` chain: `Get-Content "<pack>\prompt.md" -Raw | codex exec -C "<pack>" ...
   -o "<pack>\answer.md" -`. The PC's allow rule (`D:\viral engine\.claude\settings.local.json`: `codex exec *`,
   `Get-Content *`) only matches that form; a `cd` in front sent the whole line to the safety check, which refused it
   (Banshee + Krampus, 3 Dec 2026), and the same form ran unblocked minutes later. Sol has no checkout of the engine, so the prompt is self-contained: the story chain
   (one line per beat with its time), Jonny's story notes, and full paths to the draft's contact sheet, phone sheet,
   cut strips and the 10-15 fps strips of every contact (`qa/contact.mjs`, step 5). Never the video file. The prompt
   is `docs/templates/SOL-PROMPT.md`, filled: it carries **Jonny's watch list** (2 Dec 2026: "sol should look out for
   weird character movement and character design especially arms, feet and heads/necks, also for contact glitches and
   weird unnatural looking scenes or movements, but also generally for glitches"), then logic issues, each item with
   its time and phone-size weight, and a last line `VERDICT: PASS` or `VERDICT: FIX <n>`. Sol may write its answer to its own file: collect both.
   **One go for both rounds** (Jonny, 1 Dec 2026, ON TRIAL): the PC's safety check refuses `codex exec` unless the
   producer's own fresh ask is in the thread, and on 30 Nov - 1 Dec three videos sat for hours overnight waiting for a
   go per round. So each video's thread asks ONCE, early (in the message with the rough draft for the story check),
   for one go that names both rounds of that video, e.g. "go sol r1 + r2 for El Coco" (round 2 runs only if step 5
   calls for it). That message is passed as the
   `message_id` of the Remote Control session for round 1 AND round 2, with instructions saying it is his ask and to
   report a refusal, never work around it. The same ask gives the copy-paste fallback: the exact command and folder
   (in PowerShell he may `cd` into the round's pack folder under `D:\viral engine\codex-image-trial\out\`,
   then `Get-Content prompt.md -Raw | codex exec ...` with the line above; his own typing needs no allow rule) so he can start a round himself. Never try to get around the safety check. Judged on the next four videos: kept if no video waits
   on a missing go between round 1 and round 2.
4. **Fix every item it lists**, then draft and re-cut the strips of the named shots (svg2d: `node tools/svg2d/strips.mjs
   <board> <video> <dir> --shots <ids>`) and confirm each item in its strip before calling it fixed; per item, the
   burst sheet around Sol's own times (`node tools/svg2d/solcheck.mjs <answer.md> <video> <dir> --before <the draft Sol saw>`)
   shows the old draft's frames (WAS) above the fixed draft's (NOW) at each time, index.md is the PASS/STILL list, and
   proof.jpg shows every item WAS | NOW on one sheet: the director checks it in full before the next Sol pack. A logic fix that
   would change the story Jonny approved goes to him as a question with a default instead.
   **Before every Sol pack, the pre-Sol check** (Jonny, 1 Dec 2026: catch glitches before Sol, not after; ON TRIAL):
   `node tools/svg2d/precheck.mjs --scene <board.mjs> --video <draft.mp4> --lib <clip lib.mjs>` runs every automatic
   check in one go (scalecheck, framecheck, motioncheck with SNAP / DEAD_HOLD / CUT_POP, openingcheck at the posted speed, ~15 s)
   and writes PRECHECK.md next to the draft. It also runs `tools/svg2d/armcheck.mjs` (2 Dec, from Setagaya: 17 of Sol's
   40 were arm and body joins): ARM_RATIO, ARM_LONG/SHORT, ELBOW_UP, CROSS (sleeve across the chest), CUFF_GAP, ARM_POP
   from the arms the board draws, no render; a rig with its own arms calls `logArm` (limbs.mjs). It runs FIRST right after
   the board is built, before the first draft render (Jonny, 2 Dec 2026: "the arms should be checked even before the draft
   so we dont waste token on double checks"); the precheck run here only confirms nothing came back. `tools/svg2d/handcheck.mjs`
   does the same for hands (3 Dec, Sol's most common kind, 36 %): HAND_ALONE (no arm meets the wrist), HAND_EDGE (fingers at
   the frame edge, arm out of shot), HAND_SIZE, WRIST_BEND, HAND_IN_FACE, HAND_POP, HAND_SNAP; attachedArm and mittHand log
   their hands, a rig with its own hands calls `logHand` (limbs.mjs) once per hand, in the same units as its `logArm`.
   `tools/svg2d/contactcheck.mjs` does it for contacts (3 Dec, 33 % of Sol items, sliding feet 13 %): GRIP_GAP, HELD_NO_HAND,
   REACH_SHORT, PROP_FLOAT / SINK / SLIDE / POP, OFF_EDGE, NO_SUPPORT, FOOT_FLOAT / SINK / SLIDE / GLIDE; the board logs each
   movable prop (`logProp`), each surface it rests on (`logSurface`) and each foot (`logFoot`), lib/contacts.mjs.
   Contacts are computed, not placed (Jonny 3 Dec): `gripTarget` (wrist from the prop's grip point), `heldProp` (prop from the
   hand's grip point), `restOn` (base on a `surface`), `plantFeet` (feet from the body's travel; `stopAt` ends a walk with both
   feet down). They log themselves, so contactcheck judges them with no extra call. `tools/svg2d/cutcheck.mjs` compares both
   sides of every cut from the same logs (3 Dec; pops at cuts 25 %, and motioncheck's CUT_POP only sees one-frame spikes):
   CUT_HOLDER, CUT_STATE (give a prop `state`), CUT_GONE / CUT_NEW, CUT_POSE, CUT_REACH, CUT_TILT; a cut to a new moment gets
   `cut: "time"` on its TIMELINE shot. Give every hand, arm and head an owner, or nothing pairs across the cut.
   PRECHECK.md opens with LOOK FIRST (2 Dec, from Perchta: 7 of its top 10 were in Sol's round 1, among them the
   blocking jump to the window): the 10 biggest pose jumps inside shots with a burst sheet each in `look-first/`; the
   director looks at all 10 before the Sol pack and fixes, marks "intended" or lets each go.
   Fix each finding, or mark it "intended: <why>"; the intended ones go into
   the Sol prompt as known so Sol spends no items on them. Goal: **Sol round 1 under 15 items** (17 videos 28 Nov -
   1 Dec: 39 on average, 667 items: hands 36 %, prop contacts 33 %, pops at cuts 25 %, light and colour jumps 22 %,
   small or cropped figures 18 %, sliding feet 13 %). Each video's round-1 count goes in its ledger row; a repeat kind
   that keeps coming back gets the next check. Judged on the next four videos: kept if round 1 falls clearly below 39
   (target 15), taken out if it does not move. What no check can see (hands joined to arms, grips, what carries over
   a cut, light following its cause, in-between poses) is staged right from the start by Part B of
   `docs/rules/design-guide.md`; when round 1's answer arrives, sort its items into B1-B12 and add the new kinds there.
5. **One targeted round is the default** (Jonny, 2 Dec 2026: "some are good with one sol round ... we should tell sol
   especially what to look out for then one round should be good"; ON TRIAL). After round 1's items are fixed and
   confirmed on their strips, go to the full render. **Sol checks again (round 2)** only when round 1's fixes changed
   how a character is built or moves (rig, arms, heads, walks, reaches) or an item cannot be confirmed on its strip;
   the thread names the reason. Round 2 gets its previous list ("are these fixed, and is anything new?"), and every
   item it lists is fixed. Judged on the next four videos: kept if no glitch from the watch list reaches Jonny on a
   one-round video. **Two Sol rounds per video, no more** (Jonny, 20 Nov 2026: "2 rounds of finding bugs with sol
   should be enough"). **Stop at good enough at phone size** (Jonny, 1 Dec 2026, ON TRIAL): third fix rounds brought
   little, so there is no third round and no extra fix pass after round 2. Fix what round 2 lists that shows at phone
   size, then render and deliver with an honest LEFT list in the gate report and DELIVERY.md (each open item, its time,
   one line); Jonny decides whether any of it matters. Judged on the next four videos: kept if he asks for a fix on
   fewer than one in four of them.
6. **PASS or round 2's items fixed -> one full render** (step 7 of the order of work), then delivery. DELIVERY.md names Sol's rounds and
   items found and fixed; the ledger row counts Sol rounds in its check-fix rounds.

A producer without a ChatGPT plan (a fork) skips steps 3-5, and the delivery says so. **On trial** from 18 Nov 2026:
the six videos in production that day are the trial. It stays if no glitch Sol saw reaches Jonny and the full renders
stay at one per video; Jonny decides after those six.

## Several videos overnight (Jonny, 1 Dec 2026)

Jonny wants to come back in the morning to four finished videos or drafts, and asked whether two render slots at a
time would help. Measured on 30 Nov - 1 Dec: no. Each video thread renders in its own cloud machine (svg2d: headless
Chromium + ffmpeg, 4 cores each; full renders ~20 min, ~60-70 min for a 106 s video), so four renders never wait on
each other. The producer's PC only runs Sol checks and Codex covers, which run on OpenAI's servers and barely load it
(Sol sessions run in parallel, 28 Nov). What made videos sit overnight was the go per Sol round, fixed by "One go for
both rounds" above. So: no render slots and no cap; four videos run side by side. Two limits stay: inside ONE thread,
one heavy job at a time (VoxCPM voices and soundgen together crawled on 4 cores); and a heavy local job on the PC
(an engine render or voice read there) runs one at a time. Tokens are the same in parallel as in a row.

## Keeping rules in the repo (15 Nov 2026)

Other creators run this repo from a fork with their own Claude, and their Claude knows only what is in the repo. So a
new standing rule from the producer (a note that applies beyond one clip) goes into the fitting rule file the same day:
creative rules in `docs/rules/story.md`, build lessons in `docs/rules/clip-lessons.md`, posting in
`docs/rules/posting.md`, a series' rule in `docs/series/README.md`. One small PR, replacing or merging an older line
rather than adding beside it. Project memory may point to the rule; it is not the only copy. A clip's delivery says
which rule lines it added.

## The improvement loop (Jonny, 10 Nov 2026)

Written by Claude for Claude on Jonny's ask: the workflow and the engine improve themselves in tokens and time while
quality stays the same or rises. It replaces "Measuring the new workflow" and the Trial lines in docs/STATE.md.

Goal: every video takes fewer steps and fewer minutes than the last comparable one, and Jonny's score does not fall.
Jonny judges finished videos; numbers only say what they cost. There is no budget and no target total. You remove
wasted work, and you prove it.

**Before the first step of a video**

1. `node tools/ledger.mjs` prints the two newest fixes on test and the last two ledger rows (ON TRIAL from 25 Nov
   2026, was ~15,000 characters; `--fixes` prints every fix, `--all` every row). Write in the clip's notes which count
   that fix should lower.
2. Pick the comparison video: the earlier one closest in length and in new things (props, effects, sets, format).

**While building**

3. The third time you do the same kind of step for the same reason, stop. That is waste showing itself live. Write
   one line in the notes (what repeated, why) and change the route. These lines are the causes for the ledger, so
   nobody re-reads a transcript later.
4. When a check fails, note whether the fault can be seen in the frames. A fail nobody can see is the check's fault,
   not the clip's.

**After delivery, in a short thread**

5. Add one ledger row with one command (`node tools/ledger.mjs add ...`): length, new things, rule 8's five counts,
   check fails seen and unseen, steps, minutes from brief to delivery, machine minutes, director model and effort,
   cost, Jonny's score, each note he gave. Unknown is `?`, never a guess. The counts come from the thread's own
   transcript: `node tools/ledger-count.mjs --from <time of the brief> --to <time of the delivery>` (under a second).
6. Judge the fix on test against the comparison video. Count fell and score held: keep it. No drop after two videos:
   take it out again. Nothing stays on belief.
7. Pick exactly one next fix. A fault that reached Jonny's eyes always goes first. Otherwise the largest of: the
   biggest waste count, the slowest engine command times its runs, a check with unseen fails in two videos.
8. Build it as deep as it will go: first an engine or helper default so it cannot go wrong, then a warning or check
   at the earliest step, then the template or vocabulary sheet, and a rule line only as a last resort, replacing an
   old one. A lesson kept as text is paid again in every thread.
9. Keep it small: it must cost less than it saves over the next three videos. A fix that changes what the video
   looks like is proven on a finished video Jonny judges; any other fix by a before and after number. It goes to
   Jonny as one small pull request and waits for his word: the same go as the clip's PR (Delivery gate). The ledger's
   "Fix on test" names it.

**Every fifth video**

10. Prune. Take out checks, tools and rule lines that did not fire or were not used in five videos. Ask whether this
    loop paid for itself in the ledger, and cut the steps of this section that did not.

Never trade quality for a number, never skip a check to improve a count, and never ask Jonny to judge anything but a
video.
