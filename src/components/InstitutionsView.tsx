import { useMemo, useState } from 'react';
import { ExternalLink, Search, Terminal, Calendar, X } from 'lucide-react';
import type { CountryRecord, Telescope } from '../types/telescope';
import { ASTRONOMY_ORGANIZATIONS, type OrgKind } from '../data/organizations';
import { PROPOSAL_CYCLES } from '../data/proposals';
import { getUi, isTurkicLang, type LangCode } from '../lib/i18n';
import { formatOrgDescription, getExtraUi, getLocalizedCountryName, getLocalizedOrgKind } from '../lib/localizeData';
import { ARCHIVE_PYTHON_SNIPPETS } from '../lib/pythonSnippets';
import { PythonSnippetBox } from './PythonSnippetBox';

interface Props {
  telescopes: Telescope[];
  countryMap: Map<string, CountryRecord>;
  lang: LangCode;
  onSelectTelescope: (t: Telescope) => void;
}

const ALL_ORG_KINDS: OrgKind[] = ['union_society', 'national_society', 'consortium', 'space_agency', 'data_archive'];

export function InstitutionsView({ telescopes, countryMap, lang, onSelectTelescope }: Props) {
  const ui = getUi(lang);

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | OrgKind>('all');
  const [uniOnly, setUniOnly] = useState(false);
  const [openSnippetId, setOpenSnippetId] = useState<string | null>(null);

  const filteredOrgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ASTRONOMY_ORGANIZATIONS.filter((o) => {
      if (kindFilter !== 'all' && o.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        o.acronym.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.hqCity.toLowerCase().includes(q) ||
        Object.values(o.descriptions).some((d) => d && d.toLowerCase().includes(q))
      );
    });
  }, [search, kindFilter]);

  const operators = useMemo(() => {
    const map = new Map<string, { name: string; telescopes: Telescope[] }>();
    const addOrg = (orgName: string | undefined, t: Telescope) => {
      if (!orgName || orgName.trim().length < 2) return;
      const key = orgName.trim();
      if (!map.has(key)) map.set(key, { name: key, telescopes: [] });
      const entry = map.get(key)!;
      if (!entry.telescopes.some((x) => x.id === t.id)) entry.telescopes.push(t);
    };
    for (const t of telescopes) {
      addOrg(t.parentOrg, t);
      if (t.operator && t.operator !== t.parentOrg) addOrg(t.operator, t);
    }
    const q = search.trim().toLowerCase();
    const UNI_RE = /universit|üniversit|college|institute of technology|caltech|\bmit\b|harvard|boğaziçi|atatürk|ankara|istanbul|ege|çomü|erciyes|oxford|cambridge|tokyo|kyoto/i;
    let list = Array.from(map.values()).sort((a, b) => b.telescopes.length - a.telescopes.length);
    if (uniOnly) list = list.filter((i) => UNI_RE.test(i.name));
    if (!q) return list.slice(0, 80);
    return list
      .filter((i) => i.name.toLowerCase().includes(q) || i.telescopes.some((t) => t.name.toLowerCase().includes(q)))
      .slice(0, 80);
  }, [telescopes, search, uniOnly]);

  return (
    <div className="space-y-6">
      <div className="border border-[#d4cfc4] bg-white p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif-editorial text-lg font-semibold text-[#141619]">
            {ui.orgsTitle} <span className="font-mono text-xs font-normal text-[#525866]">({filteredOrgs.length})</span>
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8b919e]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full h-8 border border-[#d4cfc4] bg-[#f6f4ee] ps-8 pe-7 text-xs text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={ui.resetFilters}
                className="absolute end-2 top-1/2 -translate-y-1/2 text-[#8b919e] hover:text-[#141619] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setKindFilter('all')}
              className={`h-8 px-2.5 text-xs border cursor-pointer ${
                kindFilter === 'all'
                  ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                  : 'border-[#d4cfc4] bg-[#f6f4ee] text-[#525866] hover:border-[#141619]'
              }`}
            >
              {ui.all}
            </button>
            {ALL_ORG_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`h-8 px-2.5 text-xs border cursor-pointer ${
                  kindFilter === k
                    ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                    : 'border-[#d4cfc4] bg-[#f6f4ee] text-[#525866] hover:border-[#141619]'
                }`}
              >
                {getLocalizedOrgKind(k, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border border-[#d4cfc4] bg-white divide-y divide-[#e5e1d8]">
        {filteredOrgs.map((org) => {
          const hqCountryObj = countryMap.get(org.hqCountryCode);
          const hqCountryName = hqCountryObj
            ? getLocalizedCountryName(org.hqCountryCode, lang, hqCountryObj.nameTr, hqCountryObj.nameEn)
            : org.hqCountryCode;

          const pyCode = ARCHIVE_PYTHON_SNIPPETS[org.id];
          const isPyOpen = openSnippetId === org.id;

          return (
            <div key={org.id} className="p-3.5 sm:p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                <div className="md:col-span-3">
                  <div className="font-mono text-sm font-semibold text-[#b43e1b]">{org.acronym}</div>
                  <div className="text-xs font-semibold text-[#141619] mt-0.5">{org.name}</div>
                  <div className="font-mono text-[11px] text-[#525866] mt-0.5">
                    {org.founded ? `${org.founded} · ` : ''}
                    {hqCountryName}
                  </div>
                </div>

                <div className="md:col-span-6 space-y-1.5">
                  <p className="text-xs text-[#262a33] leading-relaxed line-clamp-2">{formatOrgDescription(org, lang, hqCountryName)}</p>
                  {org.subLinks && org.subLinks.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {org.subLinks.map((lnk) => (
                        <a
                          key={lnk.label}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1d4ed8] hover:underline"
                        >
                          ↳ {lnk.label} <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="md:col-span-3 flex flex-col md:items-end justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {pyCode && (
                      <button
                        type="button"
                        onClick={() => setOpenSnippetId(isPyOpen ? null : org.id)}
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] transition cursor-pointer ${
                          isPyOpen
                            ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                            : 'border-[#d4cfc4] bg-white text-[#141619] hover:border-[#141619]'
                        }`}
                      >
                        <Terminal className="h-2.5 w-2.5 text-[#b43e1b]" />
                        Python
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setKindFilter(kindFilter === org.kind ? 'all' : org.kind)}
                      className="border border-[#d4cfc4] bg-[#f6f4ee] hover:border-[#141619] px-2 py-0.5 text-[10px] font-mono text-[#525866] transition cursor-pointer"
                    >
                      {getLocalizedOrgKind(org.kind, lang)}
                    </button>
                  </div>
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#141619] hover:text-[#b43e1b] underline underline-offset-2"
                  >
                    {ui.officialSite} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              {pyCode && isPyOpen && (
                <PythonSnippetBox
                  title={`${org.acronym} — Python / Astroquery`}
                  copyLabel={getExtraUi(lang).copy}
                  copiedLabel={getExtraUi(lang).copied}
                  code={pyCode}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-2 border-b border-[#141619] pb-2">
          <Calendar className="h-4 w-4 text-[#b43e1b]" />
          <h3 className="font-serif-editorial text-lg font-semibold text-[#141619]">
            {getExtraUi(lang).proposalTitle}
          </h3>
        </div>
        <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
          <table className="w-full text-start text-xs">
            <thead className="border-b border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase text-[#525866]">
              <tr>
                <th className="px-4 py-2">{ui.tabCatalog}</th>
                <th className="px-3 py-2">{ui.tabSpectrum}</th>
                <th className="px-3 py-2">{getExtraUi(lang).cycleCol}</th>
                <th className="px-3 py-2">{getExtraUi(lang).monthsCol}</th>
                <th className="px-3 py-2 text-end">{ui.website}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e1d8]">
              {PROPOSAL_CYCLES.map((p) => (
                <tr key={p.id} className="hover:bg-[#f6f4ee]">
                  <td className="px-4 py-2 font-medium text-[#141619]">{p.facility}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#525866]">{p.band}</td>
                  <td className="px-3 py-2 text-[#262a33]">{isTurkicLang(lang) ? p.cadenceTr : p.cadenceEn}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-[#b43e1b]">{p.typicalMonths}</td>
                  <td className="px-3 py-2 text-end">
                    <a
                      href={p.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#141619] hover:text-[#b43e1b] underline"
                    >
                      Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141619] pb-2">
          <h3 className="font-serif-editorial text-lg font-semibold text-[#141619]">
            {ui.operatorsTitle}
          </h3>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#141619] cursor-pointer select-none border border-[#d4cfc4] bg-white px-2.5 py-1">
            <input
              type="checkbox"
              checked={uniOnly}
              onChange={(e) => setUniOnly(e.target.checked)}
              className="accent-[#b43e1b] h-3.5 w-3.5"
            />
            {ui.universitiesOnly}
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {operators.map((inst) => (
            <div key={inst.name} className="border border-[#d4cfc4] bg-white p-3.5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-xs font-semibold text-[#141619]">{inst.name}</div>
                <span className="font-mono text-xs text-[#b43e1b]">{inst.telescopes.length}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {inst.telescopes.slice(0, 5).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onSelectTelescope(t)}
                    className="border border-[#e5e1d8] bg-[#f6f4ee] hover:border-[#141619] px-2 py-0.5 text-[11px] text-[#262a33] truncate max-w-full cursor-pointer"
                  >
                    {t.shortName || t.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
