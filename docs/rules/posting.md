# Posting: the post pack and how videos are judged

Claude never posts. The producer posts by hand and labels the video as AI content. Rules from the reach rules v2
(7 Nov 2026), the producer's title notes (9 Nov) and the data reads (11-15 Nov).

## The post pack (on every delivery and every "go", unasked)

Deliver ONE video: the subtitled final (producer, 28 Nov + 3 Dec 2026: "why did you send a version without subs?").
A no-subs render is internal only (clean cover reference frames), never attached or left in project files.

Every delivery message, and the reply to the producer's go on a video, ends with one copy-paste block:

```
TITLE (TikTok text tool, <= 6 words, same words as caption line 1): Splitting the bill should be illegal
CAPTION:
Splitting the bill should be illegal 💸
Which one are you, the payer or the "next time's on me"?
#funnyanimation #animation #brokefriend
POLL: Which one are you? / I pay 💳 / I'm the "next time" friend 🙈
PLAYLIST: <series name> · SLOT: 07-09 or 22-24 Berlin
OPENER: A or B · STAKE LINE: "<the first narrator line>"
```

- **Line 1** = the situation in plain, searchable English. The title takes a side the audience can argue with
  ("10x more extreme", "more polarizing"), still the situation, never the payoff. Offer 2 alternates, strongest first.
  Exact numbers beat round ones for counts ("97 photos before the first bite").
- **Line 2** = a self-ID question: "Which one are you, ... or ...?". Never "Who is your friend that..." or "tag him"
  (0 comments on 31 posts with that style).
- **Hashtags**: exactly `#funnyanimation #animation` + one situation tag (#friendgroup, #bestfriends, #brokefriend ...).
  No #comedy, #cartoon, #viral, #fyp. Check the spelling (a Cyrillic "у" slipped in 10 times).
  **Folklore / myth videos** (producer, 27 Nov 2026): never `#funnyanimation`; use `#folklore #animation` + one
  legend tag (`#japaneselegend` on Legend ep 1). **Crime videos**: `#truecrime #animation` + one case tag
  (`docs/series/crime-paper.md` section 8).
- **Poll**: the question + 2 options matching line 2, pinned right after posting.
- **Playlist** per series; **slot** 07-09 or 22-24 Berlin.
- **Cover** = the video's biggest (10x) moment with no text on it. **Every thumbnail and cover is painted in Codex**
  (producer, 28 Nov 2026), never cut from a render frame (recipe in `docs/rules/images.md`); deliver the clean picture
  too. Each cover has its OWN idea fitting the video's topic, never the same layout as the last covers, and Codex
  paints the title into it, lettered to fit (producer, 10 Dec 2026).
- **Cover lettering = the title, creepy** (producer, 1 Dec 2026, Axeman: "the lettering should be the title of this
  video", "it should look a bit creepy"; picked the "bone" style): crime + folklore covers carry only the video's
  title in worn old-print caps (IM Fell English SC, bone white + blood red, black outline + dark glow, darkened top),
  set with `python3 tools/cover-title.py <clean> <out> --small THE --big AXEMAN --under "OF NEW ORLEANS"`; spec in
  `/mnt/project-files/covers/LETTERING.md`. Replaces Cinzel gold and Inter white-over-yellow for these series.
- **Covers in one folder** (producer, 1 Dec 2026): every cover goes to `/mnt/project-files/covers/<series>/<video>/`
  (series: `legend`, `crime`, `kid-vs-dad`, ...) as `<video>-cover-<A|B>-lettered.jpg` and `<video>-cover-<A|B>-clean.jpg` (q 2 jpg, keeps storage low),
  and gets one line in `/mnt/project-files/covers/INDEX.md` (date, video, files, the recommended one with a star, the
  picked one once he picks). A fork without the shared folder: `out/deliver/covers/`. The delivery links the folder.
  Fetching a Codex cover from the producer's PC: Codex writes it under `D:\viral engine\codex-image-trial\out\`
  (the engine folder moved there from `C:\...\Downloads\viral engine` on 1 Dec, the old path is offline); the thread
  asks for that folder with `device_request_folder_access` (approved for the project, no prompt) and copies the file in
  with `device_stage_files`. No Remote Control session is needed for the fetch.
- **Posted speed 1.08x** (Lake Bodom loop, 3 Dec 2026; was 1.05x from El Coco, 1 Dec): five of the last six finals
  went out faster, three after his own speed ask (Tiktik 1.17, Banshee 1.10, Bodom 1.1235; Rio 1.15, Gardner 1.10,
  Krampus 1.05), so every new video
  is posted at 1.08x, made once with `node tools/svg2d/speed.mjs <final-1x.mp4>` (default `POSTED_SPEED` in
  `tools/svg2d/posted-speed.mjs`). Another speed only when he asks for it for that video.
- After 1 hour the producer checks TikTok Studio for a "not eligible for For You" notice and the AI label.
- Post every video on TikTok, Instagram Reels and YouTube Shorts (the same file); a long film goes to YouTube as a
  16:9 video over 3:00 with its thumbnail as a separate upload, and its vertical parts to TikTok.

## YouTube thumbnails (18 Nov, ON TRIAL, from the thumbnail study)

For every YouTube upload with its own thumbnail (long films, not Shorts covers):
- It raises a question or a feeling on its own; start by asking what the viewer should wonder and feel.
- 1-3 big words in the top third that do not repeat the title ("RICHER THAN THE BANK." on "What if everything got
  10,000x cheaper"). Cover the bottom half: the top half alone must tell the topic (TV shows only the top half).
- A number or a before/after contrast (DAY 1 -> DAY 30, 0 vs 999+, a thermometer), one obvious main character with a
  clear face, no clutter, the same layout and lettering per series.
- Collect 10-15 references first (our best thumbnails, other channels' outliers, posters), then make 2-3 versions and
  run them in YouTube Studio's Test & Compare; the result goes into the video's `experiments/` note.

## The 10-second stranger test (the producer's own step, 15 Nov, on trial)

Before posting, the producer may show the first 10 s to one person at a time, in person or by screen share: never in
a group (people copy each other's reactions), never saying it is a test, and the viewer holds the phone and may pause.
A video handed back after 10 s ("nice") is not ready; a viewer who keeps watching is the goal. When several people
stop or pause at the same second, that second gets one fix (in his study one background colour change stopped the
pausing), then the next person. The producer tells Claude the result (handed back at Xs / kept watching / paused at
Xs) and it goes into the video's `experiments/` note, so the test can be compared with the 24 h numbers.

## How a video is judged (audience data decides, not the producer's score)

- Read each posted video after 24 h, YouTube Shorts at 72 h, and add it to `experiments/topic-check-log.md` (topic
  check trial, 19 Nov). Retention decides first: hold at 0:03 and 0:05, finish rate, average watch time; on YouTube
  Shorts "viewed" against "swiped away" is the cleanest hook number. Likes and shares per 1,000 views come second (the
  producer, 18 Nov: retention pushed reach, likes did not). Never decide on one post.
- What the data showed so far (trials, not laws): an impossible fact or number at 0.0 opens best; likes follow the
  payoff, not the hook; the strongest formats were the mystery films, There's a catch and Friends try to; music from
  the first frame held better at 0:03; a freeze before a punchline lost a third of the viewers in one second. 19 Nov:
  Court Day (73 % at 0:03, 49 % finish, 74 % viewed on YouTube) was the first post past TikTok's ~750-view batch. It
  plays live on screen as a dialogue, teaches a rule by 3 s with a counter the viewer predicts, opens a gap at 3-5 s
  and lets a character's flaw break the rule at the end; carry these into every format, not more court sketches. A
  premise explained by a narrator or a scenic title shot at frame 0 lost a quarter of viewers in the first second
  (26 % viewed). A drop is a story problem, never a reason to cut length: 60 s+ is fine when every beat moves.
- The producer tests many formats and hooks on purpose. Do not tell him to stop; propose one change per test,
  recorded in `experiments/`, compared at the same post age.
- Most TikTok viewers are in Germany, Austria and Switzerland and 18-34: hooks must read without English.
