import data from "../../public/data/ai-stats.json";

export type RankedModel = {
  rank: number;
  name: string;
  lab: string;
  open: boolean;
  license: string;
  score: number;
};

export type UsageWeek = { week: string; open: number };

export type Ranking = { updatedAt: string; asOf: string; closed: RankedModel[]; open: RankedModel[] };

export type AiStats = {
  webdev: Ranking;
  text: Ranking;
  usage: { updatedAt: string; asOf: string; weeks: UsageWeek[] };
};

// Written by scripts/ai-stats.mjs before each deployment.
export const aiStats: AiStats = data;

// HTML comment that marks, in a CMS page, where the statistics are inserted.
// Comments never reach visitors, since sanitizeCmsHtml removes them.
const MARKER = "<!-- ai-stats -->";

export function splitAtStats(content: string): { before: string; after: string | null } {
  const index = content.indexOf(MARKER);
  if (index === -1) return { before: content, after: null };
  return { before: content.slice(0, index), after: content.slice(index + MARKER.length) };
}

// Dates are calendar days in UTC: without the time zone, visitors west of
// Greenwich would see the day before.
export function formatDay(date: string, lang: string, month: "long" | "short" = "long"): string {
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
