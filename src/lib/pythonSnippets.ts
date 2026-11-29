/**
 * Generates ready-to-run Python (astropy / astroquery / pyvo / pandas) code snippets
 * for observatories, filtered catalog queries, visibility calculations, and data archives.
 */

import type { Telescope } from '../types/telescope';

export const LIVE_ATLAS_DATA_URL = 'https://global-telescope-atlas.vercel.app/data/telescopes.json';

function escPy(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

function escPyFStr(s: string): string {
  return escPy(s).replace(/\{/g, '{{').replace(/\}/g, '}}');
}

export interface CatalogFilterState {
  domain: string;
  category: string;
  band: string;
  country: string;
  status: string;
  universitiesOnly: boolean;
  search: string;
}

/** Generate a clean Python snippet to load and filter the live Global Telescope Atlas JSON */
export function buildCatalogPythonSnippet(filters: CatalogFilterState, matchCount: number): string {
  const lines: string[] = [
    '# Global Telescope Atlas — Live Python Loader (pandas + astropy)',
    '# pip install pandas astropy',
    'import pandas as pd',
    'from astropy.coordinates import EarthLocation',
    'import astropy.units as u',
    '',
    `url = "${LIVE_ATLAS_DATA_URL}"`,
    'df = pd.read_json(url)',
  ];

  const conds: string[] = [];
  if (filters.domain !== 'all') conds.push(`(df["domain"] == "${filters.domain}")`);
  if (filters.category !== 'all') conds.push(`(df["category"] == "${filters.category}")`);
  if (filters.country !== 'all') {
    conds.push(`df["countryCodes"].apply(lambda c: "${filters.country}" in (c or []))`);
  }
  if (filters.band !== 'all') {
    conds.push(`df["spectrumBands"].apply(lambda b: "${filters.band}" in (b or []))`);
  }
  if (filters.status !== 'all') conds.push(`(df["status"] == "${filters.status}")`);
  if (filters.universitiesOnly) {
    conds.push(`df["name"].str.contains("universit|college|caltech|mit|harvard|oxford|cambridge", case=False, na=False)`);
  }
  if (filters.search.trim()) {
    const q = escPy(filters.search.trim());
    conds.push(`df["name"].str.contains("${q}", case=False, na=False, regex=False)`);
  }

  if (conds.length > 0) {
    lines.push('');
    lines.push(`# Active filter (${matchCount} matching observatories)`);
    lines.push(`filtered = df[${conds.join(' & ')}]`);
    lines.push('print(filtered[["name", "category", "domain", "sizeLabel", "frequencyRange"]].head(20))');
  } else {
    lines.push(`print(f"Loaded {len(df)} observatories")`);
    lines.push('print(df[["name", "category", "domain", "sizeLabel"]].head(20))');
  }

  lines.push('');
  lines.push('# Example: build astropy EarthLocation objects for ground sites');
  lines.push('ground = (filtered if "filtered" in locals() else df).dropna(subset=["location"])');
  lines.push('for _, row in ground.head(5).iterrows():');
  lines.push('    loc = row["location"]');
  lines.push('    if loc.get("lat") is not None and loc.get("lon") is not None:');
  lines.push('        site = EarthLocation(lat=loc["lat"]*u.deg, lon=loc["lon"]*u.deg, height=(loc.get("elevationMeters") or 0)*u.m)');
  lines.push('        print(row["name"], "->", site.geodetic)');

  return lines.join('\n');
}

/** Generate a telescope-specific Python snippet (EarthLocation + archive astroquery / pyvo if applicable) */
export function buildTelescopePythonSnippet(t: Telescope): string {
  const id = t.id.toLowerCase();
  const name = escPyFStr(t.name);
  const lines: string[] = [
    `# ${t.name} — Python (Astropy / Astroquery)`,
  ];

  // Archive-specific astroquery recipes for major observatories & missions
  if (['jwst', 'hubble', 'tess', 'roman', 'kepler'].includes(id)) {
    const missionMap: Record<string, string> = {
      jwst: 'JWST',
      hubble: 'HST',
      tess: 'TESS',
      roman: 'ROMAN',
      kepler: 'Kepler',
    };
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.mast import Observations');
    lines.push('');
    lines.push(`obs = Observations.query_criteria(obs_collection="${missionMap[id]}", objectname="M31", radius="0.05 deg")`);
    lines.push('print(obs["obs_id", "instrument_name", "filters", "t_exptime"][:10])');
    return lines.join('\n');
  }

  if (['alma'].includes(id)) {
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.alma import Alma');
    lines.push('from astropy.coordinates import SkyCoord');
    lines.push('import astropy.units as u');
    lines.push('');
    lines.push('coord = SkyCoord.from_name("Sgr A*")');
    lines.push('res = Alma.query_region(coord, radius=1 * u.arcmin)');
    lines.push('print(res["obs_id", "band_list", "frequency", "t_exptime"][:10])');
    return lines.join('\n');
  }

  if (['vlt', 'elt', 'vista', 'vst', 'la-silla'].includes(id) || (t.parentOrg || '').includes('ESO')) {
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.eso import Eso');
    lines.push('');
    lines.push('eso = Eso()');
    lines.push('tbl = eso.query_main(column_filters={"target": "M42", "dp_cat": "SCIENCE"})');
    lines.push('print(tbl[:10])');
    return lines.join('\n');
  }

  if (['chandra', 'xmm-newton', 'fermi', 'nustar', 'swift', 'nicer', 'ixpe', 'xrism'].includes(id)) {
    const catalogMap: Record<string, string> = {
      chandra: 'chanmaster',
      'xmm-newton': 'xmmmaster',
      fermi: 'fermilpsc',
      nustar: 'numaster',
      swift: 'swiftmastr',
      nicer: 'nicermastr',
      ixpe: 'ixpemaster',
      xrism: 'xrismmastr',
    };
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.heasarc import Heasarc');
    lines.push('from astropy.coordinates import SkyCoord');
    lines.push('');
    lines.push('pos = SkyCoord.from_name("Cygnus X-1")');
    lines.push(`res = Heasarc.query_region(pos, catalog="${catalogMap[id] || 'chanmaster'}", radius="0.2 deg")`);
    lines.push('print(res[:10])');
    return lines.join('\n');
  }

  if (id === 'gaia') {
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.gaia import Gaia');
    lines.push('');
    lines.push('job = Gaia.launch_job("SELECT TOP 10 source_id, ra, dec, phot_g_mean_mag FROM gaiadr3.gaia_source WHERE parallax > 10")');
    lines.push('print(job.get_results())');
    return lines.join('\n');
  }

  if (['euclid', 'planck', 'herschel'].includes(id)) {
    const missionMap: Record<string, string> = { euclid: 'EUCLID', planck: 'PLANCK', herschel: 'HERSCHEL' };
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.esasky import ESASky');
    lines.push('');
    lines.push(`res = ESASky.query_object_maps("M31", missions=["${missionMap[id]}"])`);
    lines.push('print(res)');
    return lines.join('\n');
  }

  if (['ligo-hanford', 'ligo-livingston', 'virgo', 'kagra'].includes(id)) {
    lines.push('# pip install gwosc');
    lines.push('from gwosc.datasets import find_datasets');
    lines.push('');
    lines.push('events = find_datasets(type="event")');
    lines.push('print(f"Total GWOSC events: {len(events)}", events[:10])');
    return lines.join('\n');
  }

  if (['gemini-north', 'gemini-south', 'cfht'].includes(id)) {
    const collection = id === 'cfht' ? 'CFHT' : 'GEMINI';
    lines.push('# pip install astroquery astropy');
    lines.push('from astroquery.cadc import Cadc');
    lines.push('from astropy.coordinates import SkyCoord');
    lines.push('');
    lines.push('cadc = Cadc()');
    lines.push(`res = cadc.query_region(SkyCoord.from_name("M87"), collection="${collection}")`);
    lines.push('print(res[:10])');
    return lines.join('\n');
  }

  if (['lamost-tel'].includes(id)) {
    lines.push('# pip install astroquery');
    lines.push('from astroquery.vizier import Vizier');
    lines.push('');
    lines.push('# LAMOST DR9/DR10 catalogs via CDS VizieR');
    lines.push('res = Vizier.query_region("M31", radius="0.2 deg", catalog="V/156")');
    lines.push('print(res)');
    return lines.join('\n');
  }

  // Default: Ground site EarthLocation + AltAz or live Atlas record fetch
  if (t.domain === 'ground' && t.location.lat != null && t.location.lon != null) {
    lines.push('# pip install astropy');
    lines.push('from astropy.coordinates import EarthLocation, SkyCoord, AltAz');
    lines.push('from astropy.time import Time');
    lines.push('import astropy.units as u');
    lines.push('');
    lines.push(`site = EarthLocation(`);
    lines.push(`    lat=${t.location.lat.toFixed(5)} * u.deg,`);
    lines.push(`    lon=${t.location.lon.toFixed(5)} * u.deg,`);
    lines.push(`    height=${t.location.elevationMeters ?? 0} * u.m,`);
    lines.push(')');
    lines.push('target = SkyCoord.from_name("M31")');
    lines.push('now = Time.now()');
    lines.push('altaz = target.transform_to(AltAz(obstime=now, location=site))');
    lines.push(`print(f"${name} -> Alt={altaz.alt:.2f}, Az={altaz.az:.2f}, X={altaz.secz:.2f}")`);
    if (t.mpcCode) {
      lines.push('');
      lines.push(`# IAU MPC Observatory Code: ${t.mpcCode}`);
    }
    return lines.join('\n');
  }

  lines.push('# pip install requests');
  lines.push('import requests');
  lines.push('');
  lines.push(`data = requests.get("${LIVE_ATLAS_DATA_URL}").json()`);
  lines.push(`entry = next(x for x in data if x["id"] == "${t.id}")`);
  lines.push('print(entry)');
  return lines.join('\n');
}

/** Generate a complete Python (astropy) visibility & airmass script matching the user's current Visibility Planner inputs */
export function buildVisibilityPythonSnippet(params: {
  targetName: string;
  raDeg: number;
  decDeg: number;
  obsName: string;
  lat: number;
  lon: number;
  elevationMeters?: number | null;
  dateStr: string;
  minAlt: number;
}): string {
  const safeTarget = escPyFStr(params.targetName);
  const safeObs = escPyFStr(params.obsName);
  return [
    `# Visibility & Airmass Script — ${escPy(params.targetName)} from ${escPy(params.obsName)}`,
    '# pip install astropy numpy',
    'import numpy as np',
    'from astropy.coordinates import EarthLocation, SkyCoord, AltAz, get_sun',
    'from astropy.time import Time',
    'import astropy.units as u',
    '',
    `target = SkyCoord(ra=${params.raDeg.toFixed(5)}*u.deg, dec=${params.decDeg.toFixed(5)}*u.deg, frame="icrs")`,
    `site = EarthLocation(lat=${params.lat.toFixed(5)}*u.deg, lon=${params.lon.toFixed(5)}*u.deg, height=${params.elevationMeters ?? 0}*u.m)`,
    '',
    `midnight = Time("${params.dateStr}T00:00:00", scale="utc") + 1*u.day - (${params.lon.toFixed(4)} / 15.0)*u.hour`,
    'times = midnight + np.linspace(-12, 12, 145) * u.hour',
    'frame = AltAz(obstime=times, location=site)',
    'altaz = target.transform_to(frame)',
    'sun_alt = get_sun(times).transform_to(frame).alt.deg',
    '',
    `observable = (altaz.alt.deg >= ${params.minAlt}) & (sun_alt <= -18.0)`,
    `print(f"${safeTarget} @ ${safeObs} ({params.dateStr}):")`,
    'print(f"  Max Alt: {altaz.alt.deg.max():.2f} deg")',
    `print(f"  Dark hours > ${params.minAlt} deg: {observable[:-1].sum() * (24/144):.2f} h")`,
  ].join('\n');
}

/** Curated Python / Astroquery / PyVO snippets for major astronomy databases & archives */
export const ARCHIVE_PYTHON_SNIPPETS: Record<string, string> = {
  'cds-simbad': `from astroquery.simbad import Simbad\nres = Simbad.query_object("M31")\nprint(res)`,
  mast: `from astroquery.mast import Observations\nobs = Observations.query_object("M42", radius="0.05 deg")\nprint(obs["obs_collection", "instrument_name", "filters"][:10])`,
  sdss: `from astroquery.sdss import SDSS\nfrom astropy.coordinates import SkyCoord\nres = SDSS.query_region(SkyCoord.from_name("M87"), spectro=True)\nprint(res[:10])`,
  irsa: `from astroquery.ipac.irsa import Irsa\nfrom astropy.coordinates import SkyCoord\nres = Irsa.query_region(SkyCoord.from_name("M42"), catalog="fp_psc", radius="0.05 deg")\nprint(res[:10])`,
  ned: `from astroquery.ipac.ned import Ned\nres = Ned.query_object("NGC 5128")\nprint(res)`,
  heasarc: `from astroquery.heasarc import Heasarc\nfrom astropy.coordinates import SkyCoord\nres = Heasarc.query_region(SkyCoord.from_name("Cygnus X-1"), catalog="chanmaster")\nprint(res[:10])`,
  esasky: `from astroquery.esasky import ESASky\nres = ESASky.query_object_maps("M31", missions=["XMM", "Herschel"])\nprint(res)`,
  'exoplanet-archive': `from astroquery.ipac.nexsci.nasa_exoplanet_archive import NasaExoplanetArchive\ntbl = NasaExoplanetArchive.query_criteria(table="pscomppars", select="pl_name,hostname,sy_dist", where="sy_dist < 10")\nprint(tbl[:10])`,
  lamost: `from astroquery.vizier import Vizier\nres = Vizier.query_region("M31", radius="0.2 deg", catalog="V/156")\nprint(res)`,
  gwosc: `from gwosc.datasets import find_datasets\nprint(find_datasets(type="event")[:10])`,
  'nasa-ads': `# pip install ads\nimport ads\npapers = list(ads.SearchQuery(q="author:Einstein year:1915", fl=["title", "year"]))\nprint([(p.year, p.title) for p in papers[:5]])`,
  desi: `# pip install pyvo\nimport pyvo\ntap = pyvo.dal.TAPService("https://datalab.noirlab.edu/tap")\nres = tap.search("SELECT TOP 10 ra, dec, z FROM desi_edr.zpix WHERE spectype='GALAXY'")\nprint(res.to_table())`,
  'aavso-vsx': `from astroquery.vizier import Vizier\nres = Vizier.query_region("SS Cyg", radius="1 arcmin", catalog="B/vsx")\nprint(res)`,
  gcn: `# pip install gcn-kafka\nfrom gcn_kafka import Consumer\nconsumer = Consumer(client_id="ID", client_secret="SECRET")\nconsumer.subscribe(["gcn.classic.text.FERMI_GBM_FLT_POS"])`,
  'iau-tns': `import requests\n# TNS API (requires free API key from wis-tns.org)\nurl = "https://www.wis-tns.org/api/get/object"\nprint("TNS endpoint:", url)`,
  stellarium: `# Stellarium Remote Control API (localhost:8090)\nimport requests\nprint(requests.get("http://localhost:8090/api/main/status").json())`,
};

/** Trigger a client-side CSV download for any telescope array */
export function downloadTelescopesCsv(list: Telescope[], filename = 'global-telescope-atlas.csv'): void {
  const header = ['id', 'name', 'domain', 'category', 'status', 'countries', 'lat', 'lon', 'elevation_m', 'aperture_m', 'size', 'frequency', 'wavelength', 'operator', 'mpc_code', 'website'];
  const esc = (v: unknown) => {
    const s = v == null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = list.map((t) =>
    [
      t.id,
      t.name,
      t.domain,
      t.category,
      t.status,
      t.countryCodes.join(';'),
      t.location.lat ?? '',
      t.location.lon ?? '',
      t.location.elevationMeters ?? '',
      t.apertureMeters ?? '',
      t.sizeLabel ?? '',
      t.frequencyRange ?? '',
      t.wavelengthRange ?? '',
      t.operator || t.parentOrg || '',
      t.mpcCode ?? '',
      t.website ?? '',
    ]
      .map(esc)
      .join(',')
  );
  const blob = new Blob(['\uFEFF' + [header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Generate and download a valid Jupyter Notebook (.ipynb, nbformat 4.5) ready for JupyterLab / Colab */
export function downloadJupyterNotebook(title: string, code: string, filename = 'global-telescope-atlas.ipynb'): void {
  const nb = {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
      language_info: { name: 'python', version: '3.11' },
    },
    cells: [
      {
        id: 'atlas-header',
        cell_type: 'markdown',
        metadata: {},
        source: [
          `# ${title}\n`,
          '\n',
          'Generated by [Global Telescope Atlas](https://global-telescope-atlas.vercel.app).\n',
        ],
      },
      {
        id: 'atlas-code',
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: code.split('\n').map((line, i, arr) => (i < arr.length - 1 ? `${line}\n` : line)),
      },
    ],
  };
  const blob = new Blob([JSON.stringify(nb, null, 2)], { type: 'application/x-ipynb+json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
