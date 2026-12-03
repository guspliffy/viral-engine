# Lake Bodom: sound picks (library first)
Ids as written in the library (3D storyboards write generated ones as `ai/<id>`). NEW = made for this film (ids as the shot specs name them, free CPU, Stable Audio 3 Small, same recipe settings as the closet/walls cues). No koto cue is used. Claude cannot hear: Jonny judges by the cards.

## Sound column, shot by shot
- 1 canvas creak -> NEW canvas-creak; jouhikko scrape -> NEW jouhikko; kantele note -> NEW kantele-cold
- 2 canvas ripping -> canvas-rip (tent, rip); birds burst from reeds -> NEW birds-burst; timpani hits -> wl-hit / cl-hard (hits), then silence
- 3 birds, wind -> vl-m-morning (June dawn chorus), dr-wind or storm-wind (night wind in pines); one low string -> wl-note
- 4 timpani, then silence -> cl-hard (or wl-hit)
- 5 low string rises -> cl-swell (first 5 s only) or hk-climb
- 6 gavel echo -> vl-gavel; cut to silence
- 7 engines -> NEW moto-2stroke; kantele warm -> NEW kantele-warm
- 8 birds, water -> vl-m-morning; NEW water-lap
- 9 branch creaks -> NEW door-creak (library, as the spec says)
- 10 laugh stops with the lamp (no library laugh that fits: use picture/voice cut); owl -> NEW (owl dropped: spec has none)
- 11 breathing -> bus-breath (many breathers; quiet); far loon -> NEW loon
- 12 mist, one kantele note -> NEW kantele-cold (single note); mist bed: dr-wind very low
- 13 boot in grass -> NEW step-grass (library, as the spec says) (step-grass is dry/Kenney); music drops out
- 14 key clink -> NEW key-tag-rattle (dr-keyhole-click is a lock, not a key)
- 15 breathing only -> bus-breath, low
- 16 silence
- 17 timpani, canvas tearing, birds -> cl-hard/wl-hit, canvas-rip, birds-burst
- 18 tent poles snap -> NEW (no pole crack: spec says full silence at the fall); then full silence
- 19 single kantele note -> NEW kantele-cold
- 20 steps stop -> step-grass (library, as the spec says) (shore path; step-grass alt)
- 21 one warm string chord -> wl-relief (strings + horn) or cl-relief (strings + felt piano); wl-relief first
- 22 crowd murmur, car doors -> vl-crowd-outdoor, hr-car-doors
- 23 clock tick -> clock-tick
- 24 jouhikko scrape -> NEW jouhikko
- 25 the moss tears -> NEW moss-tear
- 26 wind -> winter-wind or dr-wind
- 27 kiosk shutter -> NEW shutters (library, as the spec says)
- 28 water closes, silence -> NEW water-close
- 29 low strings rise -> cl-swell / hk-climb (low), cl-high for the lab
- 30 handcuff click, silence -> gh-cuffs
- 31 gavel, chairs scrape -> vl-gavel; chairs: sit (wood creak) x3 staggered (no closer library chair scrape)
- 32 reeds, one kantele note, strings hold -> kantele-cold, cl-high or wl-note (held strings are bowed notes, not a drone)
- 33 far tent fall, silence -> (no pole crack: spec says full silence at the fall) very low, filtered
- 34 music cuts on "away" -> hard cut on any held cue

## Music, library cues by part (d minor family)
- Hook 0-14 s (shots 1-6): wl-hit and cl-hard (timpani hits), wl-note (one low string), cl-pulse (timpani heartbeat, 76 bpm loop), cl-strings (96 bpm ostinato, only if the hook needs drive), cl-swell for the rise in shot 5
- Evening 14-34 s: NEW kantele-warm (shots 7-8), wl-creep (loop, shot 9 unease), wl-warm (g major, 5 s loop; light bed shot 8 only), cl-high (shot 10-12 night chill), hk-signs for the plant shots
- Attack 34-52 s: music drops out on 13, wl-creep or cl-pulse under 14-16, wl-hit / wl-sting for 17 (sting is the loudest), silence 18, NEW kantele-cold 19
- Morning 52-72 s: wl-relief (warm chord, shot 21), wl-dark (7.6 s falling minor phrase) for 22-23, NEW jouhikko (24), wl-dark or cl-cello (25), wl-note (26)
- Facts 72-92 s: wl-note / cl-high (27-28), cl-swell rising under 29, silence at 30, wl-dark at 31
- Ending 92-104 s: kantele-cold (32), cl-high or wl-note held, hard cut on "away" (34)
- Heartbeat: cl-pulse (66 bpm taiko-style soft low drum; the only drum cue; the word taiko is Japanese but the sound is a muffled low drum, Jonny to confirm it passes for timpani)

## Where the shot specs (SHOT-SPEC-P1/P2) are the source
The specs' SOUND lines name the exact cues and win over the table above (library ids: canvas-rip, wl-hit, wl-note, wl-relief, cl-high, cl-strings, vl-gavel, vl-m-morning, storm-wind, birds-peck, step-grass, bus-breath, dr-keyhole-click, gh-cuffs, clock-tick, door-creak, wood-door-creak, shutters, night-insects, cl-police, vl-crowd-outdoor, st-dread-low, bs-snuff, cl-room).

## NEW sounds (made 3 Dec, Stable Audio 3 Small on CPU, recipes in engine/soundgen/recipes-bodom.json; sfx in assets/sfx/ai/<id>/, music in assets/music/ai/<id>/; several takes each, -NN files; 3D storyboards write `ai/<id>`)
Music (whole takes, not loopable, d minor pentatonic): kantele-warm 14.0 s (2 takes), kantele-cold 14.0 s (2 takes), jouhikko 10.0 s (2 takes). Each take holds its phrase and then fades out: sound ends near 11-12 s (kantele), 9 s (jouhikko); use the first seconds only. CLAP cannot tell a kantele from a zither: Jonny's ear decides.
SFX: canvas-creak 2.6 s, canvas-thump 0.6 s (4 takes), canvas-brush 2.5 s, birds-burst 4.0 s, moto-2stroke 6.9 s, engine-tick 5.1 s, water-lap 4.5 s, reeds-lap 1.6 s, teens-laugh-muffled 4.0 s, loon 5.0 s, key-tag-rattle 0.3 s (3 takes), moss-tear 1.6 s, water-close 3.5 s. Duration shown is the longest take.
Not made (library fits): tent poles, boots (step-grass), owl, kiosk shutter (shutters), branch creak (door-creak).
