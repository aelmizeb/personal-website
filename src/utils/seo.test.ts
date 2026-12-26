import { describe, it, expect } from "vitest";
import {
  absoluteUrl,
  DEFAULT_IMAGE,
  jsonLdHtml,
  localizedPaths,
  metaText,
  pageMetadata,
  SITE_NAME,
  SITE_URL,
  textExcerpt,
  toLang,
} from "./seo";

describe("toLang", () => {
  it("returns fr for fr", () => {
    expect(toLang("fr")).toBe("fr");
  });

  it("falls back to en for anything else", () => {
    expect(toLang("en")).toBe("en");
    expect(toLang("de")).toBe("en");
    expect(toLang("")).toBe("en");
  });
});

describe("localizedPaths", () => {
  it("adds a trailing slash to both paths", () => {
    expect(localizedPaths("/en/about", "/fr/a-propos")).toEqual({
      en: "/en/about/",
      fr: "/fr/a-propos/",
    });
  });

  it("does not double an existing trailing slash", () => {
    expect(localizedPaths("/en/", "/fr/")).toEqual({ en: "/en/", fr: "/fr/" });
  });
});

describe("absoluteUrl", () => {
  it("prefixes a relative path with the site URL", () => {
    expect(absoluteUrl("/en/about/")).toBe(new URL("/en/about/", SITE_URL).toString());
  });

  it("keeps an absolute URL unchanged", () => {
    const url = "https://raw.githubusercontent.com/aelmizeb/repo/main/screenshot.png";
    expect(absoluteUrl(url)).toBe(url);
  });
});

describe("textExcerpt", () => {
  it("strips tags and collapses whitespace", () => {
    expect(textExcerpt("<h2>Title</h2>\n<p>Some&nbsp;<strong>bold</strong>   text</p>")).toBe(
      "Title Some bold text"
    );
  });

  it("returns short text unchanged", () => {
    expect(textExcerpt("<p>Short</p>", 160)).toBe("Short");
  });

  it("cuts long text on a word boundary and adds an ellipsis", () => {
    const html = `<p>${"word ".repeat(100)}</p>`;
    const excerpt = textExcerpt(html, 50);

    expect(excerpt.endsWith("…")).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(50);
    expect(excerpt.slice(0, -1).endsWith("word")).toBe(true);
  });
});

describe("metaText", () => {
  it("reads the meta texts of each language", () => {
    expect(metaText("en", "aboutTitle")).toBe("About");
    expect(metaText("fr", "aboutTitle")).toBe("À propos");
  });
});

describe("pageMetadata", () => {
  const paths = localizedPaths("/en/about", "/fr/a-propos");

  it("sets the canonical URL to the page's own language", () => {
    const meta = pageMetadata({ lang: "fr", paths, title: "À propos", description: "desc" });

    expect(meta.alternates?.canonical).toBe("/fr/a-propos/");
  });

  it("links both languages and uses English as x-default", () => {
    const meta = pageMetadata({ lang: "en", paths, title: "About", description: "desc" });

    expect(meta.alternates?.languages).toEqual({
      en: "/en/about/",
      fr: "/fr/a-propos/",
      "x-default": "/en/about/",
    });
  });

  it("fills Open Graph and Twitter with the page's texts", () => {
    const meta = pageMetadata({ lang: "en", paths, title: "About", description: "desc" });

    expect(meta.title).toBe("About");
    expect(meta.description).toBe("desc");
    expect(meta.openGraph).toMatchObject({
      title: "About",
      description: "desc",
      url: "/en/about/",
      siteName: SITE_NAME,
      locale: "en_US",
      alternateLocale: "fr_FR",
      type: "website",
      images: [{ url: DEFAULT_IMAGE }],
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: "About", images: [DEFAULT_IMAGE] });
  });

  it("uses the French locale for French pages", () => {
    const meta = pageMetadata({ lang: "fr", paths, title: "t", description: "d" });

    expect(meta.openGraph).toMatchObject({ locale: "fr_FR", alternateLocale: "en_US" });
  });

  it("uses the given image instead of the default one", () => {
    const meta = pageMetadata({ lang: "en", paths, title: "t", description: "d", image: "/articles/a.webp" });

    expect(meta.openGraph).toMatchObject({ images: [{ url: "/articles/a.webp" }] });
  });

  it("adds publishedTime to articles only", () => {
    const article = pageMetadata({
      lang: "en", paths, title: "t", description: "d", type: "article", publishedTime: "2026-12-26",
    });
    const page = pageMetadata({
      lang: "en", paths, title: "t", description: "d", publishedTime: "2026-12-26",
    });

    expect(article.openGraph).toMatchObject({ type: "article", publishedTime: "2026-12-26" });
    expect(page.openGraph).not.toHaveProperty("publishedTime");
  });
});

describe("jsonLdHtml", () => {
  it("serializes the object as JSON", () => {
    expect(JSON.parse(jsonLdHtml({ "@type": "Person", name: "A" }).__html)).toEqual({
      "@type": "Person",
      name: "A",
    });
  });

  it("escapes < so the content cannot close the script tag", () => {
    const html = jsonLdHtml({ headline: "</script><script>alert(1)</script>" }).__html;

    expect(html).not.toContain("<");
    expect(JSON.parse(html).headline).toBe("</script><script>alert(1)</script>");
  });
});
