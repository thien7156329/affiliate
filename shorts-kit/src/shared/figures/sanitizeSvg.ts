/**
 * Safe inline SVG sanitizer for AI-generated vector scenery, custom outfits, custom hats, and custom props.
 * Strips document wrappers, scripts, event handlers, and external references while preserving vector primitives.
 */
export const sanitizeInlineSvg = (raw?: string | null, maxLen = 16000): string => {
  if (!raw || typeof raw !== "string") return "";
  const cleaned = raw
    .replace(/<\?xml[\s\S]*?\?>/gi, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<\/?svg[^>]*>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<(?:iframe|object|embed|image)[^>]*\/?>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(?:xlink:)?href\s*=\s*(?:"(?:https?:|javascript:|data:)[^"]*"|'(?:https?:|javascript:|data:)[^']*')/gi, "")
    .trim();
  if (!cleaned || cleaned.length > maxLen) return "";
  // Must contain at least one real SVG drawing primitive
  if (!/<(?:path|rect|circle|ellipse|polygon|polyline|line|g)\b/i.test(cleaned)) return "";
  return cleaned;
};

export const sanitizeHexColor = (raw?: string | null): string | undefined => {
  if (!raw || typeof raw !== "string") return undefined;
  const s = raw.trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) || /^#[0-9a-fA-F]{3}$/.test(s) ? s : undefined;
};
