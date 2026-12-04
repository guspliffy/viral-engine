# NOTES: legend-tokoloshe (The Tokoloshe, Nguni / Zulu folklore, South Africa)

## STATE (build thread "Build Tokoloshe folklore video", 4 Dec 2026 ~13:20 Berlin; builders + helpers read THIS first)
- Story LOCKED 4 Dec 13:11 Berlin (Jonny): hook O3, ending E1, rest OK; 22 swipe-review fixes in STORY.md. Posted 1.08x.
- Look: folklore painterly only (Erlking / La Lechuza / Night Marchers), never the crime look, no kit skins.
- Care: living belief. No witch, no human summoner, no mockery; creature = river creature, never a caricature of a person.
- Route = Changeling/Adze route: Sol look lock (creature sheet + 4 hero frames + build prompts) -> Jonny OKs once ->
  look module from legend-erlking/changeling look, people = PORT of the approved Erlking/Changeling people rig, creature
  by an OPUS senior builder from Sol's prompt, sets as FLAT screen-space paintings from Sol refs (Changeling lesson:
  3D room projection burned 120k) -> combined sheets -> ONE Fable check -> shot spec by part -> builders -> Sol per part
  -> farm render (draft = final) -> 1.08x -> deliver + post pack (#folklore #animation #tokoloshe) + loop.
- COLOURS: every colour from Sol (build-prompt hex, gaps sampled from ref/*.jpg); Fable palette yields to Sol.
- Files: STORY.md, SWIPE-REVIEW-1.md, lines.json (33 lines; N reaper-ref, G legend-grandma-ref, K zoe-girl-D3),
  SOL-LOOK-PROMPT.md (@@CREATURE@@/@@PEOPLE@@ filled from Fable), CREATURE-BRIEF.md + DESIGN-PEOPLE.md (Fable).
- hookcheck: 1 WARN PLACE L02 "In South Africa..." at ~2.7 s: intended, said OVER the threat in the same place (shot 2,
  eyes under the bed), no cut away. Length est. ~93 s posted.
- Voices: read in the container (VoxCPM) -> out/legend-tokoloshe/voice (not in git; farm takes them via --extra).

## HAND-OFF (build thread part 1, 4 Dec ~13:45 Berlin, context 175k: next thread starts from HERE)
- DONE: hookcheck; voices read (33 takes, EXIT 0) -> copied to /mnt/project-files/videos/folklore-legend/tokoloshe/voice/
  (+ READ-LOG.txt); a new container copies them to out/legend-tokoloshe/voice (no re-read). OPEN voices: Whisper misheard
  short "Gogo" lines (L10 "Coco", L11, L24 garbage; L02 "Tokoloche"): Jonny's ear decides; if bad, re-read with a "say"
  map ("Go-go") for L10/L11/L24 only.
- DONE: Fable CREATURE-BRIEF.md (frog/otter/fish animal; STORY's "old wrinkled face" = toad folds under the jaw, never a
  human face; reach 62 u toes / 72 u hop -> mattress edge 84 u on full bricks, 73 u with one brick out; beds <=110 u apart)
  + DESIGN-PEOPLE.md (girl 138 u 1:5 cream nightdress, indigo dot pocket; gogo 158 u stooped, indigo dot doek, rose
  nightdress, limp = greyer + one slow breath). Fable defaults: no tail, cropped hair.
- DONE: Sol look lock round 1 on 6JGB9 (RC from this thread, pack orphan tmp-sol-tokoloshe c44a3f1) ->
  D:\viral engine\out\sol-tokoloshe\ 5 PNG + tokoloshe-build-prompts.md. Re-run asked for images 3 + 4 in 9:16 (4 staged
  wrong: creature mid-bed, girl at foot) -> RC may still be running; its report lands in the thread.
- NEXT 1: fetch the 6 files (from a thread that did NOT start RC = coordinator, device_stage_files) into
  /mnt/project-files/videos/folklore-legend/tokoloshe/design/ + storyboards/series/legend/tokoloshe/ref/ (jpg) ->
  look card to Jonny (1* use these / 2 repaint one / 3 more). Stop RC after the fetch.

## PART 2 (build thread part 2 "Finish Tokoloshe folklore video", 4 Dec ~13:40 Berlin)
- NEXT 1 DONE: 5 PNG + build prompts fetched -> /mnt/project-files/videos/folklore-legend/tokoloshe/design/, ref/*.jpg,
  SOL-BUILD-PROMPTS.md; voices copied to out/legend-tokoloshe/voice; cost hooks installed (cloud-setup.sh).
- Look card posted (1* use these). Watch-outs: ref 4 bed tilts like a ramp -> build gogo's bed FLAT on its bricks,
  tip only when the bricks are pulled; creature reads as toad (webbed feet, reed mane, jaw folds).
- Jonny 13:41 Berlin on round 1: "the tokoloshe could look even scarier and more dangerous" -> Fable creature v2
  (CREATURE-BRIEF.md v2 + SOL-ROUND2-CREATURE.md: gaunt drowned eel-otter on all fours, head below shoulders, slate-grey
  corpse skin #66777a, ribs, pinpoint glowing eyes, jaw hinged behind the eyes, needle teeth, black gums, red gills,
  hooked black claws (3 lobes + thumb), flat eel tail 36 u, rotted flank patch; reach numbers unchanged).
- Sol round 2 (SOL-LOOK-PROMPT-R2.md, RC on 6JGB9, 13:47-13:59 PC time) -> images 1-4 *-r2.png + SOL-BUILD-PROMPTS-R2.md
  (ref/*-r2.jpg; project design/). Image 5 (nest) stays round 1. Bed in r2 image 4 is level (fixed).
  Sol's own misses: sheet hands show 4 claws (spec: 3 lobes + thumb), frame 0 arm short of 1/4 height + lamp brighter
  than the hand, hero creature 42 % of height (spec 55 %): BUILD from the spec numbers, not the image sizes.
- LOOK CARD r2 posted 4 Dec ~14:05 Berlin. LOOK LOCKED: Jonny tapped "Use these" 4 Dec 14:21 Berlin (r2 images 1-4 + round-1
  nest 5). NO sets/builders started yet. HANDED OVER at 165k to a part-3 thread: start at NEXT 2 below.
- COST so far this thread: Fable creature v2 ~78k subagent tokens; thread at ~160k at card time.
- ON LOOK OK (same turn, from THIS report, not the conversation): if this thread is past ~170k, hand off to a fresh
  part-3 thread at once; else NEXT 2 below (sets helper) + NEXT 3 builders. T4 creature builder works from
  CREATURE-BRIEF v2 + SOL-BUILD-PROMPTS-R2.md + ref/*-r2.jpg (round-1 creature refs are OUT).

## NEXT (in order)
2. On look OK (same turn): DESIGN-SETS.md (Opus helper): round thatched house interior (two iron beds on bricks, enamel
   bucket + ladle, paraffin lamp, wooden shutter window, grass mat), moonlit yard + river reeds, morning light state.
3. Builders: T1 look module, T2 sets, T3 people port (girl ~10, gogo), T4 creature (Opus senior). Max 3 at once.
4. Combined sheets -> ONE Fable check -> one fix round -> shot spec by part (3 parts: 1-12, 13-24, 25-36).
