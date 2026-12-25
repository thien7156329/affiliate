# Veo story video — lessons from render errors

Read this before writing or fixing the prompts of a Veo story video (the 2-AI debate flow, `src/promptGenerator.ts`).
Every time a render shows a new kind of error and it gets fixed, add one line here: the symptom, the cause, the rule.

## Length and timing

| Symptom | Cause | Rule |
|---|---|---|
| Last line of dialogue cut off | Timeline ran to 10s but Veo returned only 8s (it returns 8s or 10s, not predictable) | All speech ends by 7.6s; 8–10s is silent action only. Lines that do not fit move to the next scene (prefer a quiet/weak one). |
| Dialogue fills the whole clip, no time to see the place | Two or more lines in an 8s scene | If speech ends after ~6s, run the scene to 10.0s with a silent action / camera tail. |
| Clip 3–4s, too short to show anything | Silent scenes were 3s; auto-trim cut to 3s | Every scene ≥7s; silent scenes 8s; auto-trim never below 7s. |
| Overlapping voices / dialogue cut off mid-sentence in 9–10s clip | Total prompt sent to Veo bloated to 3,750+ chars (~650 words) from boilerplate + 2 speakers with 41 Vietnamese syllables crammed into one 9s clip | Keep Veo wrapper + `DUB_TIMELINE` concise (~250 words total); prefer **1 speaker per clip (≤26–30 Vietnamese words)**, or max 2 short lines totaling ≤24 words with a 0.5s pause between speakers. |

## Story coverage

| Symptom | Cause | Rule |
|---|---|---|
| Second half of the story missing | The story text was cut at 4,000 characters before the writer saw it | Send the whole story (up to 40,000 chars). |
| A repeated event (second procession) dropped | The writer merged "similar" events | List every event in order first; repeated events get their own scene. |
| Silent scene gets a phantom speaker | Writer wrote dialogue `""`, app read it as a line | Dialogue with no words = silent scene. |

## Characters

| Symptom | Cause | Rule |
|---|---|---|
| Two grooms / groom carrying a flag | Extras wore the lead's colour | Each lead has a colour no extra wears; say "exactly ONE <role>"; name who carries each prop; lead's hands empty. |
| One mouse holds two flags, flags beside the palanquin | Flag-bearers not counted per hand; they stood next to the palanquin in the previous part's last frame | "each flag-bearer holds exactly ONE flag", place them in the line ("ahead of the musicians"), "bearers hold only the poles" |
| A character who has left the story (the elephant) shows up small in the background | The original reference images of that character are still sent with every part | Add "No-<character> lock: no <character> anywhere in this scene, not even far in the background" to scenes after it leaves |
| Canes drop to the ground and multiply although nobody holds one | prompt said "canes clatter" / "canes in their hands fall" but the scene's people had empty hands, so Veo spawned new canes | a prop may only fall if the prompt shows who holds it from frame 1; otherwise say "empty hands" and list exactly which objects lie on the ground from the first frame — "no new object ever appears" |
| Part copies the previous part's last frame (flags beside the palanquin, fewer bearers, same close angle) even after prompt + storyboard fixes | the previous part's end frame is sent first and outweighs the storyboard | when a scene changes angle or staging, render it with "✕ Không lấy frame step trước (Độc lập)" in the part editor; keep the storyboard as the only image of the staging |
| A table (set piece) pops into the frame mid-clip; the uncle duplicates | storyboard panels 1-3 had no table and panel 4 suddenly did; bearers in dark-brown looked like the uncle's black robe | any set piece the action uses (table, chair, palanquin) must stand in EVERY storyboard panel and be named "already there from the first frame" in the prompt; give extras a colour far from a lead character's (light-brown bearers vs black uncle) and add "exactly ONE <lead>, never duplicates" |
| Storyboards of one location drift apart (different house, table on the steps, two palanquins in a wide panel, extras of the poor wedding dressed like the rich one) | each scene image was drawn alone with no reference; wide panels invite Gemini to repeat props | redraw scenes of one location in a CHAIN, each with the previous scene image as reference; name the set piece's exact place ("flat on the courtyard bricks in front of the bottom step") and "same size every panel"; say "EXACTLY ONE <prop>" for unique props; give each group a cast lock (who wears red, no uncle in the poor wedding) |
| A hat suddenly flies in and drops while someone is talking | Prompt said "a khăn đóng falls" without saying whose or when; the storyboard showed a hat on the ground. Every elder kept his own hat, so Veo dropped a sixth hat from above the frame | Don't ask for falling props unless the beat needs it; if it does, name whose head and when. Otherwise add "Prop lock: everyone keeps his hat on; nothing flies or drops from the sky" |
| Uncle turned into a palanquin bearer | Lead not locked to his role | Role lock: "the uncle only leads with his cane; never carries the palanquin, a pole, a flag or a tray". |
| Humans appear among the mice | Role words without species ("a drummer", "flag bearers") | Species word in every role ("a drummer mouse"); "Cast lock: no humans anywhere, only <species>". |
| Palanquin floating, no bearers | Bearers not described | "carried on the shoulders of four bearer mice, clearly visible"; Bearer lock. |
| Bride walking / empty palanquin | Rider not named in that scene | Name the rider in every scene with the vehicle + "Bride lock: sits inside all clip, never walks"; frame the vehicle large with curtains open. |
| Mice look old, long-snouted, rat-like in video (cute in the image) | "real animals, natural fur, aged film look" in the style line; age words ("about fifty", "thin", "frail") | Style line: cute young mice like the reference images (short round muzzle, big round eyes, fluffy fur); aged look on the setting only; avoid age words unless the character is truly old. |
| Size wrong (cat as big as a tiger / mouse as big as the cat) | Scale compared to real animals | Always compare to the smallest character ("ten times a mouse's height"); side view when heights differ a lot. |

## Staging and camera

| Symptom | Cause | Rule |
|---|---|---|
| Characters walk backward / two directions | No screen direction | State one screen direction and a "Movement:" line; consecutive scenes on the same road keep it. |
| Listeners turn their backs on the speaker | Only speaker + one listener were placed | "Facing:" line — everyone faces the speaker / the one receiving the offering. |
| Jump cuts, characters teleport | Storyboard sheet panels had different angles; big camera travel in one scene | Storyboard panels are rough poses of ONE unbroken take; near-identical framing across panels; one moderate move per scene (no aerial → ground close-up in one scene). |
| Static, boring procession | Camera held still on a crowd | Crowd/procession scenes: the camera moves past the members, everyone in motion. |
| Camera too fast, place not readable | Too many points in one move | Calm, normal film pace; at most 2–3 points of interest per scene. |
| Camera moves during dialogue | "Every scene moves" rule | Move for places/groups/arrivals/action; HOLD a steady focused shot for dialogue, emotion and key gestures. |
| Same viewpoint scene after scene | No angle variety | Change the angle every scene (high / eye level / low / side / 3/4). |
| Location changes between scenes (cat indoors in one scene, on the porch in the next; a different house) | Each storyboard drawn without the right reference | Write the same place words in every scene of that location; redraw with the matching scene as reference; add a lock for things that must stay (e.g. "Wall lock"). |

## Images and references

| Symptom | Cause | Rule |
|---|---|---|
| Video copies an old composition | Veo follows the storyboard sheet closely | After changing a prompt, redraw that scene's storyboard before rendering. |
| Characters drift between parts | References in the wrong order | Veo gets: end frame of the nearest rendered earlier part → the storyboard → matching original refs (max 5). |
| New scene keeps the previous scene's camera angle (high-angle scene rendered at ground level, same red hats, same staging) | The end frame of the previous part is sent first and Veo copies its framing | The previous frame is for character looks only; the Camera line and storyboard decide angle and staging. Redraw the storyboard in the new angle with the SAME background in all 6 panels |
| Image keyword filter blocks "peach", "link" | Over-broad copyright patterns | Copyright patterns need full names ("Princess Peach"). |
| Gemini refuses Veo video: *"I can't make videos of real people in situations like that"* | `"facial likeness"` + `"real human actors"` + `"kneeling"` / `"secretively"` + photorealistic face upload trips real-person deepfake/coercion safety filter | Frame as `"fictional period-drama characters"` + `"fictional character costume & visual continuity"` (never `"facial likeness"` or `"real human actors"` with kneeling/secretive staging); use proper zodiac spelling `"tuổi Tý"`. |
| Gemini generates a static image (Imagen) instead of a video, or opens Image Editor (`Describe your edit`) | Composer stayed stuck on `[Bỏ chọn công cụ Tạo hình ảnh]` chip; 2026 Gemini `+` menu uses `button` text `"plus"` and `[role="menuitemcheckbox"]` `"movie Tạo video"` | Call `ensureGeminiVideoComposerMode` BEFORE uploading images (deselect Image chip → click `"plus"` → click `[role="menuitemcheckbox"]` `"movie Tạo video"`) and verify again before typing; exit Image Editor if open. |
| Multi-speaker dialogue (`A: "..." \| B: "..."`) merged into Speaker A's mouth + wrong listener (`Quan Huyện`) + 7s cut-off | `normalizeDialogue` only split on `\n` (not `\|`), `autoRepairDubbingTimeline` matched absent characters inside `"Quan Huyện is not present"`, and capped single lines at 4.2s | Split `\|` speaker turns in `normalizeDialogue`, ignore absent/Continuity Lock characters in `autoRepairDubbingTimeline`, and raise per-line cap to 6.2s (all speech still ends ≤7.6s, scene extends to 10s). |
| Character only mentioned in dialogue pulls unrelated `anchor_part1.jpg` | `findCharacterAnchors` matched against `prompt + dialogue` | Match `findCharacterAnchors` against the visual prompt ONLY (before `DUB_TIMELINE`). |
| Gemini refuses storyboard image: *"I'm having a hard time fulfilling your request"* | `buildDetailedSceneImagePrompt` re-injected 5 known safety triggers *after* `sanitizePromptForVeoPolicy` (`REAL-LIFE HUMAN ACTORS`, `facial likeness`, `jump-cuts`, `sharp metal blades/sickles/knives`, `never minor/child-looking faces` / `skin pores`), compounded by folktale `master` + `servants` + `rope` | Keep the storyboard wrapper 100% positive & clean (no negated weapon/minor/gore words, no `REAL-LIFE HUMAN ACTORS` / `facial likeness`); sanitize folktale `servant(s)` → `household helper(s)`, `the/one master` → `homeowner`, and `rope` → `hemp cord`. |
| Scene shows the PREVIOUS scene's sign text / props (Treo biển 5: script and storyboard say "CÓ BÁN CÁ", render shows "Ở ĐÂY CÓ BÁN CÁ TƯƠI") | The wrapper told Veo "start seamlessly from Image 1; keep all existing props" in every scene, so the previous frame beat the script and storyboard | `buildVeoScenePrompt`: previous frame = faces, outfits, place look only; staging, props, text come from storyboard + Scene Prompt. Only a scene whose text says it goes on ("shot as in Scene 7", "continuing from the previous…") starts from the previous frame (`isContinuationScene`) — write that wording when two scenes must join. |
| Two signboards in one scene (Treo biển 4: red one hanging + brown one on the table) | Prompt (brown board on a stand), storyboard (red board hanging) and character bible (red lacquer on chains) described three different props | When a prop changes in one scene, update the bible, every scene that shows it and those storyboards together before rendering. |
| Render waits 7 minutes, then "Timeout" | Gemini had refused ("having a hard time fulfilling…") or was out of quota, but the single-scene poller did not know these answers | Shared `GEMINI_VIDEO_REFUSAL_PHRASES` + `GEMINI_QUOTA_PHRASES`; quota errors start with "QUOTA:" and are never auto-rewritten / re-rendered. Add new wording there. |
| Prompt sent as normal chat / image, turn wasted | `/app/videos` opens a neutral composer (16:9, no Videos chip); a failed mode switch was only logged | If video mode is not confirmed: reload once, then stop before sending. |
| Character from Scene 1 comes back in Scene 3 as a stranger, or someone from the previous scene walks in (Cứ bảo tuổi sửu 3: Bà Huyện behind Quan Huyện) | Pictures were chosen by scene, not by character: the previous scene was always sent, names were only found when written `Name (`, one-line bibles gave only the first name, and a name merely mentioned counted as "shown" | `src/characterRefMap.ts` decides for storyboard, Gemini Web and Flow: who is VISIBLE in each scene, then one picture per character (previous scene → nearest earlier scene showing them → matching original). A previous clip with nobody from this scene is not sent. Write the bible name exactly in every scene prompt. |
| Too many / wrong pictures (up to 8–12; cat of another style, unrelated rat photo) | Originals were matched by substring ("animal", "village") and, when ≤5, all sent without labels | Max 4 pictures (Flow 3), whole-word matching, generic words ignored; the prompt says `Image k = who` and who must not appear. |
| Real-people story drawn from a cartoon | The story's only original is a 4-panel comic strip with captions and was attached to every scene as "keep consistent with this" | Originals are classified once (`orig_refs_index.json`: style, comic); comics and other styles are never sent for a story. |
| Storyboard drawn without its references | A failed upload was only logged, then the prompt was sent | `src/geminiAttachments.ts` counts the attached pictures; fewer than expected = stop before sending. |
| After a refusal the redraw loses the characters | The retry kept only one picture | The retry drops only uploaded photos and keeps the story's own drawings. |
| Shop sign hangs on silk ribbons | "iron chains" was softened to "ribbon" everywhere | Chains / ropes that hold a sign, lamp, bucket… are left alone. |
| Google Flow: no picture attached, 16:9, 2 outputs, waits until timeout | The site moved to flow.google.com; the prompt box is an agent and there is no file input any more | `/video` direct mode, 9:16, x1 and the picture count are checked before "Start generation" (`src/googleFlowAutomation.ts`). |
| Flow used the top-left third of the storyboard sheet | Crop was 3 columns x 2 rows; the sheet is 2 x 3 | `cropStoryboardPanel`. |
| Character missing although they are in the prompt (elephant, dogs, Quan Huyện in Bố mày 4–6) | The prompt only describes them ("the 55-year-old magistrate"), so matching by bible name found nobody | `src/castDetect.ts`: an AI reads the scenes once and adds described characters; stored per scene in `scenes/cast_text.json`. Writing the bible name in the prompt is still the surest way. |
| Re-rendered part shows / merges the old clip, or the merge ignores the version chosen in the editor | `active_versions.json` had two key styles ("3" from the UI, "part3" read by merge, S3 sync and character frames) and a new render never moved the pin | `src/partVersions.ts` reads both, writes "partN"; a successful render of a pinned part takes over the pin. |
| "AI sửa video" says fixed but the clip is only zoomed in | No server route; the agent behind it always lost its AI analysis (`__dirname` in an ES module) and cropped 10% when Veo failed | Route added, agent rewritten: a failed step is reported and the old clip stays. |
| Joined clip repeats a line | The replacement got the whole `DUB_TIMELINE` again | `clipTimeline` keeps only the lines of the missing seconds; cuts move out of spoken lines (`safeCuts`). |
| Characters make pointless gestures in the last 2–4 seconds of a step | Speech ending after 5.8s forced the scene to 10.0s, and the spare time only said "silent reaction and camera settle"; the timeline repair also erased the silent actions the writer had described | `src/sceneTiming.ts`: length follows the step (6–10s; at least 7s when the timeline names no action), silent time of 1s or more names an action of the step. `tightenTimeline` does the same for old scripts at render time. |
| The same place looks different from scene to scene (Treo biển: other shop front, brown second board, faded board) | Each scene described the shop in its own words, and some scenes hardly at all | Revise those scenes together with "Gộp chung 1 bối cảnh": the AI writes one `shared_setting` and `src/sharedSetting.ts` puts it word for word into every chosen scene. What changes with the story (words on the sign) stays in the scene text. |

## Working rules

- Before saving any file under `src/`, check that nothing is running — including a single scene image or a single part render, which the pipeline status does not show. Saving restarts the server and kills it (lost the Thầy bói xem voi scene 10 image this way).
- After each fix: update this file and `HANDOFF.md`.
