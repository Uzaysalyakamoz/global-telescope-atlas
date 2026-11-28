import { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { CountryRecord, Telescope } from '../types/telescope';
import { ASTRONOMY_ORGANIZATIONS, type OrgKind } from '../data/organizations';
import { getUi, type LangCode } from '../lib/i18n';
import { formatOrgDescription, getLocalizedCountryName, getLocalizedOrgKind } from '../lib/localizeData';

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
    <div className="space-y-8">
      <div className="border-y border-[#141619] py-4 space-y-4">
        <div>
          <h2 className="font-serif-editorial text-xl font-semibold text-[#141619]">{ui.orgsTitle}</h2>
          <p className="text-xs text-[#525866] mt-0.5">{ui.orgsSubtitle}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8b919e]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="w-full border border-[#d4cfc4] bg-white ps-9 pe-4 py-2 text-sm text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setKindFilter('all')}
              className={`px-2.5 py-1.5 text-xs border cursor-pointer ${
                kindFilter === 'all'
                  ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                  : 'border-[#d4cfc4] bg-white text-[#525866]'
              }`}
            >
              {ui.all}
            </button>
            {ALL_ORG_KINDS.map((k) => (
              <button
                key={k}
                onClick={() => setKindFilter(k)}
                className={`px-2.5 py-1.5 text-xs border cursor-pointer ${
                  kindFilter === k
                    ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                    : 'border-[#d4cfc4] bg-white text-[#525866] hover:border-[#141619]'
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

          return (
            <div key={org.id} className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
              <div className="md:col-span-3">
                <div className="font-mono text-sm font-semibold text-[#b43e1b]">{org.acronym}</div>
                <div className="text-xs font-semibold text-[#141619] mt-0.5">{org.name}</div>
                <div className="font-mono text-[11px] text-[#525866] mt-1">
                  {org.founded ? `${org.founded} · ` : ''}
                  {org.hqCity}, {hqCountryName}
                </div>
              </div>

              <div className="md:col-span-6 space-y-2">
                <p className="text-xs text-[#262a33] leading-relaxed">{formatOrgDescription(org, lang, hqCountryName)}</p>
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
                <span className="border border-[#d4cfc4] bg-[#f6f4ee] px-2 py-0.5 text-[10px] font-mono text-[#525866]">
                  {getLocalizedOrgKind(org.kind, lang)}
                </span>
                <div className="flex items-center gap-1 font-mono text-[10px] text-[#525866]">
                  {org.countryCodes.slice(0, 5).map((code) => (
                    <span
                      key={code}
                      className="border border-[#e5e1d8] bg-[#f6f4ee] px-1 py-0.5"
                      title={countryMap.get(code) ? getLocalizedCountryName(code, lang, countryMap.get(code)!.nameTr, countryMap.get(code)!.nameEn) : code}
                    >
                      {code}
                    </span>
                  ))}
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
          );
        })}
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
