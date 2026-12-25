/**
 * Gemini Web: make sure every reference picture is really attached before the prompt is sent.
 * A picture that silently fails to upload is a character Gemini has to invent.
 * (Selectors checked live on 2026-12-25 in the chat composer and in the "Create video" composer.)
 */
export async function waitForGeminiAttachments(page: any, expected: number, timeoutMs = 45000): Promise<void> {
  if (expected <= 0) return;
  const deadline = Date.now() + timeoutMs;
  let state = { count: 0, busy: 0 };
  let steady = 0;
  while (Date.now() < deadline) {
    state = await page.evaluate(() => {
      const removeButtons = Array.from(document.querySelectorAll("button")).filter((b) =>
        /remove attachment|xóa tệp|gỡ tệp/i.test(b.getAttribute("aria-label") || ""),
      ).length;
      return {
        count: Math.max(
          document.querySelectorAll("uploader-file-preview").length,
          document.querySelectorAll("img.gem-attachment-style-img").length,
          removeButtons,
        ),
        busy: document.querySelectorAll(
          "uploader-file-preview mat-progress-spinner, uploader-file-preview [role='progressbar'], uploader-file-preview .loading",
        ).length,
      };
    });
    steady = state.count >= expected && state.busy === 0 ? steady + 1 : 0;
    if (steady >= 2) return;
    await new Promise((r) => setTimeout(r, 700));
  }
  throw new Error(
    `Upload ảnh tham chiếu thiếu: Gemini nhận ${state.count}/${expected} ảnh${state.busy ? ` (${state.busy} ảnh còn đang tải)` : ""} — chưa gửi prompt`,
  );
}
