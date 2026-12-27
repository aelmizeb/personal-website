import { describe, it, expect } from "vitest";
import { rankModels, unknownLabs, weeklyOpenShare } from "../../scripts/ai-stats.mjs";
import { aiStats, formatDay, splitAtStats } from "./aiStats";

const row = (model_name: string, rating: number, license = "Proprietary") =>
  ({ model_name, rating, license, organization: "openai" });

describe("rankModels", () => {
  it("keeps the best variant of each model and ranks what is left", () => {
    const { closed, open } = rankModels([
      row("A (High)", 1500), row("A (Max)", 1510), row("B", 1490, "MIT"), row("C", 1480),
    ]);

    expect(closed.map((m) => [m.rank, m.name, m.score])).toEqual([[1, "A", 1510], [3, "C", 1480]]);
    expect(open.map((m) => [m.rank, m.name, m.lab])).toEqual([[2, "B", "OpenAI"]]);
  });
});

describe("weeklyOpenShare", () => {
  const day = (n: number) => `2026-12-${String(n).padStart(2, "0")}`;
  const rows = Array.from({ length: 9 }, (_, i) => [
    { date: day(i + 1), metric: "tokens", name: "deepseek", share_percent: 60 },
    { date: day(i + 1), metric: "tokens", name: "openai", share_percent: 40 },
    { date: day(i + 1), metric: "spend", name: "deepseek", share_percent: 5 },
  ]).flat();

  it("averages full weeks and leaves out the current day", () => {
    expect(weeklyOpenShare(rows, day(9))).toEqual([{ week: day(8), open: 60 }]);
  });
});

describe("unknownLabs", () => {
  it("reports unclassified labs with a real share on the last day", () => {
    const rows = [
      { date: "2026-12-01", metric: "tokens", name: "old-lab", share_percent: 9 },
      { date: "2026-12-02", metric: "tokens", name: "new-lab", share_percent: 5 },
      { date: "2026-12-02", metric: "tokens", name: "tiny-lab", share_percent: 0.1 },
      { date: "2026-12-02", metric: "tokens", name: "openai", share_percent: 50 },
    ];

    expect(unknownLabs(rows)).toEqual(["new-lab"]);
  });
});

describe("splitAtStats", () => {
  it("splits the content at the marker, and only there", () => {
    expect(splitAtStats("<p>a</p><!-- ai-stats --><p>b</p>")).toEqual({ before: "<p>a</p>", after: "<p>b</p>" });
    expect(splitAtStats("<p>a</p>")).toEqual({ before: "<p>a</p>", after: null });
  });
});

describe("formatDay", () => {
  it("keeps the calendar day whatever the time zone", () => {
    expect(formatDay("2026-12-27", "fr")).toBe("27 décembre 2026");
    expect(formatDay("2026-12-27", "en")).toBe("December 27, 2026");
  });
});

describe("ai-stats.json", () => {
  it("has ten models of each type and shares between 0 and 100", () => {
    for (const { closed, open } of [aiStats.webdev, aiStats.text]) {
      expect(closed.every((m) => !m.open)).toBe(true);
      expect(open.every((m) => m.open)).toBe(true);
      expect([closed.length, open.length]).toEqual([10, 10]);
    }
    expect(aiStats.usage.weeks.every(({ open }) => open >= 0 && open <= 100)).toBe(true);
  });
});
