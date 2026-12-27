import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AiStatsSection from "@/app/components/ai-stats/AiStatsSection";
import PageContent from "@/app/components/pages/PageContent";
import { aiStats, splitAtStats } from "@/utils/aiStats";
import { getLocalizedSlugs, getPageBySlug, getPages } from "@/utils/firebase";
import { langs } from '@/utils/constants';
import { sanitizeCmsHtml } from "@/utils/sanitize";
import { localizedPaths, pageMetadata, textExcerpt, toLang } from "@/utils/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

// Generate static paths at build time
export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];

  for (const lang of langs) {
    const pages = await getPages(lang);
    params.push(
      ...pages.map((page) => ({
        lang,
        slug: page.slug,
      }))
    );
  }

  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = await getPageBySlug(slug, lang);
  if (!page) return {};

  const slugs = (await getLocalizedSlugs("pages", slug, lang)) ?? { en: slug, fr: slug };
  return pageMetadata({
    lang: toLang(lang),
    paths: localizedPaths(`/en/${slugs.en}`, `/fr/${slugs.fr}`),
    title: page.title,
    description: textExcerpt(page.content),
  });
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const page = await getPageBySlug(slug, lang);

  if (!page) notFound();

  const { before, after } = splitAtStats(page.content);

  return (
    <div className="container max-w-3xl mx-auto py-12">
      <PageContent
        page={{ ...page, content: sanitizeCmsHtml(before) }}
        contentAfter={after === null ? undefined : sanitizeCmsHtml(after)}
      >
        {after !== null && <AiStatsSection stats={aiStats} lang={lang} />}
      </PageContent>
    </div>
  );
}
