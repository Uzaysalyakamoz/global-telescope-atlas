export type TelescopeDomain = 'ground' | 'space';

export type TelescopeCategory =
  | 'optical'
  | 'infrared'
  | 'radio'
  | 'xray'
  | 'gamma'
  | 'uv'
  | 'solar'
  | 'gravitational_wave'
  | 'neutrino'
  | 'cosmic_ray'
  | 'multi_wavelength';

export type TelescopeStatus =
  | 'active'
  | 'under_construction'
  | 'planned'
  | 'decommissioned'
  | 'historical';

export type SpectrumBand =
  | 'gamma'
  | 'xray'
  | 'uv'
  | 'optical'
  | 'near_ir'
  | 'mid_ir'
  | 'far_ir'
  | 'submm'
  | 'microwave'
  | 'radio'
  | 'gravitational'
  | 'neutrino'
  | 'cosmic_ray';

export interface SubInstitution {
  name: string;
  role?: string;
  countryCode?: string;
  website?: string;
}

export interface TelescopeLocation {
  siteName: string;
  region?: string;
  elevationMeters?: number | null;
  lat?: number | null;
  lon?: number | null;
  orbit?: string; // e.g., "Sun-Earth L2", "LEO (540 km)", "Heliocentric"
}

export interface Telescope {
  id: string;
  name: string;
  shortName?: string;
  domain: TelescopeDomain;
  category: TelescopeCategory;
  subType?: string;
  subTypeKey?: string;
  status: TelescopeStatus;
  countryCodes: string[]; // ISO-2 uppercase codes, e.g. ["CL", "EU"] or ["TR"]
  location: TelescopeLocation;
  apertureMeters?: number | null; // primary mirror/dish diameter or baseline/arm indicator
  sizeLabel?: string; // e.g., "39.3 m ana ayna" or "66 × 12m/7m anten"
  instruments?: string[]; // constituent telescopes or instruments inside an observatory (e.g., RTT150, T100, T60 inside TUG)
  spectrumBands: SpectrumBand[];
  frequencyRange?: string; // e.g., "35 GHz – 950 GHz"
  wavelengthRange?: string; // e.g., "0.6 µm – 28.5 µm"
  researchAreas: string[];
  parentOrg?: string;
  operator?: string;
  subInstitutions?: SubInstitution[];
  website?: string;
  wikipediaUrl?: string;
  mpcCode?: string;
  wikidataId?: string;
  year?: number | null; // first light or launch year
  descriptionTr?: string;
  descriptionEn?: string;
  source: 'curated' | 'wikidata' | 'mpc' | 'merged';
  featured?: boolean;
}

export interface CountryRecord {
  code: string;
  nameTr: string;
  nameEn: string;
  continentTr: string;
  continentEn: string;
  flag: string;
  consortia: string[]; // e.g. ["ESO", "ESA", "SKAO", "IAU"]
  telescopeCount: number;
  groundCount: number;
  spaceCount: number;
}

export interface InstitutionSummary {
  name: string;
  countryCodes: string[];
  website?: string;
  telescopeIds: string[];
  subInstitutions: SubInstitution[];
}

export interface DatasetMetadata {
  generatedAt: string;
  totalTelescopes: number;
  retiredCount?: number;
  curatedCount: number;
  wikidataCount: number;
  mpcCount: number;
  groundCount: number;
  spaceCount: number;
  totalCountries: number;
  countriesWithTelescopes: number;
  sources: string[];
}
