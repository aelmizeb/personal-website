import type { Metadata } from "next";
import ArticlesList from '@/app/components/articles/ArticlesList';
import { langs } from '@/utils/constants';
import { getArticles } from "@/utils/firebase";
import { localizedPaths, metaText, pageMetadata, toLang } from "@/utils/seo";

type Props = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return langs.map(lang => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLang((await params).lang);
  return pageMetadata({
    lang,
    paths: localizedPaths("/en/articles", "/fr/articles"),
    title: metaText(lang, "articlesTitle"),
    description: metaText(lang, "articlesDescription"),
  });
}

export default async function ArticlesPage({ params }: Props) {
  const lang = toLang((await params).lang);
  const articles = await getArticles(lang);
  return <ArticlesList articles={articles} />;
}
