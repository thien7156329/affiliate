/**
 * "Sửa chung 1 bối cảnh": several chosen scenes get ONE setting text, word for word the same.
 * The writer AI returns that text once and marks its place in each prompt with SETTING_TOKEN;
 * the code puts the text in, so the scenes cannot drift apart in wording.
 */
export const SETTING_TOKEN = "[[SETTING]]";

const LABEL = "Setting:";
const TOKEN_RE = /(?:Setting\s*:\s*)?\[\[\s*SETTING\s*\]\]\s*[.,;]?/gi;
/** A labelled part of the prompt that ends the setting text */
const NEXT_PART = "(?:Foreground|Midground|Background|Camera|Movement|Facing|Lighting|Style|Cast Lock|Continuity Lock|DUB_TIMELINE)\\s*:";
// The setting is always one sentence (cleanSettingText), so it ends at the first full stop
const SETTING_RE = new RegExp(`\\bSetting\\s*:\\s*[^\\n]*?(?:\\.(?=\\s|$)|(?=\\s*(?:\\n|${NEXT_PART}|$)))`, "i");

const squeeze = (s: string) => s.replace(/[ \t]{2,}/g, " ").replace(/[ \t]+\n/g, "\n").trim();

/** One sentence, no label or token, ends with a full stop. "" when the AI gave nothing usable. */
export function cleanSettingText(raw: unknown): string {
  const text = String(raw ?? "")
    .replace(TOKEN_RE, " ")
    .replace(/^\s*Setting\s*:\s*/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.\s+(?=\S)/g, "; ");
  if (text.split(" ").length < 4) return "";
  return /[.!]$/.test(text) ? text : `${text}.`;
}

export function hasSharedSetting(prompt: string, setting: string): boolean {
  return prompt.includes(`${LABEL} ${setting}`);
}

/** Puts the setting in exactly once: at the token, else over an existing "Setting:" part, else before the camera / timeline. */
export function applySharedSetting(prompt: string, setting: string): string {
  const block = `${LABEL} ${setting}`;
  if (hasSharedSetting(prompt, setting)) return squeeze(prompt.replace(TOKEN_RE, " "));

  let placed = false;
  const withToken = prompt.replace(TOKEN_RE, () => {
    if (placed) return " ";
    placed = true;
    return `${block} `;
  });
  if (placed) return squeeze(withToken);

  if (SETTING_RE.test(prompt)) return squeeze(prompt.replace(SETTING_RE, () => block));

  const next = prompt.search(/\b(?:Camera|Movement|Facing|Cast Lock|DUB_TIMELINE)\s*:/i);
  if (next < 0) return squeeze(`${prompt.trim()} ${block}`);
  return squeeze(`${prompt.slice(0, next).trimEnd()} ${block}\n${prompt.slice(next)}`);
}

/** An AI that rewrites one scene's prompt (video review) must not reword the place it shares with other scenes. */
export function keepSetting(original: string, revised: string): string {
  const setting = original.match(SETTING_RE)?.[0].replace(/^Setting\s*:\s*/i, "").trim();
  return setting ? applySharedSetting(revised, setting) : revised;
}

export function sharedSettingRules(targetPartNames: string): string {
  return `
SHARED SETTING MODE — [${targetPartNames}] ALL HAPPEN IN ONE AND THE SAME PLACE:
- Write the place ONCE in "shared_setting": 25-45 English words that start with the country and period of the story (for example "1920s Vietnamese village market"), then name the building, ground, fixed background objects, shared fixed props (material, colour, how they hang or stand), time of day and light. It must be true in every one of these scenes: no people, no action, no camera, and nothing that changes from scene to scene.
- In EVERY prompt of [${targetPartNames}] write the token ${SETTING_TOKEN} exactly once, where the background is described. The software replaces it with "shared_setting" word for word. Do not describe the place, its fixed objects or the light in any other words, and delete the old wording about them.
- What does change with the story (for example the words on a sign at that moment) stays in that scene's own text, as it is now.
- Change ONLY what the director asked. Keep each scene's characters, outfits, action, camera move and story beat. Copy every dialogue unchanged.
- If "character_bible" has a line about this place or its props, update that line so it agrees with "shared_setting".`;
}
