import type { Metadata } from "next";
import MainContent from '@/app/components/about/MainContent';
import { localizedPaths, metaText, pageMetadata } from "@/utils/seo";

export const metadata: Metadata = pageMetadata({
  lang: "fr",
  paths: localizedPaths("/en/about", "/fr/a-propos"),
  title: metaText("fr", "aboutTitle"),
  description: metaText("fr", "aboutDescription"),
});

export default function About() {
  return <MainContent />;
}
