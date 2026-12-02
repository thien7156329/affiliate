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
