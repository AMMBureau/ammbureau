import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const docsRoot = path.join(root, "docs");
const textExtensions = new Set([".md", ".html", ".json", ".csv", ".patch", ".txt", ".yaml", ".yml"]);
const secretRules = [
  ["AWS access key ID", /\bAKIA[0-9A-Z]{16}\b/g],
  ["GitHub personal access token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/g],
  ["GitHub fine-grained token", /\bgithub_pat_[A-Za-z0-9_]{40,}\b/g],
  ["Slack token", /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g],
  ["OpenAI API key", /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/g],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/g],
  ["Stripe secret key", /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g],
  ["Telegram bot token", /\b\d{8,12}:[A-Za-z0-9_-]{30,}\b/g],
  ["Private-key PEM header", /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g],
  ["MongoDB URI with embedded credentials", /\bmongodb(?:\+srv)?:\/\/[^/\s:@]+:[^/\s@]+@/gi],
  ["HTTP URL with embedded credentials", /\bhttps?:\/\/[^/\s:@]+:[^/\s@]+@/gi],
];
const placeholderTerms = ["example", "sample", "placeholder", "redacted", "replace_me", "replace-me", "your_", "username", "password", "user:pass", "changeme", "change-me", "token_here", "secret_here", "fake"];

function walk(dir, output = []) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const absolute = path.join(dir, item.name);
    if (item.isDirectory()) walk(absolute, output);
    else if (textExtensions.has(path.extname(item.name).toLowerCase())) output.push(absolute);
  }
  return output;
}
function lineAt(source, index) {
  return source.slice(0, index).split("\n").length;
}
function isPlaceholder(value) {
  const lower = value.toLowerCase();
  return placeholderTerms.some(term => lower.includes(term));
}
function localTarget(raw) {
  let target = raw.trim();
  if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return null;
  if (target.startsWith("<") && target.includes(">")) target = target.slice(1, target.indexOf(">"));
  else target = target.split(/\s+/)[0];
  target = target.split("#", 1)[0].split("?", 1)[0];
  if (!target) return null;
  try { target = decodeURIComponent(target); } catch { return null; }
  return target;
}
function resolveTarget(sourceFile, raw) {
  const target = localTarget(raw);
  if (target === null) return null;
  const absolute = target.startsWith("/")
    ? path.resolve(root, "." + target)
    : path.resolve(path.dirname(sourceFile), target);
  if (absolute !== root && !absolute.startsWith(root + path.sep)) {
    return { absolute, escaped: true, target };
  }
  if (fs.existsSync(absolute)) {
    if (fs.statSync(absolute).isDirectory()) {
      const candidates = ["README.md", "index.html", "index.md"].map(name => path.join(absolute, name));
      if (candidates.some(fs.existsSync)) return null;
    } else return null;
  }
  return { absolute, escaped: false, target };
}

const files = walk(docsRoot);
const secretFindings = [];
const brokenLinks = [];
let localLinksChecked = 0;
for (const file of files) {
  const source = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file).split(path.sep).join("/");
  for (const [label, pattern] of secretRules) {
    pattern.lastIndex = 0;
    for (const match of source.matchAll(pattern)) {
      if (isPlaceholder(match[0])) continue;
      secretFindings.push({ path: relative, line: lineAt(source, match.index), rule: label });
    }
  }
  // Patch files are historical diff payloads, not Markdown documents; their
  // source-tree paths must not be interpreted as links relative to the patch.
  // The searchable HTML portal builds destinations dynamically from its
  // validated catalogue, so template placeholders such as "$2" are not links.
  if (path.extname(file) !== ".patch" && relative !== "docs/index.html") {
    const linkMatches = [];
    for (const match of source.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) linkMatches.push({ raw: match[1], index: match.index });
    for (const match of source.matchAll(/^\s{0,3}\[[^\]]+\]:\s*(\S+)/gm)) linkMatches.push({ raw: match[1], index: match.index });
    for (const match of source.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) linkMatches.push({ raw: match[1], index: match.index });
    for (const link of linkMatches) {
      // Count every repository-relative link candidate, including valid targets.
      // resolveTarget returns null for external links and existing local targets.
      if (localTarget(link.raw) === null) continue;
      localLinksChecked += 1;
      const resolved = resolveTarget(file, link.raw);
      if (!resolved) continue;
      brokenLinks.push({
        path: relative,
        line: lineAt(source, link.index),
        target: link.raw.slice(0, 240),
        escapedRepository: resolved.escaped,
        exists: fs.existsSync(resolved.absolute),
      });
    }
  }
}
const uniqueBroken = [...new Map(brokenLinks.map(item => [`${item.path}:${item.line}:${item.target}`, item])).values()];
const summary = {
  filesScanned: files.length,
  secretFindings: secretFindings.length,
  localLinksChecked,
  unresolvedLocalLinks: uniqueBroken.length,
  secretFindingLocations: secretFindings,
  unresolvedLinkExamples: uniqueBroken.slice(0, 40),
  note: "Secret match values are never printed. Unresolved local links are warning-only pending triage; high-confidence credential findings fail the job.",
};
console.log(JSON.stringify(summary, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    "# Documentation corpus scan",
    "",
    `- Files scanned: **${files.length}**`,
    `- High-confidence credential findings: **${secretFindings.length}**`,
    `- Local links checked: **${localLinksChecked}**`,
    `- Unresolved local links (warning-only): **${uniqueBroken.length}**`,
    "",
    "Credential values are never emitted. Finding locations:",
    ...secretFindings.map(x => `- ${x.path}:${x.line} — ${x.rule}`),
    "",
    "First unresolved local-link examples:",
    ...uniqueBroken.slice(0, 40).map(x => `- ${x.path}:${x.line} → ${x.target}`),
  ];
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}
if (secretFindings.length) process.exitCode = 1;
