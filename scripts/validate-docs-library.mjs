import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const docsRoot = path.join(root, "docs");
const portalPath = path.join(docsRoot, "index.html");
const readmePath = path.join(docsRoot, "README.md");
const portal = fs.readFileSync(portalPath, "utf8");
const readme = fs.readFileSync(readmePath, "utf8");
const match = portal.match(/const DOCS=(\[[\s\S]*?\]);/);
if (!match) throw new Error("Could not locate the DOCS catalogue in docs/index.html");
const entries = JSON.parse(match[1]);
const errors = [];
const expected = new Set();

function walk(dir, prefix = "") {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.isDirectory()) {
      if (rel === "public") continue;
      walk(path.join(dir, item.name), rel);
      continue;
    }
    if (rel === "index.html" || rel === "AMMB_PARALLEL_ENGINEERING_PROGRAMME_2026-12-30.html") continue;
    expected.add(rel.split(path.sep).join("/"));
  }
}
walk(docsRoot);

const seen = new Set();
for (const entry of entries) {
  if (!entry || typeof entry.path !== "string" || !entry.path || entry.path.startsWith("/") || entry.path.split("/").includes("..")) {
    errors.push(`invalid catalogue path: ${JSON.stringify(entry?.path)}`);
    continue;
  }
  if (seen.has(entry.path)) errors.push(`duplicate catalogue path: ${entry.path}`);
  seen.add(entry.path);
  const absolute = path.join(docsRoot, entry.path);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    errors.push(`catalogue file missing: ${entry.path}`);
    continue;
  }
  const stat = fs.statSync(absolute);
  if (entry.size !== stat.size) errors.push(`byte-size mismatch: ${entry.path} (catalogue ${entry.size}, actual ${stat.size})`);
  const ext = path.extname(entry.path).slice(1).toLowerCase();
  if (entry.ext !== ext) errors.push(`extension mismatch: ${entry.path} (catalogue ${entry.ext}, actual ${ext})`);
  if (typeof entry.title !== "string" || !entry.title.trim()) errors.push(`missing title: ${entry.path}`);
  if (typeof entry.category !== "string" || !entry.category.trim()) errors.push(`missing category: ${entry.path}`);
}
for (const rel of expected) if (!seen.has(rel)) errors.push(`file omitted from catalogue: ${rel}`);
for (const rel of seen) if (!expected.has(rel)) errors.push(`catalogue entry outside library scope: ${rel}`);
if (!readme.includes(`**${entries.length}** indexed files`)) errors.push(`README indexed-file count does not match catalogue (${entries.length})`);

const summary = {
  catalogueEntries: entries.length,
  eligibleRepositoryFiles: expected.size,
  uniqueCataloguePaths: seen.size,
  errors
};
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;
