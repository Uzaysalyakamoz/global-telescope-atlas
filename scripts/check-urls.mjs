/**
 * Checks HTTP reachability of all curated telescope & organization URLs.
 */
import { CURATED_TELESCOPES, CURATED_RETIRED } from '../data/curated-telescopes.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function checkUrl(url) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GlobalTelescopeAtlas/1.0)' },
    });
    clearTimeout(id);
    if (res.status === 405 || res.status === 403) {
      // Retry with GET
      const c2 = new AbortController();
      const id2 = setTimeout(() => c2.abort(), 8000);
      const r2 = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: c2.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      });
      clearTimeout(id2);
      return { status: r2.status, ok: r2.ok || r2.status < 400 };
    }
    return { status: res.status, ok: res.ok || res.status < 400 };
  } catch (err) {
    clearTimeout(id);
    return { status: 0, ok: false, error: err.name === 'AbortError' ? 'TIMEOUT' : err.message };
  }
}

async function main() {
  const orgFile = await fs.readFile(path.resolve(__dirname, '../src/data/organizations.ts'), 'utf8');
  const orgUrls = Array.from(orgFile.matchAll(/website:\s*'([^']+)'/g)).map((m) => m[1]);
  const telUrls = [...CURATED_TELESCOPES, ...CURATED_RETIRED].map((t) => t.website).filter(Boolean);
  const allUrls = Array.from(new Set([...telUrls, ...orgUrls]));

  console.log(`Checking ${allUrls.length} official URLs...`);
  const broken = [];
  const batchSize = 15;
  for (let i = 0; i < allUrls.length; i += batchSize) {
    const batch = allUrls.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(async (u) => ({ url: u, ...(await checkUrl(u)) })));
    for (const r of results) {
      if (!r.ok) {
        broken.push(r);
        console.log(`  [BROKEN ${r.status || r.error}] ${r.url}`);
      }
    }
  }
  console.log(`Done. Checked ${allUrls.length}, broken/unreachable: ${broken.length}`);
}

main();
