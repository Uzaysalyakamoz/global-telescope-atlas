import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, ChevronLeft, ChevronRight, X, LayoutGrid, Table as TableIcon, Terminal, Download, Sun, Moon } from 'lucide-react';
import type {
  CountryRecord,
  DatasetMetadata,
  SpectrumBand,
  Telescope,
  TelescopeCategory,
} from './types/telescope';
import {
  ACTIVE_STATUSES,
  CATEGORY_META,
  LANGUAGES,
  SPECTRUM_INFO,
  STATUS_DOT,
  getLangDir,
  getStatusLabel,
  getUi,
  type LangCode,
} from './lib/i18n';
import {
  getExtraUi,
  getLocalizedBand,
  getLocalizedCategory,
  getLocalizedCountryName,
  getLocalizedSubType,
} from './lib/localizeData';
import { buildCatalogPythonSnippet, downloadTelescopesCsv } from './lib/pythonSnippets';
import { TelescopeDetailModal } from './components/TelescopeDetailModal';
import { PythonSnippetBox } from './components/PythonSnippetBox';

const WorldMapView = lazy(() => import('./components/WorldMapView').then((m) => ({ default: m.WorldMapView })));
const CountriesView = lazy(() => import('./components/CountriesView').then((m) => ({ default: m.CountriesView })));
const SpectrumView = lazy(() => import('./components/SpectrumView').then((m) => ({ default: m.SpectrumView })));
const InstitutionsView = lazy(() => import('./components/InstitutionsView').then((m) => ({ default: m.InstitutionsView })));
const VisibilityView = lazy(() => import('./components/VisibilityView').then((m) => ({ default: m.VisibilityView })));

type Tab = 'catalog' | 'map' | 'visibility' | 'countries' | 'spectrum' | 'institutions' | 'retired';
type SortMode = 'featured' | 'aperture_desc' | 'year_desc' | 'name_asc';

const PAGE_SIZE = 40;

export default function App() {
  const [telescopes, setTelescopes] = useState<Telescope[]>([]);
  const [retired, setRetired] = useState<Telescope[]>([]);
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [metadata, setMetadata] = useState<DatasetMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lang, setLang] = useState<LangCode>(() => {
    if (typeof window !== 'undefined') {
      const pLang = new URLSearchParams(window.location.search).get('lang');
      if (pLang && LANGUAGES.some((l) => l.code === pLang)) return pLang as LangCode;
      const saved = window.localStorage.getItem('gta-lang');
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved as LangCode;
    }
    return 'tr';
  });
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    if (typeof window !== 'undefined') {
      const t = new URLSearchParams(window.location.search).get('tab');
      if (t && ['catalog', 'map', 'visibility', 'countries', 'spectrum', 'institutions', 'retired'].includes(t)) {
        return t as Tab;
      }
    }
    return 'catalog';
  });
  const [selectedTelescope, setSelectedTelescope] = useState<Telescope | null>(null);
  const [visibilityObsId, setVisibilityObsId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('obs');
    }
    return null;
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('gta-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  // Active Catalog Filters
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | 'ground' | 'space'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [bandFilter, setBandFilter] = useState<string>('all');
  const [countryFilter, setCountryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [universitiesOnly, setUniversitiesOnly] = useState<boolean>(false);
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [showPythonExport, setShowPythonExport] = useState(false);
  const [page, setPage] = useState(1);

  // Retired Archive Filters
  const [retiredSearch, setRetiredSearch] = useState('');
  const [retiredDomain, setRetiredDomain] = useState<'all' | 'ground' | 'space'>('all');

  const ui = getUi(lang);
  const dir = getLangDir(lang);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('gta-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    document.title = ui.siteTitle;
    try {
      window.localStorage.setItem('gta-lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [dir, lang, ui.siteTitle]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [tRes, rRes, cRes, mRes] = await Promise.all([
          fetch('/data/telescopes.json'),
          fetch('/data/retired.json'),
          fetch('/data/countries.json'),
          fetch('/data/metadata.json'),
        ]);
        if (!tRes.ok || !rRes.ok || !cRes.ok || !mRes.ok) throw new Error('Dataset could not be loaded.');
        const [tData, rData, cData, mData] = await Promise.all([
          tRes.json(),
          rRes.json(),
          cRes.json(),
          mRes.json(),
        ]);
        if (!cancelled) {
          setTelescopes(tData);
          setRetired(rData);
          setCountries(cData);
          setMetadata(mData);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Error loading data');
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const countryMap = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);

  const UNIVERSITY_REGEX =
    /universit|üniversit|college|institute of technology|caltech|\bmit\b|harvard|boğaziçi|atatürk|ankara|istanbul|ege üniv|çomü|erciyes|odtü|itü|eth zurich|tufts|yale|princeton|stanford|oxford|cambridge|sorbonne|tokyo|kyoto|peking|tsinghua/i;

  const filteredTelescopes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = telescopes.filter((t) => {
      if (domainFilter !== 'all' && t.domain !== domainFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (bandFilter !== 'all' && !t.spectrumBands.includes(bandFilter as SpectrumBand)) return false;
      if (countryFilter !== 'all' && !t.countryCodes.includes(countryFilter)) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (sourceFilter !== 'all' && t.source !== sourceFilter) return false;
      if (universitiesOnly) {
        const blob = `${t.name} ${t.operator || ''} ${t.parentOrg || ''}`;
        if (!UNIVERSITY_REGEX.test(blob)) return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.shortName && t.shortName.toLowerCase().includes(q)) ||
        (t.operator && t.operator.toLowerCase().includes(q)) ||
        (t.parentOrg && t.parentOrg.toLowerCase().includes(q)) ||
        (t.location.siteName && t.location.siteName.toLowerCase().includes(q)) ||
        (t.mpcCode && t.mpcCode.toLowerCase().includes(q)) ||
        (t.instruments && t.instruments.some((i) => i.toLowerCase().includes(q)))
      );
    });

    if (sortMode === 'featured') return list;
    const sorted = [...list];
    if (sortMode === 'aperture_desc') sorted.sort((a, b) => (b.apertureMeters ?? -1) - (a.apertureMeters ?? -1));
    else if (sortMode === 'year_desc') sorted.sort((a, b) => (b.year ?? -1) - (a.year ?? -1));
    else if (sortMode === 'name_asc') sorted.sort((a, b) => a.name.localeCompare(b.name, lang));
    return sorted;
  }, [
    telescopes,
    search,
    domainFilter,
    categoryFilter,
    bandFilter,
    countryFilter,
    statusFilter,
    sourceFilter,
    universitiesOnly,
    sortMode,
  ]);

  const filteredRetired = useMemo(() => {
    const q = retiredSearch.trim().toLowerCase();
    return retired.filter((t) => {
      if (retiredDomain !== 'all' && t.domain !== retiredDomain) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.operator && t.operator.toLowerCase().includes(q)) ||
        (t.parentOrg && t.parentOrg.toLowerCase().includes(q))
      );
    });
  }, [retired, retiredSearch, retiredDomain]);

  const totalPages = Math.max(1, Math.ceil(filteredTelescopes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filteredTelescopes.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredTelescopes, safePage]
  );

  const resetFilters = () => {
    setSearch('');
    setDomainFilter('all');
    setCategoryFilter('all');
    setBandFilter('all');
    setCountryFilter('all');
    setStatusFilter('all');
    setSourceFilter('all');
    setUniversitiesOnly(false);
    setPage(1);
  };

  const hasActiveFilters =
    search !== '' ||
    domainFilter !== 'all' ||
    categoryFilter !== 'all' ||
    bandFilter !== 'all' ||
    countryFilter !== 'all' ||
    statusFilter !== 'all' ||
    sourceFilter !== 'all' ||
    universitiesOnly;

  const jumpToCountry = (code: string) => {
    setCountryFilter(code);
    setPage(1);
    setActiveTab('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToBand = (band: SpectrumBand) => {
    setBandFilter(band);
    setPage(1);
    setActiveTab('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToCategory = (cat: TelescopeCategory) => {
    setCategoryFilter(cat);
    setPage(1);
    setActiveTab('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const searchInstitution = (q: string) => {
    setSearch(q);
    setPage(1);
    setActiveTab('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCountryObj = countryFilter !== 'all' ? countryMap.get(countryFilter) : null;
  const turkicLangs = LANGUAGES.filter((l) => l.group === 'turkic');
  const worldLangs = LANGUAGES.filter((l) => l.group === 'world20');

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#141619]">
      {/* Editorial Masthead (Sticky & Compact) */}
      <header className="sticky top-0 z-30 border-b border-[#141619] bg-[#f6f4ee]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-3 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                resetFilters();
                setActiveTab('catalog');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-start cursor-pointer group"
            >
              <h1 className="font-serif-editorial text-xl sm:text-2xl font-bold tracking-tight text-[#141619] group-hover:text-[#b43e1b] transition">
                {ui.siteTitle}
              </h1>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {metadata && (
                <div className="hidden lg:flex items-center gap-3 font-mono text-[11px] text-[#525866] border-e border-[#d4cfc4] pe-3">
                  <button
                    type="button"
                    onClick={() => { resetFilters(); setActiveTab('catalog'); }}
                    className="hover:text-[#141619] hover:underline cursor-pointer transition"
                  >
                    <strong className="text-[#141619]">{metadata.totalTelescopes.toLocaleString(lang)}</strong> {ui.statTotal}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDomainFilter('ground'); setPage(1); setActiveTab('catalog'); }}
                    className="hover:text-[#141619] hover:underline cursor-pointer transition"
                  >
                    <strong className="text-[#141619]">{metadata.groundCount.toLocaleString(lang)}</strong> {ui.statGround}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDomainFilter('space'); setPage(1); setActiveTab('catalog'); }}
                    className="hover:text-[#b43e1b] hover:underline cursor-pointer transition"
                  >
                    <strong className="text-[#b43e1b]">{metadata.spaceCount.toLocaleString(lang)}</strong> {ui.statSpace}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('countries')}
                    className="hover:text-[#141619] hover:underline cursor-pointer transition"
                  >
                    <strong className="text-[#141619]">{metadata.totalCountries}</strong> {ui.statCountries}
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                aria-label={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                title={theme === 'dark' ? 'Light / Gündüz' : 'Dark / Gece'}
                className="inline-flex items-center justify-center h-7 w-7 border border-[#141619] bg-white text-[#141619] hover:bg-[#141619] hover:text-[#f6f4ee] transition cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>
              <div className="inline-flex h-7 border border-[#141619] bg-white font-mono text-[11px]" role="group" aria-label="TR / EN">
                <button
                  type="button"
                  onClick={() => setLang('tr')}
                  className={`px-2 transition cursor-pointer ${
                    lang === 'tr' ? 'bg-[#141619] text-[#f6f4ee] font-semibold' : 'text-[#525866] hover:text-[#141619]'
                  }`}
                >
                  TR
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2 transition cursor-pointer ${
                    lang === 'en' ? 'bg-[#141619] text-[#f6f4ee] font-semibold' : 'text-[#525866] hover:text-[#141619]'
                  }`}
                >
                  EN
                </button>
              </div>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                aria-label="Language"
                className="h-7 border border-[#141619] bg-white px-2 text-xs font-medium text-[#141619] focus:outline-none cursor-pointer"
              >
                <optgroup label={`${ui.turkicGroup} (${turkicLangs.length})`}>
                  {turkicLangs.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`${ui.worldGroup} (${worldLangs.length})`}>
                  {worldLangs.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <nav className="mt-2.5 flex items-center gap-5 overflow-x-auto no-scrollbar border-t border-[#d4cfc4] pt-2">
            {[
              { id: 'catalog' as Tab, label: ui.tabCatalog },
              { id: 'map' as Tab, label: ui.tabMap },
              { id: 'visibility' as Tab, label: ui.tabVisibility },
              { id: 'countries' as Tab, label: `${ui.tabCountries} (${countries.length || 199})` },
              { id: 'spectrum' as Tab, label: ui.tabSpectrum },
              { id: 'institutions' as Tab, label: ui.tabOrganizations },
              { id: 'retired' as Tab, label: `${ui.tabRetired} (${retired.length})` },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap pb-1 text-xs sm:text-sm transition cursor-pointer border-b-2 ${
                    active
                      ? 'border-[#b43e1b] font-semibold text-[#141619]'
                      : 'border-transparent text-[#525866] hover:text-[#141619]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
        {loading ? (
          <div className="py-24 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>
        ) : error ? (
          <div className="border border-[#b43e1b] bg-white p-5 text-sm text-[#b43e1b]">{error}</div>
        ) : activeTab === 'map' ? (
          <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>}>
            <WorldMapView telescopes={telescopes} lang={lang} theme={theme} onSelectTelescope={setSelectedTelescope} />
          </Suspense>
        ) : activeTab === 'visibility' ? (
          <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>}>
            <VisibilityView
              telescopes={telescopes}
              countryMap={countryMap}
              lang={lang}
              initialObservatoryId={visibilityObsId}
              onSelectTelescope={setSelectedTelescope}
            />
          </Suspense>
        ) : activeTab === 'countries' ? (
          <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>}>
            <CountriesView countries={countries} lang={lang} onSelectCountry={jumpToCountry} />
          </Suspense>
        ) : activeTab === 'spectrum' ? (
          <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>}>
            <SpectrumView telescopes={telescopes} lang={lang} onSelectBand={jumpToBand} />
          </Suspense>
        ) : activeTab === 'institutions' ? (
          <Suspense fallback={<div className="py-16 text-center font-mono text-xs text-[#525866]">{ui.loading}</div>}>
            <InstitutionsView
              telescopes={telescopes}
              countryMap={countryMap}
              lang={lang}
              onSelectTelescope={setSelectedTelescope}
            />
          </Suspense>
        ) : activeTab === 'retired' ? (
          /* ======================== RETIRED / ARCHIVE TAB ======================== */
          <div className="space-y-4">
            <div className="border border-[#d4cfc4] bg-white p-3 space-y-2.5">
              <h2 className="font-serif-editorial text-lg font-semibold text-[#141619]">
                {ui.retiredTitle} <span className="font-mono text-xs font-normal text-[#525866]">({filteredRetired.length}/{retired.length})</span>
              </h2>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8b919e]" />
                  <input
                    type="text"
                    value={retiredSearch}
                    onChange={(e) => setRetiredSearch(e.target.value)}
                    placeholder={ui.searchPlaceholder}
                    className="w-full h-8 border border-[#d4cfc4] bg-[#f6f4ee] ps-8 pe-7 text-xs text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
                  />
                  {retiredSearch && (
                    <button
                      type="button"
                      onClick={() => setRetiredSearch('')}
                      aria-label={ui.resetFilters}
                      className="absolute end-2 top-1/2 -translate-y-1/2 text-[#8b919e] hover:text-[#141619] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="inline-flex h-8 border border-[#141619] bg-[#f6f4ee] self-start">
                  {[
                    { id: 'all' as const, label: ui.all },
                    { id: 'ground' as const, label: ui.ground },
                    { id: 'space' as const, label: ui.space },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setRetiredDomain(d.id)}
                      className={`px-2.5 text-xs font-medium transition cursor-pointer ${
                        retiredDomain === d.id
                          ? 'bg-[#141619] text-[#f6f4ee]'
                          : 'text-[#525866] hover:text-[#141619]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
              <table className="w-full text-start text-xs">
                <thead className="border-b-2 border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase tracking-wider text-[#525866]">
                  <tr>
                    <th className="px-4 py-2.5">{ui.tabCatalog}</th>
                    <th className="px-3 py-2.5">{ui.allTypes}</th>
                    <th className="px-3 py-2.5">{ui.tabCountries}</th>
                    <th className="px-3 py-2.5">{ui.size}</th>
                    <th className="px-3 py-2.5">{ui.year}</th>
                    <th className="px-3 py-2.5">{ui.institution}</th>
                    <th className="px-3 py-2.5 text-right">{ui.website}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e1d8]">
                  {filteredRetired.map((t) => {
                    const cat = CATEGORY_META[t.category] || CATEGORY_META.optical;
                    const sub = getLocalizedSubType(t, lang);
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTelescope(t)}
                        className="hover:bg-[#f6f4ee] transition cursor-pointer"
                      >
                        <td className="px-4 py-2.5 max-w-xs">
                          <div className="font-semibold text-[#141619] truncate">{t.name}</div>
                          {sub && <div className="text-[11px] text-[#8b919e] truncate">{sub}</div>}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <span className={`border px-1.5 py-0.5 font-mono text-[10px] ${cat.badge}`}>
                            {getLocalizedCategory(t.category, lang)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-mono text-[11px] text-[#525866]">
                          {t.countryCodes.slice(0, 3).join(', ') || (t.domain === 'space' ? ui.space : '—')}
                        </td>
                        <td className="px-3 py-2.5 text-[#141619] max-w-[160px] truncate">{t.sizeLabel || '—'}</td>
                        <td className="px-3 py-2.5 font-mono text-[#525866]">{t.year || '—'}</td>
                        <td className="px-3 py-2.5 text-[#525866] max-w-[170px] truncate">
                          {t.operator || t.parentOrg || '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          {t.website ? (
                            <a
                              href={t.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center text-[#141619] hover:text-[#b43e1b]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* ======================== ACTIVE CATALOG LEDGER ======================== */
          <div className="space-y-4">
            {activeCountryObj && (
              <div className="flex flex-wrap items-center justify-between gap-4 border border-[#141619] bg-white p-4">
                <div>
                  <div className="font-serif-editorial text-lg font-semibold text-[#141619]">
                    {getLocalizedCountryName(activeCountryObj.code, lang, activeCountryObj.nameTr, activeCountryObj.nameEn)}{' '}
                    <span className="font-mono text-xs text-[#b43e1b]">({activeCountryObj.code})</span>
                  </div>
                  <div className="font-mono text-xs text-[#525866] mt-0.5">
                    {activeCountryObj.telescopeCount} {ui.matchedCount}
                    {activeCountryObj.consortia.length > 0 && ` · ${activeCountryObj.consortia.join(' · ')}`}
                  </div>
                </div>
                <button
                  onClick={() => { setCountryFilter('all'); setPage(1); }}
                  className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] hover:bg-[#141619] hover:text-white px-3 py-1 text-xs cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  {ui.resetFilters}
                </button>
              </div>
            )}

            <div className="border border-[#d4cfc4] bg-white p-3 space-y-2.5">
              {/* Row 1: Search + Domain + Export + View Mode */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8b919e]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    placeholder={ui.searchPlaceholder}
                    className="w-full h-8 border border-[#d4cfc4] bg-[#f6f4ee] ps-8 pe-7 text-xs text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => { setSearch(''); setPage(1); }}
                      aria-label={ui.resetFilters}
                      className="absolute end-2 top-1/2 -translate-y-1/2 text-[#8b919e] hover:text-[#141619] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="inline-flex h-8 border border-[#141619] bg-[#f6f4ee]">
                  {[
                    { id: 'all' as const, label: ui.all },
                    { id: 'ground' as const, label: ui.ground },
                    { id: 'space' as const, label: ui.space },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => { setDomainFilter(d.id); setPage(1); }}
                      className={`px-2.5 text-xs font-medium transition cursor-pointer ${
                        domainFilter === d.id
                          ? 'bg-[#141619] text-[#f6f4ee]'
                          : 'text-[#525866] hover:text-[#141619]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 ms-auto">
                  <button
                    type="button"
                    onClick={() => setShowPythonExport((v) => !v)}
                    className={`inline-flex items-center gap-1 h-8 border px-2.5 font-mono text-[11px] transition cursor-pointer ${
                      showPythonExport
                        ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                        : 'border-[#d4cfc4] bg-[#f6f4ee] text-[#141619] hover:border-[#141619]'
                    }`}
                  >
                    <Terminal className="h-3.5 w-3.5 text-[#b43e1b]" />
                    Python
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTelescopesCsv(filteredTelescopes)}
                    className="inline-flex items-center gap-1 h-8 border border-[#d4cfc4] bg-[#f6f4ee] hover:border-[#141619] px-2.5 font-mono text-[11px] text-[#141619] transition cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    CSV
                  </button>
                  <div className="inline-flex h-8 items-center border border-[#d4cfc4] bg-[#f6f4ee] p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      title={ui.ledgerView}
                      className={`h-full px-2 inline-flex items-center gap-1 text-xs cursor-pointer ${
                        viewMode === 'table' ? 'bg-[#141619] text-white' : 'text-[#525866] hover:text-[#141619]'
                      }`}
                    >
                      <TableIcon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{ui.ledgerView}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('cards')}
                      title={ui.cardsView}
                      className={`h-full px-2 inline-flex items-center gap-1 text-xs cursor-pointer ${
                        viewMode === 'cards' ? 'bg-[#141619] text-white' : 'text-[#525866] hover:text-[#141619]'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{ui.cardsView}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: Compact Uniform Filter Selects */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="all">{ui.allTypes}</option>
                  {(Object.keys(CATEGORY_META) as TelescopeCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {getLocalizedCategory(k, lang)}
                    </option>
                  ))}
                </select>

                <select
                  value={bandFilter}
                  onChange={(e) => { setBandFilter(e.target.value); setPage(1); }}
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="all">{ui.allBands}</option>
                  {SPECTRUM_INFO.map((s) => (
                    <option key={s.band} value={s.band}>
                      {getLocalizedBand(s.band, lang)}
                    </option>
                  ))}
                </select>

                <select
                  value={countryFilter}
                  onChange={(e) => { setCountryFilter(e.target.value); setPage(1); }}
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="all">{ui.allCountries}</option>
                  {countries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {getLocalizedCountryName(c.code, lang, c.nameTr, c.nameEn)} ({c.telescopeCount})
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="all">{ui.allStatuses}</option>
                  {ACTIVE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {getStatusLabel(s, lang)}
                    </option>
                  ))}
                </select>

                <select
                  value={sourceFilter}
                  onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="all">{ui.allSources}</option>
                  <option value="curated">{ui.sourceCurated}</option>
                  <option value="wikidata">Wikidata</option>
                  <option value="mpc">IAU MPC</option>
                </select>

                <select
                  value={sortMode}
                  onChange={(e) => { setSortMode(e.target.value as SortMode); setPage(1); }}
                  aria-label="Sort"
                  className="h-8 border border-[#d4cfc4] bg-[#f6f4ee] px-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer"
                >
                  <option value="featured">{ui.sortFeatured}</option>
                  <option value="aperture_desc">{ui.sortSize}</option>
                  <option value="year_desc">{ui.sortNewest}</option>
                  <option value="name_asc">{ui.sortAZ}</option>
                </select>
              </div>

              {/* Row 3: Count, Universities Toggle & Active Filter Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#efece4] text-xs">
                <span className="font-mono text-[11px] text-[#525866]">
                  <strong className="text-[#141619]">{filteredTelescopes.length.toLocaleString(lang)}</strong>{' '}
                  {ui.matchedCount}
                </span>

                <label className="inline-flex items-center gap-1.5 text-[11px] text-[#141619] cursor-pointer select-none border border-[#d4cfc4] bg-[#f6f4ee] px-2 py-0.5 hover:border-[#141619] transition">
                  <input
                    type="checkbox"
                    checked={universitiesOnly}
                    onChange={(e) => { setUniversitiesOnly(e.target.checked); setPage(1); }}
                    className="accent-[#b43e1b] h-3 w-3"
                  />
                  {ui.universitiesOnly}
                </label>

                {domainFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setDomainFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {domainFilter === 'space' ? ui.space : ui.ground}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {categoryFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setCategoryFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {getLocalizedCategory(categoryFilter as TelescopeCategory, lang)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {bandFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setBandFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {getLocalizedBand(bandFilter as SpectrumBand, lang)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {countryFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setCountryFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {countryFilter}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {statusFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setStatusFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {getStatusLabel(statusFilter as Telescope['status'], lang)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {sourceFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => { setSourceFilter('all'); setPage(1); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-[#f6f4ee] px-2 py-0.5 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] cursor-pointer"
                  >
                    {sourceFilter}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ms-auto font-mono text-[11px] text-[#b43e1b] hover:underline cursor-pointer"
                  >
                    {ui.resetFilters}
                  </button>
                )}
              </div>

              {showPythonExport && (
                <div className="pt-2">
                  <PythonSnippetBox
                    title="Python (pandas + astropy)"
                    copyLabel={getExtraUi(lang).copy}
                    copiedLabel={getExtraUi(lang).copied}
                    code={buildCatalogPythonSnippet(
                      {
                        domain: domainFilter,
                        category: categoryFilter,
                        band: bandFilter,
                        country: countryFilter,
                        status: statusFilter,
                        universitiesOnly,
                        search,
                      },
                      filteredTelescopes.length
                    )}
                  />
                </div>
              )}
            </div>

            {filteredTelescopes.length === 0 ? (
              <div className="border border-[#d4cfc4] bg-white p-10 text-center font-mono text-xs text-[#525866]">
                —
              </div>
            ) : viewMode === 'table' ? (
              <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
                <table className="w-full text-start text-xs">
                  <thead className="border-b-2 border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase tracking-wider text-[#525866]">
                    <tr>
                      <th className="px-3 py-2.5 w-10">#</th>
                      <th className="px-3 py-2.5">{ui.tabCatalog}</th>
                      <th className="px-3 py-2.5">{ui.allTypes}</th>
                      <th className="px-3 py-2.5">{ui.tabCountries}</th>
                      <th className="px-3 py-2.5">{ui.size}</th>
                      <th className="px-3 py-2.5">{ui.frequency}</th>
                      <th className="px-3 py-2.5">{ui.institution}</th>
                      <th className="px-3 py-2.5 text-right">{ui.website}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e5e1d8]">
                    {paginated.map((t, idx) => {
                      const cat = CATEGORY_META[t.category] || CATEGORY_META.optical;
                      const rowNum = (safePage - 1) * PAGE_SIZE + idx + 1;
                      const sub = getLocalizedSubType(t, lang);
                      return (
                        <tr
                          key={t.id}
                          onClick={() => setSelectedTelescope(t)}
                          className="hover:bg-[#f6f4ee] transition cursor-pointer"
                        >
                          <td className="px-3 py-2.5 font-mono text-[11px] text-[#8b919e]">{rowNum}</td>
                          <td className="px-3 py-2.5 max-w-xs">
                            <div className="font-semibold text-[#141619] truncate">{t.name}</div>
                            {t.instruments && t.instruments.length > 0 ? (
                              <div className="font-mono text-[10px] text-[#525866] truncate mt-0.5">
                                {t.instruments.slice(0, 3).join(' · ')}
                              </div>
                            ) : sub ? (
                              <div className="text-[11px] text-[#8b919e] truncate mt-0.5">{sub}</div>
                            ) : null}
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCategoryFilter(t.category);
                                setPage(1);
                              }}
                              className={`border px-1.5 py-0.5 font-mono text-[10px] hover:border-[#141619] transition cursor-pointer ${cat.badge}`}
                            >
                              {getLocalizedCategory(t.category, lang)}
                            </button>
                          </td>
                          <td className="px-3 py-2.5 whitespace-nowrap font-mono text-[11px] text-[#525866]">
                            {t.countryCodes.length > 0 ? (
                              <span className="inline-flex flex-wrap gap-1">
                                {t.countryCodes.slice(0, 3).map((code, ci) => (
                                  <button
                                    key={code}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCountryFilter(code);
                                      setPage(1);
                                    }}
                                    className="hover:text-[#b43e1b] hover:underline cursor-pointer"
                                  >
                                    {code}
                                    {ci < Math.min(t.countryCodes.length, 3) - 1 ? ',' : ''}
                                  </button>
                                ))}
                              </span>
                            ) : t.domain === 'space' ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDomainFilter('space');
                                  setPage(1);
                                }}
                                className="hover:text-[#b43e1b] hover:underline cursor-pointer"
                              >
                                {ui.space}
                              </button>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-[#141619] max-w-[170px] truncate">{t.sizeLabel || '—'}</td>
                          <td className="px-3 py-2.5 font-mono text-[#b43e1b] whitespace-nowrap">
                            {t.frequencyRange || '—'}
                          </td>
                          <td className="px-3 py-2.5 text-[#525866] max-w-[170px] truncate">
                            {t.operator || t.parentOrg ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSearch(t.operator || t.parentOrg || '');
                                  setPage(1);
                                }}
                                className="max-w-full truncate text-start hover:text-[#b43e1b] hover:underline cursor-pointer"
                              >
                                {t.operator || t.parentOrg}
                              </button>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap">
                            {t.website ? (
                              <a
                                href={t.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center text-[#141619] hover:text-[#b43e1b]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {paginated.map((t) => {
                  const cat = CATEGORY_META[t.category] || CATEGORY_META.optical;
                  return (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTelescope(t)}
                      className="border border-[#d4cfc4] bg-white hover:border-[#141619] p-4 transition flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCategoryFilter(t.category);
                              setPage(1);
                            }}
                            className={`border px-1.5 py-0.5 hover:border-[#141619] transition cursor-pointer ${cat.badge}`}
                          >
                            {getLocalizedCategory(t.category, lang)}
                          </button>
                          <span className="inline-flex items-center gap-1 text-[#525866]">
                            <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[t.status]}`} />
                            {t.domain === 'space' ? ui.space : ui.ground}
                          </span>
                        </div>
                        <h3 className="font-serif-editorial text-base font-semibold text-[#141619] leading-snug">
                          {t.name}
                        </h3>
                        <div className="font-mono text-[11px] text-[#525866] truncate">
                          {t.sizeLabel || '—'} · <span className="text-[#b43e1b]">{t.frequencyRange || '—'}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#efece4] font-mono text-[11px] text-[#525866]">
                        <span>
                          {t.countryCodes.length > 0 ? (
                            <span className="inline-flex flex-wrap gap-1">
                              {t.countryCodes.slice(0, 3).map((code, ci) => (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCountryFilter(code);
                                    setPage(1);
                                  }}
                                  className="hover:text-[#b43e1b] hover:underline cursor-pointer"
                                >
                                  {code}
                                  {ci < Math.min(t.countryCodes.length, 3) - 1 ? ',' : ''}
                                </button>
                              ))}
                            </span>
                          ) : t.domain === 'space' ? (
                            ui.space
                          ) : (
                            '—'
                          )}
                        </span>
                        {t.website && (
                          <a
                            href={t.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[#141619] hover:text-[#b43e1b] inline-flex items-center gap-1"
                          >
                            {ui.website} <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-[#141619] pt-3">
                <div className="font-mono text-xs text-[#525866]">
                  {ui.page} <strong className="text-[#141619]">{safePage}</strong> / {totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={safePage <= 1}
                    onClick={() => { setPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-white disabled:opacity-35 px-3 py-1.5 text-xs text-[#141619] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                    {ui.prev}
                  </button>
                  <button
                    disabled={safePage >= totalPages}
                    onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className="inline-flex items-center gap-1 border border-[#141619] bg-white disabled:opacity-35 px-3 py-1.5 text-xs text-[#141619] cursor-pointer disabled:cursor-not-allowed"
                  >
                    {ui.next}
                    <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[#141619] py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#525866]">
          <div>Wikidata SPARQL · IAU Minor Planet Center · ESO · EAS · AAS · TAD · NASA · ESA</div>
          <div>{metadata ? `${ui.tabCatalog}: ${metadata.generatedAt.slice(0, 10)}` : ''}</div>
        </div>
      </footer>

      <TelescopeDetailModal
        telescope={selectedTelescope}
        countryMap={countryMap}
        lang={lang}
        onClose={() => setSelectedTelescope(null)}
        onSelectCountry={jumpToCountry}
        onSelectCategory={jumpToCategory}
        onSelectBand={jumpToBand}
        onSearchInstitution={searchInstitution}
        onOpenVisibility={(obsId) => {
          setVisibilityObsId(obsId);
          setActiveTab('visibility');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
