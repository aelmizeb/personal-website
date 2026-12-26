import type { Metadata } from "next";
import Hero from "../components/home/Hero";
import Clients from "../components/about/Clients";
import Skills from "../components/about/Skills";
import Projects from "../components/Projects";
import { langs } from '@/utils/constants';
import { getProjects } from "@/utils/firebase";
import { jsonLdHtml, localizedPaths, metaText, pageMetadata, personJsonLd, SITE_NAME, SITE_URL, toLang } from "@/utils/seo";

type Props = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return langs.map(lang => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = toLang((await params).lang);
  return {
    ...pageMetadata({
      lang,
      paths: localizedPaths("/en", "/fr"),
      title: metaText(lang, "homeTitle"),
      description: metaText(lang, "homeDescription"),
    }),
    // The home title is complete, so it skips the "%s | name" template.
    title: { absolute: metaText(lang, "homeTitle") },
  };
}

export default async function Home({ params }: Props) {
  const lang = toLang((await params).lang);
  const projects = await getProjects(lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { ...personJsonLd, "@id": `${SITE_URL}/#person` },
      { "@type": "WebSite", name: SITE_NAME, url: SITE_URL, inLanguage: ["en", "fr"], author: { "@id": `${SITE_URL}/#person` } },
    ],
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <Hero />
      <div className="container max-w-7xl mx-auto px-4">
        <Clients />
        <Skills />
      </div>
      <Projects projects={projects} />
    </div>
  );
}
