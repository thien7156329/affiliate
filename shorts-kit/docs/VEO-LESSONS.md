# Veo story video — lessons from render errors

Read this before writing or fixing the prompts of a Veo story video (the 2-AI debate flow, `src/promptGenerator.ts`).
Every time a render shows a new kind of error and it gets fixed, add one line here: the symptom, the cause, the rule.

## Length and timing

| Symptom | Cause | Rule |
|---|---|---|
| Last line of dialogue cut off | Timeline ran to 10s but Veo returned only 8s (it returns 8s or 10s, not predictable) | All speech ends by 7.6s; 8–10s is silent action only. Lines that do not fit move to the next scene (prefer a quiet/weak one). |
| Dialogue fills the whole clip, no time to see the place | Two or more lines in an 8s scene | If speech ends after ~6s, run the scene to 10.0s with a silent action / camera tail. |
| Clip 3–4s, too short to show anything | Silent scenes were 3s; auto-trim cut to 3s | Every scene ≥7s; silent scenes 8s; auto-trim never below 7s. |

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

## Working rules

- Before saving any file under `src/`, check that nothing is running — including a single scene image or a single part render, which the pipeline status does not show. Saving restarts the server and kills it (lost the Thầy bói xem voi scene 10 image this way).
- After each fix: update this file and `HANDOFF.md`.
