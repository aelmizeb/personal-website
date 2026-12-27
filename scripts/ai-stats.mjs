#!/usr/bin/env node
// Refreshes public/data/ai-stats.json, the data behind the rankings and the
// usage chart of the AI page. The deploy workflow runs it before every build.
//
//   node scripts/ai-stats.mjs
//
// Sources, both CC BY 4.0 and readable without a key:
// - Arena leaderboards (WebDev and text): https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset
// - Vercel AI Gateway leaderboards: https://vercel.com/docs/ai-gateway/leaderboards
//
// If a source fails, its previous data is kept, with its own dates, so an
// outage never breaks the deployment or shows old numbers as new.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("../public/data/ai-stats.json", import.meta.url));
const DEPLOYED = "https://abdellatifelmizeb.com/data/ai-stats.json";
const TOP = 10;

// Vercel publishes complete token shares per lab, not per model, so each lab
// counts as open or closed according to the models that carry its traffic.
const OPEN_LABS = new Set([
  "deepseek", "inclusionai", "meituan", "minimax", "moonshotai", "nvidia",
  "reflection", "stepfun", "tencent", "thinkingmachines", "xiaomi", "zai",
]);
const CLOSED_LABS = new Set([
  "alibaba", "amazon", "anthropic", "cohere", "google", "meta", "mistral",
  "openai", "perplexity", "spacexai", "stealth", "typesafe-ai", "voyage",
]);

const LAB_NAMES = {
  alibaba: "Alibaba", amazon: "Amazon", "ant-group": "Ant Group", anthropic: "Anthropic",
  baidu: "Baidu", bytedance: "ByteDance", cohere: "Cohere", deepseek: "DeepSeek",
  google: "Google", ibm: "IBM", meituan: "Meituan", meta: "Meta", microsoft: "Microsoft",
  minimax: "MiniMax", mistral: "Mistral AI", moonshot: "Moonshot AI", nvidia: "NVIDIA",
  openai: "OpenAI", reflection: "Reflection AI", stepfun: "StepFun", tencent: "Tencent",
  thinky: "Thinking Machines", xai: "xAI", xiaomi: "Xiaomi", zai: "Z.ai",
};

const round = (n) => Math.round(n * 10) / 10;

// One line per model: Arena ranks each reasoning setting apart, as in
// "Claude Opus 5 (Max)" and "Claude Opus 5 (High)". The best one is kept.
export function rankModels(rows) {
  const seen = new Set();
  const models = [];
  for (const row of [...rows].sort((a, b) => b.rating - a.rating)) {
    const name = row.model_name.replace(/\s*\([^)]*\)\s*$/, "");
    if (seen.has(name)) continue;
    seen.add(name);
    models.push({
      rank: models.length + 1,
      name,
      lab: LAB_NAMES[row.organization] ?? row.organization,
      open: Boolean(row.license) && row.license !== "Proprietary",
      license: row.license,
      score: Math.round(row.rating),
    });
  }
  return {
    closed: models.filter((m) => !m.open).slice(0, TOP),
    open: models.filter((m) => m.open).slice(0, TOP),
  };
}

// Weekly means of the daily share of tokens going to open-weight labs. Weeks
// are counted back from the last complete day, so every point covers 7 days.
export function weeklyOpenShare(rows, today) {
  const days = new Map();
  for (const { date, metric, name, share_percent } of rows) {
    if (metric !== "tokens" || date >= today) continue;
    days.set(date, (days.get(date) ?? 0) + (OPEN_LABS.has(name) ? share_percent : 0));
  }
  const dates = [...days.keys()].sort();
  const weeks = [];
  for (let end = dates.length; end >= 7; end -= 7) {
    const week = dates.slice(end - 7, end);
    const mean = week.reduce((sum, d) => sum + days.get(d), 0) / 7;
    weeks.unshift({ week: week[6], open: round(mean) });
  }
  return weeks;
}

// Labs missing from both lists above count as closed: say so once they matter.
export function unknownLabs(rows, threshold = 2) {
  const last = rows.reduce((max, r) => (r.date > max ? r.date : max), "");
  return rows
    .filter((r) => r.metric === "tokens" && r.date === last && r.share_percent >= threshold)
    .map((r) => r.name)
    .filter((name) => !OPEN_LABS.has(name) && !CLOSED_LABS.has(name));
}

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (attempt === 3) throw new Error(`${new URL(url).host}: ${error.message}`);
      await new Promise((r) => setTimeout(r, attempt * 5000));
    }
  }
}

// `board` is a leaderboard of the Arena dataset: "webdev" or "text".
async function fetchRankings(board, today) {
  const query = new URLSearchParams({
    dataset: "lmarena-ai/leaderboard-dataset",
    config: board,
    split: "latest",
    where: `"category"='overall'`,
    orderby: '"rank"',
    length: "100",
  });
  const { rows } = await getJson(`https://datasets-server.huggingface.co/filter?${query}`);
  const entries = rows.map((r) => r.row);
  const rankings = rankModels(entries);
  if ([rankings.closed, rankings.open].some((list) => list.length < TOP)) {
    throw new Error(`Arena ${board}: fewer models than expected`);
  }
  return { updatedAt: today, asOf: entries[0].leaderboard_publish_date, ...rankings };
}

async function fetchUsage(today) {
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  const query = new URLSearchParams({ dataset: "labs", modality: "all", from: from.toISOString().slice(0, 10) });
  const { rows } = await getJson(`https://vercel.com/api/ai/leaderboard-export?${query}`);
  const weeks = weeklyOpenShare(rows, today);
  if (weeks.length < 40) throw new Error("Vercel: fewer weeks than expected");
  for (const lab of unknownLabs(rows)) {
    console.log(`::warning::Lab "${lab}" is counted as closed: add it to scripts/ai-stats.mjs`);
  }
  return { updatedAt: today, asOf: weeks.at(-1).week, weeks };
}

// The deployed file is usually fresher than the committed one.
async function previousData() {
  const committed = JSON.parse(readFileSync(FILE, "utf8"));
  try {
    const deployed = await getJson(DEPLOYED);
    const newest = (key) => (deployed[key]?.updatedAt > committed[key].updatedAt ? deployed[key] : committed[key]);
    return Object.fromEntries(Object.keys(committed).map((key) => [key, newest(key)]));
  } catch {
    return committed;
  }
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const results = await Promise.allSettled([
    fetchRankings("webdev", today),
    fetchRankings("text", today),
    fetchUsage(today),
  ]);
  const [webdev, text, usage] = results.map((r) => r.value);
  const data = { webdev, text, usage };

  const failed = results.filter((r) => r.status === "rejected");
  if (failed.length) {
    for (const { reason } of failed) console.log(`::warning::AI stats not refreshed, ${reason.message}`);
    const previous = await previousData();
    for (const key of Object.keys(data)) data[key] ??= previous[key];
  }

  writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`AI stats: ${Object.entries(data).map(([key, { asOf }]) => `${key} as of ${asOf}`).join(", ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
