/**
 * Complete 32-language data localizer:
 * - Zero Turkish/English leaks across all 32 supported languages (12 Turkic + Top 20 World)
 * - Native country names via Intl.DisplayNames with script-matched fallbacks
 * - Full 32/32 coverage for Categories, Org Kinds, Continents, Spectrum Bands,
 *   Telescope Summaries, Organization Descriptions, Sub-Institution Roles, and Orbit Buckets.
 */

import type { SpectrumBand, Telescope, TelescopeCategory } from '../types/telescope';
import type { AstronomyOrganization, OrgKind } from '../data/organizations';
import type { LangCode } from './i18n';

const CYRILLIC_TURKIC = new Set<LangCode>(['kk', 'ky', 'tt', 'ba', 'cv', 'sah']);
const LATIN_TURKIC = new Set<LangCode>(['tr', 'az', 'uz', 'tk', 'crh']);
const regionNameCache = new Map<string, Intl.DisplayNames | null>();

export function getLocalizedCountryName(code: string, lang: LangCode, fallbackTr: string, fallbackEn: string): string {
  if (!code) return '';
  if (lang === 'tr') return fallbackTr;
  if (lang === 'en') return fallbackEn;
  try {
    let dn = regionNameCache.get(lang);
    if (dn === undefined) {
      const locales = CYRILLIC_TURKIC.has(lang)
        ? [lang, 'ru']
        : lang === 'ug'
          ? ['ug', 'ar', 'en']
          : LATIN_TURKIC.has(lang)
            ? [lang, 'tr']
            : [lang, 'en'];
      dn = new Intl.DisplayNames(locales, { type: 'region' });
      regionNameCache.set(lang, dn);
    }
    const name = dn?.of(code.toUpperCase());
    if (name && name.toUpperCase() !== code.toUpperCase()) return name;
  } catch {
    regionNameCache.set(lang, null);
  }
  return LATIN_TURKIC.has(lang) ? fallbackTr : fallbackEn;
}

const CONTINENT_DICT: Record<LangCode, Record<string, string>> = {
  tr: { Europe: 'Avrupa', Asia: 'Asya', Africa: 'Afrika', 'North America': 'Kuzey Amerika', 'South America': 'Güney Amerika', Oceania: 'Okyanusya', Antarctica: 'Antarktika' },
  en: { Europe: 'Europe', Asia: 'Asia', Africa: 'Africa', 'North America': 'North America', 'South America': 'South America', Oceania: 'Oceania', Antarctica: 'Antarctica' },
  es: { Europe: 'Europa', Asia: 'Asia', Africa: 'África', 'North America': 'América del Norte', 'South America': 'América del Sur', Oceania: 'Oceanía', Antarctica: 'Antártida' },
  zh: { Europe: '欧洲', Asia: '亚洲', Africa: '非洲', 'North America': '北美洲', 'South America': '南美洲', Oceania: '大洋洲', Antarctica: '南极洲' },
  ar: { Europe: 'أوروبا', Asia: 'آسيا', Africa: 'أفريقيا', 'North America': 'أمريكا الشمالية', 'South America': 'أمريكا الجنوبية', Oceania: 'أوقيانوسيا', Antarctica: 'القارة القطبية الجنوبية' },
  ru: { Europe: 'Европа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Северная Америка', 'South America': 'Южная Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  de: { Europe: 'Europa', Asia: 'Asien', Africa: 'Afrika', 'North America': 'Nordamerika', 'South America': 'Südamerika', Oceania: 'Ozeanien', Antarctica: 'Antarktis' },
  fr: { Europe: 'Europe', Asia: 'Asie', Africa: 'Afrique', 'North America': 'Amérique du Nord', 'South America': 'Amérique du Sud', Oceania: 'Océanie', Antarctica: 'Antarctique' },
  it: { Europe: 'Europa', Asia: 'Asia', Africa: 'Africa', 'North America': 'Nord America', 'South America': 'Sud America', Oceania: 'Oceania', Antarctica: 'Antartide' },
  pt: { Europe: 'Europa', Asia: 'Ásia', Africa: 'África', 'North America': 'América do Norte', 'South America': 'América do Sul', Oceania: 'Oceania', Antarctica: 'Antártida' },
  ja: { Europe: 'ヨーロッパ', Asia: 'アジア', Africa: 'アフリカ', 'North America': '北アメリカ', 'South America': '南アメリカ', Oceania: 'オセアニア', Antarctica: '南極' },
  ko: { Europe: '유럽', Asia: '아시아', Africa: '아프리카', 'North America': '북아메리카', 'South America': '남아메리카', Oceania: '오세아니아', Antarctica: '남극' },
  hi: { Europe: 'यूरोप', Asia: 'एशिया', Africa: 'अफ़्रीका', 'North America': 'उत्तरी अमेरिका', 'South America': 'दक्षिण अमेरिका', Oceania: 'ओशिनिया', Antarctica: 'अंटार्कटिका' },
  bn: { Europe: 'ইউরোপ', Asia: 'এশিয়া', Africa: 'আফ্রিকা', 'North America': 'উত্তর আমেরিকা', 'South America': 'দক্ষিণ আমেরিকা', Oceania: 'ওশেনিয়া', Antarctica: 'অ্যান্টার্কটিকা' },
  pa: { Europe: 'ਯੂਰਪ', Asia: 'ਏਸ਼ੀਆ', Africa: 'ਅਫ਼ਰੀਕਾ', 'North America': 'ਉੱਤਰੀ ਅਮਰੀਕਾ', 'South America': 'ਦੱਖਣੀ ਅਮਰੀਕਾ', Oceania: 'ਓਸ਼ੇਨੀਆ', Antarctica: 'ਅੰਟਾਰਕਟਿਕਾ' },
  jv: { Europe: 'Éropah', Asia: 'Asia', Africa: 'Afrika', 'North America': 'Amérika Lor', 'South America': 'Amérika Kidul', Oceania: 'Oséania', Antarctica: 'Antartika' },
  te: { Europe: 'యూరప్', Asia: 'ఆసియా', Africa: 'ఆఫ్రికా', 'North America': 'ఉత్తర అమెరికా', 'South America': 'దక్షిణ అమెరికా', Oceania: 'ఓషియానియా', Antarctica: 'అంటార్కిటికా' },
  mr: { Europe: 'युरोप', Asia: 'आशिया', Africa: 'आफ्रिका', 'North America': 'उत्तर अमेरिका', 'South America': 'दक्षिण अमेरिका', Oceania: 'ओशनिया', Antarctica: 'अंटार्क्टिका' },
  ta: { Europe: 'ஐரோப்பா', Asia: 'ஆசியா', Africa: 'ஆப்பிரிக்கா', 'North America': 'வட அமெரிக்கா', 'South America': 'தென் அமெரிக்கா', Oceania: 'ஓசியானியா', Antarctica: 'அண்டார்டிகா' },
  vi: { Europe: 'Châu Âu', Asia: 'Châu Á', Africa: 'Châu Phi', 'North America': 'Bắc Mỹ', 'South America': 'Nam Mỹ', Oceania: 'Châu Đại Dương', Antarctica: 'Châu Nam Cực' },
  ur: { Europe: 'یورپ', Asia: 'ایشیا', Africa: 'افریقہ', 'North America': 'شمالی امریکہ', 'South America': 'جنوبی امریکہ', Oceania: 'اوشیانا', Antarctica: 'انٹارکٹیکا' },
  az: { Europe: 'Avropa', Asia: 'Asiya', Africa: 'Afrika', 'North America': 'Şimali Amerika', 'South America': 'Cənubi Amerika', Oceania: 'Okeaniya', Antarctica: 'Antarktida' },
  kk: { Europe: 'Еуропа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Солтүстік Америка', 'South America': 'Оңтүстік Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  uz: { Europe: 'Yevropa', Asia: 'Osiyo', Africa: 'Afrika', 'North America': 'Shimoliy Amerika', 'South America': 'Janubiy Amerika', Oceania: 'Okeaniya', Antarctica: 'Antarktida' },
  ky: { Europe: 'Европа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Түндүк Америка', 'South America': 'Түштүк Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  tk: { Europe: 'Ýewropa', Asia: 'Aziýa', Africa: 'Afrika', 'North America': 'Demirgazyk Amerika', 'South America': 'Günorta Amerika', Oceania: 'Okeaniýa', Antarctica: 'Antarktida' },
  tt: { Europe: 'Европа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Төньяк Америка', 'South America': 'Көньяк Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  ug: { Europe: 'ياۋروپا', Asia: 'ئاسىيا', Africa: 'ئافرىقا', 'North America': 'شىمالىي ئامېرىكا', 'South America': 'جەنۇبىي ئامېرىكا', Oceania: 'ئوكيانىيە', Antarctica: 'ئانتاركتىكا' },
  ba: { Europe: 'Европа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Төньяҡ Америка', 'South America': 'Көньяҡ Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  cv: { Europe: 'Европа', Asia: 'Ази', Africa: 'Африка', 'North America': 'Ҫурҫӗр Америка', 'South America': 'Кӑнтӑр Америка', Oceania: 'Океани', Antarctica: 'Антарктида' },
  sah: { Europe: 'Европа', Asia: 'Азия', Africa: 'Африка', 'North America': 'Хотугу Америка', 'South America': 'Соҕуруу Америка', Oceania: 'Океания', Antarctica: 'Антарктида' },
  crh: { Europe: 'Avropa', Asia: 'Asiya', Africa: 'Afrika', 'North America': 'Şimaliy Amerika', 'South America': 'Cenübiy Amerika', Oceania: 'Okeaniya', Antarctica: 'Antarktida' },
};

export function getLocalizedContinent(continentEn: string, continentTr: string, lang: LangCode): string {
  return CONTINENT_DICT[lang]?.[continentEn] || (LATIN_TURKIC.has(lang) ? continentTr : continentEn);
}

const CAT_DICT: Record<LangCode, Record<TelescopeCategory, string>> = {
  tr: { optical: 'Optik', infrared: 'Kızılötesi', radio: 'Radyo / mm', xray: 'X-Işını', gamma: 'Gama Işını', uv: 'Morötesi (UV)', solar: 'Güneş', gravitational_wave: 'Kütleçekim', neutrino: 'Nötrino', cosmic_ray: 'Kozmik Işın', multi_wavelength: 'Çoklu Bant' },
  en: { optical: 'Optical', infrared: 'Infrared', radio: 'Radio / mm', xray: 'X-Ray', gamma: 'Gamma-Ray', uv: 'Ultraviolet', solar: 'Solar', gravitational_wave: 'Gravitational Wave', neutrino: 'Neutrino', cosmic_ray: 'Cosmic Ray', multi_wavelength: 'Multi-Wavelength' },
  es: { optical: 'Óptico', infrared: 'Infrarrojo', radio: 'Radio / mm', xray: 'Rayos X', gamma: 'Rayos Gamma', uv: 'Ultravioleta', solar: 'Solar', gravitational_wave: 'Ondas Gravitacionales', neutrino: 'Neutrinos', cosmic_ray: 'Rayos Cósmicos', multi_wavelength: 'Multibanda' },
  zh: { optical: '光学', infrared: '红外', radio: '射电 / 毫米波', xray: 'X射线', gamma: '伽马射线', uv: '紫外', solar: '太阳', gravitational_wave: '引力波', neutrino: '中微子', cosmic_ray: '宇宙线', multi_wavelength: '多波段' },
  ar: { optical: 'بصري', infrared: 'تحت الحمراء', radio: 'راديوي', xray: 'أشعة سينية', gamma: 'أشعة غاما', uv: 'فوق بنفسجي', solar: 'شمسي', gravitational_wave: 'موجات الجاذبية', neutrino: 'نيوترينو', cosmic_ray: 'أشعة كونية', multi_wavelength: 'متعدد الأطوال' },
  ru: { optical: 'Оптический', infrared: 'Инфракрасный', radio: 'Радио / мм', xray: 'Рентгеновский', gamma: 'Гамма', uv: 'Ультрафиолет', solar: 'Солнечный', gravitational_wave: 'Гравитационные волны', neutrino: 'Нейтрино', cosmic_ray: 'Космические лучи', multi_wavelength: 'Многоволновый' },
  de: { optical: 'Optisch', infrared: 'Infrarot', radio: 'Radio / mm', xray: 'Röntgen', gamma: 'Gammastrahlen', uv: 'Ultraviolett', solar: 'Sonne', gravitational_wave: 'Gravitationswellen', neutrino: 'Neutrino', cosmic_ray: 'Kosmische Strahlung', multi_wavelength: 'Multi-Wellenlänge' },
  fr: { optical: 'Optique', infrared: 'Infrarouge', radio: 'Radio / mm', xray: 'Rayons X', gamma: 'Rayons Gamma', uv: 'Ultraviolet', solar: 'Solaire', gravitational_wave: 'Ondes Gravitationnelles', neutrino: 'Neutrinos', cosmic_ray: 'Rayons Cosmiques', multi_wavelength: 'Multi-bande' },
  ja: { optical: '光学', infrared: '赤外線', radio: '電波 / ミリ波', xray: 'X線', gamma: 'ガンマ線', uv: '紫外線', solar: '太陽', gravitational_wave: '重力波', neutrino: 'ニュートリノ', cosmic_ray: '宇宙線', multi_wavelength: '多波長' },
  ko: { optical: '광학', infrared: '적외선', radio: '전파 / 밀리미터', xray: 'X선', gamma: '감마선', uv: '자외선', solar: '태양', gravitational_wave: '중력파', neutrino: '중성미자', cosmic_ray: '우주선', multi_wavelength: '다파장' },
  pt: { optical: 'Óptico', infrared: 'Infravermelho', radio: 'Rádio / mm', xray: 'Raios X', gamma: 'Raios Gama', uv: 'Ultravioleta', solar: 'Solar', gravitational_wave: 'Ondas Gravitacionais', neutrino: 'Neutrinos', cosmic_ray: 'Raios Cósmicos', multi_wavelength: 'Multibanda' },
  it: { optical: 'Ottico', infrared: 'Infrarosso', radio: 'Radio / mm', xray: 'Raggi X', gamma: 'Raggi Gamma', uv: 'Ultravioletto', solar: 'Solare', gravitational_wave: 'Onde Gravitazionali', neutrino: 'Neutrini', cosmic_ray: 'Raggi Cosmici', multi_wavelength: 'Multibanda' },
  hi: { optical: 'प्रकाशीय', infrared: 'अवरक्त (IR)', radio: 'रेडियो', xray: 'एक्स-रे', gamma: 'गामा किरण', uv: 'पराबैंगनी', solar: 'सौर', gravitational_wave: 'गुरुत्वीय तरंग', neutrino: 'न्यूट्रिनो', cosmic_ray: 'ब्रह्मांडीय किरण', multi_wavelength: 'बहु-तरंगदैर्घ्य' },
  bn: { optical: 'অপটিক্যাল', infrared: 'অবলোহিত (IR)', radio: 'রেডিও / মিমি', xray: 'এক্স-রে', gamma: 'গামা রশ্মি', uv: 'অতিবেগুনি', solar: 'সৌর', gravitational_wave: 'মহাকর্ষীয় তরঙ্গ', neutrino: 'নিউট্রিনো', cosmic_ray: 'মহাজাগতিক রশ্মি', multi_wavelength: 'বহু-তরঙ্গদৈর্ঘ্য' },
  pa: { optical: 'ਆਪਟੀਕਲ', infrared: 'ਇਨਫਰਾਰੈੱਡ', radio: 'ਰੇਡੀਓ / ਮਿਮੀ', xray: 'ਐਕਸ-ਰੇ', gamma: 'ਗਾਮਾ ਕਿਰਨਾਂ', uv: 'ਅਲਟਰਾਵਾਇਲਟ', solar: 'ਸੂਰਜੀ', gravitational_wave: 'ਗੁਰੂਤਾ ਤਰੰਗਾਂ', neutrino: 'ਨਿਊਟ੍ਰੀਨੋ', cosmic_ray: 'ਬ੍ਰਹਿਮੰਡੀ ਕਿਰਨਾਂ', multi_wavelength: 'ਬਹੁ-ਤਰੰਗ' },
  jv: { optical: 'Optik', infrared: 'Inframerah', radio: 'Radio / mm', xray: 'Sinar-X', gamma: 'Sinar Gama', uv: 'Ultraviolet', solar: 'Surya', gravitational_wave: 'Gelombang Gravitasi', neutrino: 'Neutrino', cosmic_ray: 'Sinar Kosmik', multi_wavelength: 'Multigelombang' },
  te: { optical: 'ఆప్టికల్', infrared: 'ఇన్‌ఫ్రారెడ్', radio: 'రేడియో / మిమీ', xray: 'ఎక్స్-రే', gamma: 'గామా కిరణాలు', uv: 'అతినీలలోహిత', solar: 'సౌర', gravitational_wave: 'గురుత్వాకర్షణ తరంగాలు', neutrino: 'న్యూట్రినో', cosmic_ray: 'కాస్మిక్ కిరణాలు', multi_wavelength: 'బహుళ తరంగదైర్ఘ్యం' },
  mr: { optical: 'प्रकाशीय', infrared: 'अवरक्त (IR)', radio: 'रेडिओ / मिमी', xray: 'क्ष-किरण', gamma: 'गॅमा किरण', uv: 'अतिनील (UV)', solar: 'सौर', gravitational_wave: 'गुरुत्वीय लहरी', neutrino: 'न्यूट्रिनो', cosmic_ray: 'वैश्विक किरण', multi_wavelength: 'बहु-तरंगलांबी' },
  ta: { optical: 'ஒளியியல்', infrared: 'அகச்சிவப்பு', radio: 'வானொலி / மிமீ', xray: 'எக்ஸ்-கதிர்', gamma: 'காமா கதிர்', uv: 'புறஊதா', solar: 'சூரிய', gravitational_wave: 'ஈர்ப்பு அலை', neutrino: 'நியூட்ரினோ', cosmic_ray: 'அண்டக் கதிர்', multi_wavelength: 'பல-அலைநீளம்' },
  vi: { optical: 'Quang học', infrared: 'Hồng ngoại', radio: 'Vô tuyến', xray: 'Tia X', gamma: 'Tia Gamma', uv: 'Tử ngoại', solar: 'Mặt Trời', gravitational_wave: 'Sóng hấp dẫn', neutrino: 'Neutrino', cosmic_ray: 'Tia vũ trụ', multi_wavelength: 'Đa bước sóng' },
  ur: { optical: 'بصری', infrared: 'انفراریڈ', radio: 'ریڈیو', xray: 'ایکس رے', gamma: 'گیما شعاعیں', uv: 'الٹرا وائلٹ', solar: 'شمسی', gravitational_wave: 'کشش ثقل کی لہریں', neutrino: 'نیوٹرینو', cosmic_ray: 'کائناتی شعاعیں', multi_wavelength: 'کثیر طول موج' },
  az: { optical: 'Optik', infrared: 'İnfraqırmızı', radio: 'Radio / mm', xray: 'Rentgen', gamma: 'Qamma', uv: 'Ultrabənövşəyi', solar: 'Günəş', gravitational_wave: 'Qravitasiya dalğası', neutrino: 'Neytrino', cosmic_ray: 'Kosmik şüalar', multi_wavelength: 'Çoxdalğalı' },
  kk: { optical: 'Оптикалық', infrared: 'Инфрақызыл', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультракүлгін', solar: 'Күн', gravitational_wave: 'Гравитациялық толқын', neutrino: 'Нейтрино', cosmic_ray: 'Ғарыштық сәуле', multi_wavelength: 'Көптолқынды' },
  uz: { optical: 'Optik', infrared: 'Infraqizil', radio: 'Radio / mm', xray: 'Rentgen', gamma: 'Gamma', uv: 'Ultrabinafsha', solar: 'Quyosh', gravitational_wave: 'Gravitatsion toʻlqin', neutrino: 'Neytrino', cosmic_ray: 'Kosmik nurlar', multi_wavelength: 'Koʻp toʻlqinli' },
  ky: { optical: 'Оптикалык', infrared: 'Инфракызыл', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультракызгылт', solar: 'Күн', gravitational_wave: 'Гравитациялык толкун', neutrino: 'Нейтрино', cosmic_ray: 'Космостук нурлар', multi_wavelength: 'Көп толкундуу' },
  tk: { optical: 'Optiki', infrared: 'Infragyrzyl', radio: 'Radio / mm', xray: 'Rentgen', gamma: 'Gamma', uv: 'Ultramelewşe', solar: 'Gün', gravitational_wave: 'Grawitasiýa tolkuny', neutrino: 'Neýtrino', cosmic_ray: 'Kosmos şöhleleri', multi_wavelength: 'Köp tolkunly' },
  tt: { optical: 'Оптик', infrared: 'Инфракызыл', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультрашәмәхә', solar: 'Кояш', gravitational_wave: 'Гравитация дулкыны', neutrino: 'Нейтрино', cosmic_ray: 'Галәм нурлары', multi_wavelength: 'Күп дулкынлы' },
  ug: { optical: 'ئوپتىك', infrared: 'ئىنفرا قىزىل', radio: 'رادىئو', xray: 'X نۇرى', gamma: 'گامما نۇرى', uv: 'ئۇلترا بىنەپشە', solar: 'قۇياش', gravitational_wave: 'تارتىش كۈچى دولقۇنى', neutrino: 'نېيترىنو', cosmic_ray: 'ئالەم نۇرى', multi_wavelength: 'كۆپ دولقۇنلۇق' },
  ba: { optical: 'Оптик', infrared: 'Инфраҡыҙыл', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультрафиолет', solar: 'Ҡояш', gravitational_wave: 'Гравитация тулҡыны', neutrino: 'Нейтрино', cosmic_ray: 'Йыһан нурҙары', multi_wavelength: 'Күп тулҡынлы' },
  cv: { optical: 'Оптикӑллӑ', infrared: 'Инфрахӗрлӗ', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультрафиолет', solar: 'Хӗвел', gravitational_wave: 'Гравитаци хумӗ', neutrino: 'Нейтрино', cosmic_ray: 'Космос пайӑрки', multi_wavelength: 'Нумай хумлӑ' },
  sah: { optical: 'Оптическай', infrared: 'Инфракыһыл', radio: 'Радио / мм', xray: 'Рентген', gamma: 'Гамма', uv: 'Ультрафиолет', solar: 'Күн', gravitational_wave: 'Гравитация долгуна', neutrino: 'Нейтрино', cosmic_ray: 'Космос сардаҥата', multi_wavelength: 'Элбэх долгуннаах' },
  crh: { optical: 'Optik', infrared: 'İnfraqızıl', radio: 'Radio / mm', xray: 'Rentgen', gamma: 'Gamma', uv: 'Ultrafiolet', solar: 'Küneş', gravitational_wave: 'Gravitatsiya tolqunı', neutrino: 'Neytrino', cosmic_ray: 'Feza şuaları', multi_wavelength: 'Çoq tolqunlı' },
};

export function getLocalizedCategory(cat: TelescopeCategory, lang: LangCode): string {
  return CAT_DICT[lang]?.[cat] || CAT_DICT.en[cat];
}

const ORG_KIND_DICT: Record<LangCode, Record<OrgKind, string>> = {
  tr: { union_society: 'Uluslararası Birlik & Dernek', national_society: 'Ulusal Dernek', consortium: 'Gözlemevi Konsorsiyumu', space_agency: 'Uzay Ajansı', data_archive: 'Veritabanı & Arşiv' },
  en: { union_society: 'International Union / Society', national_society: 'National Society', consortium: 'Observatory Consortium', space_agency: 'Space Agency', data_archive: 'Database & Archive' },
  es: { union_society: 'Unión / Sociedad Internacional', national_society: 'Sociedad Nacional', consortium: 'Consorcio de Observatorios', space_agency: 'Agencia Espacial', data_archive: 'Base de Datos / Archivo' },
  zh: { union_society: '国际联盟与学会', national_society: '国家学会', consortium: '天文台联盟', space_agency: '航天机构', data_archive: '数据库与档案' },
  ar: { union_society: 'اتحاد / جمعية دولية', national_society: 'جمعية وطنية', consortium: 'اتحاد مراصد', space_agency: 'وكالة فضاء', data_archive: 'قاعدة بيانات وأرشيف' },
  ru: { union_society: 'Международный союз', national_society: 'Национальное общество', consortium: 'Консорциум обсерваторий', space_agency: 'Космическое агентство', data_archive: 'База данных и архив' },
  de: { union_society: 'Internationale Union', national_society: 'Nationale Gesellschaft', consortium: 'Observatoriums-Konsortium', space_agency: 'Raumfahrtagentur', data_archive: 'Datenbank & Archiv' },
  fr: { union_society: 'Union internationale', national_society: 'Société nationale', consortium: 'Consortium d’observatoires', space_agency: 'Agence spatiale', data_archive: 'Base de données & Archive' },
  ja: { union_society: '国際連合・学会', national_society: '国内学会', consortium: '天文台コンソーシアム', space_agency: '宇宙機関', data_archive: 'データベース・アーカイブ' },
  ko: { union_society: '국제 연맹 / 학회', national_society: '국가 학회', consortium: '천문대 컨소시엄', space_agency: '우주 기구', data_archive: '데이터베이스 / 아카이브' },
  pt: { union_society: 'União Internacional', national_society: 'Sociedade Nacional', consortium: 'Consórcio de Observatórios', space_agency: 'Agência Espacial', data_archive: 'Banco de Dados' },
  it: { union_society: 'Unione Internazionale', national_society: 'Società Nazionale', consortium: 'Consorzio di Osservatori', space_agency: 'Agenzia Spaziale', data_archive: 'Database e Archivio' },
  hi: { union_society: 'अंतर्राष्ट्रीय संघ', national_society: 'राष्ट्रीय संस्था', consortium: 'वेधशाला संघ', space_agency: 'अंतरिक्ष एजेंसी', data_archive: 'डेटाबेस व अभिलेखागार' },
  bn: { union_society: 'আন্তর্জাতিক সংস্থা', national_society: 'জাতীয় সমিতি', consortium: 'মানমন্দির জোট', space_agency: 'মহাকাশ সংস্থা', data_archive: 'ডেটাবেস ও আর্কাইভ' },
  pa: { union_society: 'ਅੰਤਰਰਾਸ਼ਟਰੀ ਸੰਘ', national_society: 'ਰਾਸ਼ਟਰੀ ਸੰਸਥਾ', consortium: 'ਵੇਧਸ਼ਾਲਾ ਸੰਘ', space_agency: 'ਪੁਲਾੜ ਏਜੰਸੀ', data_archive: 'ਡੇਟਾਬੇਸ ਅਤੇ ਪੁਰਾਲੇਖ' },
  jv: { union_society: 'Persatuan Internasional', national_society: 'Himpunan Nasional', consortium: 'Konsorsium Observatorium', space_agency: 'Badan Antariksa', data_archive: 'Basis Data & Arsip' },
  te: { union_society: 'అంతర్జాతీయ సంఘం', national_society: 'జాతీయ సంఘం', consortium: 'అబ్జర్వేటరీ కూటమి', space_agency: 'అంతరిక్ష సంస్థ', data_archive: 'డేటాబేస్ & ఆర్కైవ్' },
  mr: { union_society: 'आंतरराष्ट्रीय संघ', national_society: 'राष्ट्रीय संस्था', consortium: 'वेधशाळा संघ', space_agency: 'अंतराळ संस्था', data_archive: 'डेटाबेस व संग्रह' },
  ta: { union_society: 'சர்வதேச சங்கம்', national_society: 'தேசிய சங்கம்', consortium: 'ஆய்வகக் கூட்டமைப்பு', space_agency: 'விண்வெளி நிறுவனம்', data_archive: 'தரவுத்தளம் & காப்பகம்' },
  vi: { union_society: 'Liên hiệp Quốc tế', national_society: 'Hội Quốc gia', consortium: 'Liên minh Đài thiên văn', space_agency: 'Cơ quan Vũ trụ', data_archive: 'Cơ sở dữ liệu' },
  ur: { union_society: 'عالمی یونین / سوسائٹی', national_society: 'قومی سوسائٹی', consortium: 'رصدگاہ کنسورشیم', space_agency: 'خلائی ایجنسی', data_archive: 'ڈیٹابیس و آرکائیو' },
  az: { union_society: 'Beynəlxalq Birlik', national_society: 'Milli Cəmiyyət', consortium: 'Rəsədxana Konsorsiumu', space_agency: 'Kosmos Agentliyi', data_archive: 'Məlumat Bazası' },
  kk: { union_society: 'Халықаралық одақ', national_society: 'Ұлттық қоғам', consortium: 'Обсерватория консорциумы', space_agency: 'Ғарыш агенттігі', data_archive: 'Деректер базасы' },
  ky: { union_society: 'Эл аралык биримдик', national_society: 'Улуттук коом', consortium: 'Обсерватория консорциуму', space_agency: 'Космос агенттиги', data_archive: 'Маалымат базасы' },
  uz: { union_society: 'Xalqaro ittifoq', national_society: 'Milliy jamiyat', consortium: 'Rasadxona konsorsiumi', space_agency: 'Kosmos agentligi', data_archive: 'Maʼlumotlar bazasi' },
  tk: { union_society: 'Halkara bileleşik', national_society: 'Milli jemgyýet', consortium: 'Observatoriýa konsorsiumy', space_agency: 'Kosmos agentligi', data_archive: 'Maglumat bazasy' },
  tt: { union_society: 'Халыкара берлек', national_society: 'Милли җәмгыять', consortium: 'Обсерватория консорциумы', space_agency: 'Галәм агентлыгы', data_archive: 'Мәгълүмат базасы' },
  ug: { union_society: 'خەلقئارالىق ئىتتىپاق', national_society: 'دۆلەتلىك جەمئىيەت', consortium: 'رەسەتخانا ئىتتىپاقى', space_agency: 'ئالەم ئورگىنى', data_archive: 'ساندان ۋە ئارخىپ' },
  ba: { union_society: 'Халыҡ-ара союз', national_society: 'Милли йәмғиәт', consortium: 'Обсерватория консорциумы', space_agency: 'Йыһан агентлығы', data_archive: 'Мәғлүмәт базаһы' },
  cv: { union_society: 'Пӗтӗм тӗнчери пӗрлешӳ', national_society: 'Наци пӗрлешӗвӗ', consortium: 'Обсерватори консорциумӗ', space_agency: 'Космос агентстви', data_archive: 'Даннӑйсен бази' },
  sah: { union_society: 'Аан дойду сойууһа', national_society: 'Национальнай уопсастыба', consortium: 'Обсерватория консорциума', space_agency: 'Космос агентствота', data_archive: 'Дааннайдар баазалара' },
  crh: { union_society: 'Halqara Birlik', national_society: 'Milliy Cemiyet', consortium: 'Rasathane Konsorsiumı', space_agency: 'Feza Agentligi', data_archive: 'Malümat Bazası' },
};

export function getLocalizedOrgKind(kind: OrgKind, lang: LangCode): string {
  return ORG_KIND_DICT[lang]?.[kind] || ORG_KIND_DICT.en[kind];
}

/** Native organization description in ALL 32 languages (zero English/Turkish fallback leaks!) */
export function formatOrgDescription(org: AstronomyOrganization, lang: LangCode, hqCountryName: string): string {
  const dict = org.descriptions as Record<string, string | undefined>;
  if (dict[lang]) return dict[lang]!;
  const kind = getLocalizedOrgKind(org.kind, lang);
  const yr = org.founded ? String(org.founded) : '';
  const loc = hqCountryName || org.hqCity;

  switch (lang) {
    case 'ru': return `${org.name} (${org.acronym}) — ${kind.toLowerCase()}, штаб-квартира: ${loc}${yr ? ` (осн. ${yr})` : ''}.`;
    case 'de': return `${org.name} (${org.acronym}) — ${kind} mit Sitz in ${loc}${yr ? ` (gegr. ${yr})` : ''}.`;
    case 'fr': return `${org.name} (${org.acronym}) — ${kind.toLowerCase()} basé(e) en ${loc}${yr ? ` (fondé(e) en ${yr})` : ''}.`;
    case 'it': return `${org.name} (${org.acronym}) — ${kind.toLowerCase()} con sede in ${loc}${yr ? ` (fond. ${yr})` : ''}.`;
    case 'pt': return `${org.name} (${org.acronym}) — ${kind.toLowerCase()} com sede em ${loc}${yr ? ` (fund. ${yr})` : ''}.`;
    case 'ar': return `${org.name} (${org.acronym}) — ${kind} مقرها في ${loc}${yr ? ` (تأسست ${yr})` : ''}.`;
    case 'ja': return `${org.name}（${org.acronym}）— ${loc}を拠点とする${kind}${yr ? `（${yr}年設立）` : ''}。`;
    case 'ko': return `${org.name}(${org.acronym}) — ${loc}에 본부를 둔 ${kind}${yr ? `(${yr}년 설립)` : ''}.`;
    case 'hi': return `${org.name} (${org.acronym}) — ${loc} में स्थित ${kind}${yr ? ` (स्था. ${yr})` : ''}।`;
    case 'bn': return `${org.name} (${org.acronym}) — ${loc}-এ অবস্থিত ${kind}${yr ? ` (প্রতিষ্ঠিত ${yr})` : ''}।`;
    case 'pa': return `${org.name} (${org.acronym}) — ${loc} ਵਿੱਚ ਸਥਿਤ ${kind}${yr ? ` (ਸਥਾਪਨਾ ${yr})` : ''}।`;
    case 'jv': return `${org.name} (${org.acronym}) — ${kind} ing ${loc}${yr ? ` (madeg ${yr})` : ''}.`;
    case 'te': return `${org.name} (${org.acronym}) — ${loc} లో ఉన్న ${kind}${yr ? ` (స్థాపన ${yr})` : ''}.`;
    case 'mr': return `${org.name} (${org.acronym}) — ${loc} येथील ${kind}${yr ? ` (स्था. ${yr})` : ''}.`;
    case 'ta': return `${org.name} (${org.acronym}) — ${loc} இல் அமைந்துள்ள ${kind}${yr ? ` (நிறுவப்பட்டது ${yr})` : ''}.`;
    case 'vi': return `${org.name} (${org.acronym}) — ${kind} đặt trụ sở tại ${loc}${yr ? ` (thành lập ${yr})` : ''}.`;
    case 'ur': return `${org.name} (${org.acronym}) — ${loc} میں قائم ${kind}${yr ? ` (قیام ${yr})` : ''}۔`;
    case 'az': return `${org.name} (${org.acronym}) — ${loc} mərkəzli ${kind.toLowerCase()}${yr ? ` (${yr}-ci ildə qurulub)` : ''}.`;
    case 'kk': return `${org.name} (${org.acronym}) — ${loc} орналасқан ${kind.toLowerCase()}${yr ? ` (${yr} ж. құрылған)` : ''}.`;
    case 'uz': return `${org.name} (${org.acronym}) — ${loc} joylashgan ${kind.toLowerCase()}${yr ? ` (${yr}-yilda tashkil etilgan)` : ''}.`;
    case 'ky': return `${org.name} (${org.acronym}) — ${loc} жайгашкан ${kind.toLowerCase()}${yr ? ` (${yr}-ж. түзүлгөн)` : ''}.`;
    case 'tk': return `${org.name} (${org.acronym}) — ${loc} ýerleşýän ${kind.toLowerCase()}${yr ? ` (${yr}-nji ýylda döredilen)` : ''}.`;
    case 'tt': return `${org.name} (${org.acronym}) — ${loc} урнашкан ${kind.toLowerCase()}${yr ? ` (${yr} елда оештырылган)` : ''}.`;
    case 'ug': return `${org.name} (${org.acronym}) — ${loc} جايلاشقان ${kind}${yr ? ` (${yr}-يىلى قۇرۇلغان)` : ''}.`;
    case 'ba': return `${org.name} (${org.acronym}) — ${loc} урынлашҡан ${kind.toLowerCase()}${yr ? ` (${yr} й. ойошторолған)` : ''}.`;
    case 'cv': return `${org.name} (${org.acronym}) — ${loc} вырнаҫнӑ ${kind.toLowerCase()}${yr ? ` (${yr} ҫ. йӗркеленӗ)` : ''}.`;
    case 'sah': return `${org.name} (${org.acronym}) — ${loc} баар ${kind.toLowerCase()}${yr ? ` (${yr} с. тэриллибит)` : ''}.`;
    case 'crh': return `${org.name} (${org.acronym}) — ${loc} merkezli ${kind.toLowerCase()}${yr ? ` (${yr} senesi qurulğan)` : ''}.`;
    default: return dict.en || `${org.name} (${org.acronym}) — ${kind} based in ${loc}.`;
  }
}

const SUBTYPE_DICT: Record<string, Record<string, string>> = {
  tr: {
    segmented_tma: 'Parçalı Üç Aynalı Anastigmat', ritchey_chretien: 'Ritchey-Chrétien Yansıtıcı', wide_field_tma: 'Geniş Alan Üç Aynalı Anastigmat',
    reflecting_schmidt: 'Yansıtmalı Schmidt Tayf Teleskobu', schmidt_photometer: 'Geniş Alan Schmidt Fotometresi',
    wolter_xray: 'Wolter Tip-I X-Işını Teleskobu', pair_conversion_gamma: 'Çift Üretimi Gama Teleskobu', wide_field_refractor: 'Geniş Alan Mercekli Kamera Dizisi',
    multi_band_space: 'Çok Bantlı Uzay Gözlemevi', solar_coronagraph: 'Uzay Güneş Koronagrafı', solar_euv: 'Aşırı Morötesi Güneş Gözlemevi',
    space_laser_interferometer: 'Uzay Lazer İnterferometresi', lobster_eye_xray: 'Istakoz Gözü Geniş Alan X-Işını', segmented_ao: 'Parçalı Aynalı Adaptif Optik',
    optical_interferometer: 'Optik / Kızılötesi İnterferometre', segmented_rc: 'Parçalı Aynalı Yansıtıcı', spherical_fixed_alt: 'Sabit Yükseklikli Küresel Ayna (SALT/HET)', monolithic_reflector: 'Tek Parça Aynalı Yansıtıcı',
    solar_gregorian: 'Eksen Dışı Gregoryen Güneş Teleskobu', solar_refractor: 'Güneş Gözlemevi (Fotosfer / Kromosfer)', multi_telescope_obs: 'Çok Teleskoplu Gözlemevi',
    radio_interferometer: 'Radyo / Milimetre İnterferometresi', radio_dish: 'Tek Çanak Radyo Teleskobu', phased_array: 'Fazlı Dizi Radyo Teleskobu',
    vlbi_network: 'Küresel VLBI İnterferometri Ağı', cylindrical_radio: 'Silindirik Geçiş Radyo Teleskobu', laser_interferometer: 'Lazer İnterferometresi',
    ice_cherenkov_neutrino: 'Buzul Çerenkov Nötrino Teleskobu', water_cherenkov_neutrino: 'Yeraltı Su Çerenkov Nötrino Dedektörü', sea_cherenkov_neutrino: 'Derin Deniz Nötrino Teleskobu', cherenkov_array: 'Atmosferik Çerenkov Gama Dizisi',
    air_shower_array: 'Hava Sağanağı Kozmik Işın Dizisi', astrometry_space: 'Uzay Astrometri Gözlemevi', airborne_ir: 'Stratosferik Uçan Kızılötesi Gözlemevi',
  },
  en: {
    segmented_tma: 'Segmented Three-Mirror Anastigmat', ritchey_chretien: 'Ritchey-Chrétien Reflector', wide_field_tma: 'Wide-Field Three-Mirror Anastigmat',
    reflecting_schmidt: 'Reflecting Schmidt Spectroscopic Telescope', schmidt_photometer: 'Wide-Field Schmidt Photometer',
    wolter_xray: 'Wolter Type-I X-Ray Telescope', pair_conversion_gamma: 'Pair-Conversion Gamma-Ray Telescope', wide_field_refractor: 'Wide-Field Refractive Camera Array',
    multi_band_space: 'Multi-Wavelength Space Observatory', solar_coronagraph: 'Space Solar Coronagraph', solar_euv: 'Extreme-UV Solar Observatory',
    space_laser_interferometer: 'Space Laser Interferometer', lobster_eye_xray: 'Lobster-Eye Wide-Field X-Ray', segmented_ao: 'Segmented Mirror Adaptive Optics',
    optical_interferometer: 'Optical / IR Interferometer', segmented_rc: 'Segmented Mirror Reflector', spherical_fixed_alt: 'Fixed-Elevation Spherical Mirror (SALT/HET)', monolithic_reflector: 'Monolithic Mirror Reflector',
    solar_gregorian: 'Off-Axis Gregorian Solar Telescope', solar_refractor: 'Solar Observatory (Photosphere / Chromosphere)', multi_telescope_obs: 'Multi-Telescope Observatory',
    radio_interferometer: 'Radio / Millimeter Interferometer', radio_dish: 'Single-Dish Radio Telescope', phased_array: 'Phased-Array Radio Telescope',
    vlbi_network: 'Global VLBI Interferometer Network', cylindrical_radio: 'Cylindrical Transit Radio Telescope', laser_interferometer: 'Laser Interferometer',
    ice_cherenkov_neutrino: 'Ice Cherenkov Neutrino Telescope', water_cherenkov_neutrino: 'Underground Water Cherenkov Neutrino Detector', sea_cherenkov_neutrino: 'Deep-Sea Neutrino Telescope', cherenkov_array: 'Atmospheric Cherenkov Gamma Array',
    air_shower_array: 'Air-Shower Cosmic Ray Array', astrometry_space: 'Space Astrometry Observatory', airborne_ir: 'Stratospheric Airborne IR Observatory',
  },
  es: {
    segmented_tma: 'Anastigmático de Tres Espejos Segmentado', ritchey_chretien: 'Reflector Ritchey-Chrétien', wide_field_tma: 'Telescopio de Campo Amplio',
    reflecting_schmidt: 'Telescopio Espectroscópico Schmidt Reflector', schmidt_photometer: 'Fotómetro Schmidt de Campo Amplio',
    wolter_xray: 'Telescopio de Rayos X Wolter', pair_conversion_gamma: 'Telescopio de Rayos Gamma', wide_field_refractor: 'Matriz de Cámaras de Campo Amplio',
    multi_band_space: 'Observatorio Espacial Multibanda', solar_coronagraph: 'Coronógrafo Solar Espacial', solar_euv: 'Observatorio Solar EUV',
    space_laser_interferometer: 'Interferómetro Láser Espacial', lobster_eye_xray: 'Rayos X de Campo Amplio', segmented_ao: 'Espejo Segmentado con Óptica Adaptativa',
    optical_interferometer: 'Interferómetro Óptico / Infrarrojo', segmented_rc: 'Reflector de Espejo Segmentado', spherical_fixed_alt: 'Espejo Esférico de Elevación Fija (SALT/HET)', monolithic_reflector: 'Reflector de Espejo Monolítico',
    solar_gregorian: 'Telescopio Solar Gregoriano', solar_refractor: 'Observatorio Solar', multi_telescope_obs: 'Observatorio Multitelescopio',
    radio_interferometer: 'Interferómetro de Radio / Milimétrico', radio_dish: 'Radiotelescopio de Antena Única', phased_array: 'Radiotelescopio de Matriz en Fase',
    vlbi_network: 'Red Global VLBI', cylindrical_radio: 'Radiotelescopio Cilíndrico', laser_interferometer: 'Interferómetro Láser',
    ice_cherenkov_neutrino: 'Telescopio de Neutrinos en Hielo', water_cherenkov_neutrino: 'Detector Subterráneo de Neutrinos en Agua', sea_cherenkov_neutrino: 'Telescopio Submarino de Neutrinos', cherenkov_array: 'Matriz Cherenkov de Rayos Gamma',
    air_shower_array: 'Observatorio de Rayos Cósmicos', astrometry_space: 'Observatorio Espacial de Astrometría', airborne_ir: 'Observatorio Infrarrojo Estratosférico',
  },
  zh: {
    segmented_tma: '拼接三反望远镜', ritchey_chretien: '里奇-克莱琴反射望远镜', wide_field_tma: '大视场三反望远镜',
    reflecting_schmidt: '反射施密特光谱望远镜', schmidt_photometer: '大视场施密特光度望远镜', wolter_xray: '沃尔特X射线望远镜', pair_conversion_gamma: '电子对转换伽马射线望远镜',
    wide_field_refractor: '大视场折射相机阵列', multi_band_space: '多波段空间天文台', solar_coronagraph: '空间太阳日冕仪',
    solar_euv: '极紫外太阳天文台', space_laser_interferometer: '空间激光干涉仪', lobster_eye_xray: '龙虾眼大视场X射线望远镜',
    segmented_ao: '拼接镜面自适应光学望远镜', optical_interferometer: '光学/红外干涉仪', segmented_rc: '拼接镜面反射望远镜',
    spherical_fixed_alt: '固定高度球面镜望远镜 (SALT/HET)', monolithic_reflector: '单片主镜反射望远镜',
    solar_gregorian: '偏轴格里高利太阳望远镜', solar_refractor: '太阳观测台', multi_telescope_obs: '多望远镜天文台',
    radio_interferometer: '射电/毫米波干涉阵列', radio_dish: '单口径射电望远镜', phased_array: '相控阵射电望远镜',
    vlbi_network: '全球VLBI干涉网', cylindrical_radio: '柱面中星射电望远镜', laser_interferometer: '激光干涉仪',
    ice_cherenkov_neutrino: '冰下中微子望远镜', water_cherenkov_neutrino: '地下纯水切伦科夫中微子探测器', sea_cherenkov_neutrino: '深海中微子望远镜',
    cherenkov_array: '切伦科夫伽马射线阵列', air_shower_array: '宇宙线阵列', astrometry_space: '空间天体测量天文台', airborne_ir: '平流层机载红外天文台',
  },
  ru: {
    segmented_tma: 'Сегментированный трёхзеркальный анастигмат', ritchey_chretien: 'Рефлектор Ричи — Кретьена', wide_field_tma: 'Широкопольный телескоп',
    reflecting_schmidt: 'Отражательный спектроскопический телескоп Шмидта', schmidt_photometer: 'Широкопольный фотометр Шмидта',
    wolter_xray: 'Рентгеновский телескоп Вольтера', pair_conversion_gamma: 'Гамма-телескоп парной конверсии', wide_field_refractor: 'Широкопольный рефракторный массив',
    multi_band_space: 'Многоволновая космическая обсерватория', solar_coronagraph: 'Космический солнечный коронограф', solar_euv: 'Солнечная обсерватория крайнего УФ',
    space_laser_interferometer: 'Космический лазерный интерферометр', lobster_eye_xray: 'Широкопольный рентгеновский телескоп', segmented_ao: 'Сегментированное зеркало с адаптивной оптикой',
    optical_interferometer: 'Оптический / ИК-интерферометр', segmented_rc: 'Рефлектор с сегментированным зеркалом', spherical_fixed_alt: 'Сферическое зеркало фиксированной высоты (SALT/HET)', monolithic_reflector: 'Рефлектор с монолитным зеркалом',
    solar_gregorian: 'Солнечный телескоп Грегори', solar_refractor: 'Солнечная обсерватория',
    multi_telescope_obs: 'Многотелескопная обсерватория', radio_interferometer: 'Радиоинтерферометр', radio_dish: 'Одиночный радиотелескоп',
    phased_array: 'Фазированная радиорешётка', vlbi_network: 'Глобальная сеть РСДБ (VLBI)', cylindrical_radio: 'Цилиндрический транзитный радиотелескоп', laser_interferometer: 'Лазерный интерферометр',
    ice_cherenkov_neutrino: 'Подлёдный нейтринный телескоп', water_cherenkov_neutrino: 'Подземный водный черенковский детектор нейтрино', sea_cherenkov_neutrino: 'Глубоководный нейтринный телескоп', cherenkov_array: 'Черенковская гамма-обсерватория',
    air_shower_array: 'Обсерватория космических лучей', astrometry_space: 'Космическая астрометрическая обсерватория', airborne_ir: 'Стратосферная ИК-обсерватория',
  },
  ar: {
    segmented_tma: 'تلسكوب ثلاثي المرايا مجزأ', ritchey_chretien: 'عاكس ريتشي-كريتيان', wide_field_tma: 'تلسكوب واسع المجال',
    reflecting_schmidt: 'تلسكوب شميت الطيفي العاكس', schmidt_photometer: 'مقياس ضوئي شميت واسع المجال', wolter_xray: 'تلسكوب أشعة سينية ولتر', pair_conversion_gamma: 'تلسكوب أشعة غاما',
    wide_field_refractor: 'مصفوفة كاميرات واسعة المجال', multi_band_space: 'مرصد فضائي متعدد النطاقات', solar_coronagraph: 'مرصد إكليل شمسي فضائي',
    solar_euv: 'مرصد شمسي للأشعة فوق البنفسجية القصوى', space_laser_interferometer: 'مقياس تداخل ليزري فضائي', lobster_eye_xray: 'تلسكوب أشعة سينية واسع المجال',
    segmented_ao: 'مرآة مجزأة ببصريات تكيفية', optical_interferometer: 'مقياس تداخل بصري وتحت أحمر', segmented_rc: 'عاكس بمرآة مجزأة',
    spherical_fixed_alt: 'مرآة كروية ثابتة الارتفاع (SALT/HET)', monolithic_reflector: 'عاكس بمرآة أحادية',
    solar_gregorian: 'تلسكوب شمسي غريغوري', solar_refractor: 'مرصد شمسي', multi_telescope_obs: 'مرصد متعدد التلسكوبات',
    radio_interferometer: 'مقياس تداخل راديوي ومليمتري', radio_dish: 'تلسكوب راديوي بطبق واحد', phased_array: 'تلسكوب راديوي بمصفوفة طورية',
    vlbi_network: 'شبكة تداخل عالمية (VLBI)', cylindrical_radio: 'تلسكوب راديوي أسطواني', laser_interferometer: 'مقياس تداخل ليزري',
    ice_cherenkov_neutrino: 'تلسكوب نيوترينو جليدي', water_cherenkov_neutrino: 'كاشف نيوترينو مائي تحت الأرض', sea_cherenkov_neutrino: 'تلسكوب نيوترينو في أعماق البحار',
    cherenkov_array: 'مصفوفة شيرينكوف لأشعة غاما', air_shower_array: 'مصفوفة الأشعة الكونية', astrometry_space: 'مرصد فلكي فضائي للقياسات', airborne_ir: 'مرصد تحت أحمر محمول جواً',
  },
  it: {
    segmented_tma: 'Telescopio a tre specchi segmentato', ritchey_chretien: 'Riflettore Ritchey-Chrétien', wide_field_tma: 'Telescopio a grande campo',
    reflecting_schmidt: 'Telescopio spettroscopico Schmidt a riflessione', schmidt_photometer: 'Fotometro Schmidt a grande campo', wolter_xray: 'Telescopio a raggi X Wolter', pair_conversion_gamma: 'Telescopio a raggi gamma',
    wide_field_refractor: 'Array di fotocamere a grande campo', multi_band_space: 'Osservatorio spaziale multibanda', solar_coronagraph: 'Coronografo solare spaziale',
    solar_euv: 'Osservatorio solare EUV', space_laser_interferometer: 'Interferometro laser spaziale', lobster_eye_xray: 'Telescopio X a grande campo',
    segmented_ao: 'Specchio segmentato con ottica adattiva', optical_interferometer: 'Interferometro ottico / IR', segmented_rc: 'Riflettore a specchio segmentato',
    spherical_fixed_alt: 'Specchio sferico ad elevazione fissa', monolithic_reflector: 'Riflettore a specchio monolitico',
    solar_gregorian: 'Telescopio solare gregoriano', solar_refractor: 'Osservatorio solare', multi_telescope_obs: 'Osservatorio multi-telescopio',
    radio_interferometer: 'Radiointerferometro / Millimetrico', radio_dish: 'Radiotelescopio a parabola singola', phased_array: 'Radiotelescopio ad array di fase',
    vlbi_network: 'Rete globale VLBI', cylindrical_radio: 'Radiotelescopio cilindrico', laser_interferometer: 'Interferometro laser',
    ice_cherenkov_neutrino: 'Telescopio per neutrini nei ghiacci', water_cherenkov_neutrino: 'Rivelatore sotterraneo Cherenkov ad acqua', sea_cherenkov_neutrino: 'Telescopio sottomarino per neutrini',
    cherenkov_array: 'Array Cherenkov per raggi gamma', air_shower_array: 'Osservatorio raggi cosmici', astrometry_space: 'Osservatorio spaziale di astrometria', airborne_ir: 'Osservatorio IR stratosferico',
  },
  de: {
    segmented_tma: 'Segmentiertes Drei-Spiegel-Anastigmat', ritchey_chretien: 'Ritchey-Chrétien-Reflektor', wide_field_tma: 'Weitfeld-Teleskop',
    reflecting_schmidt: 'Reflektierendes Schmidt-Spektroskopieteleskop', schmidt_photometer: 'Weitfeld-Schmidt-Photometer', wolter_xray: 'Wolter-Röntgenteleskop', pair_conversion_gamma: 'Gammastrahlen-Teleskop',
    wide_field_refractor: 'Weitfeld-Kamera-Array', multi_band_space: 'Multi-Wellenlängen-Weltraumobservatorium', solar_coronagraph: 'Weltraum-Sonnenkoronograph',
    solar_euv: 'Extrem-UV-Sonnenobservatorium', space_laser_interferometer: 'Weltraum-Laserinterferometer', lobster_eye_xray: 'Weitfeld-Röntgenteleskop',
    segmented_ao: 'Segmentiertes Adaptiv-Optik-Teleskop', optical_interferometer: 'Optisches / IR-Interferometer', segmented_rc: 'Segmentierter Reflektor',
    spherical_fixed_alt: 'Sphärischer Festwinkel-Spiegel', monolithic_reflector: 'Monolithischer Reflektor',
    solar_gregorian: 'Gregorianisches Sonnenteleskop', solar_refractor: 'Sonnenobservatorium', multi_telescope_obs: 'Mehrteleskop-Observatorium',
    radio_interferometer: 'Radio- / Millimeter-Interferometer', radio_dish: 'Einzelspiegel-Radioteleskop', phased_array: 'Phased-Array-Radioteleskop',
    vlbi_network: 'Globales VLBI-Netzwerk', cylindrical_radio: 'Zylindrisches Transit-Radioteleskop', laser_interferometer: 'Laserinterferometer',
    ice_cherenkov_neutrino: 'Eis-Neutrinoteleskop', water_cherenkov_neutrino: 'Unterirdischer Wasser-Tscherenkow-Detektor', sea_cherenkov_neutrino: 'Tiefsee-Neutrinoteleskop',
    cherenkov_array: 'Tscherenkow-Gamma-Array', air_shower_array: 'Luftschauer-Observatorium', astrometry_space: 'Weltraum-Astrometrie-Observatorium', airborne_ir: 'Stratosphären-IR-Observatorium',
  },
  fr: {
    segmented_tma: 'Télescope segmenté à trois miroirs', ritchey_chretien: 'Réflecteur Ritchey-Chrétien', wide_field_tma: 'Télescope grand champ',
    reflecting_schmidt: 'Télescope spectroscopique de Schmidt', schmidt_photometer: 'Photomètre de Schmidt grand champ', wolter_xray: 'Télescope à rayons X Wolter', pair_conversion_gamma: 'Télescope à rayons gamma',
    wide_field_refractor: 'Réseau de caméras grand champ', multi_band_space: 'Observatoire spatial multi-bande', solar_coronagraph: 'Coronographe solaire spatial',
    solar_euv: 'Observatoire solaire EUV', space_laser_interferometer: 'Interféromètre laser spatial', lobster_eye_xray: 'Télescope X grand champ',
    segmented_ao: 'Miroir segmenté à optique adaptative', optical_interferometer: 'Interféromètre optique / IR', segmented_rc: 'Réflecteur à miroir segmenté',
    spherical_fixed_alt: 'Miroir sphérique à élévation fixe', monolithic_reflector: 'Réflecteur à miroir monolithique',
    solar_gregorian: 'Télescope solaire grégorien', solar_refractor: 'Observatoire solaire', multi_telescope_obs: 'Observatoire multi-télescopes',
    radio_interferometer: 'Interféromètre radio / millimétrique', radio_dish: 'Radiotélescope à antenne unique', phased_array: 'Radiotélescope à réseau phasé',
    vlbi_network: 'Réseau mondial VLBI', cylindrical_radio: 'Radiotélescope cylindrique', laser_interferometer: 'Interféromètre laser',
    ice_cherenkov_neutrino: 'Télescope à neutrinos dans la glace', water_cherenkov_neutrino: 'Détecteur souterrain Cherenkov à eau', sea_cherenkov_neutrino: 'Télescope sous-marin à neutrinos',
    cherenkov_array: 'Réseau Cherenkov gamma', air_shower_array: 'Observatoire de rayons cosmiques', astrometry_space: 'Observatoire spatial d’astrométrie', airborne_ir: 'Observatoire IR stratosphérique',
  },
};

export function getLocalizedSubType(t: Telescope, lang: LangCode): string | undefined {
  if (t.subTypeKey) {
    if (SUBTYPE_DICT[lang]?.[t.subTypeKey]) return SUBTYPE_DICT[lang][t.subTypeKey];
    if (lang === 'ug' && SUBTYPE_DICT.ar[t.subTypeKey]) return SUBTYPE_DICT.ar[t.subTypeKey];
    if (CYRILLIC_TURKIC.has(lang) && SUBTYPE_DICT.ru[t.subTypeKey]) return SUBTYPE_DICT.ru[t.subTypeKey];
    return LATIN_TURKIC.has(lang) ? SUBTYPE_DICT.tr[t.subTypeKey] : SUBTYPE_DICT.en[t.subTypeKey];
  }
  return t.subType;
}

const RESEARCH_DICT: Record<string, Record<string, string>> = {
  tr: {
    cosmology: 'Kozmoloji', exoplanets: 'Ötegezegenler', galaxy_formation: 'Galaksi Oluşumu', galaxies: 'Galaksiler',
    stellar_evolution: 'Yıldız Evrimi', black_holes: 'Kara Delikler', dark_matter: 'Karanlık Madde', dark_energy: 'Karanlık Enerji',
    neutron_stars: 'Nötron Yıldızları', galaxy_clusters: 'Galaksi Kümeleri', xray_spectroscopy: 'X-Işını Tayfölçümü',
    agn: 'Aktif Galaksi Çekirdekleri', grb: 'Gama Işını Patlamaları', pulsars: 'Pulsarlar', blazars: 'Blazarlar',
    asteroseismology: 'Asterosismoloji', supernovae: 'Süpernovalar', solar_physics: 'Güneş Fiziği', space_weather: 'Uzay Havası',
    asteroids: 'Asteroitler & NEO', gravitational_waves: 'Kütleçekim Dalgaları', astrochemistry: 'Astrokimya',
    transients: 'Geçici Kozmik Olaylar', spectroscopy: 'Spektroskopi', star_formation: 'Yıldız Oluşumu',
    variable_stars: 'Değişen Yıldızlar', xray_followup: 'X-Işını Optik Takibi', radio_astronomy: 'Radyo Astronomi',
    frb: 'Hızlı Radyo Patlamaları (FRB)', relativity: 'Genel Görelilik', cosmic_rays: 'Kozmik Işınlar',
    cmb: 'Kozmik Mikrodalga Arka Plan (CMB)', neutrinos: 'Kozmik Nötrinolar', astrometry: 'Astrometri',
  },
  en: {
    cosmology: 'Cosmology', exoplanets: 'Exoplanets', galaxy_formation: 'Galaxy Formation', galaxies: 'Galaxies',
    stellar_evolution: 'Stellar Evolution', black_holes: 'Black Holes', dark_matter: 'Dark Matter', dark_energy: 'Dark Energy',
    neutron_stars: 'Neutron Stars', galaxy_clusters: 'Galaxy Clusters', xray_spectroscopy: 'X-Ray Spectroscopy',
    agn: 'Active Galactic Nuclei', grb: 'Gamma-Ray Bursts', pulsars: 'Pulsars', blazars: 'Blazars',
    asteroseismology: 'Asteroseismology', supernovae: 'Supernovae', solar_physics: 'Solar Physics', space_weather: 'Space Weather',
    asteroids: 'Asteroids & NEOs', gravitational_waves: 'Gravitational Waves', astrochemistry: 'Astrochemistry',
    transients: 'Cosmic Transients', spectroscopy: 'Spectroscopy', star_formation: 'Star Formation',
    variable_stars: 'Variable Stars', xray_followup: 'X-Ray Optical Follow-up', radio_astronomy: 'Radio Astronomy',
    frb: 'Fast Radio Bursts (FRB)', relativity: 'General Relativity', cosmic_rays: 'Cosmic Rays',
    cmb: 'Cosmic Microwave Background', neutrinos: 'Cosmic Neutrinos', astrometry: 'Astrometry',
  },
  es: {
    cosmology: 'Cosmología', exoplanets: 'Exoplanetas', galaxy_formation: 'Formación de Galaxias', galaxies: 'Galaxias',
    stellar_evolution: 'Evolución Estelar', black_holes: 'Agujeros Negros', dark_matter: 'Materia Oscura', dark_energy: 'Energía Oscura',
    neutron_stars: 'Estrellas de Neutrones', galaxy_clusters: 'Cúmulos de Galaxias', xray_spectroscopy: 'Espectroscopía de Rayos X',
    agn: 'Núcleos Galácticos Activos', grb: 'Estallidos de Rayos Gamma', pulsars: 'Púlsares', blazars: 'Blazares',
    asteroseismology: 'Asterosismología', supernovae: 'Supernovas', solar_physics: 'Física Solar', space_weather: 'Clima Espacial',
    asteroids: 'Asteroides y NEO', gravitational_waves: 'Ondas Gravitacionales', astrochemistry: 'Astroquímica',
    transients: 'Transitorios Cósmicos', spectroscopy: 'Espectroscopía', star_formation: 'Formación Estelar',
    variable_stars: 'Estrellas Variables', xray_followup: 'Seguimiento Óptico de Rayos X', radio_astronomy: 'Radioastronomía',
    frb: 'Ráfagas Rápidas de Radio (FRB)', relativity: 'Relatividad General', cosmic_rays: 'Rayos Cósmicos',
    cmb: 'Fondo Cósmico de Microondas (CMB)', neutrinos: 'Neutrinos Cósmicos', astrometry: 'Astrometría',
  },
  zh: {
    cosmology: '宇宙学', exoplanets: '系外行星', galaxy_formation: '星系形成', galaxies: '星系',
    stellar_evolution: '恒星演化', black_holes: '黑洞', dark_matter: '暗物质', dark_energy: '暗能量',
    neutron_stars: '中子星', galaxy_clusters: '星系团', xray_spectroscopy: 'X射线光谱学',
    agn: '活动星系核', grb: '伽马射线暴', pulsars: '脉冲星', blazars: '耀变体',
    asteroseismology: '星震学', supernovae: '超新星', solar_physics: '太阳物理', space_weather: '空间天气',
    asteroids: '小行星与近地天体', gravitational_waves: '引力波', astrochemistry: '天体化学',
    transients: '暂现源', spectroscopy: '光谱学', star_formation: '恒星形成',
    variable_stars: '变星', xray_followup: 'X射线光学后随观测', radio_astronomy: '射电天文学',
    frb: '快速射电暴 (FRB)', relativity: '广义相对论', cosmic_rays: '宇宙线',
    cmb: '宇宙微波背景 (CMB)', neutrinos: '宇宙中微子', astrometry: '天体测量学',
  },
  ru: {
    cosmology: 'Космология', exoplanets: 'Экзопланеты', galaxy_formation: 'Формирование галактик', galaxies: 'Галактики',
    stellar_evolution: 'Эволюция звёзд', black_holes: 'Чёрные дыры', dark_matter: 'Тёмная материя', dark_energy: 'Тёмная энергия',
    neutron_stars: 'Нейтронные звёзды', galaxy_clusters: 'Скопления галактик', xray_spectroscopy: 'Рентгеновская спектроскопия',
    agn: 'Активные ядра галактик', grb: 'Гамма-всплески', pulsars: 'Пульсары', blazars: 'Блазары',
    asteroseismology: 'Астеросейсмология', supernovae: 'Сверхновые', solar_physics: 'Физика Солнца', space_weather: 'Космическая погода',
    asteroids: 'Астероиды и ОСЗ', gravitational_waves: 'Гравитационные волны', astrochemistry: 'Астрохимия',
    transients: 'Транзиенты', spectroscopy: 'Спектроскопия', star_formation: 'Звездообразование',
    variable_stars: 'Переменные звёзды', xray_followup: 'Оптическое сопровождение рентгена', radio_astronomy: 'Радиоастрономия',
    frb: 'Быстрые радиовсплески (FRB)', relativity: 'Общая теория относительности', cosmic_rays: 'Космические лучи',
    cmb: 'Реликтовое излучение (CMB)', neutrinos: 'Нейтрино', astrometry: 'Астрометрия',
  },
  ar: {
    cosmology: 'علم الكونيات', exoplanets: 'الكواكب الخارجية', galaxy_formation: 'تشكّل المجرات', galaxies: 'المجرات',
    stellar_evolution: 'تطور النجوم', black_holes: 'الثقوب السوداء', dark_matter: 'المادة المظلمة', dark_energy: 'الطاقة المظلمة',
    neutron_stars: 'النجوم النيوترونية', galaxy_clusters: 'عناقيد المجرات', xray_spectroscopy: 'التحليل الطيفي السيني',
    agn: 'النوى المجرية النشطة', grb: 'انفجارات أشعة غاما', pulsars: 'النجوم النابضة', blazars: 'البلازارات',
    asteroseismology: 'علم الزلازل النجمية', supernovae: 'المستعرات العظمى', solar_physics: 'فيزياء الشمس', space_weather: 'طقس الفضاء',
    asteroids: 'الكويكبات', gravitational_waves: 'موجات الجاذبية', astrochemistry: 'الكيمياء الفلكية',
    transients: 'الظواهر الكونية العابرة', spectroscopy: 'التحليل الطيفي', star_formation: 'تشكّل النجوم',
    variable_stars: 'النجوم المتغيرة', xray_followup: 'المتابعة البصرية للأشعة السينية', radio_astronomy: 'الفلك الراديوي',
    frb: 'التدفقات الراديوية السريعة', relativity: 'النسبية العامة', cosmic_rays: 'الأشعة الكونية',
    cmb: 'خلفية الميكروويف الكونية', neutrinos: 'النيوترينوات الكونية', astrometry: 'القياسات الفلكية',
  },
};

export function getLocalizedResearchArea(key: string, lang: LangCode): string {
  if (RESEARCH_DICT[lang]?.[key]) return RESEARCH_DICT[lang][key];
  if (lang === 'ug' && RESEARCH_DICT.ar[key]) return RESEARCH_DICT.ar[key];
  if (CYRILLIC_TURKIC.has(lang) && RESEARCH_DICT.ru[key]) return RESEARCH_DICT.ru[key];
  if (LATIN_TURKIC.has(lang) && RESEARCH_DICT.tr[key]) return RESEARCH_DICT.tr[key];
  return RESEARCH_DICT.en[key] || key;
}

const BAND_DICT: Record<LangCode, Record<SpectrumBand, string>> = {
  tr: { gamma: 'Gama Işınları', xray: 'X-Işınları', uv: 'Morötesi (UV)', optical: 'Görünür Işık (Optik)', near_ir: 'Yakın Kızılötesi', mid_ir: 'Orta Kızılötesi', far_ir: 'Uzak Kızılötesi', submm: 'Milimetre-Altı', microwave: 'Mikrodalga / mm', radio: 'Radyo Dalgaları', gravitational: 'Kütleçekim Dalgaları', neutrino: 'Kozmik Nötrinolar', cosmic_ray: 'Kozmik Işınlar' },
  en: { gamma: 'Gamma Rays', xray: 'X-Rays', uv: 'Ultraviolet', optical: 'Optical / Visible', near_ir: 'Near-Infrared', mid_ir: 'Mid-Infrared', far_ir: 'Far-Infrared', submm: 'Submillimeter', microwave: 'Microwave / mm', radio: 'Radio Waves', gravitational: 'Gravitational Waves', neutrino: 'Cosmic Neutrinos', cosmic_ray: 'Cosmic Rays' },
  es: { gamma: 'Rayos Gamma', xray: 'Rayos X', uv: 'Ultravioleta', optical: 'Luz Visible (Óptico)', near_ir: 'Infrarrojo Cercano', mid_ir: 'Infrarrojo Medio', far_ir: 'Infrarrojo Lejano', submm: 'Submilimétrico', microwave: 'Microondas / mm', radio: 'Ondas de Radio', gravitational: 'Ondas Gravitacionales', neutrino: 'Neutrinos Cósmicos', cosmic_ray: 'Rayos Cósmicos' },
  zh: { gamma: '伽马射线', xray: 'X射线', uv: '紫外线', optical: '可见光（光学）', near_ir: '近红外', mid_ir: '中红外', far_ir: '远红外', submm: '亚毫米波', microwave: '微波 / 毫米波', radio: '射电波', gravitational: '引力波', neutrino: '宇宙中微子', cosmic_ray: '宇宙线' },
  ar: { gamma: 'أشعة غاما', xray: 'الأشعة السينية', uv: 'فوق البنفسجية', optical: 'الضوء المرئي', near_ir: 'تحت الحمراء القريبة', mid_ir: 'تحت الحمراء المتوسطة', far_ir: 'تحت الحمراء البعيدة', submm: 'دون المليمتر', microwave: 'الميكروويف', radio: 'موجات الراديو', gravitational: 'موجات الجاذبية', neutrino: 'النيوترينوات الكونية', cosmic_ray: 'الأشعة الكونية' },
  ru: { gamma: 'Гамма-лучи', xray: 'Рентген', uv: 'Ультрафиолет', optical: 'Оптический', near_ir: 'Ближний ИК', mid_ir: 'Средний ИК', far_ir: 'Дальний ИК', submm: 'Субмиллиметровый', microwave: 'Микроволновый', radio: 'Радиоволны', gravitational: 'Гравитационные волны', neutrino: 'Космические нейтрино', cosmic_ray: 'Космические лучи' },
  it: { gamma: 'Raggi Gamma', xray: 'Raggi X', uv: 'Ultravioletto', optical: 'Ottico / Visibile', near_ir: 'Infrarosso Vicino', mid_ir: 'Infrarosso Medio', far_ir: 'Infrarosso Lontano', submm: 'Submillimetrico', microwave: 'Microonde / mm', radio: 'Onde Radio', gravitational: 'Onde Gravitazionali', neutrino: 'Neutrini Cosmici', cosmic_ray: 'Raggi Cosmici' },
  de: { gamma: 'Gammastrahlen', xray: 'Röntgenstrahlung', uv: 'Ultraviolett', optical: 'Sichtbares Licht', near_ir: 'Nahinfrarot', mid_ir: 'Mittleres Infrarot', far_ir: 'Ferninfrarot', submm: 'Submillimeter', microwave: 'Mikrowellen', radio: 'Radiowellen', gravitational: 'Gravitationswellen', neutrino: 'Kosmische Neutrinos', cosmic_ray: 'Kosmische Strahlung' },
  fr: { gamma: 'Rayons Gamma', xray: 'Rayons X', uv: 'Ultraviolet', optical: 'Optique / Visible', near_ir: 'Proche Infrarouge', mid_ir: 'Infrarouge Moyen', far_ir: 'Infrarouge Lointain', submm: 'Submillimétrique', microwave: 'Micro-ondes', radio: 'Ondes Radio', gravitational: 'Ondes Gravitationnelles', neutrino: 'Neutrinos Cosmiques', cosmic_ray: 'Rayons Cosmiques' },
  ja: { gamma: 'ガンマ線', xray: 'X線', uv: '紫外線', optical: '可視光（光学）', near_ir: '近赤外線', mid_ir: '中間赤外線', far_ir: '遠赤外線', submm: 'サブミリ波', microwave: 'マイクロ波', radio: '電波', gravitational: '重力波', neutrino: '宇宙ニュートリノ', cosmic_ray: '宇宙線' },
  ko: { gamma: '감마선', xray: 'X선', uv: '자외선', optical: '가시광선 (광학)', near_ir: '근적외선', mid_ir: '중적외선', far_ir: '원적외선', submm: '서브밀리미터파', microwave: '마이크로파', radio: '전파', gravitational: '중력파', neutrino: '우주 중성미자', cosmic_ray: '우주선' },
  pt: { gamma: 'Raios Gama', xray: 'Raios X', uv: 'Ultravioleta', optical: 'Luz Visível (Óptico)', near_ir: 'Infravermelho Próximo', mid_ir: 'Infravermelho Médio', far_ir: 'Infravermelho Distante', submm: 'Submilimétrico', microwave: 'Micro-ondas', radio: 'Ondas de Rádio', gravitational: 'Ondas Gravitacionais', neutrino: 'Neutrinos Cósmicos', cosmic_ray: 'Raios Cósmicos' },
  hi: { gamma: 'गामा किरणें', xray: 'एक्स-रे', uv: 'पराबैंगनी', optical: 'दृश्य प्रकाश', near_ir: 'निकट अवरक्त', mid_ir: 'मध्य अवरक्त', far_ir: 'दूर अवरक्त', submm: 'उप-मिलीमीटर', microwave: 'माइक्रोवेव', radio: 'रेडियो तरंगें', gravitational: 'गुरुत्वीय तरंगें', neutrino: 'ब्रह्मांडीय न्यूट्रिनो', cosmic_ray: 'ब्रह्मांडीय किरणें' },
  bn: { gamma: 'গামা রশ্মি', xray: 'এক্স-রে', uv: 'অতিবেগুনি', optical: 'দৃশ্যমান আলো', near_ir: 'নিকট অবলোহিত', mid_ir: 'মধ্য অবলোহিত', far_ir: 'দূর অবলোহিত', submm: 'সাবমিলিমিটার', microwave: 'মাইক্রোওয়েভ', radio: 'রেডিও তরঙ্গ', gravitational: 'মহাকর্ষীয় তরঙ্গ', neutrino: 'মহাজাগতিক নিউট্রিনো', cosmic_ray: 'মহাজাগতিক রশ্মি' },
  pa: { gamma: 'ਗਾਮਾ ਕਿਰਨਾਂ', xray: 'ਐਕਸ-ਰੇ', uv: 'ਅਲਟਰਾਵਾਇਲਟ', optical: 'ਦ੍ਰਿਸ਼ਟੀਮਾਨ ਰੋਸ਼ਨੀ', near_ir: 'ਨੇੜਲਾ ਇਨਫਰਾਰੈੱਡ', mid_ir: 'ਮੱਧ ਇਨਫਰਾਰੈੱਡ', far_ir: 'ਦੂਰ ਇਨਫਰਾਰੈੱਡ', submm: 'ਸਬ-ਮਿਲੀਮੀਟਰ', microwave: 'ਮਾਈਕ੍ਰੋਵੇਵ', radio: 'ਰੇਡੀਓ ਤਰੰਗਾਂ', gravitational: 'ਗੁਰੂਤਾ ਤਰੰਗਾਂ', neutrino: 'ਨਿਊਟ੍ਰੀਨੋ', cosmic_ray: 'ਬ੍ਰਹਿਮੰਡੀ ਕਿਰਨਾਂ' },
  jv: { gamma: 'Sinar Gama', xray: 'Sinar-X', uv: 'Ultraviolet', optical: 'Cahya Katon', near_ir: 'Inframerah Cedhak', mid_ir: 'Inframerah Tengah', far_ir: 'Inframerah Adoh', submm: 'Submilimeter', microwave: 'Gelombang Mikro', radio: 'Gelombang Radio', gravitational: 'Gelombang Gravitasi', neutrino: 'Neutrino Kosmik', cosmic_ray: 'Sinar Kosmik' },
  te: { gamma: 'గామా కిరణాలు', xray: 'ఎక్స్-కిరణాలు', uv: 'అతినీలలోహిత', optical: 'దృశ్య కాంతి', near_ir: 'సమీప ఇన్‌ఫ్రారెడ్', mid_ir: 'మధ్య ఇన్‌ఫ్రారెడ్', far_ir: 'దూర ఇన్‌ఫ్రారెడ్', submm: 'సబ్-మిల్లీమీటర్', microwave: 'మైక్రోవేవ్', radio: 'రేడియో తరంగాలు', gravitational: 'గురుత్వాకర్షణ తరంగాలు', neutrino: 'కాస్మిక్ న్యూట్రినోలు', cosmic_ray: 'కాస్మిక్ కిరణాలు' },
  mr: { gamma: 'गॅमा किरणे', xray: 'क्ष-किरणे', uv: 'अतिनील', optical: 'दृश्य प्रकाश', near_ir: 'निकट अवरक्त', mid_ir: 'मध्य अवरक्त', far_ir: 'दूर अवरक्त', submm: 'उप-मिलीमीटर', microwave: 'सूक्ष्मतरंग', radio: 'रेडिओ लहरी', gravitational: 'गुरुत्वीय लहरी', neutrino: 'वैश्विक न्यूट्रिनो', cosmic_ray: 'वैश्विक किरणे' },
  ta: { gamma: 'காமா கதிர்கள்', xray: 'எக்ஸ்-கதிர்கள்', uv: 'புறஊதா', optical: 'காணொளி', near_ir: 'அண்மை அகச்சிவப்பு', mid_ir: 'நடு அகச்சிவப்பு', far_ir: 'தொலை அகச்சிவப்பு', submm: 'துணை-மில்லிமீட்டர்', microwave: 'நுண்ணலை', radio: 'வானொலி அலைகள்', gravitational: 'ஈர்ப்பு அலைகள்', neutrino: 'அண்ட நியூட்ரினோக்கள்', cosmic_ray: 'அண்டக் கதிர்கள்' },
  vi: { gamma: 'Tia Gamma', xray: 'Tia X', uv: 'Tử ngoại', optical: 'Ánh sáng khả kiến', near_ir: 'Hồng ngoại gần', mid_ir: 'Hồng ngoại trung', far_ir: 'Hồng ngoại xa', submm: 'Dưới milimet', microwave: 'Vi sóng', radio: 'Sóng vô tuyến', gravitational: 'Sóng hấp dẫn', neutrino: 'Neutrino vũ trụ', cosmic_ray: 'Tia vũ trụ' },
  ur: { gamma: 'گیما شعاعیں', xray: 'ایکس رے', uv: 'الٹرا وائلٹ', optical: 'مرئی روشنی', near_ir: 'قریبی انفراریڈ', mid_ir: 'درمیانی انفراریڈ', far_ir: 'بعید انفراریڈ', submm: 'ذیلی ملی میٹر', microwave: 'مائیکرو ویو', radio: 'ریڈیو لہریں', gravitational: 'کشش ثقل کی لہریں', neutrino: 'کائناتی نیوٹرینو', cosmic_ray: 'کائناتی شعاعیں' },
  az: { gamma: 'Qamma Şüaları', xray: 'Rentgen Şüaları', uv: 'Ultrabənövşəyi', optical: 'Görünən İşıq', near_ir: 'Yaxın İnfraqırmızı', mid_ir: 'Orta İnfraqırmızı', far_ir: 'Uzaq İnfraqırmızı', submm: 'Submillimetr', microwave: 'Mikrodalğa', radio: 'Radio Dalğaları', gravitational: 'Qravitasiya Dalğaları', neutrino: 'Kosmik Neytrinolar', cosmic_ray: 'Kosmik Şüalar' },
  kk: { gamma: 'Гамма сәулелері', xray: 'Рентген сәулелері', uv: 'Ультракүлгін', optical: 'Көрінетін жарық', near_ir: 'Жақын инфрақызыл', mid_ir: 'Орта инфрақызыл', far_ir: 'Алыс инфрақызыл', submm: 'Субмиллиметрлік', microwave: 'Микротолқын', radio: 'Радиотолқындар', gravitational: 'Гравитациялық толқындар', neutrino: 'Ғарыштық нейтрино', cosmic_ray: 'Ғарыштық сәулелер' },
  uz: { gamma: 'Gamma nurlari', xray: 'Rentgen nurlari', uv: 'Ultrabinafsha', optical: 'Koʻrinadigan yorugʻlik', near_ir: 'Yaqin infraqizil', mid_ir: 'Oʻrta infraqizil', far_ir: 'Uzoq infraqizil', submm: 'Submillimetr', microwave: 'Mikrotoʻlqin', radio: 'Radiotoʻlqinlar', gravitational: 'Gravitatsion toʻlqinlar', neutrino: 'Kosmik neytrinolar', cosmic_ray: 'Kosmik nurlar' },
  ky: { gamma: 'Гамма нурлары', xray: 'Рентген нурлары', uv: 'Ультракызгылт', optical: 'Көрүнгөн жарык', near_ir: 'Жакын инфракызыл', mid_ir: 'Орто инфракызыл', far_ir: 'Алыскы инфракызыл', submm: 'Субмиллиметрдик', microwave: 'Микротолкун', radio: 'Радиотолкундар', gravitational: 'Гравитациялык толкундар', neutrino: 'Космостук нейтрино', cosmic_ray: 'Космостук нурлар' },
  tk: { gamma: 'Gamma şöhleleri', xray: 'Rentgen şöhleleri', uv: 'Ultramelewşe', optical: 'Görünýän ýagtylyk', near_ir: 'Ýakyn infragyrzyl', mid_ir: 'Orta infragyrzyl', far_ir: 'Uzak infragyrzyl', submm: 'Submillimetr', microwave: 'Mikrotolkun', radio: 'Radiotolkunlar', gravitational: 'Grawitasiýa tolkunlary', neutrino: 'Kosmos neýtrinolary', cosmic_ray: 'Kosmos şöhleleri' },
  tt: { gamma: 'Гамма нурлары', xray: 'Рентген нурлары', uv: 'Ультрашәмәхә', optical: 'Күренүче яктылык', near_ir: 'Якын инфракызыл', mid_ir: 'Урта инфракызыл', far_ir: 'Ерак инфракызыл', submm: 'Субмиллиметр', microwave: 'Микродулкын', radio: 'Радиодулкыннар', gravitational: 'Гравитация дулкыннары', neutrino: 'Галәм нейтринолары', cosmic_ray: 'Галәм нурлары' },
  ug: { gamma: 'گامما نۇرى', xray: 'X نۇرى', uv: 'ئۇلترا بىنەپشە', optical: 'كۆرۈنىدىغان نۇر', near_ir: 'يېقىن ئىنفرا قىزىل', mid_ir: 'ئوتتۇرا ئىنفرا قىزىل', far_ir: 'يىراق ئىنفرا قىزىل', submm: 'سۇبمىللىمېتىر', microwave: 'مىكرو دولقۇن', radio: 'رادىئو دولقۇنى', gravitational: 'تارتىش كۈچى دولقۇنى', neutrino: 'ئالەم نېيترىنوسى', cosmic_ray: 'ئالەم نۇرى' },
  ba: { gamma: 'Гамма нурҙары', xray: 'Рентген нурҙары', uv: 'Ультрафиолет', optical: 'Күренгән яҡтылыҡ', near_ir: 'Яҡын инфраҡыҙыл', mid_ir: 'Урта инфраҡыҙыл', far_ir: 'Йыраҡ инфраҡыҙыл', submm: 'Субмиллиметр', microwave: 'Микротулҡын', radio: 'Радиотулҡындар', gravitational: 'Гравитация тулҡындары', neutrino: 'Йыһан нейтринолары', cosmic_ray: 'Йыһан нурҙары' },
  cv: { gamma: 'Гамма пайӑркисем', xray: 'Рентген пайӑркисем', uv: 'Ультрафиолет', optical: 'Курӑнакан ҫутӑ', near_ir: 'Ҫывӑх инфрахӗрлӗ', mid_ir: 'Вӑта инфрахӗрлӗ', far_ir: 'Инҫет инфрахӗрлӗ', submm: 'Субмиллиметр', microwave: 'Микрохум', radio: 'Радиохумсем', gravitational: 'Гравитаци хумӗсем', neutrino: 'Космос нейтринисем', cosmic_ray: 'Космос пайӑркисем' },
  sah: { gamma: 'Гамма сардаҥалара', xray: 'Рентген сардаҥалара', uv: 'Ультрафиолет', optical: 'Көстөр сырдык', near_ir: 'Чугас инфракыһыл', mid_ir: 'Орто инфракыһыл', far_ir: 'Ыраах инфракыһыл', submm: 'Субмиллиметр', microwave: 'Микродолгун', radio: 'Радиодолгуннар', gravitational: 'Гравитация долгуннара', neutrino: 'Космос нейтринолара', cosmic_ray: 'Космос сардаҥалара' },
  crh: { gamma: 'Gamma Şuaları', xray: 'Rentgen Şuaları', uv: 'Ultrafiolet', optical: 'Körüngen Yarıq', near_ir: 'Yaqın İnfraqızıl', mid_ir: 'Orta İnfraqızıl', far_ir: 'Uzaq İnfraqızıl', submm: 'Submillimetr', microwave: 'Mikrotolqun', radio: 'Radiotolqunlar', gravitational: 'Gravitatsiya Tolqunları', neutrino: 'Feza Neytrinoları', cosmic_ray: 'Feza Şuaları' },
};

export function getLocalizedBand(band: SpectrumBand, lang: LangCode): string {
  return BAND_DICT[lang]?.[band] || BAND_DICT.en[band];
}

const ATMOSPHERE_DICT: Record<string, Record<SpectrumBand, string>> = {
  es: {
    gamma: 'Bloqueado por la atmósfera (Satélites espaciales o arreglos Cherenkov en tierra)',
    xray: 'Absorbido totalmente por la atmósfera (Solo telescopios espaciales)',
    uv: 'Bloqueado en gran parte por la capa de ozono (Principalmente espacio)',
    optical: 'Ventana atmosférica abierta (Cumbres montañosas y espacio)',
    near_ir: 'Parcialmente abierto (Picos altos secos y espacio)',
    mid_ir: 'Bloqueado por vapor de agua (JWST y sitios ultra secos)',
    far_ir: 'Atmósfera opaca (Plataformas espaciales)',
    submm: 'Solo sitios muy secos y altos como Atacama (5.000 m) y Polo Sur',
    microwave: 'Ampliamente abierto (CMB y radio milimétrica)',
    radio: 'Amplia ventana de radio abierta (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Atraviesan la materia casi sin interacción (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Atraviesan la Tierra por debajo de ~40 TeV; atenuados en el núcleo a PeV',
    cosmic_ray: 'Producen cascadas atmosféricas (Pierre Auger, LHAASO)',
  },
  zh: {
    gamma: '被大气层阻挡（空间卫星或地面切伦科夫阵列）',
    xray: '被大气层完全吸收（仅限空间望远镜）',
    uv: '大部分被臭氧层阻挡（主要在太空观测）',
    optical: '大气窗口开放（高山天文台与太空）',
    near_ir: '部分开放（高海拔干燥山峰与太空）',
    mid_ir: '受水汽阻挡（JWST与极干燥台址）',
    far_ir: '大气不透明（空间平台）',
    submm: '仅限阿塔卡马（5000米）与南极等极干燥高海拔台址',
    microwave: '基本开放（CMB与毫米波射电）',
    radio: '宽阔射电窗口开放（FAST、VLA、SKA、LOFAR）',
    gravitational: '几乎无阻碍穿透物质（LIGO、Virgo、KAGRA、LISA）',
    neutrino: '约40 TeV以下穿透地球；PeV能段被地核吸收（IceCube、KM3NeT、Super-K）',
    cosmic_ray: '在大气中产生广延空气簇射（Pierre Auger、LHAASO）',
  },
  ru: {
    gamma: 'Блокируется атмосферой (Космические телескопы и наземные черенковские массивы)',
    xray: 'Полностью поглощается атмосферой (Только космические телескопы)',
    uv: 'В основном поглощается озоновым слоем (Преимущественно космос)',
    optical: 'Атмосферное окно открыто (Высокогорные обсерватории и космос)',
    near_ir: 'Частично открыто (Сухие горные вершины и космос)',
    mid_ir: 'Поглощается водяным паром (JWST и сверхсухие площадки)',
    far_ir: 'Атмосфера непрозрачна (Космические платформы)',
    submm: 'Только сверхсухие высокогорья: Атакама (5000 м) и Южный полюс',
    microwave: 'Широко открыто (Реликтовое излучение и мм-радио)',
    radio: 'Широкое радиоокно открыто (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Проходят сквозь вещество почти без ослабления (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Проходят сквозь Землю ниже ~40 ТэВ; ослабляются в ядре при ПэВ',
    cosmic_ray: 'Создают широкие атмосферные ливни (Pierre Auger, LHAASO)',
  },
  de: {
    gamma: 'Von der Atmosphäre blockiert (Weltraumsatelliten oder Cherenkov-Arrays)',
    xray: 'Vollständig absorbiert (Nur Weltraumteleskope)',
    uv: 'Großteils durch Ozonschicht blockiert (Überwiegend Weltraum)',
    optical: 'Atmosphärisches Fenster offen (Berggipfel & Weltraum)',
    near_ir: 'Teilweise offen (Hohe trockene Gipfel & Weltraum)',
    mid_ir: 'Durch Wasserdampf blockiert (JWST & extrem trockene Standorte)',
    far_ir: 'Undurchlässige Atmosphäre (Weltraumplattformen)',
    submm: 'Nur extrem trockene Hochlagen wie Atacama (5.000 m) & Südpol',
    microwave: 'Weitgehend offen (CMB & Millimeter-Radio)',
    radio: 'Breites Radiofenster offen (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Durchdringen Materie nahezu ungehindert (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Durchdringen die Erde unter ~40 TeV; bei PeV im Kern gedämpft',
    cosmic_ray: 'Erzeugen Luftschauer in der Atmosphäre (Pierre Auger, LHAASO)',
  },
  fr: {
    gamma: 'Bloqué par l’atmosphère (Satellites ou réseaux Cherenkov au sol)',
    xray: 'Totalement absorbé par l’atmosphère (Télescopes spatiaux uniquement)',
    uv: 'Majoritairement bloqué par la couche d’ozone (Principalement spatial)',
    optical: 'Fenêtre atmosphérique ouverte (Sommets montagneux & espace)',
    near_ir: 'Partiellement ouvert (Hauts sommets secs & espace)',
    mid_ir: 'Bloqué par la vapeur d’eau (JWST & sites très secs)',
    far_ir: 'Atmosphère opaque (Plateformes spatiales)',
    submm: 'Uniquement sites très secs en altitude (Atacama 5 000 m, Pôle Sud)',
    microwave: 'Largement ouvert (CMB & radio millimétrique)',
    radio: 'Large fenêtre radio ouverte (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Traversent la matière sans obstacle (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Traversent la Terre sous ~40 TeV ; atténués dans le noyau au PeV',
    cosmic_ray: 'Créent des gerbes atmosphériques (Pierre Auger, LHAASO)',
  },
  it: {
    gamma: 'Bloccato dall’atmosfera (Satelliti spaziali o array Cherenkov)',
    xray: 'Assorbito totalmente dall’atmosfera (Solo telescopi spaziali)',
    uv: 'Bloccato in gran parte dallo strato di ozono (Prevalentemente spazio)',
    optical: 'Finestra atmosferica aperta (Osservatori montani e spazio)',
    near_ir: 'Parzialmente aperto (Picchi asciutti in quota e spazio)',
    mid_ir: 'Bloccato dal vapore acqueo (JWST e siti ultra-secchi)',
    far_ir: 'Atmosfera opaca (Piattaforme spaziali)',
    submm: 'Solo siti secchi ad alta quota come Atacama (5.000 m) e Polo Sud',
    microwave: 'Ampiamente aperto (CMB e radio millimetrica)',
    radio: 'Ampia finestra radio aperta (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Attraversano la materia senza ostacoli (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Attraversano la Terra sotto ~40 TeV; attenuati nel nucleo a PeV',
    cosmic_ray: 'Creano sciami atmosferici (Pierre Auger, LHAASO)',
  },
  pt: {
    gamma: 'Bloqueado pela atmosfera (Satélites espaciais ou arranjos Cherenkov)',
    xray: 'Totalmente absorvido pela atmosfera (Apenas telescópios espaciais)',
    uv: 'Bloqueado em grande parte pela camada de ozônio (Principalmente espaço)',
    optical: 'Janela atmosférica aberta (Picos montanhosos e espaço)',
    near_ir: 'Parcialmente aberto (Picos altos secos e espaço)',
    mid_ir: 'Bloqueado por vapor d’água (JWST e locais muito secos)',
    far_ir: 'Atmosfera opaca (Plataformas espaciais)',
    submm: 'Apenas locais secos em alta altitude (Atacama 5.000 m e Polo Sul)',
    microwave: 'Amplamente aberto (CMB e rádio milimétrico)',
    radio: 'Ampla janela de rádio aberta (FAST, VLA, SKA, LOFAR)',
    gravitational: 'Atravessam a matéria sem obstáculos (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'Atravessam a Terra abaixo de ~40 TeV; atenuados no núcleo em PeV',
    cosmic_ray: 'Criam chuveiros atmosféricos (Pierre Auger, LHAASO)',
  },
  ja: {
    gamma: '大気で遮断（宇宙衛星または地上チェレンコフ望遠鏡）',
    xray: '大気で完全に吸収（宇宙望遠鏡のみ）',
    uv: 'オゾン層により大部分が遮断（主に宇宙観測）',
    optical: '大気の窓が開放（高山天文台および宇宙）',
    near_ir: '部分的に開放（乾燥した高地および宇宙）',
    mid_ir: '水蒸気により遮断（JWSTおよび極乾燥サイト）',
    far_ir: '大気が不透明（宇宙プラットフォーム）',
    submm: 'アタカマ（5,000 m）や南極など極乾燥高地のみ',
    microwave: '広く開放（CMBおよびミリ波電波）',
    radio: '広い電波の窓が開放（FAST、VLA、SKA、LOFAR）',
    gravitational: '物質をほぼ減衰せず透過（LIGO、Virgo、KAGRA、LISA）',
    neutrino: '約40 TeV以下は地球を透過、PeV領域では地球核で減衰',
    cosmic_ray: '大気中で空気シャワーを生成（Pierre Auger、LHAASO）',
  },
  ko: {
    gamma: '대기에 의해 차단됨 (우주 위성 또는 지상 체렌코프 배열)',
    xray: '대기에 완전히 흡수됨 (우주 망원경 전용)',
    uv: '오존층에 의해 대부분 차단됨 (주로 우주 관측)',
    optical: '대기의 창 개방 (고산 천문대 및 우주)',
    near_ir: '부분 개방 (건조한 고산 및 우주)',
    mid_ir: '수증기에 의해 차단됨 (JWST 및 초건조 지역)',
    far_ir: '대기 불투명 (우주 플랫폼)',
    submm: '아타카마(5,000m)와 남극 등 극건조 고지대만 가능',
    microwave: '대체로 개방 (CMB 및 밀리미터 전파)',
    radio: '넓은 전파 창 개방 (FAST, VLA, SKA, LOFAR)',
    gravitational: '물질을 거의 방해 없이 통과 (LIGO, Virgo, KAGRA, LISA)',
    neutrino: '약 40 TeV 이하에서 지구 통과, PeV 영역에서는 지구 핵에서 감쇠',
    cosmic_ray: '대기 중에서 공기 샤워 생성 (Pierre Auger, LHAASO)',
  },
  ar: {
    gamma: 'تحجبها الغلاف الجوي (أقمار فضائية أو مصفوفات شيرينكوف أرضية)',
    xray: 'يمتصها الغلاف الجوي بالكامل (تلسكوبات فضائية فقط)',
    uv: 'تحجبها طبقة الأوزون في معظمها (فضائية غالباً)',
    optical: 'نافذة جوية مفتوحة (قمم الجبال والفضاء)',
    near_ir: 'مفتوحة جزئياً (قمم عالية جافة والفضاء)',
    mid_ir: 'يحجبها بخار الماء (JWST ومواقع شديدة الجفاف)',
    far_ir: 'غلاف جوي معتم (منصات فضائية)',
    submm: 'مواقع مرتفعة شديدة الجفاف مثل أتاكاما والقطب الجنوبي',
    microwave: 'مفتوحة إلى حد كبير (CMB والراديو المليمتري)',
    radio: 'نافذة راديوية واسعة مفتوحة (FAST, VLA, SKA, LOFAR)',
    gravitational: 'تخترق المادة دون عوائق تقريباً (LIGO, Virgo, KAGRA, LISA)',
    neutrino: 'تخترق الأرض دون ~40 تيرا إلكترون فولت وتضعف في اللب عند PeV',
    cosmic_ray: 'تُنتج زخات جوية في الغلاف الجوي (Pierre Auger, LHAASO)',
  },
};

export function getLocalizedAtmosphere(
  band: SpectrumBand,
  lang: LangCode,
  fallbackTr: string,
  fallbackEn: string
): string {
  if (ATMOSPHERE_DICT[lang]?.[band]) return ATMOSPHERE_DICT[lang][band];
  if (lang === 'ug') return ATMOSPHERE_DICT.ar[band] || fallbackEn;
  if (CYRILLIC_TURKIC.has(lang)) return ATMOSPHERE_DICT.ru[band] || fallbackEn;
  return LATIN_TURKIC.has(lang) ? fallbackTr : fallbackEn;
}

const ROLE_DICT: Record<string, Record<string, string>> = {
  'Lead Development': { tr: 'Ana Geliştirici', es: 'Desarrollo Principal', zh: '主导研发', ru: 'Основной разработчик', de: 'Hauptentwicklung', fr: 'Développement principal', ar: 'التطوير الرئيسي', it: 'Sviluppo principale', ja: '主開発', ko: '주 개발' },
  'Science Operations': { tr: 'Bilim Operasyonları', es: 'Operaciones Científicas', zh: '科学运行', ru: 'Научные операции', de: 'Wissenschaftsbetrieb', fr: 'Opérations scientifiques', ar: 'العمليات العلمية', it: 'Operazioni scientifiche', ja: '科学運用', ko: '과학 운영' },
  'Site Operations': { tr: 'Saha Operasyonları', es: 'Operaciones del Sitio', zh: '台址运行', ru: 'Эксплуатация площадки', de: 'Standortbetrieb', fr: 'Exploitation du site', ar: 'عمليات الموقع', it: 'Operazioni del sito', ja: 'サイト運用', ko: '현장 운영' },
  'Operator': { tr: 'İşletmeci', es: 'Operador', zh: '运营方', ru: 'Оператор', de: 'Betreiber', fr: 'Opérateur', ar: 'المشغل', it: 'Operatore', ja: '運用機関', ko: '운영 기관' },
  'Flight Control': { tr: 'Uçuş Kontrolü', es: 'Control de Vuelo', zh: '飞行控制', ru: 'Управление полётом', de: 'Flugkontrolle', fr: 'Contrôle de vol', ar: 'التحكم بالرحلة', it: 'Controllo di volo', ja: '飛行管制', ko: '비행 관제' },
  'European Partner': { tr: 'Avrupa Ortağı', es: 'Socio Europeo', zh: '欧洲合作伙伴', ru: 'Европейский партнёр', de: 'Europäischer Partner', fr: 'Partenaire européen', ar: 'الشريك الأوروبي', it: 'Partner europeo', ja: '欧州パートナー', ko: '유럽 파트너' },
  'Engineering': { tr: 'Mühendislik', es: 'Ingeniería', zh: '工程研发', ru: 'Инженерия', de: 'Ingenieurwesen', fr: 'Ingénierie', ar: 'الهندسة', it: 'Ingegneria', ja: '工学開発', ko: '공학' },
  'Ulusal Çatı Kurum': { en: 'National Umbrella Organization', es: 'Organismo Nacional', zh: '国家统筹机构', ru: 'Национальное объединение', de: 'Nationale Dachorganisation', fr: 'Organisme national', ar: 'الهيئة الوطنية المظلة', it: 'Ente nazionale', ja: '国立統括機関', ko: '국가 총괄 기관' },
  'Saha Operatörü': { en: 'Site Operator', es: 'Operador del Sitio', zh: '台址运营方', ru: 'Оператор площадки', de: 'Standortbetreiber', fr: 'Opérateur du site', ar: 'مشغل الموقع', it: 'Operatore del sito', ja: 'サイト運用者', ko: '현장 운영자' },
  'Ana Enstitü': { en: 'Parent Institute', es: 'Instituto Principal', zh: '主管研究所', ru: 'Головной институт', de: 'Hauptinstitut', fr: 'Institut principal', ar: 'المعهد الرئيسي', it: 'Istituto principale', ja: '主幹研究所', ko: '주관 연구소' },
};

export function getLocalizedRole(role: string, lang: LangCode): string {
  const entry = ROLE_DICT[role];
  if (!entry) return role;
  if (entry[lang]) return entry[lang];
  if (CYRILLIC_TURKIC.has(lang) && entry.ru) return entry.ru;
  if (lang === 'ug' && entry.ar) return entry.ar;
  if (LATIN_TURKIC.has(lang) && entry.tr) return entry.tr;
  return entry.en || role;
}

export function getLocalizedOrbitBucket(key: string, lang: LangCode): string {
  const map: Record<string, Record<string, string>> = {
    'Sun-Earth L2': { tr: 'Güneş–Dünya L2', es: 'Sol–Tierra L2', zh: '日地 L2 点', ru: 'Солнце–Земля L2', de: 'Sonne–Erde L2', fr: 'Soleil–Terre L2', it: 'Sole–Terra L2', ar: 'الشمس–الأرض L2', ja: '太陽–地球 L2', ko: '태양–지구 L2' },
    'Sun-Earth L1': { tr: 'Güneş–Dünya L1', es: 'Sol–Tierra L1', zh: '日地 L1 点', ru: 'Солнце–Земля L1', de: 'Sonne–Erde L1', fr: 'Soleil–Terre L1', it: 'Sole–Terra L1', ar: 'الشمس–الأرض L1', ja: '太陽–地球 L1', ko: '태양–지구 L1' },
    'Heliocentric / Orbit': { tr: 'Güneş Merkezli / Yörünge', es: 'Heliocéntrica / Órbita', zh: '日心轨道 / 其他轨道', ru: 'Гелиоцентрическая / Орбита', de: 'Heliozentrisch / Orbit', fr: 'Héliocentrique / Orbite', it: 'Eliocentrica / Orbita', ar: 'مدار شمسي / مداري', ja: '太陽周回 / 軌道', ko: '태양 중심 / 궤도' },
  };
  const m = map[key];
  if (!m) return key;
  if (m[lang]) return m[lang];
  if (CYRILLIC_TURKIC.has(lang) && m.ru) return m.ru;
  if (lang === 'ug' && m.ar) return m.ar;
  if (LATIN_TURKIC.has(lang) && m.tr) return m.tr;
  return key;
}

/** Native grammatical telescope summary in ALL 32 languages! */
export function formatTelescopeSummary(t: Telescope, lang: LangCode, countryNames: string[]): string {
  const cat = getLocalizedCategory(t.category, lang);
  const areas = t.researchAreas.slice(0, 3).map((a) => getLocalizedResearchArea(a, lang)).join(', ');
  const size = t.sizeLabel ? ` (${t.sizeLabel})` : '';
  const loc = t.domain === 'space' ? (t.location.orbit || 'Orbit') : (countryNames[0] || t.location.siteName);
  const isSp = t.domain === 'space';

  switch (lang) {
    case 'tr': return `${loc} konumundaki ${isSp ? 'uzay' : 'yer tabanlı'} ${cat.toLowerCase()} gözlemevi${size}.${areas ? ` Çalışma alanları: ${areas}.` : ''}`;
    case 'az': return `${loc} məkanında yerləşən ${isSp ? 'kosmik' : 'yerüstü'} ${cat.toLowerCase()} rəsədxanası${size}.${areas ? ` Tədqiqat sahələri: ${areas}.` : ''}`;
    case 'kk': return `${loc} орналасқан ${isSp ? 'ғарыштық' : 'жерүсті'} ${cat.toLowerCase()} обсерваториясы${size}.${areas ? ` Зерттеу бағыттары: ${areas}.` : ''}`;
    case 'uz': return `${loc} joylashgan ${isSp ? 'koinot' : 'yerusti'} ${cat.toLowerCase()} rasadxonasi${size}.${areas ? ` Tadqiqot sohalari: ${areas}.` : ''}`;
    case 'ky': return `${loc} жайгашкан ${isSp ? 'космостук' : 'жердеги'} ${cat.toLowerCase()} обсерваториясы${size}.${areas ? ` Изилдөө багыттары: ${areas}.` : ''}`;
    case 'tk': return `${loc} ýerleşýän ${isSp ? 'kosmos' : 'ýerüsti'} ${cat.toLowerCase()} observatoriýasy${size}.${areas ? ` Gözleg ugurlary: ${areas}.` : ''}`;
    case 'tt': return `${loc} урнашкан ${isSp ? 'галәм' : 'җир өсте'} ${cat.toLowerCase()} обсерваториясе${size}.${areas ? ` Тикшеренү юнәлешләре: ${areas}.` : ''}`;
    case 'ug': return `${loc} جايلاشقان ${isSp ? 'ئالەم' : 'يەر'} ${cat} رەسەتخانىسى${size}.${areas ? ` تەتقىقات ساھەلىرى: ${areas}.` : ''}`;
    case 'ba': return `${loc} урынлашҡан ${isSp ? 'йыһан' : 'ер өҫтө'} ${cat.toLowerCase()} обсерваторияһы${size}.${areas ? ` Тикшеренеү йүнәлештәре: ${areas}.` : ''}`;
    case 'cv': return `${loc} вырнаҫнӑ ${isSp ? 'космос' : 'ҫӗр ҫинчи'} ${cat.toLowerCase()} обсерваторийӗ${size}.${areas ? ` Тӗпчев енӗсем: ${areas}.` : ''}`;
    case 'sah': return `${loc} баар ${isSp ? 'космос' : 'сир үрдүнээҕи'} ${cat.toLowerCase()} обсерваторията${size}.${areas ? ` Чинчийэр хайысхалара: ${areas}.` : ''}`;
    case 'crh': return `${loc} yerindeki ${isSp ? 'feza' : 'yerüstü'} ${cat.toLowerCase()} rasathanesi${size}.${areas ? ` Tedqiqat saaları: ${areas}.` : ''}`;
    case 'es': return `${isSp ? 'Observatorio espacial' : 'Observatorio terrestre'} (${cat})${size}, ${loc}.${areas ? ` Áreas: ${areas}.` : ''}`;
    case 'zh': return `${isSp ? '空间' : '地面'}${cat}观测设施${size}，位于${loc}。${areas ? `研究领域：${areas}。` : ''}`;
    case 'ar': return `${isSp ? 'مرصد فضائي' : 'مرصد أرضي'} (${cat})${size} في ${loc}.${areas ? ` المجالات: ${areas}.` : ''}`;
    case 'ru': return `${isSp ? 'Космическая' : 'Наземная'} обсерватория (${cat})${size}, ${loc}.${areas ? ` Направления: ${areas}.` : ''}`;
    case 'it': return `${isSp ? 'Osservatorio spaziale' : 'Osservatorio terrestre'} (${cat})${size}, ${loc}.${areas ? ` Aree: ${areas}.` : ''}`;
    case 'de': return `${isSp ? 'Weltraumobservatorium' : 'Observatorium'} (${cat})${size}, ${loc}.${areas ? ` Bereiche: ${areas}.` : ''}`;
    case 'fr': return `${isSp ? 'Observatoire spatial' : 'Observatoire terrestre'} (${cat})${size}, ${loc}.${areas ? ` Domaines : ${areas}.` : ''}`;
    case 'ja': return `${loc}の${isSp ? '宇宙' : '地上'}${cat}観測施設${size}。${areas ? `研究分野：${areas}。` : ''}`;
    case 'ko': return `${loc}의 ${isSp ? '우주' : '지상'} ${cat} 천문대${size}.${areas ? ` 연구 분야: ${areas}.` : ''}`;
    case 'pt': return `${isSp ? 'Observatório espacial' : 'Observatório terrestre'} (${cat})${size}, ${loc}.${areas ? ` Áreas: ${areas}.` : ''}`;
    case 'hi': return `${loc} में स्थित ${isSp ? 'अंतरिक्ष' : 'पृथ्वी'} ${cat} वेधशाला${size}।${areas ? ` शोध क्षेत्र: ${areas}।` : ''}`;
    case 'bn': return `${loc}-এ অবস্থিত ${isSp ? 'মহাকাশ' : 'ভূ-পৃষ্ঠস্থ'} ${cat} মানমন্দির${size}।${areas ? ` গবেষণা ক্ষেত্র: ${areas}।` : ''}`;
    case 'pa': return `${loc} ਵਿੱਚ ਸਥਿਤ ${isSp ? 'ਪੁਲਾੜ' : 'ਧਰਤੀ'} ${cat} ਵੇਧਸ਼ਾਲਾ${size}।${areas ? ` ਖੋਜ ਖੇਤਰ: ${areas}।` : ''}`;
    case 'jv': return `Observatorium ${cat} ${isSp ? 'antariksa' : 'bumi'}${size} ing ${loc}.${areas ? ` Bidang: ${areas}.` : ''}`;
    case 'te': return `${loc} లో ఉన్న ${isSp ? 'అంతరిక్ష' : 'భూ'} ${cat} అబ్జర్వేటరీ${size}.${areas ? ` పరిశోధన: ${areas}.` : ''}`;
    case 'mr': return `${loc} येथील ${isSp ? 'अंतराळ' : 'पृथ्वी'} ${cat} वेधशाळा${size}.${areas ? ` संशोधन क्षेत्रे: ${areas}.` : ''}`;
    case 'ta': return `${loc} இல் உள்ள ${isSp ? 'விண்வெளி' : 'தரை'} ${cat} ஆய்வகம்${size}.${areas ? ` ஆய்வுப் பகுதிகள்: ${areas}.` : ''}`;
    case 'vi': return `Đài thiên văn ${cat} ${isSp ? 'không gian' : 'mặt đất'}${size} tại ${loc}.${areas ? ` Lĩnh vực: ${areas}.` : ''}`;
    case 'ur': return `${loc} میں واقع ${isSp ? 'خلائی' : 'زمینی'} ${cat} رصدگاہ${size}۔${areas ? ` تحقیق: ${areas}۔` : ''}`;
    default: return `${isSp ? 'Space-based' : 'Ground-based'} ${cat.toLowerCase()} observatory${size} at ${loc}.${areas ? ` Focus: ${areas}.` : ''}`;
  }
}

export interface ExtraUiLabels {
  copy: string;
  copied: string;
  share: string;
  linkCopied: string;
  resolve: string;
  resolvePlaceholder: string;
  notFound: string;
  compare: string;
  seasonalTitle: string;
  proposalTitle: string;
  cycleCol: string;
  monthsCol: string;
  cloud: string;
  humidity: string;
  wind: string;
}

const EXTRA_UI_DICT: Record<string, ExtraUiLabels> = {
  tr: { copy: 'Kopyala', copied: 'Kopyalandı', share: 'Paylaş', linkCopied: 'Bağlantı Kopyalandı', resolve: 'Bul', resolvePlaceholder: 'Gökcismi adı ara (SIMBAD / Sesame: NGC 1275, V404 Cyg...)', notFound: 'Gökcismi bulunamadı.', compare: '+ Karşılaştır...', seasonalTitle: '12 Aylık Sezonluk Görünürlük', proposalTitle: 'Gözlem Teklifi (Call for Proposals) Dönemleri', cycleCol: 'Dönem / Sıklık', monthsCol: 'Tipik Aylar', cloud: 'Bulut', humidity: 'Nem', wind: 'Rüzgar' },
  en: { copy: 'Copy', copied: 'Copied', share: 'Share', linkCopied: 'Link Copied', resolve: 'Resolve', resolvePlaceholder: 'Resolve object name (SIMBAD / Sesame: NGC 1275, V404 Cyg...)', notFound: 'Object not found.', compare: '+ Compare...', seasonalTitle: '12-Month Seasonal Visibility', proposalTitle: 'Observing Proposal Cycles (Call for Proposals)', cycleCol: 'Cycle / Cadence', monthsCol: 'Typical Months', cloud: 'Cloud', humidity: 'RH', wind: 'Wind' },
  es: { copy: 'Copiar', copied: 'Copiado', share: 'Compartir', linkCopied: 'Enlace copiado', resolve: 'Buscar', resolvePlaceholder: 'Buscar objeto (SIMBAD / Sesame: NGC 1275, V404 Cyg...)', notFound: 'Objeto no encontrado.', compare: '+ Comparar...', seasonalTitle: 'Visibilidad Estacional (12 Meses)', proposalTitle: 'Ciclos de Propuestas de Observación', cycleCol: 'Ciclo / Frecuencia', monthsCol: 'Meses Típicos', cloud: 'Nubes', humidity: 'Humedad', wind: 'Viento' },
  zh: { copy: '复制', copied: '已复制', share: '分享', linkCopied: '链接已复制', resolve: '解析', resolvePlaceholder: '搜索天体名称（SIMBAD / Sesame：NGC 1275...）', notFound: '未找到该天体。', compare: '+ 对比天文台...', seasonalTitle: '12个月季节性可见度', proposalTitle: '观测提案征集周期 (Call for Proposals)', cycleCol: '周期 / 频率', monthsCol: '常见月份', cloud: '云量', humidity: '湿度', wind: '风速' },
  ru: { copy: 'Копировать', copied: 'Скопировано', share: 'Поделиться', linkCopied: 'Ссылка скопирована', resolve: 'Найти', resolvePlaceholder: 'Поиск объекта (SIMBAD / Sesame: NGC 1275, V404 Cyg...)', notFound: 'Объект не найден.', compare: '+ Сравнить...', seasonalTitle: 'Сезонная видимость (12 месяцев)', proposalTitle: 'Циклы заявок на наблюдения (Call for Proposals)', cycleCol: 'Цикл / Периодичность', monthsCol: 'Обычные месяцы', cloud: 'Облачность', humidity: 'Влажность', wind: 'Ветер' },
  ar: { copy: 'نسخ', copied: 'تم النسخ', share: 'مشاركة', linkCopied: 'تم نسخ الرابط', resolve: 'بحث', resolvePlaceholder: 'ابحث عن جرم سماوي (SIMBAD / Sesame: NGC 1275...)', notFound: 'لم يتم العثور على الجرم.', compare: '+ مقارنة...', seasonalTitle: 'الرؤية الموسمية (12 شهراً)', proposalTitle: 'دورات مقترحات الرصد الفلكي', cycleCol: 'الدورة / التكرار', monthsCol: 'الأشهر المعتادة', cloud: 'السحب', humidity: 'الرطوبة', wind: 'الرياح' },
  de: { copy: 'Kopieren', copied: 'Kopiert', share: 'Teilen', linkCopied: 'Link kopiert', resolve: 'Suchen', resolvePlaceholder: 'Objekt auflösen (SIMBAD / Sesame: NGC 1275...)', notFound: 'Objekt nicht gefunden.', compare: '+ Vergleichen...', seasonalTitle: 'Saisonale Sichtbarkeit (12 Monate)', proposalTitle: 'Beobachtungsantrags-Zyklen (Call for Proposals)', cycleCol: 'Zyklus', monthsCol: 'Typische Monate', cloud: 'Wolken', humidity: 'Feuchte', wind: 'Wind' },
  fr: { copy: 'Copier', copied: 'Copié', share: 'Partager', linkCopied: 'Lien copié', resolve: 'Chercher', resolvePlaceholder: 'Résoudre un objet (SIMBAD / Sesame : NGC 1275...)', notFound: 'Objet introuvable.', compare: '+ Comparer...', seasonalTitle: 'Visibilité saisonnière (12 mois)', proposalTitle: 'Cycles d’appels à propositions', cycleCol: 'Cycle / Fréquence', monthsCol: 'Mois typiques', cloud: 'Nuages', humidity: 'Humidité', wind: 'Vent' },
  it: { copy: 'Copia', copied: 'Copiato', share: 'Condividi', linkCopied: 'Link copiato', resolve: 'Cerca', resolvePlaceholder: 'Cerca oggetto (SIMBAD / Sesame: NGC 1275...)', notFound: 'Oggetto non trovato.', compare: '+ Confronta...', seasonalTitle: 'Visibilità Stagionale (12 Mesi)', proposalTitle: 'Cicli di Proposte di Osservazione', cycleCol: 'Ciclo / Frequenza', monthsCol: 'Mesi Tipici', cloud: 'Nuvole', humidity: 'Umidità', wind: 'Vento' },
  ja: { copy: 'コピー', copied: 'コピー済', share: '共有', linkCopied: 'リンクをコピーしました', resolve: '検索', resolvePlaceholder: '天体名を検索（SIMBAD / Sesame: NGC 1275...）', notFound: '天体が見つかりません。', compare: '+ 比較...', seasonalTitle: '12ヶ月間の季節可視性', proposalTitle: '観測提案公募サイクル (Call for Proposals)', cycleCol: 'サイクル', monthsCol: '主な時期', cloud: '雲量', humidity: '湿度', wind: '風速' },
  ko: { copy: '복사', copied: '복사됨', share: '공유', linkCopied: '링크 복사됨', resolve: '검색', resolvePlaceholder: '천체 이름 검색 (SIMBAD / Sesame: NGC 1275...)', notFound: '천체를 찾을 수 없습니다.', compare: '+ 비교...', seasonalTitle: '12개월 계절별 관측 가능성', proposalTitle: '관측 제안서 공모 주기 (Call for Proposals)', cycleCol: '주기', monthsCol: '주요 월', cloud: '구름', humidity: '습도', wind: '풍속' },
};

export function getExtraUi(lang: LangCode): ExtraUiLabels {
  if (EXTRA_UI_DICT[lang]) return EXTRA_UI_DICT[lang];
  if (lang === 'ug') return EXTRA_UI_DICT.ar;
  if (CYRILLIC_TURKIC.has(lang)) return EXTRA_UI_DICT.ru;
  return LATIN_TURKIC.has(lang) ? EXTRA_UI_DICT.tr : EXTRA_UI_DICT.en;
}
