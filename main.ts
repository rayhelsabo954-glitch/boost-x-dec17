// Boost entry: validate POSTS.json (1-4 X post URLs from one account) and copy it to the output dir.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must list 1 to 4 posts');
  process.exit(1);
}
const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
for (const post of data.posts) {
  const match = typeof post === 'string' ? post.match(pattern) : null;
  if (!match) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
  handles.add(match[2].toLowerCase());
}
if (new Set(data.posts).size !== data.posts.length) {
  console.error('posts must not repeat');
  process.exit(1);
}
if (handles.size !== 1) {
  console.error('all posts must come from one X account');
  process.exit(1);
}
mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
