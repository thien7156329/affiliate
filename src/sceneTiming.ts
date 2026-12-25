/**
 * How long one scene lasts and what happens in its silent seconds. The only place with these rules.
 *
 * The length follows the step: action, lines, one short reaction, end. Scenes used to be stretched to 10s as soon
 * as the speech ended after 5.8s, with "silent reaction and camera settle" for the rest. Veo fills such empty
 * seconds with pointless gestures, so silent time now either names an action of the step or points back to the action of the scene text.
 */

/** Shortest scene, and only when its timeline says what happens in the silent seconds. */
export const MIN_SCENE_SEC = 6;
/** Without that, nobody knows how long the action of the scene text takes: leave it at least this much. */
const MIN_UNSPECIFIED_SEC = 7;
export const MAX_SCENE_SEC = 10;
/** Veo sometimes returns only 8 seconds: every line must be over by then. */
export const SPEECH_LIMIT_SEC = 7.6;

/** Quiet time after the last line when the writer gave it no action. */
const EMPTY_TAIL_SEC = 1.2;

const BEGIN_ACTION = "the action described above begins";
const FINISH_ACTION = "the action described above continues calmly to its end; no other gesture";

export interface TimelineInterval {
  start: number;
  end: number;
  text: string;
  spoken: boolean;
}

const SILENT_START = /^(?:no (?:dialogue|speech|one)\b|dialogue[- ]free|(?:(?:all|both|their) )?mouths?\b|silen|pause)/i;
const SPOKEN = /\b(?:says?|speaks?|delivers?|asks?|repl(?:y|ies)|shouts?|whispers?|lip-?sync)\b|["“]/i;

export function timelineIntervals(prompt: string): TimelineInterval[] {
  const tl = String(prompt || "").split(/DUB_TIMELINE\**\s*:\**/i)[1] || "";
  const marks = [...tl.matchAll(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)\s*s\s*[,:]\s*/g)];
  return marks.map((m, i) => {
    const text = tl.slice(m.index! + m[0].length, marks[i + 1]?.index ?? tl.length).trim();
    return { start: Number(m[1]), end: Number(m[2]), text, spoken: !SILENT_START.test(text) && SPOKEN.test(text) };
  });
}

const NOTE = /\b(?:During (?:every|each|all) (?:spoken )?interval|Only the (?:named )?speaker)[\s\S]*$/i;
const FILLER = [
  BEGIN_ACTION,
  FINISH_ACTION,
  "the characters finish their action and the camera move continues, showing the setting",
  "complete the scripted action and end scene",
];
const FILLER_WORDS =
  /\b(?:no dialogue|dialogue[- ]free|no speech|no voice-?over(?: or narration)?|only ambient sound(?: and music)?|(?:(?:all|both|their|the|everyone's) )?(?:characters' )?mouths? (?:(?:is|are|stays?|remains?|kept) )?(?:gently |fully )?closed|silent(?:ly)?|pause|(?:brief |small |quiet )?(?:reaction|beat)|(?:the )?camera (?:move )?(?:settles?|holds?|continues)|(?:visual )?(?:entry|exit)(?: settle)?|(?:the )?scene (?:settles?|ends?|holds?)|settles?|smoothly|naturally|end scene|and|then|with|a|the)\b/gi;

/** What really happens in a silent interval, or "" when it only says that nobody speaks. */
export function silentAction(text: string): string {
  let t = String(text || "").replace(NOTE, "");
  for (const f of FILLER) t = t.split(f).join(" ");
  if ((t.replace(FILLER_WORDS, " ").match(/\p{L}{2,}/gu) || []).length < 3) return "";
  return t
    .replace(/^(?:[\s;,.:()]*(?:no dialogue|dialogue[- ]free|silent|pause|no voice-?over(?: or narration)?|only ambient sound(?: and music)?|(?:(?:all|both|their) )?mouths? (?:(?:are|stay|remain) )?closed)\b)+[\s;,.:()]*/i, "")
    .replace(/["“”]/g, "'")
    .replace(/(\d+)\s*[-–]\s*(\d+)\s*s\b/gi, "$1 to $2 seconds")
    .replace(/\s+/g, " ")
    .replace(/[\s;,.]+$/, "")
    .split(" ").slice(0, 40).join(" ");
}

const joinActions = (list: TimelineInterval[]) => list.map((x) => silentAction(x.text)).filter(Boolean).join("; then ");
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const t1 = (n: number) => n.toFixed(1);

/** Timing of a scene: `lead` before the first line, one gap between lines, `end` of the scene. */
export interface SceneTiming {
  lead: number;
  leadAction: string;
  gaps: number[];
  gapActions: string[];
  /** spoken seconds per line */
  lines: number[];
  tailAction: string;
  end: number;
}

/**
 * Plan a scene from its lines (Vietnamese, ~4 syllables per second) and the actions the writer put in the silent
 * parts of the existing timeline. Those actions and their length are kept; empty silence is kept short.
 */
export function planSceneTiming(prompt: string, spokenTexts: string[], differentSpeakers: boolean): SceneTiming {
  const old = timelineIntervals(prompt);
  const first = old.findIndex((x) => x.spoken);
  const last = old.length - 1 - [...old].reverse().findIndex((x) => x.spoken);
  const known = first >= 0;
  const leadAction = known ? joinActions(old.slice(0, first)) : "";
  const tailAction = known ? joinActions(old.slice(last + 1)) : "";
  const spokenAt = old.map((x, i) => (x.spoken ? i : -1)).filter((i) => i >= 0);
  const sameLines = spokenAt.length === spokenTexts.length;

  const ideal = spokenTexts.map((t) => clamp(t.split(/\s+/).filter(Boolean).length / 4, 1.3, 6.6));
  const gapActions = ideal.slice(1).map((_, i) => (sameLines ? joinActions(old.slice(spokenAt[i] + 1, spokenAt[i + 1])) : ""));
  const gaps = gapActions.map((a, i) => (a ? clamp(old[spokenAt[i + 1]].start - old[spokenAt[i]].end, 0.5, 1.5) : differentSpeakers ? 0.5 : 0.2));
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

  let lead = leadAction ? clamp(old[first].start, 0.5, 2.5) : 0.3;
  lead = Math.max(0.3, Math.min(lead, SPEECH_LIMIT_SEC - sum(gaps) - sum(ideal)));
  const scale = Math.min(1, (SPEECH_LIMIT_SEC - lead - sum(gaps)) / sum(ideal));
  const lines = ideal.map((x) => x * scale);
  let speechEnd = lead + sum(gaps) + sum(lines);
  const tail = tailAction ? clamp(old[old.length - 1].end - old[last].end, 0.8, 3.5) : EMPTY_TAIL_SEC;
  const min = leadAction || tailAction ? MIN_SCENE_SEC : MIN_UNSPECIFIED_SEC;
  if (speechEnd + tail < min && !leadAction) {
    // A short line: show the place and people first instead of leaving all spare time after the line
    const more = Math.min(min - speechEnd - tail, 1.2 - lead);
    lead += more;
    speechEnd += more;
  }
  return { lead, leadAction, gaps, gapActions, lines, tailAction, end: clamp(speechEnd + tail, min, MAX_SCENE_SEC) };
}

/** One silent interval. Short ones stay short, empty ones of a second or more point back to the action of the scene text. */
export function silentInterval(start: number, end: number, action: string): string {
  const what = action || (end - start < 0.95 ? "" : start === 0 ? BEGIN_ACTION : FINISH_ACTION);
  return `${t1(start)}-${t1(end)}s, no dialogue, mouths closed${what ? `; ${what}` : ""}.`;
}

/** The timeline of a scene without speech: the writer's action and length are kept. */
export function silentTimeline(prompt: string): string {
  const old = timelineIntervals(prompt);
  const action = joinActions(old.filter((x) => !x.spoken));
  const end = action ? clamp(old[old.length - 1].end, MIN_SCENE_SEC, MAX_SCENE_SEC) : 8;
  return `DUB_TIMELINE: 0.0-${t1(end)}s, no dialogue; no voice-over or narration, only ambient sound and music; all mouths closed; ${action || "the action of this scene happens once, from start to end, then everyone stays in place"}.`;
}

/**
 * For scripts saved with the old rules, right before rendering: cut empty silence after the last line and tell
 * Veo what the empty seconds that remain are for. Scenes with a written action are left alone.
 */
export function tightenTimeline(prompt: string): string {
  const all = timelineIntervals(prompt);
  if (!all.some((x) => x.spoken)) return prompt;
  const lastSpoken = all.length - 1 - [...all].reverse().findIndex((x) => x.spoken);
  const speechEnd = all[lastSpoken].end;
  const tail = all.slice(lastSpoken + 1);
  const emptyTail = tail.length > 0 && !joinActions(tail);
  const end = all[all.length - 1].end;
  const newEnd = emptyTail ? Math.min(end, Math.max(MIN_UNSPECIFIED_SEC, speechEnd + EMPTY_TAIL_SEC)) : end;
  if (newEnd > end - 0.5 && !all.some((x) => !x.spoken && x.end - x.start >= 0.95 && !silentAction(x.text) && !/the action described above/.test(x.text))) return prompt;

  const notes = all[all.length - 1].text.match(NOTE)?.[0]?.trim();
  const kept = emptyTail ? all.slice(0, lastSpoken + 1) : all;
  const parts = kept.map((x) => (x.spoken || silentAction(x.text) ? `${t1(x.start)}-${t1(x.end)}s, ${x.text}` : silentInterval(x.start, x.end, "")));
  if (emptyTail && newEnd > speechEnd + 0.05) parts.push(silentInterval(speechEnd, newEnd, ""));
  if (notes && !parts.some((p) => p.includes(notes))) parts.push(notes);
  return `${prompt.split(/DUB_TIMELINE\**\s*:/i)[0].trimEnd()} DUB_TIMELINE: ${parts.join(" ")}`;
}

/** Seconds a scene needs, for models with a free length (Google Flow). */
export function sceneSeconds(prompt: string): number {
  const all = timelineIntervals(tightenTimeline(prompt));
  return clamp(Math.ceil((all[all.length - 1]?.end || 8) - 0.05), MIN_SCENE_SEC, MAX_SCENE_SEC);
}
