# Assets and their licences

Every folder under `assets/` with its source and licence. Detail per file lives in the folder's README or
manifest. Rights and money are Jonny's call: a new source, a paid package or a licence question goes to him first.
Rule for models: CC0 or self-made only, with the licence file next to them (`assets/models/README.md`).

| Folder | What | Source | Licence | Detail |
|---|---|---|---|---|
| `fonts/` | Inter Black, ExtraBold (captions) | Inter by Rasmus Andersson | SIL Open Font License | `Inter-LICENSE.txt` |
| `fonts/IMFeENsc28P.ttf`, `fonts/SpecialElite-Regular.ttf` | IM Fell English SC, Special Elite (cover titles, `tools/cover-title.py`) | Igino Marini; Astigmatic | SIL Open Font License; Apache 2.0 | `OFL-IMFell.txt`, `LICENSE-SpecialElite.txt` |
| `geo/` | `ne_110m_land.geojson`: world land outline (spin what-if globe and disc) | Natural Earth 110m land, github.com/nvkelso/natural-earth-vector | public domain | `engine/page/props-spinspace.js` |
| `sfx/kenney/` | UI, impact, RPG, sci-fi, jingles, digital, interface | Kenney | CC0 | `*/License.txt` |
| `sfx/oga/` | single takes (e.g. "Gastric Distress" by LFA) | OpenGameArt | CC0 per manifest entry | `manifest.json` |
| `sfx/nature/` | birds, stream, lake beds; leaves | OpenGameArt (thimras, randommind); leaves synthesised by `tools/sound/nature-synth.py` | CC0; own work | `README.md` |
| `sfx/ai/`, `sfx/ai-package/` | generated effects | Stable Audio 3 Small, run locally (`engine/soundgen`) | Stability AI Community License: free under $1M yearly revenue, commercial use to be registered with Stability AI | `manifest.json` |
| `sfx/real/` | 246 kinds of real horror recordings (460 takes), cut and levelled by `tools/sound/real-sounds.py` | freesound.org, through the FSD50K dataset (Fonseca et al., zenodo.org/records/4060432) | CC0, every clip (the script refuses any other); the dataset as a collection is CC BY 4.0 | `manifest.json`: page and recordist per take |
| `music/cues/` | 36 horror cues, our own notes on recorded instruments (`tools/sound/horror-cues.py`) | VSCO 2 Community Edition, github.com/sgossner/VSCO-2-CE; Versilian Community Sample Library, github.com/sgossner/VCSL | instruments CC0; notes own work | `manifest.json` |
| `music/ai/`, `music/ai-package/` | generated music beds | Stable Audio 3 Small, run locally | as above | `manifest.json` |
| `music/read-minds/` | a bed cut from two `music/ai` beds (tension into hero) | ffmpeg, from `music/ai` | as above | `README.md` |
| `music/duel/`, `music/back-to-life/` | one clip's score, laid from generated takes | Stable Audio 3 Small, run locally | as above | `README.md` |
| `music/ancient-aliens/` | the pilot's score, laid with ffmpeg from `music/ai` takes | ffmpeg, from `music/ai` | as above | `README.md` |
| (code) music beds | seeded beds per clip | `puppet/beat.mjs` | own work | |
| `sfx/whitelist.json` | what each sound really sounds like | own measurements | own work | `engine/sfx/whitelist.mjs` |
| `models/nature/` | 59 trees, plants, rocks | Quaternius Stylized Nature MegaKit (free) | CC0 | `LICENSE-Quaternius-CC0.txt` |
| `models/characters/`, `models/props/` | Reaper cloak, bike handlebar | Blender scripts in `tools/blender/` | own work | `models/README.md` |
| `models/vrm/` | human base (Teo, Ryn) | made in VRoid Studio by us; CC0 HairSample | own work (VRoid output is the maker's); CC0 | project memory licence-free-human-base |
| `environments/` | layered painted places | SDXL base + Lightning LoRA, run locally (`engine/plates/env.py`) | CreativeML Open RAIL++-M | `README.md`, each `spec.json` |
| `plates/` | painted backdrops | same models (`engine/plates/paint.py`), prompt + seed per file | CreativeML Open RAIL++-M | `README.md` |
| `screens/` | phone screen pictures (car crash) | not recorded yet: fill in before reuse | unknown | |
| `mocap/` | walks, runs, sits, sneak, fights | CMU Graphics Lab Motion Capture Database (`c<subject>_<trial>`) and own retargets | CMU: free to use, commercial included | `storyboards/lib/moves/` |
| (code) characters | the cast's bodies, faces, costumes | built in code from Jonny's design sheets | Jonny's designs | `characters/` |
| (code) voices | spoken lines | Kokoro TTS, VoxCPM2 (local) | Apache 2.0 both; OmniVoice weights are non-commercial, never use them | `engine/voice/voices.json` |
| (not in repo) VFX | Effekseer sample effects | `tools/vfx/fetch-effects.sh` (pinned commit) | terms not written down: kept out of the repo until settled | the script's header |

Add a row (or a manifest entry) in the same commit as any new asset.
