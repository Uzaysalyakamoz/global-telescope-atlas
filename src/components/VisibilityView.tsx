import { useEffect, useMemo, useState } from 'react';
import { Compass, Sun, Moon, Clock, AlertCircle, CheckCircle2, Terminal, Search, Share2, Check, Cloud } from 'lucide-react';
import type { CountryRecord, Telescope } from '../types/telescope';
import {
  PRESET_TARGETS,
  airmassFromAltitude,
  computeAnnualVisibility,
  computeVisibility,
  dateToJulianDate,
  equatorialToHorizontal,
  formatDecDMS,
  formatHours,
  formatLst,
  formatRaHMS,
  formatUtcTime,
  parseDec,
  parseRA,
  precessJ2000ToJNow,
  resolveObjectName,
  type ObservingPhase,
} from '../lib/astronomy';
import { getUi, isTurkicLang, type LangCode } from '../lib/i18n';
import { getLocalizedCountryName } from '../lib/localizeData';
import { buildVisibilityPythonSnippet } from '../lib/pythonSnippets';
import { fetchSiteWeather, type SiteWeather } from '../lib/weather';
import { PythonSnippetBox } from './PythonSnippetBox';

const CYRILLIC_TURKIC = new Set<LangCode>(['kk', 'ky', 'tt', 'ba', 'cv', 'sah']);

const PHASE_LABELS: Record<string, Record<ObservingPhase, string>> = {
  tr: {
    all_night: 'Gece Boyu Gözlenebilir',
    evening: 'Akşam / Gece Başında',
    midnight: 'Gece Yarısı Civarı',
    pre_dawn: 'Sabaha Karşı / Şafak Öncesi',
    brief: 'Kısa Pencere (<1s)',
    below_min_alt: 'Min. Yükseklik Altında (Ufka Yakın)',
    white_night: 'Beyaz Gece (Karanlık Yok)',
    daytime_only: 'Gündüz / Yalnızca Radyo',
    never_rises: 'Ufuktan Doğmaz',
  },
  en: {
    all_night: 'All Night',
    evening: 'Evening / Early Night',
    midnight: 'Around Midnight',
    pre_dawn: 'Pre-Dawn / Late Night',
    brief: 'Brief Window (<1h)',
    below_min_alt: 'Below Min. Altitude (Low Horizon)',
    white_night: 'White Night (No Astro Dark)',
    daytime_only: 'Daytime / Radio Only',
    never_rises: 'Never Rises',
  },
  es: {
    all_night: 'Toda la Noche',
    evening: 'Atardecer / Inicio de Noche',
    midnight: 'Cerca de Medianoche',
    pre_dawn: 'Madrugada / Antes del Alba',
    brief: 'Ventana Breve (<1h)',
    below_min_alt: 'Bajo Altitud Mínima',
    white_night: 'Noche Blanca (Sin Oscuridad)',
    daytime_only: 'Diurno / Solo Radio',
    never_rises: 'No Sale sobre el Horizonte',
  },
  zh: {
    all_night: '整夜可见',
    evening: '傍晚 / 前半夜',
    midnight: '午夜前后',
    pre_dawn: '黎明前 / 后半夜',
    brief: '短暂窗口 (<1小时)',
    below_min_alt: '低于最小高度角',
    white_night: '白夜（无天文暗夜）',
    daytime_only: '白天 / 仅射电可见',
    never_rises: '永不升起',
  },
  ru: {
    all_night: 'Всю ночь',
    evening: 'Вечером / Начало ночи',
    midnight: 'Около полуночи',
    pre_dawn: 'Под утро / Перед рассветом',
    brief: 'Короткое окно (<1ч)',
    below_min_alt: 'Ниже мин. высоты',
    white_night: 'Белые ночи (нет темноты)',
    daytime_only: 'Днём / Только радио',
    never_rises: 'Не восходит',
  },
  ar: {
    all_night: 'طوال الليل',
    evening: 'المساء / أول الليل',
    midnight: 'منتصف الليل',
    pre_dawn: 'قبل الفجر / آخر الليل',
    brief: 'نافذة قصيرة (<1 س)',
    below_min_alt: 'دون أدنى ارتفاع',
    white_night: 'ليلة بيضاء (دون ظلام فلكي)',
    daytime_only: 'نهاراً / راديوي فقط',
    never_rises: 'لا يشرق فوق الأفق',
  },
  de: {
    all_night: 'Ganze Nacht',
    evening: 'Abends / Frühe Nacht',
    midnight: 'Um Mitternacht',
    pre_dawn: 'Vor Morgengrauen',
    brief: 'Kurzes Fenster (<1h)',
    below_min_alt: 'Unter Mindesthöhe',
    white_night: 'Weiße Nacht (Keine Dunkelheit)',
    daytime_only: 'Tagsüber / Nur Radio',
    never_rises: 'Geht nicht auf',
  },
  fr: {
    all_night: 'Toute la nuit',
    evening: 'Soirée / Début de nuit',
    midnight: 'Vers minuit',
    pre_dawn: 'Avant l’aube / Fin de nuit',
    brief: 'Fenêtre brève (<1h)',
    below_min_alt: 'Sous l’altitude minimale',
    white_night: 'Nuit blanche (Sans obscurité)',
    daytime_only: 'De jour / Radio uniquement',
    never_rises: 'Ne se lève jamais',
  },
  it: {
    all_night: 'Tutta la notte',
    evening: 'Sera / Inizio notte',
    midnight: 'Intorno a mezzanotte',
    pre_dawn: 'Prima dell’alba',
    brief: 'Finestra breve (<1h)',
    below_min_alt: 'Sotto altitudine minima',
    white_night: 'Notte bianca (Senza buio)',
    daytime_only: 'Diurno / Solo Radio',
    never_rises: 'Non sorge mai',
  },
  ja: {
    all_night: '一晩中観測可能',
    evening: '夕方 / 宵の口',
    midnight: '真夜中前後',
    pre_dawn: '明け方 / 未明',
    brief: '短時間 (<1時間)',
    below_min_alt: '最小高度未満',
    white_night: '白夜（天文薄明なし）',
    daytime_only: '昼間 / 電波のみ',
    never_rises: '地平線下に沈んだまま',
  },
  ko: {
    all_night: '밤새 관측 가능',
    evening: '초저녁 / 밤 초반',
    midnight: '자정 무렵',
    pre_dawn: '새벽 / 동트기 전',
    brief: '짧은 창 (<1시간)',
    below_min_alt: '최소 고도 미만',
    white_night: '백야 (천문 박명 없음)',
    daytime_only: '주간 / 전파 전용',
    never_rises: '지평선 위로 뜨지 않음',
  },
  az: {
    all_night: 'Bütün Gecə Müşahidə',
    evening: 'Axşam / Gecə Başında',
    midnight: 'Gecə Yarısı Ətrafında',
    pre_dawn: 'Sübhə Yaxın / Şəfəqdən Əvvəl',
    brief: 'Qısa Pəncərə (<1s)',
    below_min_alt: 'Min. Hündürlükdən Aşağı',
    white_night: 'Ağ Gecə (Qaranlıq Yoxdur)',
    daytime_only: 'Gündüz / Yalnız Radio',
    never_rises: 'Üfüqdən Çıxmır',
  },
  kk: {
    all_night: 'Түні бойы көрінеді',
    evening: 'Кешке / Түн басында',
    midnight: 'Түн ортасында',
    pre_dawn: 'Таң алдында',
    brief: 'Қысқа терезе (<1с)',
    below_min_alt: 'Мин. биіктіктен төмен',
    white_night: 'Ақ түн (қараңғылық жоқ)',
    daytime_only: 'Күндіз / Тек радио',
    never_rises: 'Көкжиектен шықпайды',
  },
  ug: {
    all_night: 'پۈتۈن كېچە كۆرۈنىدۇ',
    evening: 'كەچتە / كېچە بېشىدا',
    midnight: 'يېرىم كېچە ئەتراپىدا',
    pre_dawn: 'تاڭ ئېتىشتىن بۇرۇن',
    brief: 'قىسقا ۋاقىت (<1 سائەت)',
    below_min_alt: 'ئەڭ تۆۋەن ئېگىزلىكتىن تۆۋەن',
    white_night: 'ئاق كېچە (قاراڭغۇلۇق يوق)',
    daytime_only: 'كۈندۈز / پەقەت رادىئو',
    never_rises: 'ئۇپۇقتىن كۆتۈرۈلمەيدۇ',
  },
};

function getPhaseLabel(phase: ObservingPhase, lang: LangCode): string {
  if (PHASE_LABELS[lang]?.[phase]) return PHASE_LABELS[lang][phase];
  if (CYRILLIC_TURKIC.has(lang)) return PHASE_LABELS.ru[phase];
  return isTurkicLang(lang) ? PHASE_LABELS.tr[phase] : PHASE_LABELS.en[phase];
}

interface Props {
  telescopes: Telescope[];
  countryMap: Map<string, CountryRecord>;
  lang: LangCode;
  initialObservatoryId?: string | null;
  onSelectTelescope: (t: Telescope) => void;
}

const CHART_W = 860;
const CHART_H = 345;
const PAD_L = 52;
const PAD_R = 56;
const PAD_T = 24;
const PAD_B = 42;
const PLOT_W = CHART_W - PAD_L - PAD_R;
const PLOT_H = CHART_H - PAD_T - PAD_B;

const NIGHT_RANKABLE_CATEGORIES = new Set(['optical', 'infrared', 'radio', 'gamma', 'multi_wavelength']);

export function VisibilityView({
  telescopes,
  countryMap,
  lang,
  initialObservatoryId,
  onSelectTelescope,
}: Props) {
  const ui = getUi(lang);

  const groundObservatories = useMemo(
    () => telescopes.filter((t) => t.domain === 'ground' && t.location.lat != null && t.location.lon != null),
    [telescopes]
  );

  const [selectedObsId, setSelectedObsId] = useState<string>(() => {
    if (initialObservatoryId) return initialObservatoryId;
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('obs')) return p.get('obs')!;
      if (p.get('lat') && p.get('lon')) return 'custom';
    }
    return 'dag-turkey';
  });
  const [obsSearch, setObsSearch] = useState('');
  const [customLat, setCustomLat] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const pLat = new URLSearchParams(window.location.search).get('lat');
      if (pLat && Number.isFinite(Number(pLat))) return pLat;
    }
    return '39.7806';
  });
  const [customLon, setCustomLon] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const pLon = new URLSearchParams(window.location.search).get('lon');
      if (pLon && Number.isFinite(Number(pLon))) return pLon;
    }
    return '41.2269';
  });

  // Sync when initialObservatoryId changes from TelescopeDetailModal
  useEffect(() => {
    if (!initialObservatoryId) return;
    const found = groundObservatories.find((t) => t.id === initialObservatoryId);
    if (found) {
      setSelectedObsId(found.id);
      setCustomLat(found.location.lat!.toFixed(4));
      setCustomLon(found.location.lon!.toFixed(4));
    }
  }, [initialObservatoryId, groundObservatories]);

  const [presetId, setPresetId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('ra')) return p.get('target') ? 'resolved' : 'custom';
    }
    return PRESET_TARGETS[0].id;
  });
  const [targetName, setTargetName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const t = new URLSearchParams(window.location.search).get('target');
      if (t) return t;
    }
    return PRESET_TARGETS[0].name;
  });
  const [raInput, setRaInput] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const r = new URLSearchParams(window.location.search).get('ra');
      if (r) return r;
    }
    return PRESET_TARGETS[0].raStr;
  });
  const [decInput, setDecInput] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const d = new URLSearchParams(window.location.search).get('dec');
      if (d) return d;
    }
    return PRESET_TARGETS[0].decStr;
  });
  const [dateStr, setDateStr] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const dt = new URLSearchParams(window.location.search).get('date');
      if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt)) return dt;
    }
    return new Date().toISOString().slice(0, 10);
  });
  const [minAlt, setMinAlt] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const ma = Number(new URLSearchParams(window.location.search).get('minAlt'));
      if (Number.isFinite(ma) && ma >= 10 && ma <= 60) return ma;
    }
    return 30;
  });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showPython, setShowPython] = useState(false);
  const [compareObsId, setCompareObsId] = useState<string>('');
  const [resolveQuery, setResolveQuery] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolveMsg, setResolveMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [weather, setWeather] = useState<SiteWeather | null>(null);

  const activeObs = useMemo(
    () => (selectedObsId === 'custom' ? null : groundObservatories.find((t) => t.id === selectedObsId) || null),
    [groundObservatories, selectedObsId]
  );

  const lat = activeObs ? activeObs.location.lat! : Number.parseFloat(customLat);
  const lon = activeObs ? activeObs.location.lon! : Number.parseFloat(customLon);
  const raDeg = parseRA(raInput);
  const decDeg = parseDec(decInput);

  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  const validInputs =
    validDate &&
    raDeg !== null &&
    decDeg !== null &&
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180;
  const displayTargetName = presetId === 'custom' ? ui.visCustom : targetName;

  const report = useMemo(() => {
    if (!validInputs) return null;
    return computeVisibility(raDeg!, decDeg!, lat, lon, dateStr, minAlt);
  }, [validInputs, raDeg, decDeg, lat, lon, dateStr, minAlt]);

  // 12-month seasonal visibility for the selected year (memoized on year only)
  const obsYear = Number(dateStr.slice(0, 4)) || new Date().getUTCFullYear();
  const annualVisibility = useMemo(() => {
    if (!validInputs) return [];
    return computeAnnualVisibility(raDeg!, decDeg!, lat, lon, obsYear, minAlt);
  }, [validInputs, raDeg, decDeg, lat, lon, obsYear, minAlt]);

  // Optional 2nd observatory comparison curve evaluated at the EXACT same UTC timestamps as primary report!
  const compareObs = useMemo(
    () => (compareObsId ? groundObservatories.find((t) => t.id === compareObsId) || null : null),
    [groundObservatories, compareObsId]
  );

  const compareAlts = useMemo(() => {
    if (!report || !compareObs || raDeg === null || decDeg === null) return null;
    const midJd = dateToJulianDate(report.samples[Math.floor(report.samples.length / 2)].date);
    const targetNow = precessJ2000ToJNow(raDeg, decDeg, midJd);
    return report.samples.map((s) =>
      equatorialToHorizontal(
        targetNow.raDeg,
        targetNow.decDeg,
        compareObs.location.lat!,
        compareObs.location.lon!,
        dateToJulianDate(s.date),
        true
      ).altDeg
    );
  }, [report, compareObs, raDeg, decDeg]);

  // Fetch live site weather (Open-Meteo, zero API key)
  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const ac = new AbortController();
    fetchSiteWeather(lat, lon, ac.signal).then((w) => {
      if (!ac.signal.aborted) setWeather(w);
    });
    return () => ac.abort();
  }, [lat, lon]);

  // Clear comparison if primary matches comparison
  useEffect(() => {
    if (compareObsId && compareObsId === selectedObsId) setCompareObsId('');
  }, [selectedObsId, compareObsId]);

  const handleResolveObject = async () => {
    if (!resolveQuery.trim()) return;
    setResolving(true);
    setResolveMsg(null);
    const res = await resolveObjectName(resolveQuery);
    setResolving(false);
    if (!res) {
      setResolveMsg(isTurkicLang(lang) ? 'Gökcismi bulunamadı.' : 'Object not found.');
      return;
    }
    setPresetId('resolved');
    setTargetName(res.name);
    setRaInput(formatRaHMS(res.raDeg));
    setDecInput(formatDecDMS(res.decDeg));
    setResolveMsg(res.source === 'sesame' ? 'CDS Sesame ✓' : '✓');
  };

  const handleCopyShareLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', 'visibility');
      url.searchParams.set('lang', lang);
      if (selectedObsId && selectedObsId !== 'custom') {
        url.searchParams.set('obs', selectedObsId);
        url.searchParams.delete('lat');
        url.searchParams.delete('lon');
      } else {
        url.searchParams.delete('obs');
        url.searchParams.set('lat', String(lat.toFixed(4)));
        url.searchParams.set('lon', String(lon.toFixed(4)));
      }
      url.searchParams.set('ra', raInput.trim());
      url.searchParams.set('dec', decInput.trim());
      url.searchParams.set('date', dateStr);
      url.searchParams.set('minAlt', String(minAlt));
      url.searchParams.set('target', displayTargetName);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Rank curated optical/IR/radio/gamma observatories (excludes IceCube, KM3NeT, LIGO, Solar)
  const bestObservatories = useMemo(() => {
    if (raDeg === null || decDeg === null) return [];
    const candidates = groundObservatories.filter(
      (t) => t.source === 'curated' && NIGHT_RANKABLE_CATEGORIES.has(t.category)
    );
    return candidates
      .map((obs) => ({
        obs,
        rep: computeVisibility(raDeg, decDeg, obs.location.lat!, obs.location.lon!, dateStr, minAlt),
      }))
      .sort((a, b) => b.rep.darkHoursAboveMinAlt - a.rep.darkHoursAboveMinAlt || b.rep.maxAltDeg - a.rep.maxAltDeg)
      .slice(0, 12);
  }, [groundObservatories, raDeg, decDeg, dateStr, minAlt]);

  const filteredObsOptions = useMemo(() => {
    const q = obsSearch.trim().toLowerCase();
    const list = q
      ? groundObservatories.filter(
          (t) => t.name.toLowerCase().includes(q) || (t.location.siteName && t.location.siteName.toLowerCase().includes(q))
        )
      : groundObservatories;
    const sliced = list.slice(0, 120);
    if (activeObs && !sliced.some((x) => x.id === activeObs.id)) {
      return [activeObs, ...sliced];
    }
    return sliced;
  }, [groundObservatories, obsSearch, activeObs]);

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    const p = PRESET_TARGETS.find((x) => x.id === id);
    if (!p) return;
    setTargetName(p.name);
    setRaInput(p.raStr);
    setDecInput(p.decStr);
  };

  const xForIdx = (idx: number, total: number) => PAD_L + (idx / Math.max(1, total - 1)) * PLOT_W;
  const yForAlt = (alt: number) => PAD_T + ((90 - Math.max(0, Math.min(90, alt))) / 90) * PLOT_H;

  const buildCurve = (accessor: (s: NonNullable<typeof report>['samples'][number]) => number) => {
    if (!report) return '';
    const pts: string[] = [];
    let drawing = false;
    report.samples.forEach((s, i) => {
      const val = accessor(s);
      if (val >= 0) {
        const x = xForIdx(i, report.samples.length).toFixed(1);
        const y = yForAlt(val).toFixed(1);
        pts.push(`${drawing ? 'L' : 'M'}${x},${y}`);
        drawing = true;
      } else {
        drawing = false;
      }
    });
    return pts.join(' ');
  };

  const targetPath = useMemo(() => buildCurve((s) => s.altDeg), [report]);
  const sunPath = useMemo(() => buildCurve((s) => s.sunAltDeg), [report]);
  const moonPath = useMemo(() => buildCurve((s) => s.moonAltDeg), [report]);
  const comparePath = useMemo(() => {
    if (!report || !compareAlts) return '';
    const pts: string[] = [];
    let drawing = false;
    compareAlts.forEach((val, i) => {
      if (val >= 0) {
        const x = xForIdx(i, compareAlts.length).toFixed(1);
        const y = yForAlt(val).toFixed(1);
        pts.push(`${drawing ? 'L' : 'M'}${x},${y}`);
        drawing = true;
      } else {
        drawing = false;
      }
    });
    return pts.join(' ');
  }, [report, compareAlts]);

  const hoveredSample = report && hoverIdx != null ? report.samples[hoverIdx] : null;
  // Guard Moon glare warning: only warn when Moon is illuminated (>= 15%) AND within 30°
  const moonCloseWarning = report ? report.moonIlluminationPct >= 15 && report.moonSeparationDeg < 30 : false;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#141619] py-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif-editorial text-xl font-semibold text-[#141619]">{ui.visibilityTitle}</h2>
          {weather && (
            <span className="inline-flex items-center gap-1.5 border border-[#d4cfc4] bg-white px-2 py-0.5 font-mono text-[10px] text-[#525866]">
              <Cloud className="h-3 w-3 text-[#1d4ed8]" />
              {weather.cloudCoverPct}% · {weather.temperatureC}°C · {weather.humidityPct}%
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 border border-[#d4cfc4] bg-white hover:border-[#141619] px-2.5 py-1 font-mono text-[11px] text-[#141619] transition cursor-pointer"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Share2 className="h-3.5 w-3.5" />}
            {copiedLink ? (isTurkicLang(lang) ? 'Bağlantı Kopyalandı' : 'Link Copied') : isTurkicLang(lang) ? 'Paylaş' : 'Share'}
          </button>
          <button
            type="button"
            onClick={() => setShowPython((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] transition cursor-pointer ${
              showPython
                ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                : 'border-[#d4cfc4] bg-white text-[#141619] hover:border-[#141619]'
            }`}
          >
            <Terminal className="h-3.5 w-3.5 text-[#b43e1b]" />
            Python (Astropy)
          </button>
        </div>
      </div>

      {showPython && validInputs && (
        <PythonSnippetBox
          title="Python (Astropy AltAz & Airmass)"
          copyLabel={isTurkicLang(lang) ? 'Kopyala' : 'Copy'}
          copiedLabel={isTurkicLang(lang) ? 'Kopyalandı' : 'Copied'}
          code={buildVisibilityPythonSnippet({
            targetName: displayTargetName,
            raDeg: raDeg!,
            decDeg: decDeg!,
            obsName: activeObs ? activeObs.name : `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
            lat,
            lon,
            elevationMeters: activeObs?.location.elevationMeters ?? 0,
            dateStr,
            minAlt,
          })}
        />
      )}

      {/* Input Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 border border-[#d4cfc4] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[#efece4] pb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#141619] font-semibold">
              1. J2000 (RA / Dec)
            </span>
            <select
              value={presetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              aria-label={ui.visTarget}
              className="border border-[#d4cfc4] bg-[#f6f4ee] px-2 py-1 text-xs text-[#141619] focus:border-[#141619] focus:outline-none cursor-pointer max-w-[240px]"
            >
              <option value="custom">— {ui.visCustom} —</option>
              {PRESET_TARGETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* SIMBAD / CDS Sesame Object Name Resolver */}
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8b919e]" />
              <input
                type="text"
                value={resolveQuery}
                onChange={(e) => setResolveQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleResolveObject();
                }}
                placeholder={isTurkicLang(lang) ? 'Gökcismi adı ara (SIMBAD / Sesame: NGC 1275, V404 Cyg...)' : 'Resolve object name (SIMBAD / Sesame: NGC 1275, V404 Cyg...)'}
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] ps-8 pe-2.5 py-1.5 text-xs text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={handleResolveObject}
              disabled={resolving}
              className="border border-[#141619] bg-[#141619] text-[#f6f4ee] hover:bg-[#b43e1b] hover:border-[#b43e1b] disabled:opacity-50 px-2.5 py-1.5 font-mono text-[11px] transition cursor-pointer"
            >
              {resolving ? '...' : isTurkicLang(lang) ? 'Bul' : 'Resolve'}
            </button>
          </div>
          {resolveMsg && <div className="font-mono text-[10px] text-[#525866]">{resolveMsg}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" dir="ltr">
            <div>
              <label htmlFor="ra-input" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                RA (HH MM SS / deg)
              </label>
              <input
                id="ra-input"
                type="text"
                value={raInput}
                onChange={(e) => {
                  setRaInput(e.target.value);
                  setPresetId('custom');
                  setTargetName(ui.visCustom);
                }}
                placeholder="05 35 17.3 / 83.82"
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 font-mono text-xs text-[#141619] focus:border-[#141619] focus:outline-none"
              />
              {raDeg !== null && <div className="font-mono text-[10px] text-[#525866] mt-0.5">{raDeg.toFixed(4)}°</div>}
            </div>

            <div>
              <label htmlFor="dec-input" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                Dec (±DD MM SS / deg)
              </label>
              <input
                id="dec-input"
                type="text"
                value={decInput}
                onChange={(e) => {
                  setDecInput(e.target.value);
                  setPresetId('custom');
                  setTargetName(ui.visCustom);
                }}
                placeholder="-05 23 28 / -5.39"
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 font-mono text-xs text-[#141619] focus:border-[#141619] focus:outline-none"
              />
              {decDeg !== null && (
                <div className="font-mono text-[10px] text-[#525866] mt-0.5">
                  {decDeg >= 0 ? '+' : ''}
                  {decDeg.toFixed(4)}°
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="obs-date" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                {ui.visObsNight}
              </label>
              <input
                id="obs-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 font-mono text-xs text-[#141619] focus:border-[#141619] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="min-alt" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                {ui.visMinAlt} ({minAlt}° · X ≤ {airmassFromAltitude(minAlt)?.toFixed(2)})
              </label>
              <input
                id="min-alt"
                type="range"
                min={10}
                max={60}
                step={5}
                value={minAlt}
                onChange={(e) => setMinAlt(Number(e.target.value))}
                className="w-full accent-[#b43e1b] mt-2"
              />
            </div>
          </div>
        </div>

        {/* Observatory Selector Panel */}
        <div className="lg:col-span-6 border border-[#d4cfc4] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#efece4] pb-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#141619] font-semibold">
              2. {ui.orbitOrLocation}
            </span>
            <button
              onClick={() => setSelectedObsId('custom')}
              className={`px-2 py-0.5 text-[11px] border cursor-pointer ${
                selectedObsId === 'custom'
                  ? 'border-[#141619] bg-[#141619] text-white'
                  : 'border-[#d4cfc4] bg-[#f6f4ee] text-[#525866]'
              }`}
            >
              {ui.visCustom}
            </button>
          </div>

          <input
            type="text"
            value={obsSearch}
            onChange={(e) => setObsSearch(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 text-xs text-[#141619] placeholder-[#8b919e] focus:border-[#141619] focus:outline-none"
          />

          <select
            value={selectedObsId}
            aria-label={ui.orbitOrLocation}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedObsId(id);
              const found = groundObservatories.find((x) => x.id === id);
              if (found && found.location.lat != null && found.location.lon != null) {
                setCustomLat(found.location.lat.toFixed(4));
                setCustomLon(found.location.lon.toFixed(4));
              }
            }}
            className="w-full border border-[#d4cfc4] bg-white px-2.5 py-1.5 text-xs text-[#141619] focus:border-[#141619] focus:outline-none"
          >
            <option value="custom">— {ui.visCustom} (Lat / Lon) —</option>
            {filteredObsOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} ({o.location.lat?.toFixed(2)}°, {o.location.lon?.toFixed(2)}°)
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2.5" dir="ltr">
            <div>
              <label htmlFor="lat-input" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                {ui.visLat}
              </label>
              <input
                id="lat-input"
                type="number"
                step="0.01"
                value={activeObs ? activeObs.location.lat!.toFixed(4) : customLat}
                onChange={(e) => {
                  setSelectedObsId('custom');
                  setCustomLat(e.target.value);
                }}
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 font-mono text-xs text-[#141619]"
              />
            </div>
            <div>
              <label htmlFor="lon-input" className="block font-mono text-[10px] uppercase text-[#525866] mb-1">
                {ui.visLon}
              </label>
              <input
                id="lon-input"
                type="number"
                step="0.01"
                value={activeObs ? activeObs.location.lon!.toFixed(4) : customLon}
                onChange={(e) => {
                  setSelectedObsId('custom');
                  setCustomLon(e.target.value);
                }}
                className="w-full border border-[#d4cfc4] bg-[#f6f4ee] px-2.5 py-1.5 font-mono text-xs text-[#141619]"
              />
            </div>
          </div>
        </div>
      </div>

      {!validInputs || !report ? (
        <div className="border border-[#b43e1b] bg-white p-4 flex items-center gap-2 text-xs text-[#b43e1b]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          RA (00..24h / 0..360°), Dec (-90..+90°), Lat (-90..+90°), Lon (-180..+180°).
        </div>
      ) : (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-[#d4cfc4] border border-[#141619]">
            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">{ui.visPhase}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#141619]">
                {report.neverRises ? (
                  <>
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#b43e1b]" />
                    <span className="text-[#b43e1b]">{getPhaseLabel(report.observingPhase, lang)}</span>
                  </>
                ) : report.darkHoursAboveMinAlt > 0 ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803d]" />
                    <span className="text-[#15803d]">{getPhaseLabel(report.observingPhase, lang)}</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 shrink-0 text-[#b4690e]" />
                    <span className="text-[#b4690e]">{getPhaseLabel(report.observingPhase, lang)}</span>
                  </>
                )}
              </div>
            </div>

            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">{ui.visMaxAlt}</div>
              <div className="mt-1 font-mono text-base font-semibold text-[#141619]">{report.maxAltDeg.toFixed(1)}°</div>
            </div>

            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">{ui.visMinAirmass}</div>
              <div className="mt-1 font-mono text-base font-semibold text-[#b43e1b]">
                {report.minAirmass ? report.minAirmass.toFixed(2) : '—'}
              </div>
            </div>

            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">{ui.visTransit}</div>
              <div className="mt-1 font-mono text-sm font-semibold text-[#141619]">{formatUtcTime(report.transitTime)}</div>
            </div>

            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">
                {ui.visDarkHours} (&gt;{minAlt}°)
              </div>
              <div className="mt-1 font-mono text-base font-semibold text-[#15803d]">
                {formatHours(report.darkHoursAboveMinAlt)}
              </div>
            </div>

            <div className="bg-white p-3.5">
              <div className="font-mono text-[10px] uppercase text-[#525866]">
                <Moon className="inline h-3 w-3 me-1" />
                {ui.visMoon} ({report.moonIlluminationPct}%)
              </div>
              <div
                className={`mt-1 font-mono text-sm font-semibold ${
                  moonCloseWarning ? 'text-[#b43e1b]' : 'text-[#141619]'
                }`}
              >
                {ui.visSep}: {report.moonSeparationDeg.toFixed(0)}° {moonCloseWarning ? '⚠' : ''}
              </div>
            </div>
          </div>

          {/* 24-Hour Altitude, Moon & Airmass SVG Plot (always LTR) */}
          <div className="border border-[#d4cfc4] bg-white p-4 space-y-3" dir="ltr">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efece4] pb-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141619]">
                <Compass className="h-4 w-4 text-[#b43e1b]" />
                <span>
                  {displayTargetName} — {activeObs ? activeObs.name : `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`} ({dateStr})
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-[#525866]">
                <select
                  value={compareObsId}
                  onChange={(e) => setCompareObsId(e.target.value)}
                  aria-label="Compare Observatory"
                  className="border border-[#d4cfc4] bg-[#f6f4ee] px-1.5 py-0.5 text-[10px] text-[#141619] max-w-[170px]"
                >
                  <option value="">{isTurkicLang(lang) ? '+ Karşılaştır...' : '+ Compare...'}</option>
                  {groundObservatories
                    .filter((o) => o.source === 'curated' && o.id !== selectedObsId)
                    .map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.shortName || o.name}
                      </option>
                    ))}
                </select>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-3.5 bg-[#e2dfd5] border border-[#c8c2b5]" />
                  {ui.visNight} (&lt;-18°)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-0.5 w-4 bg-[#b43e1b]" />
                  {ui.visTarget}
                </span>
                {compareObs && (
                  <span className="inline-flex items-center gap-1 text-[#0f766e]">
                    <span className="h-0.5 w-4 bg-[#0f766e]" />
                    {compareObs.shortName || compareObs.name}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <span className="h-0.5 w-4 bg-[#7c6f5b]" />
                  {ui.visMoon}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-0.5 w-4 bg-[#1d4ed8]" />
                  {ui.visSun}
                </span>
              </div>
            </div>

            <div className="relative overflow-x-auto">
              <svg
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                className="w-full h-auto select-none"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const svgX = ((e.clientX - rect.left) / rect.width) * CHART_W;
                  const ratio = (svgX - PAD_L) / PLOT_W;
                  if (ratio < 0 || ratio > 1) {
                    setHoverIdx(null);
                    return;
                  }
                  setHoverIdx(Math.round(ratio * (report.samples.length - 1)));
                }}
                onMouseLeave={() => setHoverIdx(null)}
              >
                {/* Night (-18°), Nautical (-12°), Civil (0°) Twilight Shading */}
                {report.samples.map((s, i) => {
                  if (i === report.samples.length - 1) return null;
                  if (!s.isDark && !s.isNautical && !s.isCivil) return null;
                  const x1 = xForIdx(i, report.samples.length);
                  const x2 = xForIdx(i + 1, report.samples.length);
                  const fill = s.isDark ? '#e2dfd5' : s.isNautical ? '#ece9e0' : '#f4f2ec';
                  return <rect key={i} x={x1} y={PAD_T} width={x2 - x1 + 0.5} height={PLOT_H} fill={fill} />;
                })}

                {/* Horizontal Grid Lines + Exact Kasten-Young Airmass Right Axis */}
                {[0, 15, 30, 45, 60, 75, 90].map((alt) => {
                  const y = yForAlt(alt);
                  const am = alt === 0 ? '∞' : airmassFromAltitude(alt)?.toFixed(2) || '1.00';
                  return (
                    <g key={alt}>
                      <line x1={PAD_L} y1={y} x2={CHART_W - PAD_R} y2={y} stroke="#d4cfc4" strokeWidth={0.7} />
                      <text x={PAD_L - 8} y={y + 3} textAnchor="end" className="fill-[#525866] font-mono text-[10px]">
                        {alt}°
                      </text>
                      <text x={CHART_W - PAD_R + 8} y={y + 3} textAnchor="start" className="fill-[#8b919e] font-mono text-[10px]">
                        {am}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical UTC Time Ticks */}
                {report.samples.map((s, i) => {
                  if (i % 12 !== 0) return null;
                  const x = xForIdx(i, report.samples.length);
                  const hh = String(s.date.getUTCHours()).padStart(2, '0');
                  const mm = String(s.date.getUTCMinutes()).padStart(2, '0');
                  return (
                    <g key={i}>
                      <line x1={x} y1={PAD_T} x2={x} y2={PAD_T + PLOT_H} stroke="#d4cfc4" strokeWidth={0.6} strokeDasharray="2 3" />
                      <text x={x} y={CHART_H - 16} textAnchor="middle" className="fill-[#525866] font-mono text-[10px]">
                        {hh}:{mm}
                      </text>
                    </g>
                  );
                })}

                {/* Min Altitude Line */}
                <line
                  x1={PAD_L}
                  y1={yForAlt(minAlt)}
                  x2={CHART_W - PAD_R}
                  y2={yForAlt(minAlt)}
                  stroke="#15803d"
                  strokeWidth={1.2}
                  strokeDasharray="5 4"
                />

                {sunPath && <path d={sunPath} fill="none" stroke="#1d4ed8" strokeWidth={1.2} strokeDasharray="4 3" opacity={0.55} />}
                {moonPath && <path d={moonPath} fill="none" stroke="#7c6f5b" strokeWidth={1.5} strokeDasharray="6 3" opacity={0.8} />}
                {comparePath && <path d={comparePath} fill="none" stroke="#0f766e" strokeWidth={2} strokeDasharray="5 3" />}
                {targetPath && <path d={targetPath} fill="none" stroke="#b43e1b" strokeWidth={2.5} />}

                <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} fill="none" stroke="#141619" strokeWidth={1} />

                <text x={CHART_W / 2} y={CHART_H - 2} textAnchor="middle" className="fill-[#525866] font-mono text-[10px]">
                  UTC
                </text>
                <text x={CHART_W - 4} y={PAD_T - 6} textAnchor="end" className="fill-[#8b919e] font-mono text-[10px]">
                  {ui.visAirmassAxis}
                </text>

                {hoveredSample && hoverIdx != null && (
                  <g>
                    <line
                      x1={xForIdx(hoverIdx, report.samples.length)}
                      y1={PAD_T}
                      x2={xForIdx(hoverIdx, report.samples.length)}
                      y2={PAD_T + PLOT_H}
                      stroke="#141619"
                      strokeWidth={1}
                    />
                    {hoveredSample.altDeg >= 0 && (
                      <circle
                        cx={xForIdx(hoverIdx, report.samples.length)}
                        cy={yForAlt(hoveredSample.altDeg)}
                        r={4}
                        fill="#b43e1b"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                )}
              </svg>
            </div>

            {/* Live Hover Readout with LST, Sun, Moon */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#efece4] pt-2 font-mono text-[11px] text-[#525866]">
              {hoveredSample ? (
                <div className="flex flex-wrap items-center gap-4 text-[#141619]">
                  <span>
                    <Clock className="inline h-3 w-3 mr-1 text-[#b43e1b]" />
                    <strong>{formatUtcTime(hoveredSample.date)}</strong>
                  </span>
                  <span>
                    LST: <strong>{formatLst(hoveredSample.lstHours)}</strong>
                  </span>
                  <span>
                    Alt: <strong>{hoveredSample.altDeg.toFixed(1)}°</strong>
                  </span>
                  <span>
                    Az: <strong>{hoveredSample.azDeg.toFixed(1)}°</strong>
                  </span>
                  <span>
                    X: <strong>{hoveredSample.airmass ? hoveredSample.airmass.toFixed(2) : '—'}</strong>
                  </span>
                  <span>
                    <Sun className="inline h-3 w-3 mr-1 text-[#1d4ed8]" />
                    {hoveredSample.sunAltDeg.toFixed(1)}°
                  </span>
                  <span>
                    <Moon className="inline h-3 w-3 mr-1 text-[#7c6f5b]" />
                    {hoveredSample.moonAltDeg.toFixed(1)}°
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  {report.astroDusk && report.astroDawn && (
                    <span>
                      {ui.visNight} (-18°): <strong>{formatUtcTime(report.astroDusk)}</strong> – <strong>{formatUtcTime(report.astroDawn)}</strong>
                    </span>
                  )}
                  {report.bestWindowStart && report.bestWindowEnd && (
                    <span className="text-[#15803d]">
                      {ui.visWindow} (&gt;{minAlt}°): <strong>{formatUtcTime(report.bestWindowStart)}</strong> –{' '}
                      <strong>{formatUtcTime(report.bestWindowEnd)}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 12-Month Seasonal Visibility Chart (click any month to jump to its 15th) */}
          {annualVisibility.length === 12 && (
            <div className="border border-[#d4cfc4] bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs border-b border-[#efece4] pb-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#141619]">
                  {isTurkicLang(lang)
                    ? `12 Aylık Sezonluk Görünürlük (${dateStr.slice(0, 4)} · >${minAlt}°)`
                    : `12-Month Seasonal Visibility (${dateStr.slice(0, 4)} · >${minAlt}°)`}
                </span>
                <span className="font-mono text-[10px] text-[#525866]">{ui.visDarkHours}</span>
              </div>
              <div className="grid grid-cols-12 gap-1.5 items-end h-24 pt-2">
                {annualVisibility.map((m) => {
                  const maxMonthly = Math.max(12, ...annualVisibility.map((x) => x.darkHoursAboveMinAlt));
                  const pct = Math.min(100, (m.darkHoursAboveMinAlt / maxMonthly) * 100);
                  const isCurrent = Number(dateStr.slice(5, 7)) === m.month;
                  const monthLabel = new Intl.DateTimeFormat(lang, { month: 'short' }).format(
                    new Date(Date.UTC(2026, m.month - 1, 15))
                  );
                  return (
                    <button
                      key={m.month}
                      type="button"
                      onClick={() => setDateStr(m.dateStr)}
                      title={`${m.dateStr}: ${formatHours(m.darkHoursAboveMinAlt)}`}
                      className="flex flex-col items-center justify-end h-full gap-1 group cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-[#525866]">
                        {m.darkHoursAboveMinAlt > 0 ? m.darkHoursAboveMinAlt.toFixed(1) : '0'}
                      </span>
                      <div className="w-full bg-[#efece4] h-14 flex items-end overflow-hidden">
                        <div
                          className={`w-full transition-all ${
                            isCurrent ? 'bg-[#b43e1b]' : 'bg-[#141619] group-hover:bg-[#b43e1b]'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={`font-mono text-[10px] ${
                          isCurrent ? 'font-bold text-[#b43e1b]' : 'text-[#525866]'
                        }`}
                      >
                        {monthLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Best Night Observatories Worldwide */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#141619] pb-1.5">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#141619]">{ui.visBestObsTitle}</h3>
              <span className="font-mono text-[11px] text-[#525866]">{ui.visDaytimeNote}</span>
            </div>
            <div className="overflow-x-auto border border-[#d4cfc4] bg-white">
              <table className="w-full text-start text-xs">
                <thead className="border-b border-[#141619] bg-[#f6f4ee] font-mono text-[10px] uppercase text-[#525866]">
                  <tr>
                    <th className="px-4 py-2">{ui.tabCatalog}</th>
                    <th className="px-3 py-2">{ui.tabCountries}</th>
                    <th className="px-3 py-2">{ui.visPhase}</th>
                    <th className="px-3 py-2 text-end">{ui.visMaxAlt}</th>
                    <th className="px-3 py-2 text-end">{ui.visMinAirmass}</th>
                    <th className="px-3 py-2 text-end">
                      {ui.visDarkHours} (&gt;{minAlt}°)
                    </th>
                    <th className="px-3 py-2 text-end">{ui.visTransit}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e1d8]">
                  {bestObservatories.map(({ obs, rep }) => {
                    const cCode = obs.countryCodes[0];
                    const cObj = cCode ? countryMap.get(cCode) : null;
                    return (
                      <tr
                        key={obs.id}
                        onClick={() => {
                          setSelectedObsId(obs.id);
                          if (obs.location.lat != null && obs.location.lon != null) {
                            setCustomLat(obs.location.lat.toFixed(4));
                            setCustomLon(obs.location.lon.toFixed(4));
                          }
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="hover:bg-[#f6f4ee] transition cursor-pointer"
                      >
                        <td className="px-4 py-2 font-medium text-[#141619]">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectTelescope(obs);
                            }}
                            className="hover:text-[#b43e1b] hover:underline text-start cursor-pointer"
                          >
                            {obs.name}
                          </button>
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-[#525866]">
                          {cObj ? getLocalizedCountryName(cCode, lang, cObj.nameTr, cObj.nameEn) : cCode || '—'}
                        </td>
                        <td className="px-3 py-2 text-[11px] text-[#525866]">
                          {getPhaseLabel(rep.observingPhase, lang)}
                        </td>
                        <td className="px-3 py-2 text-end font-mono font-semibold text-[#141619]">
                          {rep.maxAltDeg.toFixed(1)}°
                        </td>
                        <td className="px-3 py-2 text-end font-mono text-[#b43e1b]">
                          {rep.minAirmass ? rep.minAirmass.toFixed(2) : '—'}
                        </td>
                        <td className="px-3 py-2 text-end font-mono font-semibold text-[#15803d]">
                          {formatHours(rep.darkHoursAboveMinAlt)}
                        </td>
                        <td className="px-3 py-2 text-end font-mono text-[#525866]">
                          {formatUtcTime(rep.transitTime)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
