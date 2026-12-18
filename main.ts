// Boost-x entry validator for the 20261217 edition.
// Reads POSTS.json next to this file, checks the four quote
// addresses, then mirrors the list into the output folder.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const parsed = JSON.parse(raw);
const posts = parsed.posts;

function fail(reason) {
  console.error("invalid POSTS.json: " + reason);
  process.exit(1);
}

if (!Array.isArray(posts)) fail("posts must be a list");
if (posts.length < 1 || posts.length > 4) fail("need 1 to 4 posts");

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set();
const ids = new Set();
for (const entry of posts) {
  const match = pattern.exec(entry);
  if (!match) fail("bad address " + entry);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) fail("duplicate id " + match[2]);
  ids.add(match[2]);
}
if (handles.size !== 1) fail("posts must share one account");
if (handles.has("makefunai")) fail("own posts only, never makefunai");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || here;
mkdirSync(outDir, { recursive: true });
const payload = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(join(outDir, "POSTS.json"), payload);

const handle = [...handles][0];
const edition = "boost-x-daily-20261217-2000";
console.log(edition + " entry ok");
console.log("account @" + handle + " posts " + posts.length);
for (const id of [...ids].sort()) console.log("quote post " + id);
console.log("play code makefun-granite-quiver-bagpipe");
