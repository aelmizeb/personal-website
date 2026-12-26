export const dynamic = "force-static";
export const revalidate = false;

import { MetadataRoute } from "next";
import { getArticles, getPages } from "@/utils/firebase";
import { Routes, localizedHref } from "@/utils/routes";
import { langs } from "@/utils/constants";
import { absoluteUrl } from "@/utils/seo";

type Entry = MetadataRoute.Sitemap[number];

// One entry per language, each listing both versions as alternates.
function bilingual(paths: { en: string; fr: string }, extra: Omit<Entry, "url">): Entry[] {
  const languages = { en: absoluteUrl(paths.en), fr: absoluteUrl(paths.fr) };
  return langs.map((lang) => ({ url: languages[lang], alternates: { languages }, ...extra }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Code routes. CMS pages are listed below from Firestore, so they are skipped here.
  const cmsSlugs = new Set((await getPages("en")).map((page) => page.slug));
  const staticRoutes = Routes.filter((route) => !cmsSlugs.has(route.href.en.slice(1))).flatMap((route) =>
    bilingual(
      { en: localizedHref(route, "en"), fr: localizedHref(route, "fr") },
      { lastModified: now, changeFrequency: "monthly", priority: route.label === "home" ? 1 : 0.8 }
    )
  );

  const [pagesEn, pagesFr] = await Promise.all([getPages("en"), getPages("fr")]);
  const pageRoutes = pagesEn.flatMap((page, i) =>
    bilingual(
      { en: `/en/${page.slug}/`, fr: `/fr/${pagesFr[i]?.slug ?? page.slug}/` },
      { lastModified: now, changeFrequency: "yearly", priority: 0.5 }
    )
  );

  const [articlesEn, articlesFr] = await Promise.all([getArticles("en"), getArticles("fr")]);
  const articleRoutes = articlesEn.flatMap((article, i) =>
    bilingual(
      { en: `/en/articles/${article.slug}/`, fr: `/fr/articles/${articlesFr[i]?.slug ?? article.slug}/` },
      {
        lastModified: article.date ? new Date(article.date) : now,
        changeFrequency: "monthly",
        priority: 0.7,
      }
    )
  );

  return [...staticRoutes, ...pageRoutes, ...articleRoutes];
}
