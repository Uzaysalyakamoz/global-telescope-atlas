import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import type { SpectrumBand, Telescope } from '../types/telescope';
import { SPECTRUM_INFO, getUi, type LangCode } from '../lib/i18n';
import { getLocalizedAtmosphere, getLocalizedBand } from '../lib/localizeData';

interface Props {
  telescopes: Telescope[];
  lang: LangCode;
  onSelectBand: (band: SpectrumBand) => void;
}

export function SpectrumView({ telescopes, lang, onSelectBand }: Props) {
  const ui = getUi(lang);

  const counts = useMemo(() => {
    const map = new Map<SpectrumBand, { total: number; ground: number; space: number }>();
    for (const s of SPECTRUM_INFO) map.set(s.band, { total: 0, ground: 0, space: 0 });
    for (const t of telescopes) {
      for (const b of t.spectrumBands) {
        const c = map.get(b);
        if (c) {
          c.total++;
          if (t.domain === 'space') c.space++;
          else c.ground++;
        }
      }
    }
    return map;
  }, [telescopes]);

  return (
    <div className="space-y-6">
      <div className="border-y border-[#141619] py-4 space-y-3">
        <div>
          <h2 className="font-serif-editorial text-xl font-semibold text-[#141619]">{ui.spectrumTitle}</h2>
          <p className="text-xs text-[#525866] mt-0.5">{ui.spectrumSubtitle}</p>
        </div>
        <div className="grid grid-cols-13 h-6 border border-[#141619]">
          {SPECTRUM_INFO.map((s) => (
            <button
              key={s.band}
              onClick={() => onSelectBand(s.band)}
              title={`${getLocalizedBand(s.band, lang)} (${s.frequency})`}
              aria-label={`${getLocalizedBand(s.band, lang)} (${s.frequency})`}
              style={{ backgroundColor: s.swatch }}
              className="hover:opacity-80 transition cursor-pointer"
            />
          ))}
        </div>
      </div>

      <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
        <table className="w-full text-start text-xs">
          <thead className="border-b border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase tracking-wider text-[#525866]">
            <tr>
              <th className="px-4 py-2.5">{ui.tabSpectrum}</th>
              <th className="px-3 py-2.5">{ui.frequency}</th>
              <th className="px-3 py-2.5">{ui.wavelength}</th>
              <th className="px-3 py-2.5 text-end">{ui.ground}</th>
              <th className="px-3 py-2.5 text-end">{ui.space}</th>
              <th className="px-3 py-2.5 text-end">{ui.statTotal}</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e1d8]">
            {SPECTRUM_INFO.map((s) => {
              const st = counts.get(s.band) || { total: 0, ground: 0, space: 0 };
              return (
                <tr
                  key={s.band}
                  onClick={() => onSelectBand(s.band)}
                  className="hover:bg-[#f6f4ee] transition cursor-pointer"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 font-semibold text-[#141619]">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.swatch }} />
                      {getLocalizedBand(s.band, lang)}
                    </div>
                    <div className="text-[11px] text-[#525866] mt-0.5 ps-4">
                      {getLocalizedAtmosphere(s.band, lang, s.atmosphereTr, s.atmosphereEn)}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[#b43e1b] whitespace-nowrap">{s.frequency}</td>
                  <td className="px-3 py-3 font-mono text-[#525866] whitespace-nowrap">{s.wavelength}</td>
                  <td className="px-3 py-3 text-end font-mono text-[#525866]">{st.ground.toLocaleString(lang)}</td>
                  <td className="px-3 py-3 text-end font-mono text-[#525866]">{st.space.toLocaleString(lang)}</td>
                  <td className="px-3 py-3 text-end font-mono font-semibold text-[#141619]">
                    {st.total.toLocaleString(lang)}
                  </td>
                  <td className="px-3 py-3 text-end">
                    <ArrowRight className="inline h-3.5 w-3.5 text-[#8b919e] rtl:rotate-180" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
