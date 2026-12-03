/**
 * Fetches real global telescope and observatory records from:
 * 1. Wikidata SPARQL Endpoint (telescopes, space telescopes, astronomical observatories)
 * 2. IAU Minor Planet Center (MPC) Observatory Codes list (~2,500+ observatories worldwide)
 *
 * Writes raw JSON snapshots to data/raw/ so build-dataset.mjs can merge them with
 * the deeply curated catalog and complete 195-country registry.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_DIR = path.resolve(__dirname, '../data/raw');

const WIKIDATA_ENDPOINT = 'https://query.wikidata.org/sparql';
const MPC_OBSCODES_URL = 'https://minorplanetcenter.net/iau/lists/ObsCodes.html';

const USER_AGENT = 'GlobalTelescopeAtlas/1.0 (https://github.com/global-telescope-atlas; open-science-catalog)';

async function fetchWithTimeout(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
    }
    return res;
  } finally {
    clearTimeout(id);
  }
}

async function runSparql(query, label) {
  console.log(`[Wikidata] Querying: ${label}...`);
  const url = `${WIKIDATA_ENDPOINT}?format=json&query=${encodeURIComponent(query)}`;
  const res = await fetchWithTimeout(url, {
    headers: { Accept: 'application/sparql-results+json' },
  }, 55000);
  const data = await res.json();
  const bindings = data?.results?.bindings || [];
  console.log(`[Wikidata] ${label}: ${bindings.length} rows`);
  return bindings;
}

// Query 1: Astronomical Observatories worldwide (with country ISO-2, coords, website, operator, elevation, inception)
const QUERY_OBSERVATORIES = `
SELECT DISTINCT ?item ?itemLabel ?itemLabelTr ?countryCode ?coord ?website ?operatorLabel ?elevation ?inception ?mpcCode ?wikiEn WHERE {
  ?item wdt:P31/wdt:P279* wd:Q62832 .
  OPTIONAL {
    ?item wdt:P17 ?country .
    ?country wdt:P297 ?countryCode .
  }
  OPTIONAL { ?item wdt:P625 ?coord . }
  OPTIONAL { ?item wdt:P856 ?website . }
  OPTIONAL {
    ?item wdt:P137 ?operator .
    ?operator rdfs:label ?operatorLabel .
    FILTER(LANG(?operatorLabel) = "en")
  }
  OPTIONAL {
    ?item p:P2044/psn:P2044/wikibase:quantityAmount ?elevation .
  }
  OPTIONAL { ?item wdt:P571 ?inception . }
  OPTIONAL { ?item wdt:P717 ?mpcCode . }
  OPTIONAL {
    ?wikiEn schema:about ?item ;
            schema:isPartOf <https://en.wikipedia.org/> .
  }
  OPTIONAL {
    ?item rdfs:label ?itemLabelTr .
    FILTER(LANG(?itemLabelTr) = "tr")
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,tr,fr,de,es,ru". }
}
LIMIT 4500
`;

// Query 2: Individual Telescopes & Radio Telescopes & Space Telescopes
const QUERY_TELESCOPES = `
SELECT DISTINCT ?item ?itemLabel ?itemLabelTr ?typeLabel ?countryCode ?coord ?diameter ?website ?operatorLabel ?inception ?wikiEn ?isSpace WHERE {
  {
    ?item wdt:P31/wdt:P279* wd:Q148578 .
    BIND("space" AS ?isSpace)
  }
  UNION
  {
    ?item wdt:P31/wdt:P279* wd:Q4213 .
    FILTER NOT EXISTS { ?item wdt:P31/wdt:P279* wd:Q148578 . }
    BIND("ground" AS ?isSpace)
  }
  OPTIONAL {
    ?item wdt:P31 ?type .
    ?type rdfs:label ?typeLabel .
    FILTER(LANG(?typeLabel) = "en")
  }
  OPTIONAL {
    ?item wdt:P17 ?country .
    ?country wdt:P297 ?countryCode .
  }
  OPTIONAL { ?item wdt:P625 ?coord . }
  OPTIONAL {
    ?item p:P2386/psn:P2386/wikibase:quantityAmount ?diameter .
  }
  OPTIONAL { ?item wdt:P856 ?website . }
  OPTIONAL {
    ?item wdt:P137 ?operator .
    ?operator rdfs:label ?operatorLabel .
    FILTER(LANG(?operatorLabel) = "en")
  }
  OPTIONAL { ?item wdt:P571 ?inception . }
  OPTIONAL {
    ?wikiEn schema:about ?item ;
            schema:isPartOf <https://en.wikipedia.org/> .
  }
  OPTIONAL {
    ?item rdfs:label ?itemLabelTr .
    FILTER(LANG(?itemLabelTr) = "tr")
  }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,tr,fr,de,es,ru". }
}
LIMIT 3500
`;

function parsePointWkt(wkt) {
  if (!wkt || typeof wkt !== 'string') return { lat: null, lon: null };
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/i);
  if (!m) return { lat: null, lon: null };
  const lon = Number.parseFloat(m[1]);
  const lat = Number.parseFloat(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return { lat: null, lon: null };
  return { lat: Math.round(lat * 10000) / 10000, lon: Math.round(lon * 10000) / 10000 };
}

function parseYear(iso) {
  if (!iso) return null;
  const m = String(iso).match(/^([+-]?\d{4})/);
  if (!m) return null;
  const y = Number.parseInt(m[1], 10);
  return Number.isFinite(y) && y > 1500 && y < 2100 ? y : null;
}

function normalizeWikidataRows(rows, kind) {
  const byQid = new Map();
  for (const r of rows) {
    const uri = r.item?.value;
    if (!uri) continue;
    const qid = uri.split('/').pop();
    const label = r.itemLabel?.value || '';
    if (!label || /^Q\d+$/.test(label)) continue;

    const existing = byQid.get(qid) || {
      wikidataId: qid,
      name: label,
      nameTr: r.itemLabelTr?.value || null,
      kind,
      isSpace: r.isSpace?.value === 'space',
      types: new Set(),
      countryCodes: new Set(),
      lat: null,
      lon: null,
      diameterMeters: null,
      elevationMeters: null,
      website: null,
      operators: new Set(),
      year: null,
      mpcCode: null,
      wikipediaUrl: null,
    };

    if (r.typeLabel?.value) existing.types.add(r.typeLabel.value);
    if (r.countryCode?.value) existing.countryCodes.add(r.countryCode.value.toUpperCase());
    if (existing.lat === null && r.coord?.value) {
      const { lat, lon } = parsePointWkt(r.coord.value);
      existing.lat = lat;
      existing.lon = lon;
    }
    if (existing.diameterMeters === null && r.diameter?.value) {
      const d = Number.parseFloat(r.diameter.value);
      if (Number.isFinite(d) && d > 0 && d < 500000) existing.diameterMeters = Math.round(d * 100) / 100;
    }
    if (existing.elevationMeters === null && r.elevation?.value) {
      const e = Number.parseFloat(r.elevation.value);
      if (Number.isFinite(e) && e > -500 && e < 9000) existing.elevationMeters = Math.round(e);
    }
    if (!existing.website && r.website?.value) existing.website = r.website.value;
    if (r.operatorLabel?.value) existing.operators.add(r.operatorLabel.value);
    if (!existing.year && r.inception?.value) existing.year = parseYear(r.inception.value);
    if (!existing.mpcCode && r.mpcCode?.value) existing.mpcCode = r.mpcCode.value.trim();
    if (!existing.wikipediaUrl && r.wikiEn?.value) existing.wikipediaUrl = r.wikiEn.value;
    if (!existing.nameTr && r.itemLabelTr?.value) existing.nameTr = r.itemLabelTr.value;

    byQid.set(qid, existing);
  }

  return Array.from(byQid.values()).map((x) => ({
    ...x,
    types: Array.from(x.types),
    countryCodes: Array.from(x.countryCodes),
    operators: Array.from(x.operators),
  }));
}

async function fetchMpcCodes() {
  console.log('[MPC] Downloading official IAU Minor Planet Center Observatory Codes...');
  const res = await fetchWithTimeout(MPC_OBSCODES_URL, {}, 30000);
  const text = await res.text();
  const lines = text.split(/\r?\n/);
  const entries = [];

  for (const line of lines) {
    // Fixed-width format: Code(0..3) Long(4..13) cos(13..21) sin(21..30) Name(30..)
    if (line.length < 32) continue;
    const code = line.slice(0, 3).trim();
    if (!/^[A-Z0-9]{3}$/.test(code)) continue;
    if (code === 'Cod') continue;
    const lonStr = line.slice(4, 13).trim();
    const cosStr = line.slice(13, 21).trim();
    const sinStr = line.slice(21, 30).trim();
    const name = line.slice(30).trim();
    if (!name) continue;

    let lat = null;
    let lon = null;
    const lonVal = Number.parseFloat(lonStr);
    const cosVal = Number.parseFloat(cosStr);
    const sinVal = Number.parseFloat(sinStr);

    if (Number.isFinite(lonVal) && Number.isFinite(cosVal) && Number.isFinite(sinVal) && (cosVal !== 0 || sinVal !== 0)) {
      lon = lonVal > 180 ? lonVal - 360 : lonVal;
      // Geocentric to approximate geodetic latitude
      lat = (Math.atan2(sinVal, cosVal) * 180) / Math.PI;
      lat = Math.round(lat * 10000) / 10000;
      lon = Math.round(lon * 10000) / 10000;
    }

    const isSpace =
      !lonStr ||
      /space|satellite|orbit|jwst|hubble|spitzer|tess|wise|gaia|euclid|kepler|soho|stereo/i.test(name);

    entries.push({
      mpcCode: code,
      name,
      lat,
      lon,
      isSpace,
    });
  }

  console.log(`[MPC] Parsed ${entries.length} observatory codes.`);
  return entries;
}

async function main() {
  await fs.mkdir(RAW_DIR, { recursive: true });

  let wikidataEntries = [];
  try {
    const [obsRows, telRows] = await Promise.all([
      runSparql(QUERY_OBSERVATORIES, 'Astronomical Observatories'),
      runSparql(QUERY_TELESCOPES, 'Telescopes & Space Telescopes'),
    ]);
    const obsNorm = normalizeWikidataRows(obsRows, 'observatory');
    const telNorm = normalizeWikidataRows(telRows, 'telescope');

    // Merge by QID
    const merged = new Map();
    for (const item of [...obsNorm, ...telNorm]) {
      const prev = merged.get(item.wikidataId);
      if (!prev) {
        merged.set(item.wikidataId, item);
      } else {
        merged.set(item.wikidataId, {
          ...prev,
          isSpace: prev.isSpace || item.isSpace,
          types: Array.from(new Set([...prev.types, ...item.types])),
          countryCodes: Array.from(new Set([...prev.countryCodes, ...item.countryCodes])),
          operators: Array.from(new Set([...prev.operators, ...item.operators])),
          diameterMeters: prev.diameterMeters ?? item.diameterMeters,
          elevationMeters: prev.elevationMeters ?? item.elevationMeters,
          website: prev.website || item.website,
          wikipediaUrl: prev.wikipediaUrl || item.wikipediaUrl,
          mpcCode: prev.mpcCode || item.mpcCode,
          year: prev.year ?? item.year,
          lat: prev.lat ?? item.lat,
          lon: prev.lon ?? item.lon,
          nameTr: prev.nameTr || item.nameTr,
        });
      }
    }
    wikidataEntries = Array.from(merged.values());
    await fs.writeFile(
      path.join(RAW_DIR, 'wikidata.json'),
      JSON.stringify({ fetchedAt: new Date().toISOString(), count: wikidataEntries.length, items: wikidataEntries }, null, 2),
      'utf8'
    );
    console.log(`[Wikidata] Saved ${wikidataEntries.length} unique records.`);
  } catch (err) {
    console.error('[Wikidata] Fetch failed:', err.message);
  }

  try {
    const mpcEntries = await fetchMpcCodes();
    await fs.writeFile(
      path.join(RAW_DIR, 'mpc.json'),
      JSON.stringify({ fetchedAt: new Date().toISOString(), count: mpcEntries.length, items: mpcEntries }, null, 2),
      'utf8'
    );
    console.log(`[MPC] Saved ${mpcEntries.length} records.`);
  } catch (err) {
    console.error('[MPC] Fetch failed:', err.message);
  }
}

main();
