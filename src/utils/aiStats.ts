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

// Prices in US dollars.
export type RamWeek = { week: string; ddr5: number; ddr4: number };

export type Ranking = { updatedAt: string; asOf: string; closed: RankedModel[]; open: RankedModel[] };

export type AiStats = {
  webdev: Ranking;
  text: Ranking;
  usage: { updatedAt: string; asOf: string; weeks: UsageWeek[] };
  ram: { updatedAt: string; asOf: string; weeks: RamWeek[] };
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

// Five round values from 0 to just above the highest price.
export function priceTicks(max: number): number[] {
  const steps = [25, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000];
  const step = steps.find((s) => s * 4 >= max) ?? Math.ceil(max / 4000) * 1000;
  return [0, 1, 2, 3, 4].map((n) => n * step);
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
