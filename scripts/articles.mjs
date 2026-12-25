#!/usr/bin/env node
// Manage articles in Firestore with the Admin SDK (bypasses security rules).
//
//   node scripts/articles.mjs list
//   node scripts/articles.mjs add <article.json> [--dry-run]
//   node scripts/articles.mjs update <article.json> [--dry-run]
//
// Credentials: a service-account key kept OUTSIDE the repo, found via
// GOOGLE_APPLICATION_CREDENTIALS or the default path below.

import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const PROJECT_ID = "portfolio-website-2b6e8";
const DEFAULT_KEY = join(homedir(), ".config", "personal-website", "firebase-admin.json");
const REQUIRED = ["title", "title_fr", "slug", "slug_fr", "date", "excerpt", "excerpt_fr", "content", "content_fr", "image"];

function fail(msg) {
  console.error(`Error: ${msg}`);
  process.exit(1);
}

function db() {
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || DEFAULT_KEY;
  if (!existsSync(keyPath)) {
    fail(`no service-account key at ${keyPath}. Download one from Firebase console > Project settings > Service accounts.`);
  }
  initializeApp({ credential: cert(JSON.parse(readFileSync(keyPath, "utf8"))), projectId: PROJECT_ID });
  return getFirestore();
}

function validate(article) {
  const missing = REQUIRED.filter((k) => typeof article[k] !== "string" || !article[k].trim());
  if (missing.length) fail(`missing or empty fields: ${missing.join(", ")}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(article.date)) fail(`date must be YYYY-MM-DD, got "${article.date}"`);
  for (const k of ["slug", "slug_fr"]) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(article[k])) fail(`${k} must be lowercase-kebab-case, got "${article[k]}"`);
  }
  if (article.image.startsWith("/articles/")) {
    const imageFile = join("public", article.image);
    if (!existsSync(imageFile)) console.warn(`Warning: ${imageFile} does not exist yet; commit it before deploying.`);
  } else if (!article.image.startsWith("https://")) {
    fail(`image should be "/articles/name.webp" or an https:// URL`);
  }
  const extra = Object.keys(article).filter((k) => !REQUIRED.includes(k));
  if (extra.length) console.warn(`Warning: extra fields will be stored too: ${extra.join(", ")}`);
}

async function list() {
  const snap = await db().collection("articles").orderBy("date", "desc").get();
  for (const doc of snap.docs) {
    const d = doc.data();
    console.log(`${d.date}  ${d.slug}  |  ${d.slug_fr}  |  id="${doc.id}"`);
  }
  console.log(`${snap.size} articles`);
}

async function write(file, mode, dryRun) {
  if (!file) fail(`usage: ${mode} <article.json> [--dry-run]`);
  const article = JSON.parse(readFileSync(resolve(file), "utf8"));
  validate(article);

  const col = db().collection("articles");
  // New documents use the English slug as their id. Updates find the article by
  // its slug field, since some older documents use the title as their id.
  let ref;
  if (mode === "add") {
    ref = col.doc(article.slug);
    if ((await ref.get()).exists) fail(`a document with id "${ref.id}" already exists; use update`);
  } else {
    const match = await col.where("slug", "==", article.slug).get();
    if (match.empty) fail(`no article with slug "${article.slug}"; use add`);
    if (match.size > 1) fail(`several articles share slug "${article.slug}"`);
    ref = match.docs[0].ref;
  }

  for (const k of ["slug", "slug_fr"]) {
    const clash = await col.where(k, "==", article[k]).get();
    if (clash.docs.some((d) => d.id !== ref.id)) fail(`${k} "${article[k]}" is already used by another article`);
  }

  if (dryRun) {
    console.log(`Dry run OK: would ${mode} articles/${ref.id}`);
    return;
  }
  await ref.set(article);
  console.log(`${mode === "add" ? "Added" : "Updated"} articles/${ref.id}`);
}

const [cmd, file, ...flags] = process.argv.slice(2);
const dryRun = flags.includes("--dry-run") || file === "--dry-run";

if (cmd === "list") await list();
else if (cmd === "add" || cmd === "update") await write(file, cmd, dryRun);
else fail("usage: list | add <article.json> | update <article.json> [--dry-run]");
