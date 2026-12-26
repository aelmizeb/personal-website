import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AnimatedArticle from '../../../components/articles/AnimatedArticle';
import { getArticles, getArticleBySlug, getLocalizedSlugs } from '@/utils/firebase';
import { Article } from '@/types';
import { langs } from '@/utils/constants';
import { sanitizeCmsHtml } from '@/utils/sanitize';
import { absoluteUrl, jsonLdHtml, localizedPaths, pageMetadata, personJsonLd, toLang } from '@/utils/seo';

type Props = { params: Promise<{ lang: string; slug: string }> };

// Generate static paths at build time
export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];

  for (const lang of langs) {
    const articles = await getArticles(lang);
    params.push(
      ...articles.map((article: Article) => ({
        lang,
        slug: article.slug,
      }))
    );
  }

  return params;
}

async function articlePaths(slug: string, lang: string) {
  const slugs = (await getLocalizedSlugs('articles', slug, lang)) ?? { en: slug, fr: slug };
  return localizedPaths(`/en/articles/${slugs.en}`, `/fr/articles/${slugs.fr}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const article = await getArticleBySlug(slug, lang);
  if (!article) return {};

  return pageMetadata({
    lang: toLang(lang),
    paths: await articlePaths(slug, lang),
    title: article.title,
    description: article.excerpt,
    image: article.image || undefined,
    type: 'article',
    publishedTime: article.date,
  });
}

export default async function ArticleDetail({ params }: Props) {
  const { lang, slug } = await params;
  const article = await getArticleBySlug(slug, lang);

  if (!article) notFound();

  const paths = await articlePaths(slug, lang);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    inLanguage: lang,
    url: absoluteUrl(paths[toLang(lang)]),
    ...(article.image ? { image: absoluteUrl(article.image) } : {}),
    author: personJsonLd,
  };

  return (
    <div className="relative overflow-hidden py-10 sm:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <div className="absolute inset-x-0 top-0 -z-10 h-96 bg-linear-to-b from-primary/10 to-transparent" />
      <div className="container max-w-5xl mx-auto">
        <AnimatedArticle
          article={{ ...article, content: sanitizeCmsHtml(article.content) }}
          lang={lang}
        />
      </div>
    </div>
  );
}
