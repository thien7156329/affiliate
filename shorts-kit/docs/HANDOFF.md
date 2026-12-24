# Handoff — story / stickman flows (read this first on a new machine or a new AI session)

This file carries what was learned while building the stickman + ghost-story ("tâm linh") video flows, so any
machine (Mac / Windows) and any AI (Claude Code, Codex, agy…) can continue without repeating old mistakes.
**Update it at the end of a session** when you add a rule, a feature or a lesson. (`*.md` files outside
`shorts-kit/docs/` and `README.md` are git-ignored in this repo — keep shared notes here.) Never put keys, tokens or
personal data here — this repository is public.

## 1. Where things are

| Part | Path |
|---|---|
| Main app (Express, port 3400, nodemon) | `src/server.ts`, Studio API `src/shortsStudioRoutes.ts` |
| Dashboard UI (React/Vite, 5173 in dev) | `client/src/components/shorts/ShortsStudioSection.tsx`, timeline `SegmentTimeline.tsx` |
| Video kit (Remotion 4 + Bun, preview server 7788 `--watch`) | `shorts-kit/` |
| Studio pipeline (script → acts → voice → backgrounds → render) | `shorts-kit/scripts/lib/ai_studio.ts` |
| Storyboard (who / where / doing what per line) | `shorts-kit/scripts/lib/story_beats.ts` |
| AI backgrounds + channel library + quality check | `shorts-kit/scripts/lib/stickman_bg.ts`, `shorts-kit/public/img/bg-library/` |
| Stage (scenes, cast, camera, set pieces, crowd) | `shorts-kit/src/shared/figures/StickmanStage.tsx` |
| The figure (body, clothes, hair, poses, faces) | `shorts-kit/src/shared/figures/Stickman.tsx` |
| Hair styles | `shorts-kit/src/shared/figures/hairStyles.tsx` |
| Crowd (villagers / funeral / market) | `shorts-kit/src/shared/figures/StickCrowd.tsx` |
| Set pieces (meal on a mat / table, tea tray, altar) | `shorts-kit/src/shared/figures/MealSet.tsx` |
| Captured motions (fall, kneel-bow) + player | `shorts-kit/src/shared/figures/motions/`, `motion.ts`, `scripts/motion/` |

**Important:** the UI opened through a domain (not `localhost`) is the built `client/dist`. After changing the UI run
`cd client && npm run build`, otherwise users keep seeing the old screen.

**Job images/videos across machines (2026-12-18):** `src/mediaSyncService.ts` uploads `data/downloads/<job>/`
media to `s3://…/job-media/<job>/` with a per-job `_manifest.json`, and stores every file's S3 URL in
`data/job_media.json`, which is in db-sync `SYNC_FILES` (Push/Pull DB carries it; pull merges per job, newer wins).
`/api/pipeline/job-parts-status` uses the S3 URL whenever the file is on S3; when the manifest cannot be read (or media
sync is off) the links come from `job_media.json`. Only a file not yet pushed (still rendering, < 15 s old) keeps a
`/downloads/` link on the machine that made it. The other machine needs this code (git pull + restart).
Only jobs whose newest media file is from the last 45 days are pushed / pulled (`MEDIA_SYNC_MAX_AGE_DAYS`, 0 = no
limit; user decision 2026-12-18). Older jobs are not deleted: their S3 files and `job_media.json` links stay.

## 2. Story video flow (spirit / tâm linh)

1. Script AI writes the 7 scenes (`hook … share`); spoken roles are tagged `{Tên vai}`.
2. Visual director AI chooses camera, sound, cards, notes per line (`lineBeats`).
3. **Storyboard** (`story_beats.ts`, model `STORYBOARD_MODEL`, default Claude Sonnet):
   - cast once (name, age, gender, era clothes, hair) and the era (`xua` / `cu` / `nay`);
   - per line: place key, time, indoor, who is present, who speaks, what each one does (fixed activity list), mood,
     target of a bow (altar / grave / person), meal, crowd, what the background must show;
   - a checking pass (`STORY_CHECK_MODEL`) corrects lines that do not match the text.
   - **Code** (`applyStoryboard`) turns it into the stage: sides per scene, poses, sitting on the floor vs a chair by
     era, nón lá / khăn đóng by situation, crowd, per-line set pieces. Director's camera / sound / notes are kept.
   - Saved as `src/videos/<id>/beats.json`.
4. Voice (VieNeu TTS), then backgrounds: planned from the **same beats** (same place key = same picture, correct time,
   "draw NO bed" when someone lies in bed, "draw no table" at a meal).
5. Every background goes through **one vision check** (floor line + usable). Rejected: people, text / watermark,
   no open floor, off-request, panels, duplicate or misplaced furniture. A rejected drawing is redrawn once with the
   fixes spelled out; rejected library pictures are never reused. Gemini's corner ✦ is patched out automatically.
6. Render → cover → normalize → encode → sync S3 + DB.

Principle that stopped the recurring errors: **the AI only understands the story; rules live in code.** Do not add
more sentences to giant prompts to fix a visual bug — fix it in the renderer or in `applyStoryboard`.

### Long stories draw their own backgrounds (no image AI)

Spirit videos in **16:9** use code-drawn SVG scenes (`src/shared/figures/scenery/`: sets, close-ups, props), chosen per
line by `scripts/lib/drawn_bg.ts` from the storyboard (`set` / `props` / `insert`, keywords as fallback). Steps 4–5
above apply to shorts only. `STORY_DRAWN_BG=0` brings generated pictures back. A missing place or object = add it to
`types.ts` + `sets.tsx` / `props.tsx` + the keyword lists.

Character voices (Southern narrator): 8 presets mixed from built-in VieNeu voices (`BLENDS` in `voice_cast.ts`,
rebuilt with `bun scripts/voice-blend.ts [--sample]`).

### Staging rules read from the narration (user feedback, do not regress)

- A body outdoors / washed ashore lies on the bare ground: **no bed, no blanket** ("như người ngủ" is only a simile).
- A chase: the **victim runs in front**, the chaser behind; if the line says they fall, the victim falls at the end.
- Falling / dragged **into the water** must end under water (ripples, bubbles), not kneeling on the bank.
- A line about water or objects only has nobody on stage (storyboard acts are not "smoothed").

Code: `stageFromText` in `scripts/lib/story_beats.ts`; activities `flee` / `chase` / `sink` / `corpse`.

### Two episodes and the channel mark

Web Long Studio, spirit style, "Chia tập" = 2: `startStudioCreate` (`ai_studio.ts`) makes `<name>-tap-1`, then
`-tap-2` by itself when 1 is done (held in memory: a server restart drops the waiting episode). Episode 1 gets the
first half of the chapters and ends with a spoken line + `ContinueCard`; episode 2 keeps names, looks and voices.
Every video shows `CHANNEL_NAME` (`src/shared/theme.ts`, "Mây TV") at the top via `ShortsTemplate`.

## 3. Fixing a finished video (Studio timeline)

Under the player in the video detail: one block per line (placed by time). Pick a stretch A → B (drag, shift-click,
"Đặt A / Đặt B" while watching, or type line numbers), tick quick reasons, describe the fix, optionally "Vẽ lại ảnh
nền". `POST /api/shorts-studio/fix/:id` → `startFixSegment`: the AI rewrites only those lines' acting, the
backgrounds of the stretch are redrawn if asked, then the video is rendered and synced. History: `fixes.json`.

## 4. Figure rules the user approved (keep them)

- **One story body for both flows** (thick clothed limbs, mitten hands, small ink eyes, soft brows).
- **Never a shorts / nappy look at the hips**: no painted trouser block or belt band on any outfit; both trouser legs
  are drawn under the shirt (nothing pokes over the hem). Check every outfit when touching legs or clothes.
- Elders always wear old-style clothes (renderer enforces). Grandpa without a hat = the approved **bald look**
  (thin grey sides + white beard). Grandma = grey bun. No modern hats on elders.
- Hats: khăn đóng only on formal occasions (worship, funeral, village hall), nón lá outdoors / on the road,
  otherwise bare head.
- Hair is picked per name (same person, same hair), by age and old / modern clothes. Kids have their own styles
  (ba chỏm with curly tufts, trái đào, mái ngố, two buns, top tuft, tousled, headband + tail).
- Long hair falls behind the body (no gap at the shoulders). Back views: hair covers the head, same colour as front.
- Robes and long skirts are **one piece**: when kneeling / bowing / sitting on the floor they drape over the legs.
- Joined hands (vái, khấn, lạy) run **parallel** — the back arm never crosses the chest. Drawn vái / khấn hold three
  incense sticks tipped forward (not over the face).
- Eating: chopsticks rest in the bowl, scoop, then a quick bite every ~2.5 s with the hand below the chin (never a
  hand held over the mouth). Seen from behind, hands / bowl are hidden in front of the body.
- Lying in bed: the stickman brings its own tall wooden bed; the bed stays adult-size, only the sleeper scales with
  age; faces: asleep (eyes shut), awake calm (neutral / smile), startled (wide eyes, O mouth).
- Sitting is not always on a chair: floor / mat in old village stories, chair at a table in modern ones; the cast
  gathers close round a meal (third person behind it facing the viewer).
- Captured motions only for fall and kneel-bow; everything else uses the drawn poses (they read better). Motion
  playback is smooth (spline through key poses, breathing, eased in / out of the drawn standing pose).
- Crowd figures are as sharp as the main cast (no blur / fade).
- **Grounded crowd & no story bling**: `StickCrowd` places all bystanders strictly on the walkable ground band (`floorY - 38..14`), capped cleanly at 6 split across left/right flanks outside the main cast's clear zone (never floating on roofs/windows/water). Story mode (`minimalUi`) never auto-adds `gold_chain`/`scammer_bling`, and supports per-line `crowd` (`"none"` hides crowd indoors) plus per-line cast overrides (`name`, `age`, `gender`, `hair`, `outfit`, `hat`).
- **Flicker-free altar & story scenery**: `AiBackdrop` deduplicates adjacent identical specs (ignoring redundant `"altar"` prop on `altar_room`/`funeral_tent`) and holds scale steady across same-room prop updates; `StickmanStage` suppresses `<SetPiece kind="altar" />` when the backdrop already draws an altar. `DrawnSpec` supports `floors: 4`, `portraits: 2`, and props `speakers`, `trung_bird`, `twin_coffins`, `talisman_coffins`, `hex_circle`, `hex_circle_burning`, `red_altar_glow`, `eerie_green`, `wood_pile`, `high_window_beam`.
- **Horror & combat poses + facing**: Added `hanging` (overhead rope + pendulum sway), `slap`, `punch`, `recoil_hit` (auto close-quarters spacing + impact flash). `motion: "sink"` must be applied to **one line only** (never consecutive lines). Speakers automatically face each other and turn toward whoever speaks (`left`, `right`, or `third`).
- **Ethnic highland cast, mountain scenery, natural zero-slip walk & doctor redesign (2026-12-24)**:
  - Added 4 ethnic highland outfits in `Stickman.tsx` & `story_beats.ts`: `ao_tho_cam` (indigo brocade + silver torque + brocade skirt hem for women), `ao_cham_nu` (silver butterfly clasps + brocade skirt), `ao_thay_mo` (ceremonial elder/shaman robe + prayer beads), `ao_di_rung` (forest forager tunic + rattan strap + woven bamboo `gùi`), plus 3 cadre/official outfits (`ao_can_bo` olive cadre/forestry/border-guard, `ao_cong_an` police with crimson epaulets & tie, `ao_dai_can` classic 4-pocket cadre tunic with lapel pin & red pen), 5 headwear styles drawn front & back (`khan_piau`, `khan_dao`, `khan_ran_rung`, `mu_coi`, `mu_kepi`), and `highland` + `cadre` crowds in `StickCrowd.tsx`.
  - Added 5 mountain/forest scenery sets (`mountain_village`, `highland_interior`, `deep_jungle`, `mountain_stream`, `mountain_cave`) and 5 props (`campfire`, `bamboo_torch`, `spirit_totem`, `agarwood_tree`, `gui_basket`) in `scenery/` + `drawn_bg.ts`, plus `vn_highland` in `worldStyles.ts`.
  - Redesigned `doctor_coat` (crisp white tailored lab coat + sleeves, teal scrubs V-neck, red-cross chest pocket, draped stethoscope + bell, seamless long coat hem — removed boxy torso rectangles).
  - Fixed robotic sliding walk: replaced buggy backward-hook cycloid formula with smooth ground-locked stance/swing kinematics (`walkDist` prop passed from `StickmanStage.tsx` so planted foot velocity = 0.00 px/frame), crisp 2-bone knee bend (`L` knee joint), taller stance hip (`-74`), heel-strike/toe-off foot pitch, and contralateral pendulum arm swing phase-locked to `walkPhase`.
- **Zero-flash scene transitions & accurate scenery/composition (2026-12-24)**:
  - Unified `StickmanStage.tsx` cut timeline (`start - 0.15s`) to the exact same frame as `AiBackdrop.tsx`, removed overlapping `l.end + 0.3s` lag, hard-cut `visOf` immediately on scene start / location cut / insert cutaway / cast swap (no 22-frame ghost fade-out on top of a new room), explicitly hide unused `third` slot, and skip mounting invisible figures (`vis <= 0.01`).
  - Auto-centered lone visible characters (left or right slot) and balanced 3-character trios (`640 / 960 / 1280` in 16:9).
  - Enforced indoor/outdoor set consistency in `drawn_bg.ts` (`place::in`/`place::out` cache keys + `INDOOR_SETS` filtering + `flipIndoorOutdoor`), added dynamic per-line cast overrides in `story_beats.ts` so characters beyond top-3 never disappear during dialogue, guarded against 1-line accidental empty-stage blinks, added Vietnamese `SETS` cheat-sheet + full scenery audit to `beatsPrompt`/`checkPrompt`, and raised `STORYBOARD_MODEL` & `STORY_CHECK_MODEL` defaults to `gemini-4-neon-high`.
  - **Seated-while-talking lock (2026-12-24)**: Characters already seated (`sit` / `sit_floor` / `eat` / `tea` / `sit_bed`), kneeling, or lying stay in that posture while conversing unless the narration explicitly says they stand up or move — enforced both at storyboard generation (`story_beats.ts`: `beatsPrompt`, `checkPrompt`, `stageFromText`) and at render time (`StickmanStage.tsx`: `keepSeatedPoseIfContinuous` + `chat_table`), with natural seated conversational hand gestures in `Stickman.tsx` (`sit` & `sit_floor`).
  - **Zero statue-drift / floor-lock (2026-12-24)**: `AiBackdrop.tsx` locks drawn-scene scale to `1.0` so the background never zooms independently beneath standing feet (`StoryCamera` moves backdrop + cast together as one world). `StickmanStage.tsx` computes `travelDxFor(side)` independently per character (never dragging stationary `right` or `third` bystanders across the screen when only `left` walks), moves strictly along each character's facing direction clamped inside `[160, lw-160]`, restricts chase movement (`act2`) to chasing characters (`pose === "travel"`), and locks `walkDist` on both `travel` and `act2` runs.
  - **Story-world & cast context lock (2026-12-24)**: Added shared classifier & deterministic role-trait engine (`scripts/lib/story_world.ts`) wired into `story_beats.ts`, `drawn_bg.ts`, and `ai_studio.ts`:
    - Auto-detects story world (`highland` / `mekong` / `modern_urban` / `lowland`) and injects explicit world rules into `castPrompt`/`beatsPrompt`/`checkPrompt`, adaptive `spiritToneFor(...)` (replacing lowland-only `SPIRIT_TONE` that banned hospitals/offices), and world-aware default indoor/outdoor sets + disambiguation in `drawn_bg.ts` (highland `"nhà sàn"`/`"bếp lửa"`/`"suối"` stay highland, never Mekong `stilt_house`; `redrawScenes` syncs `indoor: INDOOR_SETS.has(set)`).
    - Deterministic `inferRoleTraits` guarantees police (`ao_cong_an` + `mu_kepi`), cadres/forestry/border-guards (`ao_can_bo` + `mu_coi`), commune officials (`ao_dai_can`), doctors (`doctor_coat` — exempt from elder overwrite in `Stickman.tsx`), shamans/elders (`ao_thay_mo`), monks (`ao_nau_song`), and highland villagers (`ao_tho_cam`/`ao_cham_nu`) keep proper clothes even for fallback-added speaking roles or 3rd/dynamic slots.
    - Fixed critical `ai_studio.ts` bugs: `sanitizeLineBeats` now preserves per-line `name`/`age`/`gender`/`outfit`/`hair`/`hat`/`crowd`/`crowdAge`/`family`; `CROWD_KINDS` includes `highland`, `cadre`, `friends`, `elders`, `kids`; `buildDefaultStickmanActs` preserves `fromStoryboard: true`, uses whole-word Vietnamese matching (fixing `"bàng quang"` / `"quan trọng"` falsely matching `isAncientOrFolklore` → `peach_banquet` + `royal_robe`), adds `isMedicalOrHealth` (`hospital_clinic`), and retries High Gemini fallbacks when `designVisualsFromScenes` returns empty acts. `StickmanStage.tsx` never falls back to business `suit`/`vendor_apron` in story mode (`minimalUi`), resolves outfits/hats dynamically for swapped `lineBeat[side].name` & `third`, and rescues misclassified medical scenes into `hospital_clinic`.
  - **Crowd age-group lock (2026-12-24)**: Added `"friends"`, `"elders"`, `"kids"` presets and strict `ageGroup` (`"young" | "adult" | "elder" | "child" | "mixed"`), `era`, and `highland` adaptation in `StickCrowd.tsx` (`resolveCrowdExtra`) — reordered `highland`/`cadre` casts so young/working-age extras lead mixed crowds instead of elders; wired deterministic `inferCrowdAgeFromText` into `story_world.ts`, `story_beats.ts` (`stageFromText` + `applyStoryboard`), `ai_studio.ts`, and render-time safety guards in `StickmanStage.tsx` so young-friend crowds NEVER mix in elders, elder crowds NEVER mix in youths, and kid crowds stay 100% children. Also fixed `guessAgeGender` false positives in `Stickman.tsx` (`"đàn ông"`, `"bà xã"`, `"con gái"`, `"con dâu"`).
  - **Auto-draw custom scenery & character costumes/hats when presets don't fit (2026-12-24)**:
    - Shared SVG/hex sanitizer `src/shared/figures/sanitizeSvg.ts`.
    - **Custom Scenery (`DrawnSpec.customSvg` + `DrawnScene.tsx` + `drawn_bg.ts` `synthesizeCustomDrawnScenes`)**: Storyboard (`beatsPrompt` / `checkPrompt` / `redrawScenes`) accepts `"set": "custom"`, AND `drawn_bg.ts` automatically flags distinct venues (e.g. *xưởng nhang*, *đồn công an*, *công trường*, *phòng trọ*, *nhà ga*, *nhà thờ*, *trạm kiểm lâm*…) that fell back to generic rooms — batch-drawing bespoke 1920×1080 2D vector backdrops with clean walkable ground at `y=760..1080` (`DRAWN_FEET=929`), cached in `public/img/custom-sets/index.json` for instant reuse, while still layering `SceneProp`, lighting tint, fog, rain, and vignette on top.
    - **Detailed rural Vietnam indoor/outdoor pairs (`scenery/sets.tsx` + `types.ts` + `drawn_bg.ts` + `story_beats.ts`)**:
      - `rural_tiled_house` ↔ `rural_red_yard`: tiled countryside room (`gạch bông` / glossy marble tiles, glazed wall wainscoting, ancestor cabinet, Rạng Đông thermos, pendulum clock, spinning fan) paired with outdoor 3-bay tiled-roof courtyard paved with 1-point perspective glossy red ceramic tiles (`gạch men đỏ 40×40`), scalloped eaves, bamboo grove, bougainvillea wall, water jar + winnowing tray, hanging birdcage, areca palms & marigold brick flowerbed.
      - `rural_mud_interior` ↔ `rural_mud_yard`: traditional mud-walled thatched-roof house (`nhà tranh vách đất`) with layered straw roof + bamboo storm cross-ties, clay-straw walls with exposed lath, propped bamboo-lattice windows, packed-earth yard with feathered lighting, woven bamboo fence + hibiscus, water jar + coconut ladle, golden haystack (`cây rơm`), firewood & village chickens; indoor interior with exposed bamboo rafters, kerosene oil lamp (`đèn dầu hột vịt`), ancestor table, rice jar, conical hat & bamboo daybed.
    - **Custom Character Costumes & Headwear (`Stickman.tsx` + `StickmanStage.tsx` + `story_beats.ts` + `ai_studio.ts`)**: Added `customOutfitColor`, `customOutfitSvg` (clipped cleanly inside the bean torso tracking breathing/walking/sitting/flipping), and `customHatSvg` (anchored on head tracking nod/back-view/flipping) on `CastMember`, `StickmanSceneAct`, `StickmanCharBeat`, `sanitizeLineBeats`, `buildDefaultStickmanActs`, `designVisualsFromScenes`, and `startFixSegment`. When a role's attire isn't in built-in presets (e.g. firefighter, hospital patient, construction worker, red-scarf student, priest, shipper), the AI auto-draws matching vector attire & headwear.
    - **Expanded Long-Story Unique Layouts (`drawn_bg.ts` + `story_beats.ts`)**: Expanded `synthesizeCustomDrawnScenes` cap to 12 custom venues per long story, broadened `GENERIC_FALLBACK_SETS` & `DISTINCT_CUSTOM_VENUE_PAT` (e.g. *chuồng heo/bò/trâu/gà*, *trang trại*, *trại hòm*, *tiệm tạp hóa*, *quán nhậu*, *sân đình*, *xưởng gỗ/nhang*…), scoped `cacheKey` by `topic + where + see` so each story gets its own bespoke SVG layout rather than recycling another story's cached set, and updated `redrawScenes` + `beatsPrompt` to prefer `"set": "custom"` for bespoke venues and list all 4 new rural sets.
    - **Animated Vietnamese Countryside Farm Animals (`scenery/animals.tsx` + `props.tsx` + `types.ts` + `drawn_bg.ts` + `story_beats.ts`)**: Added 7 detailed, frame-animated 2D vector animals — `pig` (*heo khoang hồng*), `cow` (*bò vàng* + brass cowbell), `buffalo` (*trâu đen* + crescent horns & nose ring), `dog` (*chó cỏ vàng* / night *chó mực*), `cat` (*mèo mướp vàng* / night *mèo đen mắt hổ phách*), `chicken` (*đàn gà trống + gà mái mổ thóc + 2 gà con*), and `duck` (*cặp vịt bầu trống đầu xanh + vịt mái*). Placed on collision-free left/right flanks (`x < 560` / `x > 1380`, central Stickman cast `640..1280` 100% clear); livestock auto-suppressed indoors while `dog`/`cat` work both indoors & outdoors; safe whole-phrase Vietnamese triggers avoid false positives (*"bò lổm ngổm"*, *"gió heo may"*, *"nổi da gà"*, *"đèn dầu hột vịt"*).
    - **Harmonized 1:1 Scale & Distinct Sleeping vs. Dead Poses (2026-12-24)**:
      - **Scale lock (`Stickman.tsx`, `animals.tsx`, `props.tsx`, `drawn_bg.ts`)**: All lying poses (`lie_bed`, `dead_bed`, `sit_bed`, `lie_ground`) and the village bed are calibrated 1:1 to standing/sitting Stickmen (`230u` standing vs `~198–212u` lying, `headR = 35–36`, `15/11` limb strokes, compact `284u` bed frame with `254u` mattress — never bloated larger than standing/sitting cast!). All animals (`buffalo 1.44×`, `cow 1.38×`, `pig 1.24×`, `dog 1.24×`, `cat 1.18×`, `chicken 1.18×`, `duck 1.16×`), vehicles (`motorbike 1.34×`, `van/truck/bus 1.18×`), wells (`h=166`), and AI custom SVG prompts are calibrated 1:1 to the real 16:9 long-story adult Stickman height (`scale = 1.75` → **416 px tall**).
      - **Distinct Sleep vs. Dead (`Stickman.tsx`, `StickmanStage.tsx`, `story_beats.ts`, `ai_studio.ts`, `drawn_bg.ts`)**: Added `pose="dead_bed"` and `mood="dead"`. Living sleep (`lie_bed`) shows warm living skin, rosy cheeks, relaxed downward curved eyelids, steady chest breathing, cozy maroon blanket, and floating `z Z`. Dead in bed (`dead_bed`, auto-triggered when dying/corpse indoors in bedroom/hospital) shows 0 breathing, pale ashen skin (`#CFD6DF`), slumped head, hollow dark eye-sockets with `× ×` dead eyes, slack mouth, pale grey-white sheet, and **one limp arm dangling off the bedside**. Dead on ground (`lie_ground`) shows 0 breathing, bare ground (no bed/blanket), pale ashen skin, tilted head, `× ×` dead eyes, slack mouth, collapsed splayed limbs, and subtle cold wisps in `eerie` mode. `stageFromText` automatically upgrades indoor `lie` to `corpse` (`dead_bed` + `mood="dead"`) when the narration states the person died/stopped breathing.
      - **Detailed Vietnamese Ritual & Household Objects (`kit.tsx`, `sets.tsx`, `props.tsx`, `MealSet.tsx`, `Stickman.tsx` — 2026-12-24)**:
        - Redesigned `IncenseBowl` into authentic Bát Tràng cobalt-blue porcelain (`hoa sen men lam`, flared rim, pedestal ring foot, ash mound) with slender realistic Vietnamese incense sticks (red bamboo foot `#d12d26` + warm sandalwood body `#b8844c` + ash tip + pulsing glowing ember + twin curling smoke); synced the exact same 3-part stick design onto held incense sticks in `Stickman.tsx` (`bow_respect`/`kneel_pray`) and `SetPiece kind="altar"`.
        - Created reusable `OilLamp` (`đèn dầu hột vịt cổ`: turned brass foot, translucent glass kerosene reservoir with amber oil & coiled white cotton wick, brass burner collar + side thumb-wheel knob, curved glass chimney with reflection & 3-layer flame) used across `Altar`, `RuralMudInterior`, and the `oil_lamp` close-up insert.
        - Added dedicated 3-tier Vietnamese ancestor altar system (`sets.tsx`, `types.ts`, `drawn_bg.ts`, `story_beats.ts`, `props.tsx`, `StickmanStage.tsx`, `AiBackdrop.tsx`):
          1. **`rustic_altar`** (and default auto-fallback of `AltarRoom` whenever `spec.era === "xua"`): 100% pure Vietnamese poor & ordinary rural family full-face raw-wood altar (*bàn thờ gỗ mộc fullface nhà quê Việt Nam* — ZERO Chinese/Hong Kong red paper strips, ZERO red lacquer/gold leaf/bronze cranes, ZERO clocks/calendars/electric lights). Features aged ochre limewash wall (*tường vôi vàng cũ*) with subtle incense-smoke patina & peeled plaster brick patch, exposed rafters & round timber posts, hanging *nón lá* with chin-strap, weathered round aluminum tray (*mâm nhôm cũ*), rice jar (*lu gạo*), grass broom (*chổi đót*), vertical-bar wooden window (*cửa sổ gỗ song dọc*) showing tropical banana leaves outside + soft diagonal light shaft, wooden bench with woven-rattan tea cozy (*giỏ ủ ấm tích trà*) & teacups, full-face unpainted raw-wood 4-legged altar table with mortise corner braces & lower shelf (*chiếu cói cuộn*, *vàng mã*, *bó nhang*, *hộp gỗ*), 2 modest dark-wood framed aged sepia ancestor portraits (*di ảnh ông bà truyền thần* — cụ ông tóc bạc, cụ bà chít khăn mỏ quạ), 1 Bát Tràng incense bowl with curled ash, 1 kerosene oil lamp (*đèn dầu hột vịt*), clay saucer of green bananas & pomelo (*nải chuối xanh quả bưởi*), low wood tray with 3 water cups (*kỷ 3 chén*), stoneware vase with yellow marigolds, clay rice-wine jug, and worn sedge mat (*chiếu cói*).
          2. **`ancient_altar`** (routed for wealthy landlords / feudal ancestral clan halls — *từ đường / nhà thờ họ / nhà địa chủ / nhà phú ông / bàn thờ nhà giàu*): ironwood columns on blue-stone plinths (*chân tảng đá xanh*), gilded *Cửa võng*, *Hoành phi* + pillar *Câu đối*, hanging wooden lanterns, 2-tiered *Sập thờ cổ* + lower *bàn cơm cúng*, *Khám thờ & Bài vị*, *Đỉnh đồng nắp nghê*, *Đôi Hạc đồng cưỡi rùa*, brass dish oil lamps, terracotta brick floor & red-bordered sedge mat.
          3. **`altar_room`** (`era = "cu" | "nay"`): mid-century/modern carved lacquer *Án gian thờ son thếp vàng* with 3-bowl cluster, portrait on pedestal, *Hoành phi – Câu đối*, clock & calendar.
        - Upgraded `Candle` (brass lotus candlestick + wax drips + 3-layer flame), `Altar` & `SetPiece kind="altar"` (full carved Vietnamese `Án gian thờ son thếp vàng`: upturned scrolled cornice `tai cuốn thư`, gilded fretwork neck frieze, scalloped carved `yếm dạ cá` apron with gilded lotus-scroll medallion & corner fretwork, stout cabriole legs `chân quỳ`, dignified stepped mahogany+gold portrait frame on pedestal, traditional 3-bowl center cluster with larger center bowl & zero overlap with oil lamp / chrysanthemum vase, footed fruit platter `đĩa bồng ngũ quả`, and `kỷ 3 chén nước thờ`), `AltarRoom` (crimson-and-gold `Hoành phi` + flanking vertical `Câu đối` couplets), `Clock` (wooden bezel + 12 ticks), `Calendar` (Vietnamese red-gold `lịch bloc`), `HangLamp` (green enamel shade), `bowl` close-up (Bát Tràng rice bowl + chopsticks), and `MealSet` (`nồi cơm đất`, `cá kho`, `canh rau`, `chén nước mắm`, clay teapot & green-tea porcelain cups).
      - **Natural Seated & Standing Poses — Zero Chin-Resting / Zero Stiff Mannequin (`Stickman.tsx` — 2026-12-24)**: Removed all robotic chin-resting hand poses (`gesture="chin"`, `rHand/lHand=[headX+..., headY+34]`) from `sit`, `think`, `analyze`, and the held-prop stabilizer. Seated characters now rest hands naturally on knees/lap (`sad`/`serious`), gesture conversationally when `talking`, or lift slightly on `shock`. Standing characters in story mode (`look`) replace the frozen symmetric A-pose with mood-aware relaxed asymmetric stances (`serious` / `sad` / `shock`) plus continuous slow idle breathing sway applied after the base posture.
      - **Polished Vietnamese Storybook Character Art Upgrade (`Stickman.tsx` + `hairStyles.tsx` — 2026-12-24)**: Upgraded all story-mode (`storyLook`/`eerie`) figures — especially elders (**Ông & Bà**) — while keeping 100% rig/motion/pose/rule compatibility:
        - Cohesive warm storybook ink (`#241A16` matching `scenery/kit.tsx`), warm Vietnamese living skin (`#F5DFC8` day / `#EED6BE` eerie with warm crescent shading `#D7B291` & subtle cheek blush, keeping ghosts pale `#E2ECF5` and corpses ashen `#CFD6DF`), shaded neck connecting head to collar, and sculpted ears (with subtle pearl/gold stud earring on Grandma).
        - Soulful eyes with upper eyelid arches (graceful lash flick for women/grandma) + double catchlights, minimalist curved nose tip, respectful elder lines (*vết chân chim* & forehead crease), feathered silver elder eyebrows, sculpted twin-wing silver mustache + tapered chin goatee for Grandpa (aligned cleanly in both 3/4 and front views, shifting with talking mouth), fluffy temple/nape silver hair for Grandpa (`bald` front/side/back), and sleek lower-profile parted silver waves (`y=-46.5` hugging skull cleanly) + wooden-hairpin coiled low chignon bun (`bun_low` & default elder female) for Grandma.
        - When wearing `non_la`: upper-crown hair is strictly clipped underneath the conical brim (`<clipPath>` below `y=-13`) so zero stray hair pokes out past the hat slopes, and eyebrows + forehead line are cleanly hidden beneath the brim, with a delicate cloth chin-strap (`quai nón lá`).
        - Seamless straight one-piece robes (`onePieceRobe` for `ao_dai`, `ao_the`, `ao_nau_song`, `ao_tang`, `ao_thay_cung`, `ao_thay_mo`, `doctor_coat` when standing/walking): drawn as ONE unbroken straight-falling silhouette from collar to hem with continuous 2-tone cel-shading (eliminating waist kinks / breaks), plus standing mandarin collar & side-fastening seam on `ao_dai`.
        - 2-tone cel-shaded fabric volume on torsos, upgraded `ao_ba_ba` (collar piping, spine-aligned placket, cloth knot frogs, stitched lower pockets inside shirt hem) & `ao_nau_song` (crossed lapel + cloth side-tie), darker back-arm/back-leg depth separation, tailored sleeve cuffs, sculpted warm mitten hands with thumbs (and clasped praying palms holding 3 slender incense sticks), smooth flat-bottomed organic foot & ankle integration (trouser hems stop cleanly at ankle, cohesive Vietnamese brown sandals `dép nâu` or dark cloth shoes flush on the floor), flat-planted elder feet (stoop moved from whole-group rotation to `leanX`), and **classic 4-pose Stick-Figure Walk Cycle (`Contact → Down → Passing → Up`)** modeled directly on the user's reference tutorial: wave-like vertical bob (`+3.6 * sin(2 * walkRad)` — Contact `0` → Down `+3.6` lowest → Passing `0` → Up `-3.6` highest), symmetric centered side-profile hip roots (`±2`, `legSegLen = 34.2`) so both left/right strides are identical & sleek, ground-locked 0.00px-slip linear stance + 5-anchor smooth swing arc (`Passing` trails foot behind bent knee), straight hanging-down low pendulum arms symmetric around `shX` with far arm (`backArm`) layered cleanly BEHIND the torso during side-profile walk for true 3D depth, plus a dedicated **Sad/Tired Walk** variant (`mood === "sad"` leans gently forward with slower cadence & softly drooping arms).
- **5-minute chunked render (`scripts/remotion.ts`)**: Long videos (≥ 6 min) automatically render in ~5-minute parts snapped to narration line starts (`out-long/<id>/chunks/part-01.mp4 ...` + `manifest.json`) and stitch via `ffmpeg -f concat -c:v copy` + clean gapless AAC audio. Supports auto-resume after crashes, `--list-chunks`, `--part=N` / `--parts=2,4`, `--from-line=A --to-line=B` (wired directly into Studio `startFixSegment`), `--from-sec=A --to-sec=B`, `--force`, and `--no-chunk`. If targeting a part on a legacy single-file MP4 with no `chunks/` yet, untouched parts are fast-sliced from the existing MP4 with ffmpeg so only the edited part runs in Chrome.

## 4b. Veo (AI video) script rules — user feedback, do not regress

Script writer + auditor prompts in `src/promptGenerator.ts` (`generatePromptsWithAiConsensus`):
- **Every scene ≥ 7 s** (`MIN_SCENE_TIMELINE_SEC`; silent scene = `0.0-8.0s`); auto-trim never cuts below 7 s
  (`AUTO_TRIM_MIN_SEC` in `src/autoTrimScene.ts`).
- **No speech in the story → empty dialogue**, no narrator / voice-over filler. Spoken lines composed, clear, era-fitting.
- **Every story event on screen, in order** — a repeated event (2nd procession) gets its own scenes; the auditor fails
  a script that drops one.
- **True size**: animals keep real-life ratios even in costume (cat 5–10× the mice), stated in each shared shot.
- `vn_folk` world style looks aged / weathered, never new.
- **Camera always moves and shows the whole setting**: each prompt has `Camera: <move>, starting on … ending on …`
  (aerial / crane for openings, tracking / pan for processions, wide → dolly-in for dialogue, crane pull-back for
  aftermath / ending), varied between consecutive scenes. Same rule in the per-scene fix prompt.
- Scene count: the heuristic never lets a few speech verbs shrink a long story (987 words once gave 3 scenes).
  **"🤖 AI tự quyết"** in the scene picker (`GenerateVideoModal.tsx`): on "Thảo luận 2 AI" the AI lists every event
  + one scene per spoken line, count = round **up** of max(AI count, breakdown lines, word estimate)
  (`snapUpToAllowedSceneCount`); the event list goes to the writer as a guide — story text and user notes win.
- **Truncated scripts**: Bedrock calls had `max_tokens: 4096` → an 18-scene script stopped mid-scene 9 and AI 2
  approved it. The debate now asks AI 1 to continue from the last (cut) scene until all `sceneCount` scenes exist
  (Bedrock itself is gone — see below).
- **Story check in code** (GLM-5 once wrote 24 scenes for 20, spent them on the first half, dropped 5 of 9 quoted
  lines, and GLM-5 auditor approved): `draftCoverageIssues` = exact scene count + every quoted story line present
  (`findMissingStoryLines`). Fails → AI 1 full rewrite with a `[SCENE_PLAN]` ("#1 — …", not "Scene N:"), up to 2×;
  the consensus gate refuses while it fails, and a forced end shows a ⚠️ warning.
- Writer format is `Scene N:` + `promptN:` + `dialogueN:` (the parser mangles `[promptN]`). Lines that only live in
  DUB_TIMELINE are recovered (`extractDialogueFromTimeline`) — before, the repair wiped them to a silent 0–8 s.
- `sanitizeVeoText` strips `**`, headings, CJK / Cyrillic leaks; Cast Lock ignores names only in "Continuity Lock".
- Sizes are stated against the smallest character (mice), never "× real cats / tiger-sized".
- **Script-loss paths closed**: the debate auto-saves an AI 1 draft only when it is complete (all scenes + every story
  line) and keeps the product's `_` settings — an incomplete draft used to overwrite a good saved script. Lowering the
  scene count parks extra scenes in `promptsObj._hiddenScenes` (client `applySceneCount`) instead of deleting them.
- **No AWS Bedrock at all** (user decision 2026-12-11): `callBedrock` became `callGeminiText` (Neon → Carbon → Argon,
  then throws). Writer = Claude → Neon → Carbon → Argon, then a clear error. `callAuditor` = Neon → Carbon → Argon,
  then throws `AuditorUnavailableError`; the debate skips review for the rest of the run ("Kiểm tra tự động") and
  only the code story gate applies. No Codex Terra / GLM-5 reviewer.
- **AGY model list changed (2026-12-11)**: only "Gemini 4 Hydrogen (Low|Medium|High|XHigh)" is offered; Neon / Carbon /
  Argon / Claude ids fail with "invalid model selection". `callAgy` (`src/agyClient.ts`) remaps a refused Gemini id to
  the offered model of the same effort (cached per process) and labels show the real model (`resolvedAgyModel`).
  Claude ids are never remapped — Claude is currently unreachable through AGY.
- **Claude writes through Claude Code** (user OK 2026-12-11): `callScriptwriter` → `callClaudeCode`
  (`src/claudeCodeClient.ts`: `~/.local/bin/claude -p --model opus --effort <from id> --tools "" --strict-mcp-config
  --no-session-persistence`, run in an empty temp dir, prompt on stdin, 15-min timeout) → Gemini via AGY.
  Env: `CLAUDE_CODE_ENABLED`, `CLAUDE_CODE_PATH`, `CLAUDE_CODE_TIMEOUT_MS`. Never use `--bare` (skips keychain → no login).
  AGY's Gemini quota was exhausted on 2026-12-11 (resets ~7 days later); while it is out, review is skipped.
- **ROOT CAUSE of "second half missing"**: `cleanProductDescription` cut the story at 4000 chars, so the writer never
  saw the second half of a 6,900-char story and the story check compared against the cut text. Now
  `STORY_MAX_CHARS` (default 40000).
- **Facing rule & balanced length (2026-12-11):** Veo made listeners turn their back on the speaker (e.g. during the offering) and long prompts (250–350 words) made Veo/Gemini drop details. Writer, AI 2 and per-scene revise prompts now require one short "Facing:" sentence (everyone on screen faces the speaker / the one receiving the offering; nobody turns away; big height gap = side view, small looks UP, big looks DOWN) and a balanced ~140–190 words before the DUB_TIMELINE (max 210), with short character anchors. The Cast-Lock auto-attach counts only the visual part. **Forward movement:** Veo had mice walking backward; writer / AI 2 / revise prompts now require a stated screen direction plus one short "Movement:" sentence (walk forward, head, chest and feet pointing the way they go, never backward), consistent across scenes on the same road.
- **AI video review mode (2026-12-12, opt-in):** checkbox "🔍 AI tự kiểm tra video sau render" in the storyboard options (saved in localStorage `autoReviewVideo`, off by default). When on, `/api/pipeline/generate-single-scene-video` (`auto_review: true`) makes an 8-frame contact sheet of the render and `src/videoReviewAgent.ts` asks Claude (Claude Code CLI, Read tool only on a copy of the image, `VIDEO_REVIEW_MODEL`, default claude-sonnet-5-5-medium; fallback Gemini via AGY) to compare it with the prompt. Only MAJOR issues (main character missing/wrong look/age/size, walking backward, turned away from the speaker, defects) fail; minor ones (camera move, framing, extras, lighting) are reported only. On a fail the reviewer's revised prompt (DUB_TIMELINE kept verbatim) is rendered again, up to `VIDEO_REVIEW_MAX_RETRIES` (default 2) — each retry is a real Veo render. Rejected renders move to `<job>/rejected/`; the final revised prompt is saved into the part. Frames only: voice and lip-sync are not checked. Reviewer verdicts vary between runs.
- **Unique lead look (2026-12-14):** Veo rendered two grooms and gave the groom a flag because the crowd also wore red. Writer rule: each lead gets an outfit colour no extra wears, "exactly one <role>", props assigned to extras, lead's hands stated empty. Story prompts: groom is the only mouse in red, empty paws; crowd in indigo/dark-brown; five-colour village-festival flags (cờ đuôi nheo ngũ sắc) and two red-and-gold lọng parasols over the palanquin.
- 2026-12-11: the 20 scene prompts of "ĐÁM CƯỚI CHUỘT XÓM ĐỒNG" (prod_fd206a01) were rewritten by hand and saved (user asked; every scene shows characters, including scene 1). Backup of the old promptsObj: scratchpad `promptsObj_backup_before_rewrite.json` (temporary). Checks passed: timeline structure, all 9 story lines, keyword validator; prompts 150–248 words.
- **Phantom speaker**: writers mark silent scenes as `dialogueN: ""`; that became `Character speaks line 1 ("''")` in
  every silent scene (12/20). `normalizeDialogue` drops lines with no letters / "none" / "không có".
- **Veo validator false positives** (`src/promptValidator.ts` keyword fallback, used when Gemini is down): "peach"
  (peach-pink áo tứ thân) and "link" no longer count as Nintendo, "anna" no longer as Disney — only "princess peach",
  "link from zelda", "princess anna"… "(without tears)" / "(no tears)" → "(dry-eyed)" (the old replacements still
  contained "tears" and turned into nonsense).

## 5. Working rules from the user

- Do not make test videos on your own; review with stills, and test clips ≤ 10 s only when useful for the user.
- Do not download things from the web or start web image generation (Gemini / Veo) without asking first.
- Audio is frozen: never clone voices or search / create sounds unless told.
- Before editing `shorts-kit/scripts` check `curl -s 127.0.0.1:7788/api/studio/jobs` — the watch restart kills
  running jobs. Same before `git pull` on a machine that is rendering.
- Never commit `.env`, tokens, the database or other secrets (the repo is public).
- AI roles: see `AGENTS.md`. When Gemini is down, the storyboard / checks / fixes run on Claude.
- Answers to the user in Vietnamese; keep updates short; push to `main` when a change is verified.

## 6. Open items

- Vision check of rendered frames per line (auto-flag mismatches on the timeline) — not built yet.
- Storyboard for the classic stickman flow (it has its own illustration panels) — spirit flow only for now.
- ~~A chair seen from behind should hide the sitter's back (or use a stool)~~ — resolved (back-view wooden backrest now renders over the sitter's torso in `Stickman.tsx`).
- Background drawing needs Cloudflare keys (`CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`) or Gemini;
  without them only library pictures are used.
- The S3 copies of old library pictures still carry the Gemini ✦ (local copies are cleaned).

- 2026-12-14 smooth renders: Veo directive now says the 2x3 storyboard panels are rough key poses of ONE unbroken take (no cuts/teleporting) — `src/veoAutomation.ts`. Storyboard image prompt asks near-identical framing across panels and riders kept in their vehicle — `src/sceneImageGenerator.ts`. Writer rules: RIDER LOCK (name the rider + lock line in every scene with the palanquin/hammock) and SMOOTH SINGLE TAKE (one moderate camera move per 8s, no aerial→close-up in one scene) — `src/promptGenerator.ts`.
- 2026-12-14 lively crowds: Veo copies the storyboard sheet's composition, so the sheet must already show the rider big and visible and walkers mid-stride. Writer rule LIVELY CROWDS & VISIBLE RIDERS (camera moves past members; everyone in motion; rider framed large with curtains open) — `src/promptGenerator.ts`, `src/sceneImageGenerator.ts`.
- 2026-12-14 OPENING TOUR rule: first 2–3 scenes use flowing camera moves that tour the setting details and each character group (one unbroken move per scene) — `src/promptGenerator.ts`.
- 2026-12-14 Veo reference order (single-part render, `src/veoAutomation.ts`): 1) end frame of the NEAREST earlier part that has a rendered video (not only part N-1), 2) the scene storyboard, 3) extra frames, 4) original reference images LAST — only those whose orig_refs_index keywords match the scene, max 5 uploads total. Directive tells Veo the previous-video frame wins for faces/outfits. Prompts of this story also switched to a cute young-mouse style line (short round muzzle, big round eyes, fluffy fur, aged look on the village only).
- 2026-12-14 speech-before-8s: Veo returns 10s clips sometimes but often only 8s (Thầy bói xem voi part 9 had a 10.0s timeline and came back 8.0s, cutting line 5). Scenes may still end up to 10.0s, but ALL speech must end by 7.6s and 8–10s is silent action only (writer rule; `validateDubbingTimelineStructure` flags speech past 7.65s; `autoRepairDubbingTimeline` fits speech before ~7.6s). Lines that do not fit move to the next scene.
- 2026-12-14 10s when dialogue is long: if speech ends after ~6s, the scene runs to 10.0s with a silent action/camera tail from 7.6s (writer rule + `autoRepairDubbingTimeline`). Đám cưới chuột scene 15 updated this way.
- 2026-12-14 camera fits the beat (user): move the camera for places/groups/arrivals/action, HOLD a steady focused shot (locked-off or very slow push-in) for dialogue, emotion and key gestures; calm normal-film pace, max 2–3 points of interest per scene (CALM PACE rule). AI2 and the revise prompt check the same. Veo directive also says calm, unhurried camera.
- 2026-12-14 CHANGE THE ANGLE EVERY SCENE (alternate high / eye level / low / side / 3/4 between consecutive scenes) and ROLE LOCK FOR LEADS (lead never carries the extras' palanquin/poles/flags/trays; add a lock line) — `src/promptGenerator.ts`. Đám cưới chuột scene 3 now a high-angle view; Uncle lock added to scenes 1, 3, 12.
- 2026-12-14 ANIMAL-CAST LOCK: species word in every role + "Cast lock: no humans anywhere"; carried objects always on visible bearers (Veo drew human flute players and a floating palanquin in Đám cưới chuột part 3) — `src/promptGenerator.ts`; all 20 scenes of that story got the Cast lock.
- 2026-12-14 New file `shorts-kit/docs/VEO-LESSONS.md`: all Veo render errors met so far (symptom → cause → rule). Add a line there after every new kind of fix.
- 2026-12-23 Google Flow mode + reliability/speed pass:
  - Added **Gemini Web ↔ Google Flow** render switcher (`src/googleFlowAutomation.ts`, `src/flowQuotaService.ts`, `StoryboardGrid.tsx`, `GenerateVideoModal.tsx`) with **6,000 credits/month** hard cap synced real-time across machines via S3 (`db-sync/flow_credits_usage.json`, auto-resets each month, fixed Ultra model pricing so family members never skew counts), Flow-only single-frame upload (prev video frames + anchors, Panel #1 crop fallback on Part 1, no 2×3 sheet wording), and optional Omni Flash voice reference (`GET/POST/DELETE /api/flow/voice-ref`).
  - Fixed Gemini Web 2026 Imagen-mistake & Image Editor trap (`ensureGeminiVideoComposerMode` before upload using verified `plus` + `[role="menuitemcheckbox"]` `"movie Tạo video"` selectors), Veo deepfake refusal (`"fictional character costume"` / `"fictional period-drama characters"` / `tuổi Tý`), `findCharacterAnchors` visual-only matching, `|` multi-speaker `DUB_TIMELINE` splitting & absent-character exclusion, and `anchor_part*.jpg` temp cleanup.
  - Added `GET /api/products/:id` (with `image-proxy` bypass), lightweight Gzipped `/api/products` & `/api/videos` list responses (30–68× smaller), S3 `deleteRemoteJobFile` on part deletion, stricter `mediaSyncService` filter (only active/latest part MP4, finished videos, `scenes/scene_N.*`, skipping `shorts_*` & junk), cross-machine auto-push overwrite guard in `dbSyncService.ts`, lazy-loaded `googleapis` + direct `nodemon`/`tsx` + `npm run dev:safe`, spirit YouTube playlist auto-fill, `gemini-4-neon-xhigh` (Extra High) in Studio UI, and `<textarea>` for per-part AI revision.
- 2026-12-24 Long-story 2D Vietnamese storybook character, pose, motion & expression upgrade (`Stickman.tsx`, `hairStyles.tsx`, `sets.tsx`, `props.tsx`):
  - **100% pure-Vietnamese rustic raw-wood altar (`rustic_altar`):** replaced Chinese red strips with unpainted fullface raw-wood 4-legged table (`bàn thờ gỗ mộc`), aged ochre limewash wall, hanging `nón lá`, sepia grandparent portraits, Bát Tràng bowl, `đèn dầu hột vịt`, green bananas + pomelo, 3 water cups, marigold vase, clay wine jug; defaulted `AltarRoom` (`era === "xua"`) to `RusticAltarRoom`.
  - **Storybook character art (`storyLook`/`eerie`):** warm charcoal ink `#241A16`, warm Vietnamese living skin (`#F5DFC8`/`#EED6BE`, keeping ghosts pale & corpses `#CFD6DF`), shaded neck & ears, lowered Grandma hair crown (`y=-46.5`) + wooden-hairpin bun, `<clipPath>` hiding crown hair + brows under `nón lá`, seamless unbroken straight one-piece robes (`onePieceRobe`, zero waist kink), parted twin-wing Grandpa silver mustache + tapered goatee, sculpted mitten hands + cuffs, flat-bottomed rustic sandals/shoes with ankle-stopped trouser hem.
  - **Full pose & smooth locomotion pass:** classic 4-pose walk (`Contact → Down → Passing → Up`, centered side hip roots `±2`, `legSegLen=34.2`, `+3.6*sin(2*walkRad)` vertical wave, low straight pendulum arms with `backArm` behind torso, 0.00px slip + subtle head tilt follow-through); airborne `run` (`stanceFrac=0.32`, true Suspended flight with both feet lifted, 90° contralateral pumping arms with crisp 2-bone elbows); alternating front/back `walk`/`run`; crisp 2-bone `L` knees for `sit` (90° thighs/shins + symmetric front chair) & deep Vietnamese squat `crouch_inspect` (front leg over lower waist); `sit_floor` front cross-legged & sad knee-hug (`ngồi bó gối`); `tired` hands-on-knees; `kneel_pray` & `kneel_back`; synced ALL lying poses (`lie_bed`, `sit_bed`, `dead_bed`, `lie_ground`) to warm ink, silver hair, Grandpa mustache+goatee, sleeve cuffs, mitten hands & sculpted sandals.
  - **14 distinct facial expressions (`StickMood`):** added `angry`, `cry`, `shy`, `sleepy`, `tired` alongside upgraded `happy`, `celebrate`, `idea`, `serious`, `confused`, `scheming`, `shock`, `sad`, `dead` (unique eye shapes, angled/curved brows, tears, starry highlights, sweat/anger cues, distinct mouth shapes & unique per-instance `<clipPath>` IDs).
  - **2026-12-24 Pure-Vietnamese storybook beauty, kids & action/martial pass (`Stickman.tsx`, `hairStyles.tsx`, `story_beats.ts`):**
    - Upgraded all hairstyles (`short_crop`, `spiky`, `tousled`, `braid`, `long`, `wavy_lob`, `pigtails`, `ponytail`, `bun_top`, `mai_ngo`, `space_buns`) with feathered layered bangs, cheek-framing wisps (`tóc mai`), glossy crown highlight sheen, woven braid plaits & ribbons while keeping 100% authentic Vietnamese traditional outfits (`áo bà ba`, `áo yếm`, `áo dài`, `nón lá`, `ba_chom`, `trai_dao`) across kids, adults & elders.
    - Upgraded luminous 2-tone espresso storybook eyes (warm lower-iris glow + double catchlights, `1.1×` rounder on kids), sneaker toe-caps for modern outfits, dynamic shrinking ground shadow during airborne `run` / `jump`, and wind-swept robe hem during `run`.
    - Added new action/reaction poses (`panic`, `despair`, `fall_sit`, `trip`, `martial_kick`, `dodge_low`) + `love` mood; upgraded combat footwork & comic swooshes (`punch`, `slap`, `sword_slash`, `sword_parry`, `recoil_hit`, `hoe`, `sweep`), crossed-arms `angry` + steam puffs, hands-on-cheeks `shock` (front & side), `shrug`, `laugh_belly`, `slump` sigh puff, joyful mid-air `jump`, and **back-view chair backrest** (`sit` + `view="back"`, closing Open Item #3); wired new moods & `scared`/`cry` activities in `story_beats.ts`.
    - **Universal rigid-bone limb constraint, locked 1-DOF human elbow hinge & uncrossed side-view arm layering (`enforceRigidLimb` + `isSideActionPose` + `hipX` in `Stickman.tsx`):** locked constant anatomical bone lengths across ALL poses (`UPPER_ARM=29, FOREARM=28 -> max 56.4u`; `THIGH=SHIN=34.8 -> max 69u`, zero rubber-hose stretching ever!), and locked the human elbow to its true 1-DOF bicep-flexion hinge (`baseAng + A` in right-facing side view, mirroring `solveLegIK` knee `baseAng - A`; symmetric `-1/+1` in frontal view) — mathematically impossible to invert/break elbows backwards on back-reaching arms (`martial_kick`, `dodge_low`, `recoil_hit`). For all side-profile chores & combat (`isSideActionPose`: `wash`, `sweep`, `hoe`, `punch`, `slap`, `boxing_punch`, `sword_slash`, `sword_parry`, `martial_kick`, `dodge_low`, `recoil_hit`), renders `backArm` BEHIND the torso from the far shoulder (`shX + 8`) and `frontArm` from the near shoulder (`shX - 4`) while exempting them from standing hand-reposition overrides (`keepBothHandsFront`) — completely eliminating X-crossed arms and curled-up chest wrists. Upgraded `wash`, `sweep`, and `hoe` (1 extended front arm `52–56u` sweeping a circular arc + 1 bent rear pivot arm `~85°` spaced `40–50u` along a ~150u wooden handle & curved iron blade striking flush at `y=0` with soil clods) to parallel uncrossed grips; upgraded `punch`, `boxing_punch`, `slap`, and `sword_slash` to compact `90°` rib chambers → straight horizontal step-lunge extensions with fist-centered sword hilt & dynamic blade clash (`+28° → +92°`, `+16°` parry); upgraded `recoil_hit` to boxing hit-recoil (`Рис. 75` #6/#10 — clear shocked face, far guard arm with low elbow, near arm flung naturally back-down); upgraded `martial_kick` to the 3-phase Capoeira sequence (knee chamber → straight high snap kick with `-26` lean & downward-angled trailing balance arm → re-chamber).
- 2026-12-24 Gemini Web render flow check (`src/veoAutomation.ts`, `src/bootstrap.ts`; not yet tried with a real Veo render):
  - Previous frame is identity-only unless the scene text says it continues the previous shot; storyboard image number is right when several previous frames are sent; wrapper is ~60 words. Refusal / quota answers stop the wait at once; no prompt is sent outside video mode. Details in `VEO-LESSONS.md`.
  - Backend at 100% CPU with no answers = its terminal was closed while nodemon lived on: EPIPE → `uncaughtException` → `console.error` → EPIPE. `bootstrap.ts` now ignores stdout / stderr errors.
  - Open: many saved prompts are over 250 words before the wrapper; nothing warns when a storyboard is older than its prompt; Treo biển scenes 3–4 still describe a brown board while the bible and scene 5 use the red one.
  - Models: Argon is gone from AGY and from the code. Chain is Neon → Carbon → Helium (`gemini-helium-high`, no "4") → Hydrogen, declared once in `GEMINI_FALLBACK_CHAIN` (`src/aiModelConfig.ts`; shorts-kit has its own copy in `ai_studio.ts`). `callAgy` now remaps a refused id to the exact offered name; the old remap built ids AGY refuses.
  - Why renders got worse after 2026-12-17: commit 49766b0 made every clip start from the previous frame. Second cause: storyboards that no longer match the edited prompt (Treo biển 3–4; Cứ bảo tuổi sửu 2–3, where the saved script is from 12-17 but the storyboards were drawn on 12-23 from a newer script that is not in this machine's DB — find that script before redrawing). Stories whose storyboard matches the prompt (Đậu phụ làng, Anh trai cày) render well.
  - Broken: the part editor's "AI sửa video" button calls `/api/pipeline/ai-fix-part-video`, which has no server route (`runVideoFixerAgent` in `src/videoFixerAgent.ts` is not called by anything).
