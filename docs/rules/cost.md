# Cost per video: small threads, one design, builders fix (Jonny, 2 Dec 2026, ON TRIAL)

Why: measured on 2 Dec 2026 (each thread's own usage record, list-price dollars), a video made the 1 Dec way cost
about twice an older one: Axeman $110 against $36-78 for the seven videos of 29-30 Nov. Three causes:
- **Every step re-reads the whole thread.** Threads ran at 300-360k tokens per step (29 Nov: ~145k); about two thirds
  of the director's bill is this re-reading (one step at 300k is about 8-9 cents). The Axeman took ~1,000 steps.
- **Design was paid two or three times**: Opus design, Fable fixes (13-15 + a 2nd round), then Fable people redraws and
  a look change after the draft existed (Villisca: $40 of Fable before draft 1).
- **The fixing ran in the most expensive place**: Sonnet builders did $12 of the Watcher, $0-4 of the 1 Dec videos;
  Sol's 30-50 item lists were fixed inside the director's thread.
Read with all numbers: https://claude.ai/artifact/3Hj6i1yN9LLW1Lokz8VC8M. Length (90-120 s) is Jonny's quality call
and is not cut here. No fixed budget per video (Jonny, 10 Nov); the trial compares cost and quality.

## Builders are back (Jonny, 2 Dec 2026: "we should use the builders again ... build our workflow around quality and efficiency")

Why they vanished: a builder never writes the clip, the camera or the acting (8 Nov), and in an svg2d video every
shot is one board file holding all three, so directors stopped handing work out. The line stays where quality needs
it, and the mechanical work goes back to builders:
- **Director (Opus) keeps:** story, staging, camera, acting, timing of beats, which Sol items to fix and how, every
  look decision, the check of each builder result on strips and sheets.
- **Builder (Sonnet 5.5 high) does, from a numbered list with exact numbers:** Sol items the director has turned into
  a fix (shot, what, number), contacts and grips, pops at cuts, positions and timings already decided, precheck
  clean-up, a set, prop or plate from the Opus spec, sound picks, strips and sheets. It may edit the board file for
  exactly those items and nothing else, and reports in under 30 lines.
- **Senior builder (Opus, high):** rig items (arms, heads, bodies) and new checks or tools, in its own fresh context.
- Quality guard: a builder's change that touches acting or camera is sent back; two builder rounds on one item,
  then the director takes it.

## The four rules

1. **A fresh, small context per phase.** The phases are: story (options, script, first-10-s check), design, board build
   and rough draft, each Sol fix round, delivery (final, cover, post pack, PRs, improvement loop). The director hands
   the board build and every Sol fix round to a subagent that starts fresh with the clip's `NOTES.md`, the brief or
   list for that phase and the files to touch, and gets back a short report (under 30 lines: what changed, what is
   still open, where the sheets are). The director keeps only decisions in its own thread and reads sheets, not code.
   Keep `NOTES.md` current at each phase end: it is the hand-over.
2. **Design once, then freeze the look.** Fable 5.2 designs people and creatures, Opus sets, props and light, one
   Fable check of the combined sheets (`docs/rules/design-brief.md`), all before the board is built. After the rough
   draft exists: no restyle, redesign or people redraw, only fixes of something truly broken (a Sol item, a blocking
   glitch, Jonny's own note). A new look idea goes to the next video.
3. **Builders fix the Sol lists.** Each Sol round's numbered list goes to a builder subagent in its own context:
   Sonnet 5.5 high for measured or mechanical items (positions, timings, contacts, pops), the Opus senior builder for
   rig items. It gets the list, `NOTES.md`, the files and design-guide Part B. Items that change acting, camera or
   story stay with the director. The director checks the builder's strips and precheck, then drafts. Max 2 Sol
   rounds stays.
4. **Read only what the phase needs.** Not whole rule files at the start; each phase reads its card below, and a
   full section only when a step needs it. Open sheets and images only when a decision needs them. Merges, covers
   and post packs stay short.

## Phase cards (read the card, then only the sections named)

| Phase | Read | Done when |
|---|---|---|
| Story | `story.md` 1 and 2, `workflow.md` "First 10 seconds", the topic check | options picked, script passes hookcheck, voices read |
| Design | `design-brief.md` (the process + checklist), `design-guide.md` A0 + the sections the subjects need | one Fable check passed; look frozen from the rough draft on |
| Board + rough draft (subagent) | the board brief, `NOTES.md`, design-guide Part B, `clip-lessons.md` | rough draft rendered, strips cut, sent for the story check |
| Sol round (subagent) | the Sol list, `NOTES.md`, design-guide Part B, `workflow.md` "The Sol check" | every item fixed or named open, precheck clean |
| Delivery | `workflow.md` "Delivery" + "The improvement loop", `posting.md` | final at 1.05x, cover, post pack, ledger row with the thread's cost |

## The trial

- Starts with the next new video; the five running on 2 Dec (Mano Peluda, Bloody Mary, Aufhocker, Villisca, Setagaya)
  use rules 2-4 for the rest of their work.
- Each delivery's ledger row adds the thread's cost (`get_session` usage `cost_usd`) and the thread size per step.
- Judged on the next new video (a trial measure, not a budget stop): thread size per step mostly under ~180k, no
  redesign after the rough draft, cost per posted minute near the Watcher's (~$40 a minute, 29 Nov), Sol round 1 no
  worse than the last videos and Jonny's verdict on the video no worse. If a rule misses, it is named and changed.
