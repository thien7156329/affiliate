/**
 * Story URL → plain text of every chapter: read the page body, follow the "next chapter" link (a[rel=next])
 * while it stays inside the same story, stop at the last chapter. Tuned for truyenmacothat.net (div.reader-text),
 * with common WordPress/article fallbacks. Used when a spirit/story topic carries a story link.
 */
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const BODY_SELECTORS = [".reader-text", ".chapter-content", ".reading-content", ".entry-content", "article"];
const MAX_CHAPTERS = Number(process.env.STORY_MAX_CHAPTERS || 30);
/** Hosts whose links are fetched automatically from a topic. */
export const STORY_HOSTS = ["truyenmacothat.net"];

export const findStoryUrl = (text: string): string | null => {
  for (const m of text.match(/https?:\/\/[^\s)"'<>]+/g) ?? []) {
    try {
      if (STORY_HOSTS.some((h) => new URL(m).host.endsWith(h))) return m;
    } catch {
      /* not a URL */
    }
  }
  return null;
};

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8230;/g, "…")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&nbsp;/g, " ");

/** Reader comments sit after the story; cut them off before reading paragraphs (they can leak into the body). */
const COMMENTS_START = /<(div|section|ol|ul)[^>]*\b(id|class)=["'](wpdcom|comments|comments-area|wpd-threads|comment-list)\b/i;
/** Chapter numbers, separators: not part of the story. */
const NOISE = /^(\d{1,3}\s*[.):]?|[*•~=_\-–—.\s]{2,}|(chương|phần)\s*\d+\s*[.:]?|(hết|còn tiếp)[.…\s)]*)$/i;
/** Short paragraphs that talk to the reader (ads, "full version on my page", asking for follows). */
const PROMO = /(trang cá nhân|bộ khóa|full bộ|bản full|\bib\b|inbox|donate|momo|số tài khoản|zalo|facebook|youtube|https?:\/\/|www\.|ủng hộ (tác giả|mình|page)|đọc tiếp (chương|phần|tại)|đón (đọc|xem)|các bạn (quan tâm|đọc|nhớ|hãy)|cảm ơn (các bạn|mọi người|đã đọc)|(like|share) và)/i;
/** The page only holds part of the story (the rest is sold or kept elsewhere). */
const PARTIAL = /(full|trọn bộ|bộ khóa|phần còn lại)[^\n]{0,80}(trang cá nhân|\bib\b|inbox|liên hệ)/i;

export const cleanStoryParagraphs = (paras: string[]) => {
  const kept: string[] = [];
  const dropped: string[] = [];
  for (const p of paras) (NOISE.test(p) || (p.length < 300 && PROMO.test(p)) ? dropped : kept).push(p);
  return {kept, dropped, partial: dropped.some((p) => PARTIAL.test(p))};
};

const extract = async (html: string, base: string) => {
  let title = "";
  let next: string | null = null;
  const bySel: Record<string, string[]> = {};
  let rw = new HTMLRewriter()
    .on("title", {text: (t) => void (title += t.text)})
    .on('a[rel="next"]', {element: (e) => void (next ??= e.getAttribute("href"))});
  for (const sel of BODY_SELECTORS) {
    bySel[sel] = [];
    let cur = "";
    rw = rw.on(`${sel} p`, {
      element: (e) => {
        cur = "";
        e.onEndTag(() => {
          const t = cur.replace(/\s+/g, " ").trim();
          // skip the page's meta line ("Tháng 9 17, 2026 · Ongoing · 202 lượt xem · Ch. 1/3")
          if (t && !/lượt xem|·\s*(Ongoing|Completed|Hoàn thành)/i.test(t)) bySel[sel].push(t);
        });
      },
      text: (t) => void (cur += t.text),
    });
  }
  const cut = html.search(COMMENTS_START);
  // the "next chapter" link stays readable: only the comment block onwards is dropped when it comes after it
  const nextAt = html.search(/rel=["']next["']/i);
  const tail = cut > 0 ? html.slice(cut) : "";
  await rw.transform(new Response(cut > 0 ? html.slice(0, cut) : html)).text();
  if (!next && nextAt >= 0 && tail) {
    await new HTMLRewriter()
      .on('a[rel="next"]', {element: (e) => void (next ??= e.getAttribute("href"))})
      .transform(new Response(tail))
      .text();
  }
  const raw = BODY_SELECTORS.map((s) => bySel[s]).find((p) => p.join(" ").length > 300) ?? [];
  const {kept: paras, dropped, partial} = cleanStoryParagraphs(raw.map(decode));
  return {
    title: decode(title.replace(/\s*[|–-]\s*Truyện Ma.*$/i, "").trim()),
    text: paras.join("\n"),
    dropped,
    partial,
    next: next ? new URL(next, base).toString() : null,
  };
};

export type FetchedStory = {url: string; title: string; chapters: {title: string; url: string; text: string}[]; text: string; words: number; partial: boolean};

export const fetchStoryFromUrl = async (url: string, log?: (s: string) => void): Promise<FetchedStory> => {
  const start = new URL(url.trim());
  const storyPrefix = start.pathname.replace(/chuong-\d+\/?$/, "");
  const chapters: FetchedStory["chapters"] = [];
  const seen = new Set<string>();
  let partial = false;
  let at: string | null = start.toString();
  while (at && chapters.length < MAX_CHAPTERS && !seen.has(at)) {
    seen.add(at);
    // The site sometimes drops the connection (ECONNRESET) or answers 5xx: retry a few times with a pause.
    let res: Response | null = null;
    let lastErr = "";
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        res = await fetch(at, {headers: {"user-agent": UA, "accept-language": "vi,en;q=0.8"}, signal: AbortSignal.timeout(30_000)});
        if (res.ok || res.status < 500) break;
        lastErr = `HTTP ${res.status}`;
      } catch (e) {
        lastErr = (e as Error).message;
        res = null;
      }
      log?.(`[Truyện] Tải ${at} lỗi (${lastErr.slice(0, 80)}), thử lại lần ${attempt + 1}…`);
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
    if (!res) {
      if (!chapters.length) throw new Error(`Không tải được ${at} sau 4 lần (${lastErr.slice(0, 120)})`);
      partial = true;
      break;
    }
    if (!res.ok) {
      if (!chapters.length) throw new Error(`Không tải được ${at} (HTTP ${res.status})`);
      break;
    }
    const page = await extract(await res.text(), at);
    if (!page.text) {
      if (!chapters.length) throw new Error(`Không tìm thấy nội dung truyện ở ${at}`);
      break;
    }
    chapters.push({title: page.title, url: at, text: page.text});
    partial ||= page.partial;
    if (page.dropped.length) log?.(`[Truyện] Chương ${chapters.length}: bỏ ${page.dropped.length} dòng thừa (số chương, ngăn đoạn, lời mời…)`);
    log?.(`[Truyện] Chương ${chapters.length}: ${page.title.slice(0, 80)} (${page.text.split(/\s+/).length} chữ)`);
    const nxt: string | null = page.next;
    at = nxt && new URL(nxt).host === start.host && new URL(nxt).pathname.startsWith(storyPrefix) ? nxt : null;
  }
  const title = chapters[0]?.title.replace(/\s*Chương\s*\d+.*$/i, "").trim() || start.pathname;
  const text = chapters.map((c, i) => `--- CHƯƠNG ${i + 1} ---\n${c.text}`).join("\n\n");
  if (partial) log?.("[Truyện] ⚠ Trang này có lời mời xem bản FULL ở nơi khác → truyện ở đây có thể chưa trọn.");
  return {url: start.toString(), title, chapters, text, words: text.split(/\s+/).filter(Boolean).length, partial};
};
