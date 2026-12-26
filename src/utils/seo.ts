import type { Metadata } from "next";
import en from "../../public/locales/en.json";
import fr from "../../public/locales/fr.json";

export type Lang = "en" | "fr";
export type LocalizedPaths = Record<Lang, string>;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const SITE_NAME = "Abdellatif EL MIZEB";
export const DEFAULT_IMAGE = "/profile.png";

const locales = { en, fr };

export function toLang(value: string): Lang {
  return value === "fr" ? "fr" : "en";
}

// Server-side access to the meta texts of public/locales/*.json.
export function metaText(lang: Lang, key: keyof typeof en.meta): string {
  return locales[lang].meta[key];
}

// Paths end with a slash, as the static export writes them (trailingSlash).
export function localizedPaths(en: string, fr: string): LocalizedPaths {
  const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);
  return { en: withSlash(en), fr: withSlash(fr) };
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

// Plain-text summary of CMS HTML, for meta descriptions.
export function textExcerpt(html: string, max = 160): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`;
}

export function pageMetadata({
  lang,
  paths,
  title,
  description,
  image = DEFAULT_IMAGE,
  type = "website",
  publishedTime,
}: {
  lang: Lang;
  paths: LocalizedPaths;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: paths[lang],
      languages: { en: paths.en, fr: paths.fr, "x-default": paths.en },
    },
    openGraph: {
      title,
      description,
      url: paths[lang],
      siteName: SITE_NAME,
      locale: lang === "fr" ? "fr_FR" : "en_US",
      alternateLocale: lang === "fr" ? "en_US" : "fr_FR",
      type,
      images: [{ url: image }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// Renders a JSON-LD object safely inside a <script> tag (see the Next.js JSON-LD guide).
export function jsonLdHtml(data: object): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export const personJsonLd = {
  "@type": "Person",
  name: "Abdellatif EL MIZEB",
  url: SITE_URL,
  image: absoluteUrl("/profile.png"),
  jobTitle: "Lead & Full Stack Developer",
  sameAs: ["https://github.com/aelmizeb", "https://www.linkedin.com/in/abdellatifelmizeb"],
};
