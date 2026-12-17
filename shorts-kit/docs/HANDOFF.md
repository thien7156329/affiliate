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
  2026-12-16: last traces gone — `@aws-sdk/client-bedrock-runtime` uninstalled, `server.ts` no longer reads
  `AWS_BEARER_TOKEN_BEDROCK` (the crawl caption rewrite / regen call `callGeminiText` with no key check).
- **ChromeAuto window parking** (2026-12-17): `getRightSideBounds()` (veoAutomation.ts) now parks the window past the
  right edge of the right-most monitor; every job tab (`ensureWindowOffscreen`) and the "🙈 Ẩn Chrome" button
  (`/api/chrome/hide`) use it. macOS clamps it so a ~40px strip stays visible — it cannot go fully off-screen.
  Never minimize it (breaks Gemini image loading). CDP `setWindowBounds` has no `right`/`bottom` (the old `right: 2100`
  was silently ignored).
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
- A chair seen from behind should hide the sitter's back (or use a stool) — currently looks like standing.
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
