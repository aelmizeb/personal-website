import { describe, it, expect, vi } from "vitest";

// "server-only" throws outside a React Server Component build.
vi.mock("server-only", () => ({}));

import { sanitizeCmsHtml } from "./sanitize";

describe("sanitizeCmsHtml", () => {
  it("keeps the content tags articles use", () => {
    const html = "<h2>Title</h2><p>Text with <strong>bold</strong> and <code>code</code></p><ul><li>item</li></ul><pre><code>cmd</code></pre>";

    expect(sanitizeCmsHtml(html)).toBe(html);
  });

  it("removes scripts and event handlers", () => {
    const out = sanitizeCmsHtml('<p onclick="alert(1)">Hi</p><script>alert(1)</script>');

    expect(out).toBe("<p>Hi</p>");
  });

  it("removes class attributes, so CMS HTML is styled by the site", () => {
    expect(sanitizeCmsHtml('<h2 class="text-2xl">Title</h2>')).toBe("<h2>Title</h2>");
  });

  it("keeps images with their allowed attributes", () => {
    const out = sanitizeCmsHtml('<img src="https://example.com/a.png" alt="A" loading="lazy" onerror="x()">');

    expect(out).toBe('<img src="https://example.com/a.png" alt="A" loading="lazy" />');
  });

  it("adds rel=noopener noreferrer to links and keeps target", () => {
    const out = sanitizeCmsHtml('<a href="https://example.com" target="_blank">x</a>');

    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('target="_blank"');
  });

  it("keeps relative and mailto links", () => {
    expect(sanitizeCmsHtml('<a href="/fr/articles/x/">x</a>')).toContain('href="/fr/articles/x/"');
    expect(sanitizeCmsHtml('<a href="mailto:a@b.c">x</a>')).toContain('href="mailto:a@b.c"');
  });

  it("drops javascript: links", () => {
    expect(sanitizeCmsHtml('<a href="javascript:alert(1)">x</a>')).not.toContain("javascript:");
  });
});
