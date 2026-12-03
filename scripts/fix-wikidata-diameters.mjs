/**
 * Fetches exact SI-normalized diameter (metres) from Wikidata psn:P2386/wikibase:quantityAmount
 * for all items in data/raw/wikidata.json that currently have a raw unitless diameterMeters value.
 * Fixes mm / cm / inch / foot / km unit bugs cleanly from authoritative Wikidata SI values.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_PATH = path.resolve(__dirname, '../data/raw/wikidata.json');
const ENDPOINT = 'https://query.wikidata.org/sparql';

async function queryBatch(qids) {
  const values = qids.map((q) => `wd:${q}`).join(' ');
  const sparql = `
SELECT ?item ?siAmount ?rawAmount ?unitLabel WHERE {
  VALUES ?item { ${values} }
  ?item p:P2386 ?stmt .
  OPTIONAL { ?stmt psn:P2386/wikibase:quantityAmount ?siAmount . }
  OPTIONAL {
    ?stmt psv:P2386 ?valNode .
    ?valNode wikibase:quantityAmount ?rawAmount ;
             wikibase:quantityUnit ?unit .
    OPTIONAL { ?unit rdfs:label ?unitLabel . FILTER(LANG(?unitLabel) = "en") }
  }
}`;
  const url = `${ENDPOINT}?format=json&query=${encodeURIComponent(sparql)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/sparql-results+json',
      'User-Agent': 'GlobalTelescopeAtlas/1.0 (https://global-telescope-atlas.vercel.app)',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const data = await res.json();
  return data?.results?.bindings || [];
}

async function main() {
  const raw = JSON.parse(await fs.readFile(RAW_PATH, 'utf8'));
  const targets = raw.items.filter((x) => x.diameterMeters != null && x.wikidataId);
  console.log(`Checking ${targets.length} Wikidata items with diameter...`);

  const qids = targets.map((x) => x.wikidataId);
  const siByQid = new Map();

  for (let i = 0; i < qids.length; i += 120) {
    const batch = qids.slice(i, i + 120);
    console.log(`Querying batch ${i}..${i + batch.length}...`);
    const rows = await queryBatch(batch);
    for (const r of rows) {
      const qid = r.item?.value?.split('/').pop();
      if (!qid) continue;
      const si = r.siAmount?.value ? Number.parseFloat(r.siAmount.value) : null;
      const rawVal = r.rawAmount?.value ? Number.parseFloat(r.rawAmount.value) : null;
      const unit = r.unitLabel?.value || '';
      if (si != null && Number.isFinite(si) && si > 0) {
        // Keep the largest valid SI diameter if multiple statements exist (e.g. primary mirror vs secondary)
        const prev = siByQid.get(qid);
        if (!prev || si > prev.si) {
          siByQid.set(qid, { si, rawVal, unit });
        }
      }
    }
  }

  let changed = 0;
  let cleared = 0;
  const examples = [];

  for (const item of raw.items) {
    if (item.diameterMeters == null) continue;
    const found = siByQid.get(item.wikidataId);
    if (found) {
      const rounded = found.si >= 10 ? Math.round(found.si * 10) / 10 : Math.round(found.si * 1000) / 1000;
      if (Math.abs(rounded - item.diameterMeters) > 0.01) {
        if (examples.length < 30) {
          examples.push(`${item.name}: ${item.diameterMeters}m -> ${rounded}m (raw: ${found.rawVal} ${found.unit})`);
        }
        item.diameterMeters = rounded;
        changed++;
      }
    } else {
      // No SI-normalized quantity (unitless or non-length in Wikidata) — clear bogus value
      item.diameterMeters = null;
      cleared++;
    }
  }

  await fs.writeFile(RAW_PATH, JSON.stringify(raw, null, 2), 'utf8');
  console.log(`Updated ${changed} items, cleared ${cleared} unitless items.`);
  console.log('\nSample fixes:\n' + examples.join('\n'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
