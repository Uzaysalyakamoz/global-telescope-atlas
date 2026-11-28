import { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import type { CountryRecord } from '../types/telescope';
import { getUi, type LangCode } from '../lib/i18n';
import { getLocalizedContinent, getLocalizedCountryName } from '../lib/localizeData';

interface Props {
  countries: CountryRecord[];
  lang: LangCode;
  onSelectCountry: (code: string) => void;
}

export function CountriesView({ countries, lang, onSelectCountry }: Props) {
  const ui = getUi(lang);

  const [search, setSearch] = useState('');
  const [continent, setContinent] = useState('all');
  const [onlyWithObs, setOnlyWithObs] = useState(false);

  const continents = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of countries) map.set(c.continentEn, getLocalizedContinent(c.continentEn, c.continentTr, lang));
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1], lang));
  }, [countries, lang]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return countries.filter((c) => {
      if (onlyWithObs && c.telescopeCount === 0) return false;
      if (continent !== 'all' && c.continentEn !== continent) return false;
      if (!q) return true;
      const locName = getLocalizedCountryName(c.code, lang, c.nameTr, c.nameEn).toLowerCase();
      return (
        locName.includes(q) ||
        c.nameTr.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.consortia.some((org) => org.toLowerCase().includes(q))
      );
    });
  }, [countries, search, continent, onlyWithObs, lang]);

  return (
    <div className="space-y-6">
      <div className="border-y border-[#141619] py-4 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-serif-editorial text-xl font-semibold text-[#141619]">
              {ui.countriesTitle} ({countries.length})
            </h2>
            <p className="text-xs text-[#525866] mt-0.5">{ui.countriesSubtitle}</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-[#141619] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyWithObs}
              onChange={(e) => setOnlyWithObs(e.target.checked)}
              className="accent-[#b43e1b] h-3.5 w-3.5"
            />
            {ui.onlyWithObs}
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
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
          <select
            value={continent}
            onChange={(e) => setContinent(e.target.value)}
            aria-label="Continent"
            className="border border-[#d4cfc4] bg-white px-3 py-2 text-xs text-[#141619] focus:border-[#141619] focus:outline-none"
          >
            <option value="all">{ui.all}</option>
            {continents.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Archival Reference Country Table */}
      <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase tracking-wider text-[#525866]">
            <tr>
              <th className="px-4 py-2.5">{ui.tabCountries}</th>
              <th className="px-3 py-2.5">ISO</th>
              <th className="px-3 py-2.5 text-end">{ui.statTotal}</th>
              <th className="px-3 py-2.5 text-end">{ui.ground}</th>
              <th className="px-3 py-2.5 text-end">{ui.space}</th>
              <th className="px-4 py-2.5">ESO / ESA / SKAO / IAU</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e1d8]">
            {filtered.map((c) => (
              <tr
                key={c.code}
                onClick={() => onSelectCountry(c.code)}
                className="hover:bg-[#f6f4ee] transition cursor-pointer"
              >
                <td className="px-4 py-2.5 font-medium text-[#141619]">
                  {getLocalizedCountryName(c.code, lang, c.nameTr, c.nameEn)}
                </td>
                <td className="px-3 py-2.5 font-mono text-[#525866]">{c.code}</td>
                <td className="px-3 py-2.5 text-end font-mono font-semibold text-[#141619]">
                  {c.telescopeCount > 0 ? (
                    <span className="text-[#b43e1b]">{c.telescopeCount}</span>
                  ) : (
                    <span className="text-[#9e9789]">0</span>
                  )}
                </td>
                <td className="px-3 py-2.5 text-end font-mono text-[#525866]">{c.groundCount}</td>
                <td className="px-3 py-2.5 text-end font-mono text-[#525866]">{c.spaceCount}</td>
                <td className="px-4 py-2.5 font-mono text-[11px] text-[#525866]">
                  {c.consortia.length > 0 ? c.consortia.join(' · ') : '—'}
                </td>
                <td className="px-3 py-2.5 text-end">
                  <ArrowRight className="inline h-3.5 w-3.5 text-[#8b919e] rtl:rotate-180" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
