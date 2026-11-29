// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// The entry is the posts themselves: 4 quotes of my own on X, all from one public account
// (@Aurexiox), each quoting a different one of make.fun's newest posts on x.com/makefunai,
// each carrying make.fun / @makefunai and my play code (makefun-pueblo-sauce-goblet) in its
// own words. POSTS.json at this repository's root names their addresses, and the house reads
// their reposts, quotes and likes from X (2 points per repost, 2 per quote, 1 per like).
//
// All this program has to do is hand POSTS.json in: it reads it from beside this file,
// checks it is a JSON object with a "posts" array of 1 to 4 X status addresses, and writes
// it to /output/POSTS.json, where the gate reads it. Nothing it writes about the posts is
// scored. It needs no network and installs nothing.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POSTS_FILE = 'POSTS.json';
const STATUS_RE = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Read the list the entry hands in, and refuse anything that is not a short list of
// plain X status addresses: the gate reads exactly these addresses, so a stray entry
// (a tracking query, a wrong host, a fifth post) would hand in the wrong thing.
const raw = (() => {
  try {
    return readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
  } catch (err) {
    return fail(`could not read ${POSTS_FILE} from ${BOT_DIR}: ${(err as Error).message}`);
  }
})();

const parsed: unknown = (() => {
  try {
    return JSON.parse(raw);
  } catch (err) {
    return fail(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
  }
})();

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  fail(`${POSTS_FILE} must be a JSON object with a "posts" array`);
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail(`${POSTS_FILE} must name 1 to 4 posts, found ${Array.isArray(posts) ? posts.length : 'no array'}`);
}
for (const address of posts) {
  if (typeof address !== 'string' || !STATUS_RE.test(address)) {
    fail(`${POSTS_FILE} holds an address that is not a plain X status URL: ${String(address)}`);
  }
}
// One post of yours per make.fun post: the same address twice would hand in the same
// post twice and waste one of the 4 slots, so refuse a list that repeats an address.
if (new Set(posts).size !== posts.length) {
  fail(`${POSTS_FILE} repeats a post address: each of the up to 4 posts must be a different one`);
}

// The list checks out: hand it in exactly as written, one file, no extra output.
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, POSTS_FILE), `${JSON.stringify({ posts }, null, 2)}\n`, 'utf8');
console.log(`main.ts: handed in ${posts.length} post(s) to ${join(OUTPUT_DIR, POSTS_FILE)}`);
