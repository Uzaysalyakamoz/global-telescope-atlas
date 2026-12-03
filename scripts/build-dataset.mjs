/**
 * Merges Curated + Wikidata + IAU MPC datasets into TWO clean outputs:
 * - public/data/telescopes.json (ACTIVE, UNDER CONSTRUCTION, PLANNED only)
 * - public/data/retired.json (DECOMMISSIONED / HISTORICAL / ARCHIVE tab)
 * - public/data/countries.json (All 199 countries)
 * - public/data/metadata.json
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRIES_REGISTRY, COUNTRY_BY_CODE } from '../data/countries-registry.mjs';
import { CURATED_TELESCOPES, CURATED_RETIRED } from '../data/curated-telescopes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAW_DIR = path.resolve(__dirname, '../data/raw');
const OUT_DIR = path.resolve(__dirname, '../public/data');

function normalizeKey(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Strict historical filter: never retires William Herschel Telescope, Max Planck telescopes, Sofia (Bulgaria), or active MPC planetarium observatories
const HISTORICAL_REGEX =
  /\b(ancient|historic|historical|former observatory|demolished|destroyed|defunct|ruins|ruined|archaeological|medieval|jantar mantar|ulugh beg|maragheh|samarkand|taqi al-din|koenigsberg observatory|madras observatory|arecibo|spitzer space|kepler space|herschel space|planck space|compton gamma|uhuru|rosat|galex|iras|akari|suzaku|hitomi|hipparcos|corot|einstein observatory|copernicus satellite|gaia space|stratospheric observatory for infrared|exosat|bepposax|ginga|halca|spektr-r|yohkoh|caltech submillimeter observatory)\b/i;

function isHistoricalEntry(name, types = [], year = null, mpcCode = null) {
  const blob = `${name} ${(types || []).join(' ')}`;
  if (HISTORICAL_REGEX.test(blob)) return true;
  if (!mpcCode && /\b(museum|planetarium|stonehenge|tycho brahe|uraniborg|stjerneborg)\b/i.test(blob)) return true;
  if (year && year < 1850 && !mpcCode) return true;
  return false;
}

function classifyFromText(name, types = [], isSpace = false) {
  const blob = `${name} ${(types || []).join(' ')}`.toLowerCase();

  if (/\b(gravitational|ligo|virgo|kagra)\b|interferometer.*gravit/i.test(blob)) {
    return { category: 'gravitational_wave', spectrumBands: ['gravitational'], frequencyRange: '10 Hz – 10 kHz', wavelengthRange: 'Gravitational Waves', researchAreas: ['gravitational_waves'] };
  }
  if (/\b(neutrino|icecube|kamiokande|km3net|baikal-gvd)\b/i.test(blob)) {
    return { category: 'neutrino', spectrumBands: ['neutrino'], frequencyRange: 'MeV – PeV', wavelengthRange: 'Cosmic Neutrinos', researchAreas: ['neutrinos'] };
  }
  if (/\b(cosmic ray|air shower|pierre auger|telescope array)\b/i.test(blob)) {
    return { category: 'cosmic_ray', spectrumBands: ['cosmic_ray'], frequencyRange: '> 10¹⁵ eV', wavelengthRange: 'Cosmic Rays', researchAreas: ['cosmic_rays'] };
  }
  if (/\b(gamma|cherenkov|h\.e\.s\.s|veritas|hawc|fermi gamma|integral|lhaaso)\b/i.test(blob)) {
    return { category: 'gamma', spectrumBands: ['gamma'], frequencyRange: '> 30 EHz (> 124 keV – PeV)', wavelengthRange: '< 0.01 nm', researchAreas: ['blazars'] };
  }
  // Exclude Himalayan Chandra Telescope (Indian 2m optical/IR ground telescope) from X-ray
  if (!/himalayan chandra/i.test(blob) && /\b(x-ray|xray|chandra|xmm-newton|nustar|xrism|erosita|rosat|uhuru|suzaku|nicer|ixpe)\b/i.test(blob)) {
    return { category: 'xray', spectrumBands: ['xray'], frequencyRange: '30 PHz – 30 EHz', wavelengthRange: '0.01 nm – 10 nm', researchAreas: ['xray_spectroscopy'] };
  }
  if (/\b(ultraviolet|uv|galex|fuse|iue)\b/i.test(blob)) {
    return { category: 'uv', spectrumBands: ['uv'], frequencyRange: '750 THz – 30 PHz', wavelengthRange: '10 nm – 400 nm', researchAreas: ['galaxies'] };
  }
  // Catch solar radio telescopes / radioheliographs BEFORE optical solar rule
  if (/\b(radioheliograph|solar radio|radio.*solar|radiotelescope|radio|(?:sub)?millimet(?:er|re)s?|vlbi|alma|vla|vlba|lofar|ska-mid|ska-low|gmrt|effelsberg|parkes|meerkat|askap|chime|arecibo|noema|iram|jcmt|apex|spt|ovro|atacama cosmology telescope)\b/i.test(blob)) {
    const isSubmm = /\b((?:sub)?millimet(?:er|re)s?|alma|noema|jcmt|apex|spt|atacama cosmology telescope|planck space)\b/i.test(blob);
    return {
      category: 'radio',
      spectrumBands: isSubmm ? ['submm', 'microwave', 'radio'] : ['radio'],
      frequencyRange: isSubmm ? '30 GHz – 950 GHz' : '30 MHz – 50 GHz',
      wavelengthRange: isSubmm ? '0.3 mm – 10 mm' : '0.6 cm – 10 m',
      researchAreas: /solar|heliograph/i.test(blob) ? ['solar_physics', 'radio_astronomy'] : ['radio_astronomy'],
    };
  }
  if (/\b(solar|helios|coronagraph|soho|sdo|gregor solar|dkist|kandilli)\b/i.test(blob)) {
    return { category: 'solar', spectrumBands: ['optical', 'uv'], frequencyRange: '300 THz – 30 PHz', wavelengthRange: '10 nm – 1000 nm', researchAreas: ['solar_physics'] };
  }
  if (/\b(infrared|ir|jwst|james webb|euclid|roman space|ukirt|irtf|spitzer|herschel space|stratospheric observatory for infrared|iras|neowise)\b/i.test(blob)) {
    return { category: 'infrared', spectrumBands: ['near_ir', 'mid_ir'], frequencyRange: '10 THz – 430 THz', wavelengthRange: '0.7 µm – 30 µm', researchAreas: ['star_formation'] };
  }

  return {
    category: 'optical',
    spectrumBands: ['optical'],
    frequencyRange: '400 THz – 790 THz',
    wavelengthRange: '380 nm – 750 nm',
    researchAreas: ['astrometry'],
  };
}

const REGION_HINTS = [
  [/\b(turkey|turkiye|antalya|ankara|istanbul|erzurum|izmir|canakkale|kayseri|tubitak|kandilli)\b/i, 'TR'],
  [/\b(usa|arizona|california|hawaii|texas|new mexico|colorado|massachusetts|florida|virginia|kitt peak|palomar|mauna kea|mount lemmon|catalina|lowell|lick|mcdonald|apache point|flagstaff|tucson|pasadena)\b/i, 'US'],
  [/\b(chile|paranal|la silla|cerro tololo|las campanas|atacama|alma|pachon|santiago)\b/i, 'CL'],
  [/\b(spain|espana|la palma|tenerife|calar alto|granada|madrid|barcelona|canarias|canary|mallorca|andalucia|yebes)\b/i, 'ES'],
  [/\b(france|pic du midi|haute-provence|meudon|paris|nice|cote d'azur|bordeaux|toulouse|marseille|strasbourg)\b/i, 'FR'],
  [/\b(germany|deutschland|heidelberg|potsdam|bonn|munich|munchen|hamburg|jena|gottingen|tautenburg|wendelstein|stuttgart|berlin)\b/i, 'DE'],
  [/\b(italy|italia|asiago|padova|bologna|roma|rome|milano|napoli|catania|sardinia|trieste|torino|firenze|arcetri|brera|campo imperatore|san marcello)\b/i, 'IT'],
  [/\b(japan|okayama|kiso|nobeyama|bisei|mitaka|tokyo|kyoto|osaka|nagano|hokkaido|gunma|saitama|kanagawa|shizuoka|kumamoto|fukuoka|oita|yamagata)\b/i, 'JP'],
  [/\b(china|beijing|xinglong|nanjing|purple mountain|yunnan|shanghai|xinjiang|guizhou|qinghai|delinga|lenghu|ali|nanshan|weihai|hefei)\b/i, 'CN'],
  [/\b(russia|pulkovo|crimea|zelenchukskaya|kislovodsk|irkutsk|kazan|moscow|st\.? petersburg|terek|kourovka|sayan|mondy|ussuriysk)\b/i, 'RU'],
  [/\b(uk|united kingdom|england|scotland|wales|cambridge|oxford|edinburgh|jodrell|armagh)\b/i, 'GB'],
  [/\b(australia|siding spring|mount stromlo|parkes|narrabri|murchison|perth|sydney|melbourne|canberra|tasmania|adelaide)\b/i, 'AU'],
  [/\b(canada|victoria|montreal|toronto|penticton|dunlap|megantic|ottawa|alberta|quebec)\b/i, 'CA'],
  [/\b(india|hanle|kavalur|nainital|mount abu|pune|udaipur|kodaikanal|gurushikhar|devasthal|bangalore)\b/i, 'IN'],
  [/\b(south africa|sutherland|bloemfontein|hartebeesthoek|cape town|johannesburg|karoo)\b/i, 'ZA'],
  [/\b(brazil|brasil|pico dos dias|rio de janeiro|sao paulo|brasopolis|valinhos)\b/i, 'BR'],
  [/\b(argentina|cordoba|la plata|el leoncito|casleo|bosque alegre|malargue|san juan)\b/i, 'AR'],
  [/\b(mexico|san pedro martir|tonantzintla|cananea|sierra negra|puebla|sonora)\b/i, 'MX'],
  [/\b(poland|polska|torun|krakow|warsaw|warszawa|poznan|wroclaw|bialkow|ostrowik)\b/i, 'PL'],
  [/\b(czech|ondrejov|klet|brno|prague|praha|valasske)\b/i, 'CZ'],
  [/\b(slovakia|skalnate pleso|modra|lomnicky)\b/i, 'SK'],
  [/\b(hungary|piszkesteto|konkoly|budapest|szeged|baja)\b/i, 'HU'],
  [/\b(austria|vienna|wien|graz|innsbruck|linz|figl)\b/i, 'AT'],
  [/\b(switzerland|zimmerwald|geneva|zurich|basel|jungfraujoch|locarno)\b/i, 'CH'],
  [/\b(netherlands|leiden|dwingeloo|westerbork|utrecht|exloo)\b/i, 'NL'],
  [/\b(belgium|uccle|liege|brussels)\b/i, 'BE'],
  [/\b(sweden|uppsala|stockholm|onsala|lund|saltsjobaden)\b/i, 'SE'],
  [/\b(norway|oslo|tromso)\b/i, 'NO'],
  [/\b(finland|helsinki|turku|metsahovi|tuorla)\b/i, 'FI'],
  [/\b(denmark|copenhagen|brorfelde|aarhus)\b/i, 'DK'],
  [/\b(ukraine|kyiv|kiev|kharkiv|odessa|mykolaiv|nikolaev|lviv|andrushivka|simeiz)\b/i, 'UA'],
  [/\b(south korea|bohyunsan|sobaeksan|daejeon|seoul|kasi|yonsei)\b/i, 'KR'],
  [/\b(taiwan|lulin|taipei|ntu)\b/i, 'TW'],
  [/\b(new zealand|mount john|auckland|wellington|canterbury|tekapo)\b/i, 'NZ'],
  [/\b(greece|skinakas|helmos|athens|kryoneri|penteli)\b/i, 'GR'],
  [/\b(bulgaria|rozhen|sofia|belogradchik)\b/i, 'BG'],
  [/\b(romania|bucharest|cluj|timisoara|barlad)\b/i, 'RO'],
  [/\b(serbia|belgrade|vidojevica)\b/i, 'RS'],
  [/\b(croatia|visnjan|hvar|zagreb)\b/i, 'HR'],
  [/\b(slovenia|crni vrh|ljubljana)\b/i, 'SI'],
  [/\b(portugal|lisbon|coimbra|porto|madeira)\b/i, 'PT'],
  [/\b(ireland|dunsink|birr|blackrock)\b/i, 'IE'],
  [/\b(israel|wise observatory|mitzpe ramon|tel aviv|jerusalem)\b/i, 'IL'],
  [/\b(iran|kashan|shiraz|tehran|tabriz|ino)\b/i, 'IR'],
  [/\b(egypt|kottamia|helwan|cairo)\b/i, 'EG'],
  [/\b(morocco|oukaimeden|marrakech|rabat)\b/i, 'MA'],
  [/\b(namibia|hakos|khomas|windhoek|tivoli)\b/i, 'NA'],
  [/\b(uzbekistan|maidanak|tashkent|kitab)\b/i, 'UZ'],
  [/\b(kazakhstan|assy-turgen|almaty|tien shan|kamenskoe)\b/i, 'KZ'],
  [/\b(armenia|byurakan)\b/i, 'AM'],
  [/\b(georgia|abastumani)\b/i, 'GE'],
  [/\b(azerbaijan|shamakhy|shamaki|baku)\b/i, 'AZ'],
  [/\b(indonesia|bosscha|lembang|timau|kupang)\b/i, 'ID'],
  [/\b(thailand|doi inthanon|chiang mai|narit)\b/i, 'TH'],
  [/\b(colombia|bogota|tatacoa|medellin)\b/i, 'CO'],
  [/\b(venezuela|llano del hato|merida)\b/i, 'VE'],
  [/\b(peru|huancayo|arequipa|lima)\b/i, 'PE'],
  [/\b(uruguay|montevideo|los molinos)\b/i, 'UY'],
  [/\b(antarctica|south pole|dome c|dome a|concordia)\b/i, 'AQ'],
];

function guessCountryFromName(name) {
  for (const [regex, code] of REGION_HINTS) {
    if (regex.test(name)) return [code];
  }
  return [];
}

async function readJsonSafe(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function formatApertureLabel(meters) {
  if (meters == null || !Number.isFinite(meters) || meters <= 0) return undefined;
  if (meters >= 10) return `${Math.round(meters * 10) / 10} m`;
  if (meters >= 1) return `${Math.round(meters * 100) / 100} m`;
  if (meters >= 0.1) return `${Math.round(meters * 1000) / 10} cm`;
  return `${Math.round(meters * 1000)} mm`;
}

function sanitizeWikidataAperture(rawMeters, category) {
  if (rawMeters == null || !Number.isFinite(rawMeters) || rawMeters <= 0) {
    return { apertureMeters: null, sizeLabel: undefined };
  }
  // Interferometric baselines (> 600 m for radio, e.g. 21 km or 1000 km) are NOT collecting dish diameters
  if (category === 'radio' && rawMeters > 600) {
    const km = rawMeters >= 1000 ? `${Math.round((rawMeters / 1000) * 10) / 10} km baseline` : `${Math.round(rawMeters)} m baseline`;
    return { apertureMeters: null, sizeLabel: km };
  }
  // No single optical/IR/solar/X-ray/UV mirror exceeds 50 m (ELT is 39.3 m)
  if (category !== 'radio' && rawMeters > 50) {
    return { apertureMeters: null, sizeLabel: undefined };
  }
  const rounded = rawMeters >= 10 ? Math.round(rawMeters * 10) / 10 : Math.round(rawMeters * 1000) / 1000;
  return { apertureMeters: rounded, sizeLabel: formatApertureLabel(rounded) };
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const wikidataRaw = await readJsonSafe(path.join(RAW_DIR, 'wikidata.json'));
  const mpcRaw = await readJsonSafe(path.join(RAW_DIR, 'mpc.json'));

  const wikidataItems = wikidataRaw?.items || [];
  const mpcItems = mpcRaw?.items || [];

  const activeList = [];
  const retiredList = [];

  const seenWikidata = new Set([
    // Alternate Wikidata QIDs for curated flagships (prevent duplicate rows)
    'Q1827255',  // FAST
    'Q1544579',  // Green Bank Telescope
    'Q41804148', // Parkes Radio Telescope
    'Q635105',   // Extremely Large Telescope
    'Q652252',   // Giant Magellan Telescope
    'Q45732',    // MAGIC Telescopes
  ]);
  const seenMpc = new Set();
  const seenNames = new Set();
  const excludedSubstrings = [];

  // 1. Add active curated records
  for (const item of CURATED_TELESCOPES) {
    const { excludeAliases, ...rest } = item;
    activeList.push({ ...rest, source: 'curated' });
    if (item.wikidataId) seenWikidata.add(item.wikidataId);
    if (item.mpcCode) seenMpc.add(item.mpcCode.toUpperCase());
    seenNames.add(normalizeKey(item.name));
    if (item.shortName) seenNames.add(normalizeKey(item.shortName));
    if (excludeAliases) {
      for (const alias of excludeAliases) {
        const norm = normalizeKey(alias);
        seenNames.add(norm);
        excludedSubstrings.push(norm);
      }
    }
  }

  // 2. Add curated retired/decommissioned records
  for (const item of CURATED_RETIRED) {
    retiredList.push({ ...item, source: 'curated' });
    if (item.wikidataId) seenWikidata.add(item.wikidataId);
    seenNames.add(normalizeKey(item.name));
    if (item.shortName) seenNames.add(normalizeKey(item.shortName));
    if (item.id === 'arecibo') excludedSubstrings.push('arecibo observatory');
  }

  const isExcludedAlias = (normName) => {
    if (seenNames.has(normName)) return true;
    for (const sub of excludedSubstrings) {
      if (sub.length >= 5 && normName.includes(sub)) return true;
    }
    return false;
  };

  // 3. Merge Wikidata into activeList OR retiredList
  let wdActive = 0;
  let wdRetired = 0;
  for (const wd of wikidataItems) {
    if (wd.wikidataId && seenWikidata.has(wd.wikidataId)) continue;
    const normName = normalizeKey(wd.name);
    if (!normName || normName.length < 3 || isExcludedAlias(normName)) continue;
    if (wd.mpcCode && seenMpc.has(wd.mpcCode.toUpperCase())) continue;

    const validCountries = (wd.countryCodes || []).filter((c) => COUNTRY_BY_CODE.has(c));
    if (!wd.isSpace && validCountries.length === 0 && wd.lat === null) continue;

    const inferredCountries = validCountries.length > 0 ? validCountries : guessCountryFromName(wd.name);
    // Ground facilities with real lat/lon (e.g. Spacewatch, DSS, Deep Space Center) are never space telescopes
    const isSpaceFixed =
      (wd.isSpace && wd.lat == null && wd.lon == null) ||
      /\b(parker solar probe|wisconsin ultraviolet)\b/i.test(wd.name);
    const domain = isSpaceFixed ? 'space' : 'ground';
    const cls = classifyFromText(wd.name, wd.types, isSpaceFixed);
    const isHist = isHistoricalEntry(wd.name, wd.types, wd.year, wd.mpcCode);

    const { apertureMeters: wdAperture, sizeLabel: wdSizeLabel } = sanitizeWikidataAperture(wd.diameterMeters, cls.category);

    const record = {
      id: `wd-${wd.wikidataId.toLowerCase()}`,
      name: wd.name,
      domain,
      category: cls.category,
      status: isHist ? 'historical' : wd.year && wd.year > new Date().getFullYear() ? 'planned' : 'active',
      countryCodes: inferredCountries,
      location: {
        siteName: wd.isSpace ? 'Orbit' : inferredCountries[0] || 'Global',
        elevationMeters:
          wd.elevationMeters != null && wd.elevationMeters > 5800
            ? Math.round(wd.elevationMeters * 0.3048)
            : (wd.elevationMeters ?? null),
        lat: wd.lat ?? null,
        lon: wd.lon ?? null,
        orbit: wd.isSpace ? 'Orbit' : undefined,
      },
      apertureMeters: wdAperture,
      sizeLabel: wdSizeLabel,
      spectrumBands: cls.spectrumBands,
      frequencyRange: cls.frequencyRange,
      wavelengthRange: cls.wavelengthRange,
      researchAreas: cls.researchAreas,
      operator: wd.operators?.[0] || undefined,
      parentOrg: wd.operators?.[1] || wd.operators?.[0] || undefined,
      subInstitutions:
        wd.operators && wd.operators.length > 1
          ? wd.operators.map((op) => ({ name: op, role: 'Operator' }))
          : undefined,
      website: wd.website || undefined,
      wikipediaUrl: wd.wikipediaUrl || `https://www.wikidata.org/wiki/${wd.wikidataId}`,
      mpcCode: wd.mpcCode || undefined,
      wikidataId: wd.wikidataId,
      year: wd.year ?? null,
      source: 'wikidata',
    };

    if (isHist) {
      retiredList.push(record);
      wdRetired++;
    } else {
      activeList.push(record);
      wdActive++;
    }

    seenWikidata.add(wd.wikidataId);
    seenNames.add(normName);
    if (wd.mpcCode) seenMpc.add(wd.mpcCode.toUpperCase());
  }

  // 4. Merge IAU MPC Observatory Codes
  let mpcAdded = 0;
  for (const mpc of mpcItems) {
    const code = mpc.mpcCode.toUpperCase();
    if (seenMpc.has(code)) continue;
    const normName = normalizeKey(mpc.name);
    if (!normName || isExcludedAlias(normName)) continue;

    const guessedCountries = guessCountryFromName(mpc.name);
    // Ground MPC stations with real lat/lon (Spacewatch, Space Surveillance Telescope, Usuda Deep Space) are ground!
    const isSpaceMpc = mpc.isSpace && mpc.lat == null && mpc.lon == null;
    const domain = isSpaceMpc ? 'space' : 'ground';
    const cls = classifyFromText(mpc.name, [], isSpaceMpc);
    const isHist = isHistoricalEntry(mpc.name, [], null, code);

    const record = {
      id: `mpc-${code.toLowerCase()}`,
      name: mpc.name,
      shortName: `MPC ${code}`,
      domain,
      category: cls.category,
      status: isHist ? 'historical' : 'active',
      countryCodes: guessedCountries,
      location: {
        siteName: mpc.name,
        lat: mpc.lat ?? null,
        lon: mpc.lon ?? null,
        orbit: mpc.isSpace ? 'Orbit' : undefined,
      },
      apertureMeters: null,
      sizeLabel: `MPC ${code}`,
      spectrumBands: cls.spectrumBands,
      frequencyRange: cls.frequencyRange,
      wavelengthRange: cls.wavelengthRange,
      researchAreas: ['astrometry', 'asteroids'],
      website: 'https://minorplanetcenter.net/iau/lists/ObsCodes.html',
      mpcCode: code,
      year: null,
      source: 'mpc',
    };

    if (isHist) retiredList.push(record);
    else {
      activeList.push(record);
      mpcAdded++;
    }

    seenMpc.add(code);
    seenNames.add(normName);
  }

  const sortFn = (a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    if ((a.source === 'curated') !== (b.source === 'curated')) return a.source === 'curated' ? -1 : 1;
    const apA = a.apertureMeters ?? -1;
    const apB = b.apertureMeters ?? -1;
    if (apA !== apB) return apB - apA;
    return a.name.localeCompare(b.name);
  };
  activeList.sort(sortFn);
  retiredList.sort(sortFn);

  const countryStats = new Map();
  for (const c of COUNTRIES_REGISTRY) countryStats.set(c.code, { total: 0, ground: 0, space: 0 });
  for (const t of activeList) {
    for (const code of t.countryCodes || []) {
      const st = countryStats.get(code);
      if (st) {
        st.total++;
        if (t.domain === 'space') st.space++;
        else st.ground++;
      }
    }
  }

  const countriesOutput = COUNTRIES_REGISTRY.map((c) => {
    const st = countryStats.get(c.code) || { total: 0, ground: 0, space: 0 };
    return { ...c, telescopeCount: st.total, groundCount: st.ground, spaceCount: st.space };
  }).sort((a, b) => b.telescopeCount - a.telescopeCount || a.nameTr.localeCompare(b.nameTr, 'tr'));

  const metadata = {
    generatedAt: new Date().toISOString(),
    totalTelescopes: activeList.length,
    retiredCount: retiredList.length,
    curatedCount: activeList.filter((t) => t.source === 'curated').length,
    wikidataCount: wdActive,
    mpcCount: mpcAdded,
    groundCount: activeList.filter((t) => t.domain === 'ground').length,
    spaceCount: activeList.filter((t) => t.domain === 'space').length,
    totalCountries: countriesOutput.length,
    countriesWithTelescopes: countriesOutput.filter((c) => c.telescopeCount > 0).length,
    sources: [
      'Curated Observatory Catalog',
      'Wikidata SPARQL',
      'IAU Minor Planet Center (MPC)',
    ],
  };

  await Promise.all([
    fs.writeFile(path.join(OUT_DIR, 'telescopes.json'), JSON.stringify(activeList), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'retired.json'), JSON.stringify(retiredList), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'countries.json'), JSON.stringify(countriesOutput), 'utf8'),
    fs.writeFile(path.join(OUT_DIR, 'metadata.json'), JSON.stringify(metadata, null, 2), 'utf8'),
  ]);

  console.log('=== DATASETS BUILT ===');
  console.log(JSON.stringify(metadata, null, 2));
}

main();
