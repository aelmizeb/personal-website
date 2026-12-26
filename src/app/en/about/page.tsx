import type { Metadata } from "next";
import MainContent from '@/app/components/about/MainContent';
import { localizedPaths, metaText, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  lang: "en",
  paths: localizedPaths("/en/about", "/fr/a-propos"),
  title: metaText("en", "aboutTitle"),
  description: metaText("en", "aboutDescription"),
});

export default function About() {
  return <MainContent />;
}
