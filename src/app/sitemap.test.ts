import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockGetArticles, mockGetPages } = vi.hoisted(() => ({
  mockGetArticles: vi.fn(),
  mockGetPages: vi.fn(),
}));

vi.mock("@/utils/firebase", () => ({
  getArticles: (lang: string) => mockGetArticles(lang),
  getPages: (lang: string) => mockGetPages(lang),
}));

import sitemap from "./sitemap";
import { absoluteUrl } from "@/utils/seo";

const pages = {
  en: [{ slug: "contact" }, { slug: "privacy-policy" }],
  fr: [{ slug: "contact" }, { slug: "politique-de-confidentialite" }],
};
const articles = {
  en: [{ slug: "my-article", date: "2026-12-26" }],
  fr: [{ slug: "mon-article", date: "2026-12-26" }],
};

describe("sitemap", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetPages.mockImplementation(async (lang: "en" | "fr") => pages[lang]);
    mockGetArticles.mockImplementation(async (lang: "en" | "fr") => articles[lang]);
  });

  it("lists URLs with a trailing slash", async () => {
    const entries = await sitemap();

    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(entry.url.endsWith("/"), entry.url).toBe(true);
  });

  it("has no duplicate URL", async () => {
    const urls = (await sitemap()).map((e) => e.url);

    expect(new Set(urls).size).toBe(urls.length);
  });

  it("lists each article in both languages, linked to each other", async () => {
    const entries = await sitemap();
    const en = entries.find((e) => e.url === absoluteUrl("/en/articles/my-article/"));
    const fr = entries.find((e) => e.url === absoluteUrl("/fr/articles/mon-article/"));
    const languages = {
      en: absoluteUrl("/en/articles/my-article/"),
      fr: absoluteUrl("/fr/articles/mon-article/"),
    };

    expect(en?.alternates?.languages).toEqual(languages);
    expect(fr?.alternates?.languages).toEqual(languages);
    expect(en?.lastModified).toEqual(new Date("2026-12-26"));
  });

  it("lists Firestore pages with their translated slug", async () => {
    const urls = (await sitemap()).map((e) => e.url);

    expect(urls).toContain(absoluteUrl("/en/privacy-policy/"));
    expect(urls).toContain(absoluteUrl("/fr/politique-de-confidentialite/"));
  });

  it("lists code routes such as the home and about pages", async () => {
    const entries = await sitemap();
    const home = entries.find((e) => e.url === absoluteUrl("/en/"));

    expect(home?.priority).toBe(1);
    expect(entries.map((e) => e.url)).toContain(absoluteUrl("/fr/a-propos/"));
  });

  it("does not list a page twice when it is both a route and a Firestore page", async () => {
    const urls = (await sitemap()).map((e) => e.url);

    expect(urls.filter((u) => u === absoluteUrl("/en/contact/"))).toHaveLength(1);
  });
});
