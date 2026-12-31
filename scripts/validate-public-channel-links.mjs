import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const publicDir = path.join(root, "docs", "public");
const marketingDir = path.join(root, "docs", "marketing");
const official = Object.freeze({
  telegramCommunity: "https://t.me/+fS1X3SoQBOowNjM0",
  telegramChannel: "https://t.me/+kD4NlSQotGUzMT",
  tiktok: "https://www.tiktok.com/@africa.muslim.mar?lang=en",
  youtube: "https://www.youtube.com/@AFRICAMUSLIMMARRIAGEBUREA",
});
const staleTelegramChannel = "https://t.me/+kD4NlSQotGUzMTM0";
const requiredPublicPages = [
  "index.html",
  "community.html",
  "faq.html",
  "participate.html",
];
const allPublicPages = (await readdir(publicDir)).filter(name => name.endsWith(".html")).sort();
if (allPublicPages.length < 20) {
  throw new Error("PUBLIC_DOCUMENTATION_INVENTORY_INCOMPLETE");
}
const disclosure = /currently in development|not (?:yet )?operational|no live matchmaking|not a live matchmaking|not currently operational|development-stage/i;
for (const name of allPublicPages) {
  const content = await readFile(path.join(publicDir, name), "utf8");
  if (!disclosure.test(content)) {
    throw new Error(`PUBLIC_DEVELOPMENT_DISCLOSURE_MISSING:${name}`);
  }
  if (content.includes(staleTelegramChannel)) {
    throw new Error(`STALE_TELEGRAM_CHANNEL_URL:${name}`);
  }
}
for (const name of requiredPublicPages) {
  const content = await readFile(path.join(publicDir, name), "utf8");
  for (const [channel, url] of Object.entries(official)) {
    if (!content.includes(url)) throw new Error(`PUBLIC_CHANNEL_LINK_MISSING:${name}:${channel}`);
  }
}
const marketingFiles = (await readdir(marketingDir)).filter(name => name.endsWith(".md"));
for (const name of marketingFiles) {
  const content = await readFile(path.join(marketingDir, name), "utf8");
  if (content.includes(staleTelegramChannel)) {
    throw new Error(`STALE_MARKETING_CHANNEL_URL:${name}`);
  }
}
const socialStrategy = await readFile(path.join(marketingDir, "SOCIAL_MEDIA_STRATEGY.md"), "utf8");
for (const [channel, url] of Object.entries(official)) {
  if (!socialStrategy.includes(url)) throw new Error(`OFFICIAL_CHANNEL_REGISTER_MISSING:${channel}`);
}
const metricool = await readFile(path.join(marketingDir, "METRICOOL_CONNECTION_STATUS.md"), "utf8");
if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(metricool)) {
  throw new Error("PERSONAL_EMAIL_PRESENT_IN_METRICOOL_REPOSITORY_RECORD");
}
console.log(`Validated ${allPublicPages.length} public pages, ${requiredPublicPages.length} official-link destinations, owner-supplied channel register and Metricool privacy redaction.`);
