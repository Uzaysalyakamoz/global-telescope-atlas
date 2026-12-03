import { useEffect, useState } from 'react';
import { X, ExternalLink, Terminal, Cloud } from 'lucide-react';
import type { CountryRecord, SpectrumBand, Telescope, TelescopeCategory } from '../types/telescope';
import { CATEGORY_META, SPECTRUM_INFO, STATUS_DOT, getStatusLabel, getUi, type LangCode } from '../lib/i18n';
import {
  formatTelescopeSummary,
  getExtraUi,
  getLocalizedBand,
  getLocalizedCategory,
  getLocalizedCountryName,
  getLocalizedResearchArea,
  getLocalizedRole,
  getLocalizedSubType,
} from '../lib/localizeData';
import { buildTelescopePythonSnippet } from '../lib/pythonSnippets';
import { fetchSiteWeather, type SiteWeather } from '../lib/weather';
import { PythonSnippetBox } from './PythonSnippetBox';

interface Props {
  telescope: Telescope | null;
  countryMap: Map<string, CountryRecord>;
  lang: LangCode;
  onClose: () => void;
  onSelectCountry: (code: string) => void;
  onSelectCategory?: (cat: TelescopeCategory) => void;
  onSelectBand?: (band: SpectrumBand) => void;
  onSearchInstitution?: (q: string) => void;
  onOpenVisibility?: (observatoryId: string) => void;
}

export function TelescopeDetailModal({
  telescope,
  countryMap,
  lang,
  onClose,
  onSelectCountry,
  onSelectCategory,
  onSelectBand,
  onSearchInstitution,
  onOpenVisibility,
}: Props) {
  const [showPython, setShowPython] = useState(false);
  const [weather, setWeather] = useState<SiteWeather | null>(null);

  useEffect(() => {
    setShowPython(false);
    setWeather(null);
    if (!telescope || telescope.domain !== 'ground' || telescope.location.lat == null || telescope.location.lon == null) return;
    const ac = new AbortController();
    fetchSiteWeather(telescope.location.lat, telescope.location.lon, ac.signal).then((w) => {
      if (w) setWeather(w);
    });
    return () => ac.abort();
  }, [telescope]);

  useEffect(() => {
    if (!telescope) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [telescope, onClose]);

  if (!telescope) return null;

  const ui = getUi(lang);
  const cat = CATEGORY_META[telescope.category] || CATEGORY_META.optical;
  const subType = getLocalizedSubType(telescope, lang);
  const countryNames = telescope.countryCodes.map((code) => {
    const c = countryMap.get(code);
    return c ? getLocalizedCountryName(code, lang, c.nameTr, c.nameEn) : code;
  });
  const summary = formatTelescopeSummary(telescope, lang, countryNames);
  const statusLabel =
    telescope.status === 'decommissioned' || telescope.status === 'historical'
      ? ui.statusRetired
      : getStatusLabel(telescope.status, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="telescope-detail-title"
    >
      <aside
        className="relative h-full w-full max-w-xl overflow-y-auto border-s border-[#141619] bg-[#f6f4ee] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#141619] bg-[#f6f4ee] px-6 py-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              {onSelectCategory ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(telescope.category);
                    onClose();
                  }}
                  className={`border px-1.5 py-0.5 font-medium hover:border-[#141619] transition cursor-pointer ${cat.badge}`}
                >
                  {getLocalizedCategory(telescope.category, lang)}
                </button>
              ) : (
                <span className={`border px-1.5 py-0.5 font-medium ${cat.badge}`}>
                  {getLocalizedCategory(telescope.category, lang)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 text-[#525866]">
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[telescope.status]}`} />
                {statusLabel}
              </span>
              <span className="uppercase text-[#6c7280]">
                {telescope.domain === 'space' ? ui.space : ui.ground}
              </span>
              {telescope.mpcCode && <span className="text-[#b43e1b]">MPC {telescope.mpcCode}</span>}
            </div>
            <h2 id="telescope-detail-title" className="font-serif-editorial text-2xl font-semibold text-[#141619] leading-snug">
              {telescope.name}
            </h2>
            {subType && <p className="text-xs text-[#525866]">{subType}</p>}
          </div>

          <button
            onClick={onClose}
            className="border border-[#141619] bg-white hover:bg-[#141619] hover:text-white p-1.5 text-[#141619] transition cursor-pointer"
            aria-label={ui.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#262a33] border-s-2 border-[#b43e1b] ps-3.5">
            {summary}
          </p>

          {weather && (
            <div className="flex flex-wrap items-center gap-3 border border-[#d4cfc4] bg-white px-3.5 py-2 font-mono text-[11px] text-[#525866]">
              <Cloud className="h-3.5 w-3.5 text-[#1d4ed8]" />
              <span>
                {getExtraUi(lang).cloud}:{' '}
                <strong className={weather.cloudCoverPct <= 25 ? 'text-[#15803d]' : 'text-[#141619]'}>
                  {weather.cloudCoverPct}%
                </strong>
              </span>
              <span>
                <strong>{weather.temperatureC}°C</strong>
              </span>
              <span>
                {getExtraUi(lang).humidity}: <strong>{weather.humidityPct}%</strong>
              </span>
              <span>
                {getExtraUi(lang).wind}: <strong>{weather.windKmh} km/h</strong>
              </span>
            </div>
          )}

          <dl className="divide-y divide-[#d4cfc4] border-y border-[#141619] bg-white text-xs">
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.size}</dt>
              <dd className="col-span-2 font-medium text-[#141619]">
                {telescope.sizeLabel || (telescope.apertureMeters ? `${telescope.apertureMeters} m` : '—')}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.frequency}</dt>
              <dd className="col-span-2 font-mono text-[#b43e1b]">{telescope.frequencyRange || '—'}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.wavelength}</dt>
              <dd className="col-span-2 font-mono text-[#141619]">{telescope.wavelengthRange || '—'}</dd>
            </div>
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.orbitOrLocation}</dt>
              <dd className="col-span-2 text-[#141619]">
                <div className="font-medium">{telescope.location.orbit || telescope.location.siteName}</div>
                <div className="font-mono text-[11px] text-[#525866] mt-0.5">
                  {[
                    telescope.location.region,
                    telescope.location.elevationMeters != null ? `${telescope.location.elevationMeters.toLocaleString(lang)} m` : null,
                    telescope.location.lat != null && telescope.location.lon != null
                      ? `${telescope.location.lat.toFixed(3)}°, ${telescope.location.lon.toFixed(3)}°`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.year}</dt>
              <dd className="col-span-2 font-mono text-[#141619]">{telescope.year || '—'}</dd>
            </div>
            {(telescope.parentOrg || telescope.operator) && (
              <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
                <dt className="font-mono text-[11px] uppercase text-[#525866]">{ui.institution}</dt>
                <dd className="col-span-2 text-[#141619]">
                  {telescope.parentOrg && (
                    <div>
                      {onSearchInstitution ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSearchInstitution(telescope.parentOrg!);
                            onClose();
                          }}
                          className="font-medium text-start hover:text-[#b43e1b] hover:underline cursor-pointer"
                        >
                          {telescope.parentOrg}
                        </button>
                      ) : (
                        <span className="font-medium">{telescope.parentOrg}</span>
                      )}
                    </div>
                  )}
                  {telescope.operator && telescope.operator !== telescope.parentOrg && (
                    <div>
                      {onSearchInstitution ? (
                        <button
                          type="button"
                          onClick={() => {
                            onSearchInstitution(telescope.operator!);
                            onClose();
                          }}
                          className="text-[#525866] text-start hover:text-[#b43e1b] hover:underline cursor-pointer"
                        >
                          {telescope.operator}
                        </button>
                      ) : (
                        <span className="text-[#525866]">{telescope.operator}</span>
                      )}
                    </div>
                  )}
                </dd>
              </div>
            )}
          </dl>

          {telescope.instruments && telescope.instruments.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525866]">{ui.instruments}</h3>
              <ul className="border border-[#d4cfc4] bg-white divide-y divide-[#efece4] text-xs">
                {telescope.instruments.map((inst, idx) => (
                  <li key={`${inst}-${idx}`} className="px-3.5 py-2 font-mono text-[#141619]">
                    {inst}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {telescope.spectrumBands.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525866]">{ui.tabSpectrum}</h3>
              <div className="flex flex-wrap gap-1.5">
                {telescope.spectrumBands.map((b) => {
                  const info = SPECTRUM_INFO.find((s) => s.band === b);
                  return onSelectBand ? (
                    <button
                      key={b}
                      type="button"
                      onClick={() => {
                        onSelectBand(b);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#d4cfc4] bg-white hover:border-[#141619] px-2.5 py-1 text-xs text-[#141619] transition cursor-pointer"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: info?.swatch || '#141619' }} />
                      {getLocalizedBand(b, lang)}
                    </button>
                  ) : (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1.5 border border-[#d4cfc4] bg-white px-2.5 py-1 text-xs text-[#141619]"
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: info?.swatch || '#141619' }} />
                      {getLocalizedBand(b, lang)}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {telescope.researchAreas.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525866]">{ui.researchAreas}</h3>
              <div className="flex flex-wrap gap-1.5">
                {telescope.researchAreas.map((area) => (
                  <span key={area} className="border border-[#d4cfc4] bg-white px-2.5 py-1 text-xs text-[#141619]">
                    {getLocalizedResearchArea(area, lang)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {telescope.subInstitutions && telescope.subInstitutions.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525866]">{ui.subInstitutions}</h3>
              <div className="border border-[#d4cfc4] bg-white divide-y divide-[#efece4]">
                {telescope.subInstitutions.map((sub, idx) => {
                  const c = sub.countryCode ? countryMap.get(sub.countryCode) : null;
                  return (
                    <div key={`${sub.name}-${idx}`} className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                      <div>
                        <div className="text-xs font-medium text-[#141619]">
                          {c ? <span className="font-mono text-[10px] text-[#525866] me-1.5">{c.code}</span> : null}
                          {sub.name}
                        </div>
                        {sub.role && <div className="text-[11px] text-[#525866]">{getLocalizedRole(sub.role, lang)}</div>}
                      </div>
                      {sub.website && (
                        <a
                          href={sub.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#b43e1b] hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {telescope.countryCodes.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#525866]">{ui.tabCountries}</h3>
              <div className="flex flex-wrap gap-1.5">
                {telescope.countryCodes.map((code) => {
                  const c = countryMap.get(code);
                  return (
                    <button
                      key={code}
                      onClick={() => {
                        onSelectCountry(code);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 border border-[#d4cfc4] bg-white hover:border-[#141619] px-2.5 py-1 text-xs text-[#141619] transition cursor-pointer"
                    >
                      <span className="font-mono text-[10px] text-[#525866]">{code}</span>
                      <span>{c ? getLocalizedCountryName(code, lang, c.nameTr, c.nameEn) : code}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#d4cfc4]">
            {onOpenVisibility && telescope.domain === 'ground' && telescope.location.lat != null && telescope.location.lon != null && (
              <button
                onClick={() => {
                  onOpenVisibility(telescope.id);
                  onClose();
                }}
                className="inline-flex items-center gap-2 bg-[#b43e1b] hover:bg-[#141619] text-[#f6f4ee] px-4 py-2 text-xs font-medium transition cursor-pointer"
              >
                {ui.checkVisibility}
              </button>
            )}
            {telescope.website && (
              <a
                href={telescope.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#141619] hover:bg-[#b43e1b] text-[#f6f4ee] px-4 py-2 text-xs font-medium transition"
              >
                {ui.officialSite}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowPython((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-2 font-mono text-xs font-medium transition cursor-pointer ${
                showPython
                  ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                  : 'border-[#141619] bg-white hover:bg-[#141619] hover:text-white text-[#141619]'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Python / Astroquery
            </button>
            {telescope.wikipediaUrl && (
              <a
                href={telescope.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#141619] bg-white hover:bg-[#141619] hover:text-white text-[#141619] px-3.5 py-2 text-xs font-medium transition"
              >
                Wikipedia / Wikidata
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {showPython && (
            <PythonSnippetBox
              title={`${telescope.shortName || telescope.name} — Python`}
              copyLabel={getExtraUi(lang).copy}
              copiedLabel={getExtraUi(lang).copied}
              code={buildTelescopePythonSnippet(telescope)}
            />
          )}
        </div>
      </aside>
    </div>
  );
}
