# Story and house style: what makes a video ours

These are the producer's standing creative rules (Jonny, Oct-Nov 2026), collected from his notes on finished videos.
They apply to every new video, on this repo and on any fork. The engine rules (`docs/rules/output.md`, sound and checks)
and the order of work (folklore and crime: `docs/rules/cards/README.md`; 3D clips: `docs/rules/workflow-3d.md`) still apply; this file says what the video must BE. Where a brief or a
series format says otherwise, the brief wins and the departure is named in the delivery. Series-only rules are in
`docs/series/README.md`. A new standing rule from the producer is added here the same day (see "Keeping rules in the
repo" in workflow.md).

How the producer judges: he watches the finished video on a phone, like a viewer, frame by frame. He judges videos,
not scripts or plans. Audience numbers decide packaging, not his score (`docs/rules/posting.md`).

## 1. The story

- **The story spine** (Jonny 22 Nov, every video; the Siren myth channel opens the same way): scene + a name + a weird
  rule -> stakes -> hide the twist, tease the twist -> ending. The name comes first and the rule right after it, then
  what is at stake: "We're live. Tato, age seven, just asked for burgers." Dad, eyes on the road: "Say 'We have
  food at home'... and you eat it." The twist is hidden but teased two or three times (a stomach growl, a glance),
  and the ending pays off the rule. Every outline names its rule, its stake and its teases.
- **The story tells the rule, nobody announces it** (Jonny 26 Nov, every video; refines the spine above): the rule
  is never introduced with a meta line such as "In this house, there is one rule", "At this table, one rule" or
  "One rule:". His words: "This is boring and states out that there is a rule but the rule must tell itself
  naturally." The rule comes inside the story as a short command, warning or consequence a character says or does:
  "Don't drink it." "Don't touch it." "Swallow that and it glues your stomach shut." A shown rule counts too (a hand
  slaps the cookie jar shut, a sign on the fridge, a look). The rule itself stays, said by about 6 s; only the
  announcement goes. Outline check: search the lines for "one rule", "the rule" and "there is a rule"; each hit is
  rewritten as the command itself.
- **Curiosity power words, pushed to the extreme** (Jonny 26 Nov, future videos, ON TRIAL): spoken lines and the
  hook use more curiosity power words, or the extreme form of a normal word: "This is too dangerous." "The most
  mysterious thing..." "Never", "forbidden", "nobody knows", "the worst". A plain "This is dangerous" becomes "This is
  too dangerous". Use them where the story earns them (the opener, the rule, the turn), not on every line, so they
  keep their punch. Outline check: the opener and the rule line each carry one.
- **Suggestions, not a formula** (15 Nov, from the MrBeast study, on trial): the rules below guard against failures
  we have seen; they are not a recipe for the story. MrBeast's warning: strict beat checklists make every video look
  the same after about ten. So each new episode changes at least one visible thing about its shape from the last one
  in its series (opening, structure, setting, music, who wins), and the delivery names what changed. A series is
  reviewed after about 12 episodes and paused before it goes stale, even when it still does well.
- **Never the same outcome twice in a series** (18 Nov, ON TRIAL, from YouTube's monetization policy): YouTube does
  not monetize channels where "characters are put in the same situation over and over again with the same outcome"
  (templated storylines); a series with a fixed cast is fine when each episode has its own storyline. So a series
  keeps its format, but each new episode changes the situation AND the way it ends (who wins, what the catch costs,
  how it resolves), and the outline names how its ending differs from the last two episodes.
- **Can you picture it?** (15 Nov, on trial): before any work, the idea is written as one title line a stranger can
  picture at once ("world's largest firework" works; "a stock-picking monkey" bombed and no title or thumbnail could
  save it). If the picture is unclear, change the idea, not the packaging.
- **A topic the audience already knows, with action** (19 Nov, Egypt EP04 Serapeum redo dropped after two glitch
  rounds; Mona Lisa and unknown-hero facts lost viewers early): before a build or a redo, ask whether OUR viewers know
  the subject cold and whether it has physical action. An unknown site or a calm documentary debate is dropped before
  staging, however good the format. Check the topic first; polishing never saves it.
- **Topic check** (19 Nov, on trial): right after the title line, run `python3 tools/topic-check.py "<title line>"`
  and put `TOPIC CHECK: HOP / FLOP / UNCLEAR, <why>` + the 3 closest real videos in the outline. It warns, never
  decides: a FLOP goes to the producer with the evidence. Rules and the 30-post trial: `docs/research/topic-check/README.md`.
- **One chain of cause and effect** (10 Nov): every beat happens BECAUSE of the beat before it, written as "X, so Y,
  so Z" from the first second to the last frame. A beat joined by "and then", a time jump or a card is rewritten or
  cut. One mistake or one want starts the video and the last frame answers it. For every outcome ask "what on screen
  causes this?" and show the cause in the same shot or place; a character may say the reason in one subtitled line
  when the picture alone could be missed. "Elsewise the viewer is just wondering why he watched the video."
- **Mystery and explainer outlines use "But" / "Therefore"** (15 Nov): each beat after the first starts with "But"
  (a fact that breaks the last claim) or "Therefore" (the step it causes). Any "and then" beat is rewritten.
- **Speak in clear images** (15 Nov): each beat is one obvious action a child could name (he can't pay for the coffee;
  a gun at the counter; he puts the bags on the floor himself). Vague pictures (empty pockets, a mask) do not read.
- **Realistic, not absurd, when the title promises reality** (11 Nov): "more extreme" means a more extreme SCENARIO,
  not sillier events. Real stakes and consequences (hunger, thirst, no toilet, heat, tempers), a bit of comedy from how
  the friends behave, no absurd physics or magic escalation, an ending that follows from the situation.
- **Teach something real when the title promises know-how** (Survive it, 12 Nov): 5-6 real steps from real advice,
  each acted on screen and named; every need the story raises (water, food, a way out) is answered on screen.
- **World logic** (31 Oct): every turn, transition or background change has its cause on screen first, and every
  character in the shot follows it. Nothing grows out of nothing (branches attach to trunks). Copy nature: before a
  new scenery element, write down how it is in nature (spacing, sizes, clumps, what is broken) and build uneven.
- **The power is used on what it is about** (a money copier copies bills, not wallets). **The catch is the story's own
  consequence, shown big**, never a fun fact in lettering.
- **An outcome the story turns on gets its own shot** (the bear fleeing), not a turn inside another shot. When a
  character is meant to die or lose, show it (thrown out of the picture); a deadpan face is unclear.
- **A real fight is a real exchange**: lunge, block, hit, fall, with rigged opponents, never a crowd prop sliding.
- **Relatable, not random**: each character mirrors a real human trait in the situation ("that's me / that's my
  friend"). Research how real people behave first, then give each character one habit through their signature.
- **Show facts happening, never a host listing numbers** (explainers, 13 Nov): the host does something in every shot
  and others react, open on the evidence, a change at least every 3 s, numbers count up or punch in on screen.
- **Plan the feeling of each beat** (15 Nov, on trial, from the Dr Plants study): the outline names the ONE feeling
  the viewer should have at each beat (sympathy, awe, stress, relief, sadness, joy...), with at least three changes
  per video, and each beat is staged for its feeling. His ant film: one queen alone (sympathy), builds an empire (awe),
  war (stress), they win (excitement), the ants bury their dead (sadness). A beat with no feeling is cut. Viewers come
  for what happens to the character, not for the spectacle: a big moment no one cares about does not count.
- **A fact goes in only when it pushes the story** (15 Nov, on trial): every real fact is the cause of the next beat
  ("ants build graveyards", so after the war they carry their dead there), never a pause to teach. "As soon as the
  viewer knows they're learning, they leave."
- **A new turn about every 45 s in long films** (15 Nov, on trial): in a film over ~2 minutes, each block or part
  opens on a new twist, fact or question that re-hooks the viewer (MrBeast: one storyline can't hold a long video
  alone). Put them at the block joins, and say in the outline what each one is.
- **Aim for 90-120 s** (1 Dec 2026, producer: "generally we still should aim for 90-120sec for the video but we would
  still need them to be interesting so the story needs to be told well"): posted length (1.08x, posting.md) of new videos; reached
  with real scenes (a second act, a rule tested and broken, escalating scares), each passing the bored check. Script
  check: `tools/svg2d/hookcheck.mjs` notes a script under 90 s or over 120 s posted from its words.
- **Plan new ideas at about 80 s** (20 Nov, older; the 90-120 s aim above wins): finished
  videos were sped up 10-25 % then; since 3 Dec 2026 the posted speed is 1.08x (`docs/rules/posting.md`), and length
  is fine when every beat is interesting (30 Nov: "the story just needs to be packed properly"). The extra length
  comes from real beats (another turn, a plant and payback), never padding, slow holds or repeated lines: a drop is a story problem, not a length problem.
- **60 s+ videos: a turn every 10-20 s** (18 Nov, ON TRIAL, from the story study; a rule only once finished videos
  prove it): the "X, so Y" chain above and the But / Therefore outline now apply to every series, not only mysteries.
  In a 60-90 s video the outline shows a "but" (it gets worse or flips) every 10-20 s and names the one number that
  keeps moving in the picture (heat, minutes, money, people left). Model: a 1,120-subscriber channel's 8 min "stuck in
  a sauna with your crush" got 373K views in 3 days with a new, worse problem every 20-40 s.
- **Plant early, pay back at the end** (18 Nov, ON TRIAL): write the last line first, then plant 2-3 small things in
  the first quarter that the ending pays back or makes the viewer re-read (a brand-new wristband, a nickname used too
  early, an insult that comes back word for word). The outline lists each plant next to its payback.
- **Second loop at about 70 %** (18 Nov, ON TRIAL): just before the first question is answered, open a new one (a
  secret "there's something I need to tell you", the catch, a choice) so it carries the viewer through the climax.
  The outline names it.
- **A laugh at the low point; one break in every ladder** (18 Nov, ON TRIAL): the worst moment gets a small joke that
  releases tension without solving anything (the phone dies on the friend's text "How's it going? ;)"). An escalation
  ladder (the same joke, bigger each time) gets one step that breaks the pattern, so it does not go numb.
- **A narrator with a predictable opinion** (18 Nov, ON TRIAL): each series' narrator (or Spud) has one fixed attitude
  the viewer learns to predict; the facts come out of that trait ("when you get nervous, facts fall out of your
  mouth"). Narrator lines vary in length (short, medium, long), never all the same.
- **Science staircase** (any story around a real question, 14 Nov): stake and clock on screen, the real method tried
  at rising scale with each number SHOWN as a picture (4 friends fail, 40 creep, 250 make it), it nearly works, fails
  at the last step, then the turn. Real numbers carry a source on screen, own estimates are marked "≈".

- **Bored check + tension sandwich** (Jonny 30 Nov, every story): after writing, read the script as a viewer and mark
  every spot where they would get bored (an explaining line, two quiet beats in a row, a repeat, a date or fact over a
  calm wide), then fix each one (cut, show it in action, or put a danger sign in the shot). Low-tension moments are
  allowed and wanted (calm before the storm), but each one sits between two higher-tension moments, never two lows in
  a row. The outline carries the check as a table: spot, why bored, fix.

- **Never child abuse in true crime** (Jonny 1 Dec 2026: "no episodes with child abuse! never"; same day: "for
  folklore this is okay but not for true crime since ths is true"): no real case that involves child abuse is ever
  offered as a true crime option, not even with an "against" note (Mr Cruel was). Legend figures that beat or eat
  children are fine for folklore. `tools/topic-check.py --crime` blocks known words and cases; name the case.
- **Story tension study, six rules** (29 Nov, ON TRIAL on the next three new story videos: Baba Yaga draft 2,
  Hinterkaifeck draft 2, Ghost Month night; study doc https://claude.ai/artifact/B8M9MnJbyKAepnZYvTDUUF). They add to
  the spine, hook pattern, attention anchor and rehooks above; they replace nothing.
- **Story first** (Jonny, 2 Dec 2026, ON TRIAL): the whole story is written, reviewed and locked before anything is
  built: `docs/rules/story-first.md`.
- **Curiosity chain** (Jonny, 2 Dec 2026, IN FORCE; makes T1 below a standing rule): retention is won by the hook and
  the telling, not by length. The hook opens a strong curiosity gap; the outline carries a chain table (question opened,
  where answered, the BIGGER question that answer opens) and no answer lands without a bigger open question right after it.
  - **T1 Question ladder:** the outline names the main question and 2-3 ladder questions with the second each opens
    and closes; each answer raises the next question. At most 1 main + 1 small question open in 80 s, 1 main + 2 small
    in 3 min. The main question is always paid off, at 70-90 % (an unresolved suspense story was liked about half as
    much in Brewer and Lichtenstein's study). True crime answers as far as the facts allow and says plainly what is
    unknown.
  - **T2 Written but/therefore chain:** the connector word stands between every beat in the outline; an "and then"
    joint is rewritten or cut. Every planted fact or object pays off later, or it is cut.
  - **T3 Strangeness budget (legends):** at most 3 strange story elements (tales with 2-3 were remembered best and
    were far more often famous, Norenzayan et al. 2006). Frame 0 may be strange, but by 10 s it is grounded in
    something ordinary at home. People in the story fear the strange thing (legend mode), never take it as normal.
  - **T4 Want before danger:** legends say the hero's want and why she must go by 10 s; true crime gives one victim
    one small, plain want by 20 s. Suspense needs a person the viewer likes.
  - **T5 Danger ladder by distance (true crime, scary legends):** 4-6 danger shots ordered far to near (tracks at the
    forest edge, lock broken, keys gone, steps above the bed, hatch open). The threat is only traces or empty dark
    space, never shown clearly; at least once the viewer sees a danger sign before the people do.
  - **T6 Mixed rehooks:** each rehook device is used once per video, rotating question, false close, image and one
    quiet beat before the worst moment.
  - Trial read: Jonny's rough-draft story check (pass = no "random", "nothing at stake" or "you lost me" note) and the
    24 h Studio curve (share of 8 s viewers still there at 30 s vs the channel's last 3 videos; pass = better on 2 of
    3, finish not below the channel median). After the third video each rule is kept, changed or dropped.
- **Channel read 3 Dec 2026** (Jonny 3 Dec 13:50 Berlin "agree"; data and curves in
  `analytics/2026-12-03-channel-read/README.md` in project files). IN FORCE for folklore AND true crime:
  - **Ending inside the story:** the last shot is the story's own final beat (the creature's last move, the victim's
    or the killer's fate in that night), then cut. It is a bit surprising but still fits the story (a last turn
    the story planted, never a new time or situation). No "So tonight...", no YOU moment at all for now (Jonny 3 Dec
    14:06 Berlin; Yuki-onna's in-story YOU window held, so it may come back after a test), no epilogue. Tiktik (door, "So tonight, if...") and Setagaya (case board, then
    "check your bathroom window") lost about a third to half of their remaining viewers in the last ~6 s on BOTH
    TikTok and Instagram; videos that end inside the story stay flat to the last frame. Replaces the 2 Dec read's
    "the threat comes back to the viewer's house tonight".
  - **True crime facts before the last scene:** the reward, "never caught", "still unsolved" and other facts sit at
    ~70-80 %; the final shot stays in that night.
  - **Danger close to a person:** the danger is already on the person or in their space (bed, room, door, their back,
    Yuki-onna, Aufhocker), or comes straight at them in a creepy place (Night Marchers). A creepy place with no danger
    close to someone is not enough (Hachishakusama, Ghost Month ~12 % TikTok finish).
  - **Folklore with no real danger** (object, wish and moral tales are our TikTok bottom: 1.7-8.2 % finish): find
    the danger inside the tale (what happens to the one who breaks the rule) and tell it from that person's night.
  - **Length:** 90-120 s; the middle holds on both apps (Tiktik 21 % at 10 s, still 13 % at 76 s on TikTok). Learn
    within 120 s before going longer. For crime cases of 100 s+, put a second hook at 10-20 s (Setagaya fell from 46
    to 26 % there on TikTok): a recurring wrong detail (the unlocked door, the ice cream) that returns worse each time.
  - **One named person** whose fate we follow, with a name and a small want early (crime always has one; folklore
    gives the woman, the boy a name too).

## 2. The opening (first 3 seconds)

- **No lettering burned into the video** (Jonny, 25 Nov 2026, every video): no 0 s label, hook statement, title or
  other caption lettering of our own in the render. He adds it by hand in TikTok, and asks when a YouTube cut needs
  it. Write the text in the post pack ("Label at 0 s, add in TikTok"). The subtitles of spoken lines stay.
  **No opening story banner either** (Jonny, 28 Nov 2026): the title-banner trial on the legend videos ended, his
  data shows banner videos perform way worse. Legends open on the threat and the subtitles only.
- **Build the video around its hook** (18 Nov, ON TRIAL on four videos; a rule only once finished videos prove it):
  the hook, the curiosity gap and the ending matter most, and the story is built between them. Write in this order:
  (1) a statement for the first 3 s (in the post pack, Jonny letters it in TikTok) and the caption question about the same thing, both opening ONE gap
  ("He found the perfect crime." / caption "Did he really find the perfect crime?"), with the video already in the
  action; (2) the ending that releases that gap clearly (Court Day: three characters lined up, the last one reveals);
  (3) only then the beats between, each keeping the gap open. Court Day: 51 % finish, 58 % at 0:05.
- **The first second: one strong, slightly weird image you can read on a phone** (Jonny 28 Nov 2026: "open the
  video with a strong a bit weird image (which opens a question itself)... winners start with a strong image as
  impression which is close to never a fast forward"; the size and readability part ON TRIAL, merged the same night
  from our curves, the saves study and the Tiger at the Door build): by 1 s the phone shows ONE big, readable thing
  that raises a question, either the odd figure or its tell (a striped paw under a mom's hem), or a person physically
  stopping the viewer's stand-in (a hand over the phone), or the viewer's own bed, door or roof with the tell in it.
  It is held with a slow push or is one action between two big characters; never a fast-forward of the ending. The
  subject fills at least a quarter of the frame height (Tiger: 55 %, 75 % after the 2.4 s cut). Darkness is fine
  when one bright thing reads at once; a near-black frame, a small figure in dark wilderness, an empty POV, or a
  title card in the first 3 s is not. The first words name what the picture shows and say the command on a power
  word ("Never", "Not", "Don't"), or the trigger + command about home or body tonight, by about 3 s; a short place
  tag may follow. Evidence (project files analytics/2026-11-28-mystery-retention/): our best three posts lost 40-47 %
  by 3 s and opened on grandma stopping the kid, big in frame, command from 0.0; the worst three lost 56-75 % and
  opened on a tiny house in the dark, a near-black frame with two tiny eyes (Cried Wolf, 75 %), and a kid holding an
  object with no threat in sight. Niche hits show a big odd figure or your own bed by 1 s; flops show small things in
  the dark, black POV frames or title cards. Trial read: share of viewers gone by 3 s; pass = 45 % or less on 2 of 3.
- **Attention anchor right after the hook** (Jonny 28 Nov 2026, ON TRIAL on the next new videos; a rule only once
  their retention proves it): the line after the hook's command turns it into a danger aimed at the viewer and points
  at the ending, so the viewer has a reason to stay to the last second. Where (Jonny: "around 5-6 seconds, that is
  where we currently lose most of our viewers"): it starts at about 4 s and is fully said by 6 s of the posted,
  sped-up video, so it is already running when the 5-7 s leavers decide (niche hits start their turn at 3.8-4.7 s).
  The 0-3 s loss (half our viewers) is the hook's and frame 0's job, not the anchor's. Evidence (28 Nov, project files analytics/2026-11-28-mystery-retention/): on our 7 legend posts the
  curves split at 4-8 s and are flat after it. The top four (9-18 % finish) kept 63-74 % of their 4 s viewers at 8 s,
  the bottom three (Monkey's Paw, Cried Wolf, Hansel; 1-4 %) only 37-50 %. At 5-8 s the top four half-answered the
  kid's question with the threat's name and what it does to you, with the threat big in the picture; the bottom three
  dropped the question and cut away to a backstory or author fact ("Nine o'clock that night...", "In 1902, the
  English writer...") with small figures in a new place. The niche hits (25 saves + top and bottom videos of 5 legend
  channels) put the same TURN at 5-9 s: the reason behind the command, aimed at you, often an upside-down sign (the
  quieter it gets, the closer it is; if it sounds far away, it is right behind you; it is waiting for you to fall
  asleep); their flops at 5-9 s start a backstory, describe a body or give a fact.
  The anchor: one line, about 10 words at most, true to the story and paid off by the last shot (the outline lists
  the anchor next to its payoff). Picture: from 3 to 8 s the threat (or its trace) is on screen, medium or close, and
  does something new; no cut to a new place or time and no wide shot with small figures. Never at 5-8 s: a backstory
  or time jump, an author or date fact, a description of how the creature looks, a second unrelated question, "watch
  till the end" (no call to action, section 3), a vague "you won't believe what happens". Backstory starts after the
  name, at 8 s or later. The outline gives 3-4 anchor options, one starred, from these patterns: (A, default) **The
  turn**: why the command exists, aimed at you, best as an upside-down sign ("Don't open your eyes." / "It only
  takes children who are still awake."); (B) **Name it and what it does to you**: real name, place, what it does to
  people like the viewer, the outcome held back ("In Japan, they call her Kuchisake-onna. She asks every child the
  same question."); (C) **Someone broke it**: the cost held back ("My cousin opened his. Once." · Dad: "Touch that
  jar and Christmas is cancelled." / "Tato touched it. By dinner, Dad was wearing the jar."); (D) **Spoil the end,
  hide the how** (suspense beats surprise; RWJ): "Tonight, Dad sleeps in the dog bed. Here's how." Each video names
  its anchor and pattern in the outline, the ledger row and the delivery. Trial read: the share of 4 s viewers still
  there at 8 s (Studio retention curve); pass = 65 % or more on 2 of 3 trial videos, with finish rate not below the
  series median.
- **From the hook straight to the name** (Jonny, Baba Yaga, 29 Nov): "the first 3 seconds are good but then I would
  swipe away, skip right to the 'In Russia' part". A second line between the hook and the threat's name (draft 2's
  anchor, "Except one question...") lost him; cutting it worked. When the hook already holds the rule, the anchor is
  pattern B (the name and what it does to you), said right after it. Draft 1's opening was "too absurd, not
  relatable": the hook names a thing every viewer has done (asking too many questions), on the strongest face we have.
- **Every strange thing pays off or goes** (Jonny, Baba Yaga: "the story feels a bit random"): ten odd pictures with
  no spoken cause read as random. Say the motive out loud ("Her stepmother wanted her gone."), link each odd thing to
  the next with "so" or "but", and cut what nothing depends on (the three riders, 10 s). A question-and-answer
  exchange between two characters stays at 3 lines or fewer ("the Baba Yaga dialog feels a bit long").
- **Opening image, sound and line, four rules** (29 Nov, ON TRIAL on the next three new videos; study doc
  https://claude.ai/artifact/FMhH1SAgFAnivf8QoHehk1). They sharpen "The first second" above and replace nothing.
  - **O1 Show 60-80 % of the threat, one wrong thing:** a silhouette, eyes, a hand or a trace, with the face, full
    body or purpose hidden (curiosity peaks at medium ambiguity, Jepma et al. 2012; a fully hidden threat makes no
    question, a fully shown one ends it). Exactly one wrong thing in frame 0, and it is the story's question: remove
    it and the story must change.
  - **O2 One motion onset, toward the subject:** one thing starts moving at 0.3-0.8 s (dust falls, a door begins to
    swing, eyes open), everything else still or barely breathing; in the first 2 s the camera only pushes in, never
    pulls back. The subject's centre sits 35-55 % from the top (clear of the app buttons) and is the brightest area;
    shrunk to 64 px wide it is still the first thing you see.
  - **O3 An unseen sound in the first second:** a sound from the threat we don't see yet (steps above, a knock,
    hoofbeats getting louder, dripping); it stays unseen through 3 s. Real silence a beat before any hit (a soft
    sound right before it shrinks the startle). The low drone is built from 100-300 Hz so a phone plays it, and the
    picture holds calm or slow during the hit.
  - **O4 The line names the picture plus one hidden fact:** 6-9 words in the first 3 s, brisk and low (slow only on
    the reveal word), each named thing spoken as it appears; the gap is the one fact the picture can't show ("She
    has eleven minutes left.").
  - Trial read: share of viewers gone by 3 s; pass = 45 % or less on 2 of 3, as for "The first second".
- **No number in the first line, command before question** (Jonny 29 Nov, settles two conflicts in the playbook
  https://claude.ai/artifact/SjtnaEFsVVorz9TmHcxoKM): the first spoken line has no number in it; a number (count,
  date, money, the "Stake first" clock) goes on screen or into the second line ("You wake up mid plane crash. Ninety
  seconds to live."). A hook question never opens the video: the command or the
  statement comes first, and the question is left implied or follows it ("Don't look at your chest tonight. Can't
  move? Then she's already there.", not "Can't move tonight? Don't look at your chest.").
- **Stake first** (12 Nov): the narrator's first line names WHAT is at risk and BY WHEN inside ~2.5 s ("One brother
  fries in ten seconds." / "You wake up mid plane crash. Ninety seconds to live."). Stake by relation ("he", "you",
  best friend, family), never a name, never the payoff, always true to the story. On screen: 2-4 words with the same
  stake and clock, upper third. Write the rest of the video to fit the opening; they are one chain. Voice 1 reads
  ~0.45 s a word: a 9-word line needs ~4 s, else keep it to 5-6 words.
- **The five opening rules** (11 Nov): (1) frame 0 is already the trouble, mid-motion, no walk-in or establishing shot;
  (2) two characters, one causing and one suffering, medium-wide, never one face or a small prop; (3) title, first
  subtitle and first frame say the same thing; (4) a voice at 0.0; (5) an open outcome by second 1 (a race, a
  countdown, a bet).
- **Opener type A or B**, named in the outline and the delivery: A = the contest is already running at frame 0;
  B = cold open, the ~1.5 s most extreme moment, then a clean cut back to the start.
- **An impossible fact or number opens best** (data, 15 Nov: "One number here should not exist." held 64 % at 0:03);
  since 29 Nov the number itself is shown or said in line 2, see "No number in the first line".
  Most viewers read German, not English: the first 3 s must read with no English (a number, an icon, a face).
- **Contrast in the hook** (18 Nov, ON TRIAL): the opening sets what the viewer expects (A) against what happens here
  (B), said or only shown ("Everything got 10,000x cheaper, except your money"; a sauna door that will not open at
  88 °C). A picture contrast reads with no English. Check the hook alone: can it be read two ways? Then rewrite.
- **"Remember that number"** (18 Nov, ON TRIAL): one number in the first 5 s, never in the first spoken line, that
  the narrator tells the viewer to keep ("It's everything you have. $4,200. Remember that number."), and that changes
  meaning by the end.
- **A hook caption from frame 0** (29 Oct), at most ~6 words, raising a question without the twist.
- **A video cut into short parts**: EVERY part opens on its own hook shot the long film does not have (14 Nov); a part
  that just continues the film loses viewers at the start.

- **Opening type follows the data** (Jonny 30 Nov 22:37 Berlin, "lets follow the data"; read in
  analytics/2026-11-30-tiktok-insta-ranking/): the top TikTok curves and Instagram plays open on a threat coming for
  YOU at home tonight, big in frame 0 and on screen to ~8 s, WITH a command about your body or house (don't open,
  don't look, don't answer, don't open your eyes). Command openings are allowed; the command must be about something
  the viewer really does (a seed-sweeping command lost, Strigoi). "In <country>, they call him..." is one option among
  others, not the default for every legend. Each outline offers both kinds and stars the stronger one.
- **The threat stays in frame to 10 s** (Jonny 3 Dec 2026 "sounds good", IN FORCE, folklore and true crime): the
  threat or its sign (eyes, hand, shadow, ladder, open window, the weapon) is in every shot until 10 s, each one
  closer. Name, place, date and time only ever appear as captions over a threat shot, never over an empty or wide
  setting shot. The new folklore posts lost most TikTok viewers at 4-7 s exactly where the threat left the screen
  (Tiktik: ~4 s on an empty roof, 42 -> 24 %; Kelpie: wide "Loch Sunart, Scotland. Eleven at night.", 60 -> 26 %).
  A real date or report may come as such a caption ("Reported in 1921..."). Fallback if it gets too still: the crime
  C1 opening (the worst minute first, staying in that night), which passed on Axeman (10 s 37 % = 64 % of 3 s
  viewers) and Sodder.

- **Image ladder: strong images on the tension curve** (Jonny 3 Dec 2026 15:09 Berlin, IN FORCE: "stories that work
  well on tiktok and insta have very strong images. and scenes. just images that are hooking and touching this then
  combined with a good story telling is what we need. especially we should work in the first 10 seconds with strong
  images and then like the tension curve work them in before points the viewer could get bored"; 15:05: "a story that is
  close to impossible to swipe away"): every shot list opens with an IMAGE LADDER of 8-10 signature images, each one
  line a stranger could picture and marked HOOKING (strange, dangerous) or TOUCHING (love, loss, a small hand in a big
  one), with its time and the dip it sits in front of: 2-3 inside 0-10 s, then one just BEFORE every dip (each calm
  beat, each explaining line, the 4-7 s and 10-20 s leak zones, after the climax). The table stages them big (subject
  >= 1/3 of the frame height, the brightest thing). The story pairs it with a hope/twist ladder: each hope the viewer
  is given is crushed by a worse twist about every 10 s. First use: the Erlking folklore video (story v4).

## 3. Narrator, voices and text

- **The narrator leads** (15 Nov): in narrated series a narrator line on nearly every scene; "without it the story
  feels pointless". Voices: `engine/voice/voices.json`; voice 1 "deep storyteller" (`narrator`) for commentator and
  voiceover, voice 5 "trailer narrator" (`narrator-trailer`) for others.
- **Voice refs have a verdict** (2 Dec): every ref in `lines.json` must be `ok` in `engine/voice/refs.json`; `hookcheck.mjs` FAILs a rejected one (legend-kid-ref came back after two rejections), so add each new ref with Jonny's verdict.
- **Never two voices at once** (12 Nov): a character speaks only after the narrator's line ends (+ a breath). Time the
  cut list from the MEASURED speech lengths (`node qa/lines.mjs <sb>`), then place picture on it. Length follows the
  lines; never squeeze lines to fit. Queue narrate items BEFORE `c.beats()` (after it they are dropped) and check the
  narrator is in the render.
- **Lettering in the upper third** (12 Nov): spoken and narrated captions sit in the top third (above y 640, below the
  app bar at ~y 200), never over eyes or faces. Set `captionBand` to the upper third and take each caption's `pos` from
  `node qa/camfit.mjs <sb> --at <s>`. A face in the top third moves the camera or the caption, not the rule.
- **Captions word by word, fixed layout** (27 Nov, Jonny's pick): each word appears exactly as it is spoken, inside
  the layout of its whole hand-set phrase (2-4 words), so nothing moves or re-centres. Word times are heard on the
  FINAL voice files (re-run Whisper after any trim or tempo change); a caption never runs over the next shot. svg2d:
  `captionSvg(phr, u, { reveal: true })` in `tools/svg2d/lib/captions.mjs`.
- **No voice cut off** (27 Nov, "really important"): cut a take only inside measured silence, never at a word time
  (Whisper edges are 20-100 ms off), never trim a line's own first onset or last tail, and keep a line whole when the
  words to drop run into the rest with no silence. `python3 qa/voiceedges.py --src <uncut takes> <cut takes>` must pass.
- **No call to action in the video** (18 Nov, replaces the 15 Nov follow-ask test): no spoken or on-screen ask to
  follow, share, comment, like or tag a friend ("Follow, or you'll miss part 2.", "Send this to your friend who...").
  The story ends on its payoff. Asks in the post itself (caption question, poll) are posting rules
  (`docs/rules/posting.md`), not part of this line.
- **No cast names on screen** (18 Nov, every video): viewers don't know our names (Chip, Wedge, Mash, Spud...), so no
  name in a spoken line, caption, poll or post text; say "you", "he", "my friend", the big one, and point or look.
  Names stay in scripts and code. Exception: a character whose look says who he is (the Wizard, the Samurai, the
  Dragon, the Viking) may be called that. Second exception (22 Nov): the main character's one spoken name, **Tato**
  (Spud in code), introduced in a line the first time it is said ("Tato, age seven, just asked for burgers.").
  Tato is the only cast name ever said; everyone else stays "Dad", "the reporter", "my friend".
- **Gibberish is always captioned** with its words, in the speaker's colour, timed to the line.
- **No title card or freeze mid-video** (9 Nov): the title is added in the app. No silent freeze before a punchline
  (it looked like a playback bug and lost a third of viewers in one second). Hit-stops and slow-motion close-ups are
  fine; a 10x moment plays straight through or as a speed ramp.
- **No reaction symbols** (anger veins, sweat drops, shock lines): faces and acting carry feelings.

## 4. Music and sound (details in `docs/rules/output.md`)

- **Music that supports the video on every video** (11 Nov): from 0.0 with the first picture, matching the mood,
  changing at the turn (the catch, the twist), under the voice (gain ~0.45 with a narrator; dramatic orchestra up to
  ~0.8 with 6 dB ducking). Each series has its own theme.
- **Dramatic scenario = dramatic recorded-sounding orchestra** (piano, trumpets, timpani), researched for the scenario,
  never a synth bed from `puppet/beat.mjs`; also in the FIRST draft (a stand-in bed is judged as the music). The music
  library's approved orchestra and disaster beds are the default for danger and chase scenes.
- **Music is a tension tool, planned per shot** (Jonny 29-30 Nov): the story table gets a music cue per shot (build,
  hold, drop to silence, sting, release), creepy cues under creepy moments, the first warm chord only on the payoff.
  Scary scenes get MOVING orchestra (phrases, pizzicato, timpani, tremolo), never a held drone or an electric/room hum
  ("the humm in scary moments is a bit annoying"). Felt calm stretches (5-8 s, no danger sound under them) go before
  big turns: "the viewer must feel the calm so the calm creates tension"; cut boring parts, never calm ones.
- **Swipe review** (29 Nov): once a story is written, go through it second by second, mark every moment a viewer
  would swipe, then shorten it or rebuild it so tension builds before the event (Sol can be asked the same question).
  **Fresh eyes (Jonny 3 Dec 2026, ON TRIAL):** the review is done by a NEW agent that did not write the story, with
  `docs/templates/SWIPE-REVIEW.md` (open question every 5 s, viewer ahead of the character, stake said by ~30 %,
  real doubt in each hope, logic and time, repeats), before the story goes to Jonny. The writer's own pass found a
  fix for every spot; on the Changeling a fresh read found 4 more (fake hope, no stake until 84 s, iron too slow).
- **Realistic sounds only** (12 Nov): no blings, chimes, squeaks, boings or whooshes that only mark movement. A blast
  gets an explosion; zombies sound like zombies (`ai/zombie-groan`, `ai/zombie-horde`); a magic moment stays silent or
  uses a real sound (a heartbeat).
- **Mute test** (15 Nov, on trial): before a draft goes out, watch it once with the voice turned off (music and
  effects only). Every beat must still read and hold on picture and sound alone; a beat that dies gets a real sound,
  a music change or a clearer picture. Say in the delivery which beats failed and what changed.
- **Wind and room sound far under the mix** (`sound.ambience` ~0.06 with a voiceover, 0.1 without).
- **Library first** (Jonny, 3 Dec 2026, ON TRIAL: "we should start reusing sounds for different videos if they fit
  the scene"): every SOUND line and music cue is first searched in the library, `node tools/sound/find.mjs <words>`
  (`--music --mood horror`, `--used` for sounds a merged video already used, so they passed Jonny's ear). A fit is
  used as it is; soundgen makes only what has no fit, and `NOTES.md` lists each new sound with why none fit (a
  scenario's own instruments, a creature's voice). New recipes get plain ids and tags (`night-crickets-barn`, not
  `kr-crickets`) so the next video finds them. Seven cricket-night beds and four clock sounds were generated before this.
- The producer judges sound by ear: name the timestamps `qa/risky.mjs` picks.

## 5. Picture and cast

- **Clean, never glitchy** is the bar. Preflight-clean is not glitch-free: before a draft goes out, look at EVERY body
  and held prop in EVERY shot on a 1 fps sheet and a close still per contact (`docs/rules/clip-lessons.md`).
- **Follow the producer's panels exactly**: one shot per panel, camera side, who is in front, eye lines, time of day,
  detail level. "I create these images with purpose, not to be ignored." Write PANELS.md first; a wanted departure is
  asked BEFORE the build.
- **Detail and beauty**: every shot is a picture worth looking at on its own, wide shots never bare, a real set or
  plate behind every shot (never a blank wall). The whole frame is sharp (no depth of field).
- **Physics on everything that falls, is thrown, knocked or piled** (template default), never tweened.
- **Nobody floats**: a hanging character has body and hands ON the thing; feet are on something.
- **New characters, costumes and creatures**: the hand-drawn Ghibli look, very detailed, every mark drawn once (no
  repeating textures), sleeves end before the wrist. Animals look real (real proportions, small real eyes, one
  continuous skin), never spheres stuck together with toy eyes.
- **Cast colours stay**: never bake, char or darken the cast's skin for a whole clip (soot marks at most).
- **Side characters are designed for the scene** (no fighter cast as a random rich couple).
- **Pace**: no shot over ~1.8 s in the first half unless something moves in it; energy high-low-high. Hold the last
  shot ~1.5-2 s after the last line so the ending breathes. Length follows quality: "there is no reason to rush".
  No slow motion under the spoken opening.
- **Pace up, Happiness series** (Jonny 17-18 Nov, happiness score film): the whole film sped up 1.3x "is more
  interesting and doesn't feel so slow anymore"; a few scenes felt rushed, which he accepted. Plan Happiness videos
  tighter from the first draft: lines near back to back, short holds, no waiting on a slow narrator; a long film may
  still be sped up as a whole at the join. Other series: not decided yet ("for the other video i dont know yet").
- **Faster voices: Reaper and Mash** (Jonny 23 Nov, Kid vs Dad 02: "super slow, even on 1.25x"): both recipes carry
  `"tempo": 1.25` in `engine/voice/voices.json`, so new takes read 25 % faster with the pitch kept. Older clips keep their
  cached takes until re-rendered. Kid vs Dad 02 itself is sped up 1.3x as a whole at the join instead.
- **Voices 15 % faster, every new video** (Jonny 25 Nov, Kid vs Dad 03 rough draft: "speed the voices up by 15% ...
  generally i think the voices can be sped up by 15% for future videos"): every voice a new clip uses reads 15 % faster
  than it did on 25 Nov: its recipe's `"tempo"` goes up by x1.15 (no tempo = 1, so 1.15; Reaper and Mash 1.25 -> 1.44).
  Set it the first time a new clip uses a voice, never in a clip in work (its takes are timed); older clips keep their
  cached takes. A draft already made with the old takes is sped up as a whole at the join instead.
- **Food series**: every potato that gets eaten is ALIVE (face, reaction, ideally a line).
- **Held cards and phones**: cards face the holder (show a hand with an over-the-shoulder shot); a phone shown to
  others uses the edge hold (`docs/rules/clip-lessons.md`).

## 6. The cast (who is who: `docs/character-bible.md`, reference sheets in `references/cast/`)

- **Spud** is the lead of everyday videos: one neutral potato (teal knit sweater, one leaf) the average person
  identifies with; he goes along with his friends.
- **Everyday friends**: Chip (yellow hoodie, too much energy), Wedge (red bomber, "trust me"), Mash (charcoal hoodie,
  never looks up), all with Spud's skin colour.
- **The ten fighters** (Astronaut, Viking, Reaper, Gunslinger, Dragon, Norse god, Samurai, Wizard, Sorcerer, Phoenix)
  belong in contests where the viewer picks a side (powers, duels, game shows, votes), which is also the marketing
  for the PotatoBrawl game. Canon signatures: the Wizard messes up, the Samurai slices, the Viking destroys, the
  Gunslinger shoots.
- Not on this channel: humans, Pebble, Mott (a separate calm account).
