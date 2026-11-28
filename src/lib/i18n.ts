import type { SpectrumBand, TelescopeCategory, TelescopeStatus } from '../types/telescope';

export type LangCode =
  | 'tr' | 'az' | 'kk' | 'uz' | 'ky' | 'tk' | 'tt' | 'ug' | 'ba' | 'cv' | 'sah' | 'crh'
  | 'en' | 'zh' | 'es' | 'hi' | 'ar' | 'bn' | 'pt' | 'ru' | 'ja' | 'pa'
  | 'de' | 'jv' | 'ko' | 'fr' | 'te' | 'mr' | 'ta' | 'vi' | 'ur' | 'it';

export interface LanguageOption {
  code: LangCode;
  nativeName: string;
  englishName: string;
  group: 'turkic' | 'world20';
  dir?: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  // Turkic Languages (12)
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', group: 'turkic' },
  { code: 'az', nativeName: 'Azərbaycan dili', englishName: 'Azerbaijani', group: 'turkic' },
  { code: 'kk', nativeName: 'Қазақ тілі', englishName: 'Kazakh', group: 'turkic' },
  { code: 'uz', nativeName: 'Oʻzbek tili', englishName: 'Uzbek', group: 'turkic' },
  { code: 'ky', nativeName: 'Кыргыз тили', englishName: 'Kyrgyz', group: 'turkic' },
  { code: 'tk', nativeName: 'Türkmen dili', englishName: 'Turkmen', group: 'turkic' },
  { code: 'tt', nativeName: 'Татар теле', englishName: 'Tatar', group: 'turkic' },
  { code: 'ug', nativeName: 'ئۇيغۇرچە', englishName: 'Uyghur', group: 'turkic', dir: 'rtl' },
  { code: 'ba', nativeName: 'Башҡорт теле', englishName: 'Bashkir', group: 'turkic' },
  { code: 'cv', nativeName: 'Чӑваш чӗлхи', englishName: 'Chuvash', group: 'turkic' },
  { code: 'sah', nativeName: 'Саха тыла', englishName: 'Sakha', group: 'turkic' },
  { code: 'crh', nativeName: 'Qırımtatar tili', englishName: 'Crimean Tatar', group: 'turkic' },
  // Top 20 World Native Languages
  { code: 'zh', nativeName: '中文', englishName: 'Mandarin Chinese', group: 'world20' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', group: 'world20' },
  { code: 'en', nativeName: 'English', englishName: 'English', group: 'world20' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', group: 'world20' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', group: 'world20', dir: 'rtl' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', group: 'world20' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', group: 'world20' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', group: 'world20' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', group: 'world20' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', group: 'world20' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', group: 'world20' },
  { code: 'jv', nativeName: 'Basa Jawa', englishName: 'Javanese', group: 'world20' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', group: 'world20' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', group: 'world20' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', group: 'world20' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi', group: 'world20' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', group: 'world20' },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', group: 'world20' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', group: 'world20', dir: 'rtl' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', group: 'world20' },
];

export interface UiStrings {
  siteTitle: string;
  siteSubtitle: string;
  tabCatalog: string;
  tabMap: string;
  tabCountries: string;
  tabSpectrum: string;
  tabOrganizations: string;
  tabRetired: string;
  tabVisibility: string;
  visibilityTitle: string;
  visibilitySubtitle: string;
  checkVisibility: string;
  retiredTitle: string;
  retiredSubtitle: string;
  statusRetired: string;
  statTotal: string;
  statGround: string;
  statSpace: string;
  statCountries: string;
  searchPlaceholder: string;
  all: string;
  ground: string;
  space: string;
  universitiesOnly: string;
  allTypes: string;
  allBands: string;
  allCountries: string;
  allStatuses: string;
  allSources: string;
  sourceCurated: string;
  sortFeatured: string;
  sortSize: string;
  sortNewest: string;
  sortAZ: string;
  resetFilters: string;
  ledgerView: string;
  cardsView: string;
  matchedCount: string;
  size: string;
  frequency: string;
  wavelength: string;
  institution: string;
  instruments: string;
  website: string;
  officialSite: string;
  researchAreas: string;
  subInstitutions: string;
  orbitOrLocation: string;
  year: string;
  prev: string;
  next: string;
  page: string;
  loading: string;
  close: string;
  zoomIn: string;
  zoomOut: string;
  mapTitle: string;
  mapHint: string;
  spaceOrbitsTitle: string;
  flagshipsOnly: string;
  countriesTitle: string;
  countriesSubtitle: string;
  onlyWithObs: string;
  orgsTitle: string;
  orgsSubtitle: string;
  operatorsTitle: string;
  spectrumTitle: string;
  spectrumSubtitle: string;
  turkicGroup: string;
  worldGroup: string;
  statusActive: string;
  statusConstruction: string;
  statusPlanned: string;
  // Visibility Planner specific labels
  visObsNight: string;
  visPhase: string;
  visCustom: string;
  visLat: string;
  visLon: string;
  visMinAlt: string;
  visMaxAlt: string;
  visMinAirmass: string;
  visTransit: string;
  visDarkHours: string;
  visMoon: string;
  visSep: string;
  visNight: string;
  visTarget: string;
  visSun: string;
  visWindow: string;
  visAirmassAxis: string;
  visBestObsTitle: string;
  visDaytimeNote: string;
}

const TR: UiStrings = {
  siteTitle: 'Küresel Teleskop Atlası',
  siteSubtitle: 'Aktif ve Planlanan Dünya & Uzay Gözlemevleri Referans İndeksi',
  tabCatalog: 'İndeks',
  tabMap: 'Harita & Yörüngeler',
  tabCountries: 'Ülkeler',
  tabSpectrum: 'Spektrum',
  tabOrganizations: 'Kurumlar & Veritabanları',
  tabRetired: 'Arşiv / Emekli',
  tabVisibility: 'Görünürlük Hesapla',
  visibilityTitle: 'Gökcismi Görünürlük & Hava Kütlesi (Airmass) Planlayıcı',
  visibilitySubtitle: 'J2000→JNow presesyonlu, atmosferik kırılmalı 24 saatlik yükseklik açısı, hava kütlesi (X), Ay ayrımı ve astronomik gece penceresi.',
  checkVisibility: 'Bu Gözlemevinden Görünürlük Hesapla',
  retiredTitle: 'Kullanılmayan, Görevini Tamamlamış & Tarihi Teleskoplar',
  retiredSubtitle: 'Aktif indeksten ayrı tutulan, görevini tamamlamış uzay teleskopları ve tarihi gözlemevleri (Gaia, Arecibo, Spitzer, Kepler, Herschel, Planck, SOFIA).',
  statusRetired: 'Emekli / Tarihi',
  statTotal: 'Kayıt',
  statGround: 'Yer',
  statSpace: 'Uzay',
  statCountries: 'Ülke',
  searchPlaceholder: 'Teleskop, gözlemevi, kurum (ESO, NASA, TUG), MPC kodu veya üniversite ara...',
  all: 'Tümü',
  ground: 'Yer',
  space: 'Uzay',
  universitiesOnly: 'Üniversite Gözlemevleri',
  allTypes: 'Tüm Türler',
  allBands: 'Tüm Frekans Bantları',
  allCountries: 'Tüm Ülkeler',
  allStatuses: 'Tüm Durumlar',
  allSources: 'Tüm Kaynaklar',
  sourceCurated: '★ Öne Çıkanlar',
  sortFeatured: 'Sırala: Öne Çıkanlar',
  sortSize: 'Sırala: En Büyük Çap',
  sortNewest: 'Sırala: En Yeni',
  sortAZ: 'Sırala: A → Z',
  resetFilters: 'Sıfırla',
  ledgerView: 'Çizelge',
  cardsView: 'Izgara',
  matchedCount: 'kayıt',
  size: 'Açıklık / Boyut',
  frequency: 'Frekans',
  wavelength: 'Dalga Boyu',
  institution: 'Kurum / İşletmeci',
  instruments: 'Bünyesindeki Teleskoplar & Enstrümanlar',
  website: 'Web',
  officialSite: 'Resmi Web Sitesi',
  researchAreas: 'Çalışma Alanları',
  subInstitutions: 'Bağlı Kurumlar & Alt Birimler',
  orbitOrLocation: 'Konum / Yörünge',
  year: 'İlk Işık / Fırlatma',
  prev: 'Önceki',
  next: 'Sonraki',
  page: 'Sayfa',
  loading: 'Yükleniyor...',
  close: 'Kapat',
  zoomIn: 'Yakınlaştır',
  zoomOut: 'Uzaklaştır',
  mapTitle: 'Küresel Gözlemevleri Haritası',
  mapHint: 'Yakınlaştırmak için kaydırın, sürükleyerek gezin, detay için noktaya tıklayın.',
  spaceOrbitsTitle: 'Uzay Teleskopları — Yörünge Dağılımı',
  flagshipsOnly: 'Yalnızca Amiral Gemileri',
  countriesTitle: 'Tüm Ülkeler ve Uluslararası Konsorsiyumlar',
  countriesSubtitle: 'Her ülkenin yerel gözlemevi sayısı, uzay görevleri ve ESO, ESA, SKAO, ALMA, EHT, IAU üyelikleri.',
  onlyWithObs: 'Yalnızca kayıtlı gözlemevi olanlar',
  orgsTitle: 'Uzay Ajansları, Dernekler, Konsorsiyumlar & Veritabanları',
  orgsSubtitle: 'Stellarium, SDSS, LAMOST, MAST, NED, SIMBAD, IAU, ESO, EAS, AAS, TAD, NASA, ESA, TUA ve tüm dünya ajansları.',
  operatorsTitle: 'Teleskop İşletmeci Kurumları & Üniversiteler',
  spectrumTitle: 'Elektromanyetik Spektrum & Çoklu Haberci Bantları',
  spectrumSubtitle: 'Gama ışınlarından radyo dalgalarına, kütleçekim dalgalarına ve kozmik nötrinolara göre filtreleyin.',
  turkicGroup: 'Türk Dilleri',
  worldGroup: 'Dünya Dilleri (En Çok Konuşulan 20)',
  statusActive: 'Aktif',
  statusConstruction: 'İnşa Halinde',
  statusPlanned: 'Planlanan',
  visObsNight: 'Gözlem Gecesi',
  visPhase: 'Gözlem Dönemi',
  visCustom: 'Özel',
  visLat: 'Enlem (°)',
  visLon: 'Boylam (° D+)',
  visMinAlt: 'Min. Yükseklik',
  visMaxAlt: 'Maks. Yükseklik',
  visMinAirmass: 'Min. Hava Kütlesi (X)',
  visTransit: 'Meridyen Geçişi',
  visDarkHours: 'Karanlık',
  visMoon: 'Ay',
  visSep: 'Ayrım',
  visNight: 'Gece',
  visTarget: 'Hedef',
  visSun: 'Güneş',
  visWindow: 'Pencere',
  visAirmassAxis: 'Hava Kütlesi (X)',
  visBestObsTitle: 'Bu Gökcismi İçin En Uygun Gözlemevleri (Optik / IR / Radyo / Gama)',
  visDaytimeNote: 'Not: Radyo gözlemevleri gündüz saatlerinde de gözlem yapabilir.',
};

const EN: UiStrings = {
  siteTitle: 'Global Telescope Atlas',
  siteSubtitle: 'Reference Index of Active & Planned Ground and Space Observatories',
  tabCatalog: 'Index',
  tabMap: 'Map & Orbits',
  tabCountries: 'Countries',
  tabSpectrum: 'Spectrum',
  tabOrganizations: 'Agencies & Databases',
  tabRetired: 'Retired / Archive',
  tabVisibility: 'Visibility Planner',
  visibilityTitle: 'Celestial Target Visibility & Airmass Calculator',
  visibilitySubtitle: '24-hour altitude curve with J2000→JNow precession, atmospheric refraction, Kasten–Young airmass (X), Moon separation, and astronomical darkness window.',
  checkVisibility: 'Check Target Visibility Here',
  retiredTitle: 'Retired, Decommissioned & Historical Telescopes',
  retiredSubtitle: 'Completed space missions and historic observatories kept separate from the active index (Gaia, Arecibo, Spitzer, Kepler, Herschel, Planck, SOFIA).',
  statusRetired: 'Retired / Historic',
  statTotal: 'Entries',
  statGround: 'Ground',
  statSpace: 'Space',
  statCountries: 'Countries',
  searchPlaceholder: 'Search observatory, telescope, agency (ESO, NASA, IAU), MPC code, or university...',
  all: 'All',
  ground: 'Ground',
  space: 'Space',
  universitiesOnly: 'University Observatories',
  allTypes: 'All Types',
  allBands: 'All Bands',
  allCountries: 'All Countries',
  allStatuses: 'All Statuses',
  allSources: 'All Sources',
  sourceCurated: '★ Curated',
  sortFeatured: 'Sort: Featured',
  sortSize: 'Sort: Largest Aperture',
  sortNewest: 'Sort: Newest',
  sortAZ: 'Sort: A → Z',
  resetFilters: 'Reset',
  ledgerView: 'Ledger',
  cardsView: 'Grid',
  matchedCount: 'entries',
  size: 'Aperture / Size',
  frequency: 'Frequency',
  wavelength: 'Wavelength',
  institution: 'Institution / Operator',
  instruments: 'Constituent Telescopes & Instruments',
  website: 'Site',
  officialSite: 'Official Website',
  researchAreas: 'Research Areas',
  subInstitutions: 'Affiliated Institutions & Sub-Agencies',
  orbitOrLocation: 'Location / Orbit',
  year: 'First Light / Launch',
  prev: 'Prev',
  next: 'Next',
  page: 'Page',
  loading: 'Loading...',
  close: 'Close',
  zoomIn: 'Zoom In',
  zoomOut: 'Zoom Out',
  mapTitle: 'Global Observatories Map',
  mapHint: 'Scroll to zoom, drag to pan, click any marker to inspect technical specifications.',
  spaceOrbitsTitle: 'Space Telescopes — Orbital Regimes',
  flagshipsOnly: 'Flagships Only',
  countriesTitle: 'All Countries & International Consortia',
  countriesSubtitle: 'Domestic observatories, space participation, and ESO, ESA, SKAO, ALMA, EHT, IAU memberships.',
  onlyWithObs: 'Only countries with listed observatories',
  orgsTitle: 'Space Agencies, Societies, Consortia & Databases',
  orgsSubtitle: 'Stellarium, SDSS, LAMOST, MAST, NED, SIMBAD, IAU, ESO, EAS, AAS, TAD, NASA, ESA, TUA and global agencies.',
  operatorsTitle: 'Telescope Operators & Universities',
  spectrumTitle: 'Electromagnetic Spectrum & Multi-Messenger Bands',
  spectrumSubtitle: 'Filter observatories across every band from PeV gamma rays to radio, gravitational waves, and neutrinos.',
  turkicGroup: 'Turkic Languages',
  worldGroup: 'World Languages (Top 20 Native)',
  statusActive: 'Active',
  statusConstruction: 'Under Construction',
  statusPlanned: 'Planned',
  visObsNight: 'Observing Night',
  visPhase: 'Observing Phase',
  visCustom: 'Custom',
  visLat: 'Latitude (°)',
  visLon: 'Longitude (° E+)',
  visMinAlt: 'Min Alt',
  visMaxAlt: 'Max Alt',
  visMinAirmass: 'Min Airmass (X)',
  visTransit: 'Transit',
  visDarkHours: 'Dark',
  visMoon: 'Moon',
  visSep: 'Sep',
  visNight: 'Night',
  visTarget: 'Target',
  visSun: 'Sun',
  visWindow: 'Window',
  visAirmassAxis: 'Airmass (X)',
  visBestObsTitle: 'Best Positioned Major Observatories Worldwide (Optical / IR / Radio / Gamma)',
  visDaytimeNote: 'Note: Radio observatories can also observe during daytime hours.',
};

const RU: UiStrings = {
  siteTitle: 'Глобальный Атлас Телескопов',
  siteSubtitle: 'Справочный каталог действующих и строящихся обсерваторий Земли и космоса',
  tabCatalog: 'Каталог',
  tabMap: 'Карта и Орбиты',
  tabCountries: 'Страны',
  tabSpectrum: 'Спектр',
  tabOrganizations: 'Агентства и Базы данных',
  tabRetired: 'Архив',
  tabVisibility: 'Видимость',
  visibilityTitle: 'Калькулятор видимости и воздушной массы (Airmass)',
  visibilitySubtitle: 'Суточная кривая высоты с прецессией J2000→JNow, рефракцией, воздушной массой (X), Луной и астрономической ночью.',
  checkVisibility: 'Рассчитать видимость здесь',
  retiredTitle: 'Выведенные из эксплуатации и исторические телескопы',
  retiredSubtitle: 'Завершённые космические миссии и исторические обсерватории (Gaia, Arecibo, Spitzer, Kepler, Herschel, Planck, SOFIA).',
  statusRetired: 'Архив',
  statTotal: 'Записей',
  statGround: 'Земля',
  statSpace: 'Космос',
  statCountries: 'Стран',
  searchPlaceholder: 'Поиск телескопа, обсерватории, агентства или университета...',
  all: 'Все',
  ground: 'Земля',
  space: 'Космос',
  universitiesOnly: 'Университетские',
  allTypes: 'Все типы',
  allBands: 'Все диапазоны',
  allCountries: 'Все страны',
  allStatuses: 'Все статусы',
  allSources: 'Все источники',
  sourceCurated: '★ Избранные',
  sortFeatured: 'Сорт.: Главные',
  sortSize: 'Сорт.: По апертуре',
  sortNewest: 'Сорт.: Новые',
  sortAZ: 'Сорт.: А → Я',
  resetFilters: 'Сбросить',
  ledgerView: 'Таблица',
  cardsView: 'Сетка',
  matchedCount: 'записей',
  size: 'Апертура / Размер',
  frequency: 'Частота',
  wavelength: 'Длина волны',
  institution: 'Учреждение',
  instruments: 'Телескопы и инструменты',
  website: 'Сайт',
  officialSite: 'Официальный сайт',
  researchAreas: 'Области исследований',
  subInstitutions: 'Подразделения и партнёры',
  orbitOrLocation: 'Локация / Орбита',
  year: 'Первый свет / Запуск',
  prev: 'Назад',
  next: 'Вперёд',
  page: 'Стр.',
  loading: 'Загрузка...',
  close: 'Закрыть',
  zoomIn: 'Увеличить',
  zoomOut: 'Уменьшить',
  mapTitle: 'Карта обсерваторий мира',
  mapHint: 'Колесо мыши для масштаба, перетаскивание для сдвига, клик для деталей.',
  spaceOrbitsTitle: 'Космические телескопы — Орбиты',
  flagshipsOnly: 'Только флагманские',
  countriesTitle: 'Все страны и международные консорциумы',
  countriesSubtitle: 'Национальные обсерватории, космические миссии и членство в ESO, ESA, SKAO, ALMA, EHT, IAU.',
  onlyWithObs: 'Только страны с обсерваториями',
  orgsTitle: 'Космические агентства, общества, консорциумы и базы данных',
  orgsSubtitle: 'Stellarium, SDSS, LAMOST, MAST, NED, SIMBAD, IAU, ESO, EAS, AAS, TAD, NASA, ESA и мировые агентства.',
  operatorsTitle: 'Операторы телескопов и университеты',
  spectrumTitle: 'Электромагнитный спектр и многоканальная астрономия',
  spectrumSubtitle: 'Фильтруйте обсерватории от гамма-лучей до радиоволн, гравитационных волн и нейтрино.',
  turkicGroup: 'Тюркские языки',
  worldGroup: '20 крупнейших родных языков мира',
  statusActive: 'Действует',
  statusConstruction: 'Строится',
  statusPlanned: 'Планируется',
  visObsNight: 'Ночь наблюдений',
  visPhase: 'Период видимости',
  visCustom: 'Вручную',
  visLat: 'Широта (°)',
  visLon: 'Долгота (° В+)',
  visMinAlt: 'Мин. высота',
  visMaxAlt: 'Макс. высота',
  visMinAirmass: 'Мин. возд. масса (X)',
  visTransit: 'Кульминация',
  visDarkHours: 'Ночь',
  visMoon: 'Луна',
  visSep: 'Угол',
  visNight: 'Ночь',
  visTarget: 'Объект',
  visSun: 'Солнце',
  visWindow: 'Окно',
  visAirmassAxis: 'Возд. масса (X)',
  visBestObsTitle: 'Наилучшие обсерватории мира для этого объекта (Оптика / ИК / Радио / Гамма)',
  visDaytimeNote: 'Примечание: радиообсерватории могут вести наблюдения и в дневное время.',
};

const TRANSLATIONS: Partial<Record<LangCode, Partial<UiStrings>>> = {
  // ======================== 11 TURKIC LANGUAGES ========================
  az: {
    siteTitle: 'Qlobal Teleskop Atlası', siteSubtitle: 'Aktiv və Planlaşdırılan Yer və Kosmos Rəsədxanaları İndeksi',
    tabCatalog: 'İndeks', tabMap: 'Xəritə və Orbitlər', tabCountries: 'Ölkələr', tabSpectrum: 'Spektr', tabOrganizations: 'Qurumlar və Bazalar', tabRetired: 'Arxiv / Təqaüd', tabVisibility: 'Görünmə Planı',
    visibilityTitle: 'Göy Cisminin Görünməsi və Hava Kütləsi Planlayıcısı', visibilitySubtitle: 'İstənilən J2000 koordinatı və rəsədxana üçün 24 saatlıq hündürlük bucağı, hava kütləsi (X), Ay ayrımı və gecə pəncərəsi.', checkVisibility: 'Bu Rəsədxanadan Görünməni Hesabla',
    retiredTitle: 'İstifadədən Çıxmış və Tarixi Teleskoplar', retiredSubtitle: 'Aktiv indeksdən ayrı saxlanılan missiyalar və tarixi rəsədxanalar.', statusRetired: 'Təqaüd / Tarixi',
    statTotal: 'Qeyd', statGround: 'Yer', statSpace: 'Kosmos', statCountries: 'Ölkə',
    searchPlaceholder: 'Teleskop, rəsədxana, qurum və ya universitet axtar...',
    all: 'Hamısı', ground: 'Yer', space: 'Kosmos', universitiesOnly: 'Universitet Rəsədxanaları',
    allTypes: 'Bütün Növlər', allBands: 'Bütün Tezliklər', allCountries: 'Bütün Ölkələr', allStatuses: 'Bütün Statuslar', allSources: 'Bütün Mənbələr', sourceCurated: '★ Seçilmiş',
    sortFeatured: 'Sırala: Seçilmiş', sortSize: 'Sırala: Ən Böyük Diametr', sortNewest: 'Sırala: Ən Yeni', sortAZ: 'Sırala: A → Z',
    resetFilters: 'Sıfırla', ledgerView: 'Cədvəl', cardsView: 'Şəbəkə', matchedCount: 'qeyd',
    size: 'Diametr / Ölçü', frequency: 'Tezlik', wavelength: 'Dalğa Uzunluğu', institution: 'Qurum', instruments: 'Teleskoplar və Alətlər', website: 'Sayt', officialSite: 'Rəsmi Veb Sayt',
    researchAreas: 'Tədqiqat Sahələri', subInstitutions: 'Bağlı Qurumlar', orbitOrLocation: 'Məkan / Orbit', year: 'İlk İşıq / Buraxılış',
    prev: 'Əvvəlki', next: 'Növbəti', page: 'Səhifə', loading: 'Yüklənir...', close: 'Bağla', zoomIn: 'Yaxınlaşdır', zoomOut: 'Uzaqlaşdır',
    mapTitle: 'Qlobal Rəsədxanalar Xəritəsi', mapHint: 'Yaxınlaşdırmaq üçün sürüşdürün, detallar üçün nöqtəyə klikləyin.', spaceOrbitsTitle: 'Kosmos Teleskopları — Orbitlər', flagshipsOnly: 'Yalnız Əsas Rəsədxanalar',
    countriesTitle: 'Bütün Ölkələr və Beynəlxalq Konsorsiumlar', onlyWithObs: 'Yalnız rəsədxanası olan ölkələr',
    orgsTitle: 'Kosmos Agentlikləri, Cəmiyyətlər və Bazalar', operatorsTitle: 'Teleskop Operatorları və Universitetlər',
    spectrumTitle: 'Elektromaqnit Spektri və Çoxlu Xəbərçi',
    turkicGroup: 'Türk dilləri', worldGroup: 'Dünyada ən çox danışılan 20 ana dili',
    statusActive: 'Aktiv', statusConstruction: 'Tikilir', statusPlanned: 'Planlaşdırılır',
    visObsNight: 'Müşahidə Gecəsi', visPhase: 'Müşahidə Dövrü', visCustom: 'Xüsusi', visLat: 'Enlik (°)', visLon: 'Uzunluq (° Ş+)',
    visMinAlt: 'Min. Hündürlük', visMaxAlt: 'Maks. Hündürlük', visMinAirmass: 'Min. Hava Kütləsi (X)', visTransit: 'Kulminasiya',
    visDarkHours: 'Qaranlıq', visMoon: 'Ay', visSep: 'Ayrım', visNight: 'Gecə', visTarget: 'Hədəf', visSun: 'Günəş', visWindow: 'Pəncərə',
    visAirmassAxis: 'Hava Kütləsi (X)', visBestObsTitle: 'Bu Göy Cismi Üçün Ən Uyğun Rəsədxanalar', visDaytimeNote: 'Qeyd: Radio rəsədxanalar gündüz də müşahidə apara bilər.',
  },
  kk: {
    siteTitle: 'Жаһандық Телескоп Атласы', siteSubtitle: 'Белсенді және жоспарланған Жер мен Ғарыш обсерваториялары',
    tabCatalog: 'Индекс', tabMap: 'Карта және Орбиталар', tabCountries: 'Елдер', tabSpectrum: 'Спектр', tabOrganizations: 'Ұйымдар мен Базалар', tabRetired: 'Мұрағат / Ескі', tabVisibility: 'Көрінуі',
    visibilityTitle: 'Аспан денесінің көрінуі мен ауа массасы (Airmass)', visibilitySubtitle: 'Кез келген J2000 координаты мен обсерватория үшін 24 сағаттық биіктік, ауа массасы (X) және астрономиялық түн.', checkVisibility: 'Осы обсерваториядан көрінуін есептеу',
    retiredTitle: 'Жұмысын аяқтаған және тарихи телескоптар', retiredSubtitle: 'Аяқталған ғарыш миссиялары мен тарихи обсерваториялар.', statusRetired: 'Мұрағат / Тарихи',
    statTotal: 'Жазба', statGround: 'Жер', statSpace: 'Ғарыш', statCountries: 'Ел',
    searchPlaceholder: 'Телескоп, обсерватория, ұйым немесе университет іздеу...',
    all: 'Барлығы', ground: 'Жер', space: 'Ғарыш', universitiesOnly: 'Университет обсерваториялары',
    allTypes: 'Барлық түрлер', allBands: 'Барлық жиіліктер', allCountries: 'Барлық елдер', allStatuses: 'Барлық күйлер', allSources: 'Барлық көздер', sourceCurated: '★ Негізгі',
    sortFeatured: 'Сұрыптау: Негізгі', sortSize: 'Сұрыптау: Ең үлкені', sortNewest: 'Сұрыптау: Ең жаңасы', sortAZ: 'Сұрыптау: А → Я',
    resetFilters: 'Тазалау', ledgerView: 'Кесте', cardsView: 'Тор', matchedCount: 'жазба',
    size: 'Диаметрі / Өлшемі', frequency: 'Жиілік', wavelength: 'Толқын ұзындығы', institution: 'Мекеме', instruments: 'Телескоптар мен аспаптар', website: 'Сайт', officialSite: 'Ресми сайт',
    researchAreas: 'Зерттеу салалары', subInstitutions: 'Бөлімшелер мен серіктестер', orbitOrLocation: 'Орналасуы / Орбита', year: 'Алғашқы жарық / Ұшыру',
    prev: 'Алдыңғы', next: 'Келесі', page: 'Бет', loading: 'Жүктелуде...', close: 'Жабу', zoomIn: 'Үлкейту', zoomOut: 'Кішірейту',
    mapTitle: 'Әлем обсерваторияларының картасы', mapHint: 'Үлкейту үшін айналдырыңыз, жылжыту үшін сүйреңіз, толық ақпарат үшін басыңыз.', spaceOrbitsTitle: 'Ғарыш телескоптары — Орбиталар', flagshipsOnly: 'Тек негізгілері',
    countriesTitle: 'Барлық елдер және халықаралық консорциумдар', onlyWithObs: 'Тек обсерваториясы бар елдер',
    orgsTitle: 'Ғарыш агенттіктері, қоғамдар және дерекқорлар', operatorsTitle: 'Операторлар мен университеттер',
    spectrumTitle: 'Электромагниттік спектр және көп арналы астрономия',
    turkicGroup: 'Түркі тілдері', worldGroup: 'Әлемдегі ең көп таралған 20 ана тілі',
    statusActive: 'Белсенді', statusConstruction: 'Салынуда', statusPlanned: 'Жоспарланған',
    visObsNight: 'Бақылау түні', visPhase: 'Бақылау кезеңі', visCustom: 'Қолмен', visLat: 'Ендік (°)', visLon: 'Бойлық (° Ш+)',
    visMinAlt: 'Мин. биіктік', visMaxAlt: 'Макс. биіктік', visMinAirmass: 'Мин. ауа массасы', visTransit: 'Кульминация',
    visDarkHours: 'Түн', visMoon: 'Ай', visSep: 'Бұрыш', visNight: 'Түн', visTarget: 'Нысан', visSun: 'Күн', visWindow: 'Терезе',
    visAirmassAxis: 'Ауа массасы (X)', visBestObsTitle: 'Осы нысан үшін ең қолайлы обсерваториялар', visDaytimeNote: 'Ескерту: радиообсерваториялар күндіз де бақылау жүргізе алады.',
  },
  uz: {
    siteTitle: 'Global Teleskop Atlasi', siteSubtitle: 'Faol va rejalashtirilgan Yer va Koinot rasadxonalari',
    tabCatalog: 'Indeks', tabMap: 'Xarita va Orbitalar', tabCountries: 'Davlatlar', tabSpectrum: 'Spektr', tabOrganizations: 'Tashkilotlar va Bazalar', tabRetired: 'Arxiv / Nafaqa', tabVisibility: 'Koʻrinish',
    visibilityTitle: 'Osmon jismi koʻrinishi va havo massasi kalkulyatori', checkVisibility: 'Bu rasadxonadan koʻrinishni hisoblash',
    retiredTitle: 'Faoliyatini tugatgan va tarixiy teleskoplar', statusRetired: 'Arxiv / Tarixiy',
    statTotal: 'Yozuv', statGround: 'Yer', statSpace: 'Koinot', statCountries: 'Davlat',
    searchPlaceholder: 'Teleskop, rasadxona, tashkilot yoki universitet qidirish...',
    all: 'Barchasi', ground: 'Yer', space: 'Koinot', universitiesOnly: 'Universitet rasadxonalari',
    allTypes: 'Barcha turlar', allBands: 'Barcha chastotalar', allCountries: 'Barcha davlatlar', allStatuses: 'Barcha holatlar', allSources: 'Barcha manbalar', sourceCurated: '★ Asosiy',
    sortFeatured: 'Saralash: Asosiy', sortSize: 'Saralash: Eng katta', sortNewest: 'Saralash: Eng yangi', sortAZ: 'Saralash: A → Z',
    resetFilters: 'Tozalash', ledgerView: 'Jadval', cardsView: 'Toʻr', matchedCount: 'yozuv',
    size: 'Oʻlcham / Diametr', frequency: 'Chastota', wavelength: 'Toʻlqin uzunligi', institution: 'Tashkilot', instruments: 'Teleskoplar va asboblar', website: 'Sayt', officialSite: 'Rasmiy veb-sayt',
    researchAreas: 'Tadqiqot sohalari', subInstitutions: 'Hamkor tashkilotlar', orbitOrLocation: 'Joylashuv / Orbita', year: 'Ilk yorugʻlik / Uchirish',
    prev: 'Oldingi', next: 'Keyingi', page: 'Sahifa', loading: 'Yuklanmoqda...', close: 'Yopish', zoomIn: 'Yaqinlashtirish', zoomOut: 'Uzoqlashtirish',
    mapTitle: 'Jahon rasadxonalari xaritasi', mapHint: 'Yaqinlashtirish uchun aylantiring, siljitish uchun sudrang, tafsilotlar uchun bosing.', spaceOrbitsTitle: 'Koinot teleskoplari — Orbitalar', flagshipsOnly: 'Faqat asosiy',
    countriesTitle: 'Barcha davlatlar va xalqaro konsorsiumlar', onlyWithObs: 'Faqat rasadxonasi bor davlatlar',
    orgsTitle: 'Kosmik agentliklar, jamiyatlar va maʼlumotlar bazalari', operatorsTitle: 'Operatorlar va universitetlar',
    spectrumTitle: 'Elektromagnit spektr va koʻp kanalli astronomiya',
    turkicGroup: 'Turkiy tillar', worldGroup: 'Dunyodagi eng koʻp soʻzlashiladigan 20 til',
    statusActive: 'Faol', statusConstruction: 'Qurilmoqda', statusPlanned: 'Rejalashtirilgan',
    visObsNight: 'Kuzatuv kechasi', visPhase: 'Kuzatuv davri', visCustom: 'Maxsus', visLat: 'Kenglik (°)', visLon: 'Uzunlik (° Sh+)',
    visMinAlt: 'Min. balandlik', visMaxAlt: 'Maks. balandlik', visMinAirmass: 'Min. havo massasi', visTransit: 'Kulminatsiya',
    visDarkHours: 'Tungi', visMoon: 'Oy', visSep: 'Burchak', visNight: 'Tun', visTarget: 'Nishon', visSun: 'Quyosh', visWindow: 'Oyna',
    visAirmassAxis: 'Havo massasi (X)', visBestObsTitle: 'Ushbu jism uchun eng qulay rasadxonalar', visDaytimeNote: 'Eslatma: radio rasadxonalar kunduzi ham kuzatuv olib borishi mumkin.',
  },
  ky: {
    siteTitle: 'Дүйнөлүк Телескоп Атласы', siteSubtitle: 'Иштеп жаткан жана пландалган Жер жана Космос обсерваториялары',
    tabCatalog: 'Индекс', tabMap: 'Карта жана Орбиталар', tabCountries: 'Өлкөлөр', tabSpectrum: 'Спектр', tabOrganizations: 'Уюмдар жана Базалар', tabRetired: 'Архив', tabVisibility: 'Көрүнүшү',
    visibilityTitle: 'Асман телосунун көрүнүшү жана аба массасы', checkVisibility: 'Бул обсерваториядан эсептөө',
    retiredTitle: 'Ишин аяктаган жана тарыхый телескоптор', statusRetired: 'Архив',
    statTotal: 'Жазуу', statGround: 'Жер', statSpace: 'Космос', statCountries: 'Өлкө',
    searchPlaceholder: 'Телескоп, обсерватория, уюм же университет издөө...',
    all: 'Баары', ground: 'Жер', space: 'Космос', universitiesOnly: 'Университет обсерваториялары',
    allTypes: 'Бардык түрлөр', allBands: 'Бардык жыштыктар', allCountries: 'Бардык өлкөлөр', allStatuses: 'Бардык абалдар', allSources: 'Бардык булактар', sourceCurated: '★ Негизги',
    sortFeatured: 'Иреттөө: Негизги', sortSize: 'Иреттөө: Эң чоңу', sortNewest: 'Иреттөө: Эң жаңысы', sortAZ: 'Иреттөө: А → Я',
    resetFilters: 'Тазалоо', ledgerView: 'Таблица', cardsView: 'Тор', matchedCount: 'жазуу',
    size: 'Өлчөмү', frequency: 'Жыштык', wavelength: 'Толкун узундугу', institution: 'Мекеме', instruments: 'Телескоптор жана аспаптар', website: 'Сайт', officialSite: 'Расмий сайт',
    prev: 'Мурунку', next: 'Кийинки', page: 'Бет', loading: 'Жүктөлүүдө...', close: 'Жабуу',
    mapTitle: 'Дүйнө обсерваторияларынын картасы', mapHint: 'Чоңойтуу үчүн айландырыңыз, жылдыруу үчүн сүйрөңүз, маалымат үчүн басыңыз.',
    spaceOrbitsTitle: 'Космос телескоптору — Орбиталар', flagshipsOnly: 'Негизгилери гана',
    turkicGroup: 'Түрк тилдери', worldGroup: 'Дүйнөдөгү эң көп сүйлөнгөн 20 тил',
    statusActive: 'Активдүү', statusConstruction: 'Курулууда', statusPlanned: 'Пландалган',
    visObsNight: 'Байкоо түнү', visPhase: 'Байкоо мезгили', visMoon: 'Ай', visSun: 'Күн', visNight: 'Түн',
  },
  tk: {
    siteTitle: 'Ählumumy Teleskop Atlasy', siteSubtitle: 'Işleýän we meýilleşdirilen Ýer we Kosmos observatoriýalary',
    tabCatalog: 'Indeks', tabMap: 'Karta we Orbitalar', tabCountries: 'Ýurtlar', tabSpectrum: 'Spektr', tabOrganizations: 'Guramalar we Bazalar', tabRetired: 'Arhiw', tabVisibility: 'Görünme',
    visibilityTitle: 'Asman jisiminiň görünmegi we howa massasy', checkVisibility: 'Bu observatoriýadan hasapla',
    retiredTitle: 'Işini tamamlan we taryhy teleskoplar', statusRetired: 'Arhiw',
    statTotal: 'Ýazgy', statGround: 'Ýer', statSpace: 'Kosmos', statCountries: 'Ýurt',
    searchPlaceholder: 'Teleskop, observatoriýa, gurama ýa-da uniwersitet gözle...',
    all: 'Hemmesi', ground: 'Ýer', space: 'Kosmos', universitiesOnly: 'Uniwersitet observatoriýalary',
    allTypes: 'Ähli görnüşler', allBands: 'Ähli ýygylyklar', allCountries: 'Ähli ýurtlar', allStatuses: 'Ähli ýagdaýlar', allSources: 'Ähli çeşmeler', sourceCurated: '★ Esasy',
    sortFeatured: 'Tertip: Esasy', sortSize: 'Tertip: Iň uly', sortNewest: 'Tertip: Iň täze', sortAZ: 'Tertip: A → Z',
    resetFilters: 'Arassala', ledgerView: 'Tablisa', cardsView: 'Tor', matchedCount: 'ýazgy',
    size: 'Ölçeg', frequency: 'Ýygylyk', wavelength: 'Tolkun uzynlygy', institution: 'Edara', website: 'Saýt', officialSite: 'Resmi saýt',
    prev: 'Öňki', next: 'Indiki', page: 'Sahypa', loading: 'Ýüklenýär...', close: 'Ýap',
    mapTitle: 'Dünýä observatoriýalarynyň kartasy', flagshipsOnly: 'Diňe esasylar',
    turkicGroup: 'Türki diller', worldGroup: 'Dünýäde iň köp gürlenýän 20 dil',
    statusActive: 'Işjeň', statusConstruction: 'Gurulýar', statusPlanned: 'Meýilleşdirilen',
    visObsNight: 'Gözegçilik gijesi', visPhase: 'Gözegçilik döwri', visMoon: 'Aý', visSun: 'Gün', visNight: 'Gije',
  },
  tt: {
    siteTitle: 'Глобаль Телескоп Атласы', siteSubtitle: 'Эшләүче һәм планлаштырылган Җир һәм Галәм обсерваторияләре',
    tabCatalog: 'Индекс', tabMap: 'Карта һәм Орбиталар', tabCountries: 'Илләр', tabSpectrum: 'Спектр', tabOrganizations: 'Оешмалар һәм Базалар', tabRetired: 'Архив', tabVisibility: 'Күренүчәнлек',
    visibilityTitle: 'Күк җисеменең күренүе һәм һава массасы', checkVisibility: 'Бу обсерваториядән исәпләү',
    retiredTitle: 'Эшен тәмамлаган һәм тарихи телескоплар', statusRetired: 'Архив',
    statTotal: 'Язма', statGround: 'Җир', statSpace: 'Галәм', statCountries: 'Ил',
    searchPlaceholder: 'Телескоп, обсерватория, оешма яки университет эзләү...',
    all: 'Барысы', ground: 'Җир', space: 'Галәм', universitiesOnly: 'Университет обсерваторияләре',
    allTypes: 'Барлык төрләр', allBands: 'Барлык ешлыклар', allCountries: 'Барлык илләр', allStatuses: 'Барлык халәтләр', allSources: 'Барлык чыганаклар', sourceCurated: '★ Төп',
    sortFeatured: 'Тәртип: Төп', sortSize: 'Тәртип: Иң зур', sortNewest: 'Тәртип: Иң яңа', sortAZ: 'Тәртип: А → Я',
    resetFilters: 'Чистарту', ledgerView: 'Җәдвәл', cardsView: 'Челтәр', matchedCount: 'язма',
    size: 'Зурлык', frequency: 'Ешлык', wavelength: 'Дулкын озынлыгы', institution: 'Оешма', website: 'Сайт', officialSite: 'Рәсми сайт',
    prev: 'Алдагы', next: 'Киләсе', page: 'Бит', loading: 'Йөкләнә...', close: 'Ябу',
    mapTitle: 'Дөнья обсерваторияләре картасы', flagshipsOnly: 'Төпләре генә',
    turkicGroup: 'Төрки телләр', worldGroup: 'Дөньяда иң киң таралган 20 тел',
    statusActive: 'Эшли', statusConstruction: 'Төзелә', statusPlanned: 'Планлаштырылган',
    visObsNight: 'Күзәтү төне', visPhase: 'Күзәтү чоры', visMoon: 'Ай', visSun: 'Кояш', visNight: 'Төн',
  },
  ug: {
    siteTitle: 'يەر شارى تېلېسكوپ خەرىتىسى', siteSubtitle: 'يەر ۋە ئالەم رەسەتخانىلىرىنىڭ پايدىلىنىش مۇندەرىجىسى',
    tabCatalog: 'مۇندەرىجە', tabMap: 'خەرىتە ۋە ئوربىتا', tabCountries: 'دۆلەتلەر', tabSpectrum: 'سپېكتىر', tabOrganizations: 'ئورگانلار ۋە ساندانلار', tabRetired: 'ئارخىپ', tabVisibility: 'كۆرۈنۈشچانلىق',
    visibilityTitle: 'ئاسمان جىسىملىرىنىڭ كۆرۈنۈشى ۋە ھاۋا ماسسىسى', visibilitySubtitle: 'خالىغان J2000 كوئوردېناتى ۋە رەسەتخانا ئۈچۈن 24 سائەتلىك ئېگىزلىك، ھاۋا ماسسىسى (X) ۋە ئاسترونومىيەلىك كېچە.', checkVisibility: 'بۇ رەسەتخانىدىن كۆرۈنۈشىنى ھېسابلاش',
    retiredTitle: 'خىزمىتىنى تاماملىغان ۋە تارىخىي تېلېسكوپلار', retiredSubtitle: 'ئاكتىپ مۇندەرىجىدىن ئايرىم ساقلانغان تارىخىي تېلېسكوپلار.', statusRetired: 'ئارخىپ',
    statTotal: 'خاتىرە', statGround: 'يەر', statSpace: 'ئالەم', statCountries: 'دۆلەت',
    searchPlaceholder: 'تېلېسكوپ، رەسەتخانا، ئورگان ياكى ئۇنىۋېرسىتېت ئىزدەش...',
    all: 'ھەممىسى', ground: 'يەر', space: 'ئالەم', universitiesOnly: 'ئۇنىۋېرسىتېت رەسەتخانىلىرى',
    allTypes: 'بارلىق تۈرلەر', allBands: 'بارلىق چاستوتىلار', allCountries: 'بارلىق دۆلەتلەر', allStatuses: 'بارلىق ھالەتلەر', allSources: 'بارلىق مەنبەلەر', sourceCurated: '★ تاللانغان',
    sortFeatured: 'تەرتىپ: ئاساسلىق', sortSize: 'تەرتىپ: ئەڭ چوڭ', sortNewest: 'تەرتىپ: ئەڭ يېڭى', sortAZ: 'تەرتىپ: A → Z',
    resetFilters: 'تازىلاش', ledgerView: 'جەدۋەل', cardsView: 'كاتەكچە', matchedCount: 'خاتىرە',
    size: 'چوڭلۇقى', frequency: 'چاستوتا', wavelength: 'دولقۇن ئۇزۇنلۇقى', institution: 'ئورگان', instruments: 'تېلېسكوپ ۋە ئۈسكۈنىلەر', website: 'تور بېكەت', officialSite: 'رەسمىي تور بېكەت',
    researchAreas: 'تەتقىقات ساھەلىرى', subInstitutions: 'تارماق ئورگانلار', orbitOrLocation: 'ئورنى / ئوربىتا', year: 'تۇنجى نۇر / قويۇپ بېرىش',
    prev: 'ئالدىنقى', next: 'كېيىنكى', page: 'بەت', loading: 'يۈكلىنىۋاتىدۇ...', close: 'تاقاش', zoomIn: 'چوڭايتىش', zoomOut: 'كىچىكلىتىش',
    mapTitle: 'دۇنيا رەسەتخانىلىرى خەرىتىسى', mapHint: 'چوڭايتىش ئۈچۈن دومىلىتىڭ، سۆرەپ يۆتكەڭ، تەپسىلات ئۈچۈن بېسىڭ.', spaceOrbitsTitle: 'ئالەم تېلېسكوپلىرى — ئوربىتىلار', flagshipsOnly: 'پەقەت ئاساسلىقلار',
    countriesTitle: 'بارلىق دۆلەتلەر ۋە خەلقئارالىق ئىتتىپاقلار', countriesSubtitle: 'ھەر بىر دۆلەتنىڭ رەسەتخانىلىرى ۋە خەلقئارالىق ئەزالىقى.', onlyWithObs: 'پەقەت رەسەتخانىسى بار دۆلەتلەر',
    orgsTitle: 'ئالەم ئورگانلىرى، جەمئىيەتلەر ۋە ساندانلار', orgsSubtitle: 'Stellarium، SDSS، LAMOST، IAU، ESO، NASA، ESA ۋە دۇنيا ئورگانلىرى.', operatorsTitle: 'تېلېسكوپ باشقۇرغۇچى ئورگانلار ۋە ئۇنىۋېرسىتېتلار',
    spectrumTitle: 'ئېلېكتر ماگنىت سپېكتىرى ۋە كۆپ ئۇچۇرلۇق بەلۋاغ', spectrumSubtitle: 'گامما نۇرىدىن رادىئو دولقۇنى، تارتىش كۈچى دولقۇنى ۋە نېيترىنوغىچە سۈزۈڭ.',
    turkicGroup: 'تۈركىي تىللار', worldGroup: 'دۇنيادىكى ئەڭ كۆپ سۆزلىنىدىغان 20 تىل',
    statusActive: 'ئاكتىپ', statusConstruction: 'قۇرۇلۇۋاتىدۇ', statusPlanned: 'پىلانلانغان',
    visObsNight: 'كۆزىتىش كېچىسى', visPhase: 'كۆزىتىش ۋاقتى', visCustom: 'خاس', visLat: 'كەڭلىك (°)', visLon: 'ئۇزۇنلۇق (°)',
    visMinAlt: 'ئەڭ تۆۋەن ئېگىزلىك', visMaxAlt: 'ئەڭ يۇقىرى ئېگىزلىك', visMinAirmass: 'ئەڭ تۆۋەن ھاۋا ماسسىسى', visTransit: 'چوققا ۋاقتى',
    visDarkHours: 'قاراڭغۇ', visMoon: 'ئاي', visSep: 'ئارىلىق', visNight: 'كېچە', visTarget: 'نىشان', visSun: 'قۇياش', visWindow: 'كۆزنەك',
    visAirmassAxis: 'ھاۋا ماسسىسى (X)', visBestObsTitle: 'بۇ نىشان ئۈچۈن ئەڭ ماس كېلىدىغان رەسەتخانىلار', visDaytimeNote: 'ئەسكەرتىش: رادىئو رەسەتخانىلىرى كۈندۈزىمۇ كۆزىتىش ئېلىپ بارالايدۇ.',
  },
  ba: {
    siteTitle: 'Глобаль Телескоп Атласы', siteSubtitle: 'Эшләүсе һәм планлаштырылған Ер һәм Йыһан обсерваториялары',
    tabCatalog: 'Индекс', tabMap: 'Карта һәм Орбиталар', tabCountries: 'Илдәр', tabSpectrum: 'Спектр', tabOrganizations: 'Ойошмалар һәм Базалар', tabRetired: 'Архив', tabVisibility: 'Күренеүсәнлек',
    visibilityTitle: 'Күк есеменең күренеүе һәм һауа массаһы', checkVisibility: 'Был обсерваториянан иҫәпләү',
    retiredTitle: 'Эшен тамамлаған һәм тарихи телескоптар', statusRetired: 'Архив',
    statTotal: 'Яҙма', statGround: 'Ер', statSpace: 'Йыһан', statCountries: 'Ил',
    searchPlaceholder: 'Телескоп, обсерватория, ойошма йәки университет эҙләү...',
    all: 'Барыһы', ground: 'Ер', space: 'Йыһан', universitiesOnly: 'Университет обсерваториялары',
    allTypes: 'Бөтә төрҙәр', allBands: 'Бөтә йышлыҡтар', allCountries: 'Бөтә илдәр', allStatuses: 'Бөтә хәлдәр', allSources: 'Бөтә сығанаҡтар', sourceCurated: '★ Төп',
    sortFeatured: 'Тәртип: Төп', sortSize: 'Тәртип: Иң ҙур', sortNewest: 'Тәртип: Иң яңы', sortAZ: 'Тәртип: А → Я',
    resetFilters: 'Таҙартыу', ledgerView: 'Таблица', cardsView: 'Селтәр', matchedCount: 'яҙма',
    size: 'Ҙурлыҡ', frequency: 'Йышлыҡ', wavelength: 'Тулҡын оҙонлоғо', institution: 'Ойошма', website: 'Сайт', officialSite: 'Рәсми сайт',
    prev: 'Алдағы', next: 'Киләһе', page: 'Бит', loading: 'Йөкләнә...', close: 'Ябыу',
    mapTitle: 'Донъя обсерваториялары картаһы', flagshipsOnly: 'Тик төптәре',
    turkicGroup: 'Төрки телдәр', worldGroup: 'Донъяла иң киң таралған 20 тел',
    statusActive: 'Эшләй', statusConstruction: 'Төҙөлә', statusPlanned: 'Планлаштырылған',
    visObsNight: 'Күҙәтеү төнө', visPhase: 'Күҙәтеү осоро', visMoon: 'Ай', visSun: 'Ҡояш', visNight: 'Төн',
  },
  cv: {
    siteTitle: 'Тӗнче Телескоп Атласӗ', siteSubtitle: 'Ӗҫлекен Ҫӗр тата Космос обсерваторийӗсен каталогӗ',
    tabCatalog: 'Индекс', tabMap: 'Карта тата Орбитӑсем', tabCountries: 'Ҫӗршывсем', tabSpectrum: 'Спектр', tabOrganizations: 'Организацисем тата Базӑсем', tabRetired: 'Архив', tabVisibility: 'Курӑнӑвӗ',
    visibilityTitle: 'Тӳпе объекчӗн курӑнӑвӗ тата сывлӑш масси', checkVisibility: 'Ку обсерваторирен шутла',
    retiredTitle: 'Ӗҫне вӗҫленӗ тата историллӗ телескопсем', statusRetired: 'Архив',
    statTotal: 'Ҫырни', statGround: 'Ҫӗр', statSpace: 'Космос', statCountries: 'Ҫӗршыв',
    searchPlaceholder: 'Телескоп, обсерватори, организаци е университет шырӑр...',
    all: 'Пурте', ground: 'Ҫӗр', space: 'Космос', universitiesOnly: 'Университет обсерваторийӗсем',
    allTypes: 'Пур тӗссем', allBands: 'Пур частотасем', allCountries: 'Пур ҫӗршывсем', allStatuses: 'Пур статус', allSources: 'Пур ҫӑлкуҫсем', sourceCurated: '★ Тӗп',
    sortFeatured: 'Йӗрке: Тӗп', sortSize: 'Йӗрке: Чи пысӑк', sortNewest: 'Йӗрке: Чи ҫӗнӗ', sortAZ: 'Йӗрке: А → Я',
    resetFilters: 'Тасат', ledgerView: 'Таблица', cardsView: 'Сетка', matchedCount: 'ҫырни',
    size: 'Пысӑкӑшӗ', frequency: 'Частота', wavelength: 'Хум тӑршшӗ', institution: 'Организаци', website: 'Сайт', officialSite: 'Официаллӑ сайт',
    prev: 'Умӗнхи', next: 'Тепӗр', page: 'Страница', loading: 'Тиенет...', close: 'Хуп',
    mapTitle: 'Тӗнче обсерваторийӗсен картти', flagshipsOnly: 'Тӗп объектсем ҫеҫ',
    turkicGroup: 'Тӗрӗк чӗлхисем', worldGroup: 'Тӗнчери чи анлӑ сарӑлнӑ 20 чӗлхе',
    statusActive: 'Ӗҫлет', statusConstruction: 'Туса лартаҫҫӗ', statusPlanned: 'Планланӑ',
    visObsNight: 'Сӑнав каҫӗ', visPhase: 'Сӑнав тапхӑрӗ', visMoon: 'Уйӑх', visSun: 'Хӗвел', visNight: 'Каҫ',
  },
  sah: {
    siteTitle: 'Аан дойду Телескоп Атлаһа', siteSubtitle: 'Үлэлиир уонна былааннанар Сир уонна Космос обсерваторияларын каталога',
    tabCatalog: 'Индекс', tabMap: 'Каарта уонна Орбиталар', tabCountries: 'Дойдулар', tabSpectrum: 'Спектр', tabOrganizations: 'Тэрилтэлэр уонна Баазалар', tabRetired: 'Архыып', tabVisibility: 'Көстүүтэ',
    visibilityTitle: 'Халлаан эттигин көстүүтэ уонна салгын маассата', checkVisibility: 'Бу обсерваторияттан суоттаа',
    retiredTitle: 'Үлэлэрин түмүктээбит уонна устуоруйа телескоптара', statusRetired: 'Архыып',
    statTotal: 'Суруйуу', statGround: 'Сир', statSpace: 'Космос', statCountries: 'Дойду',
    searchPlaceholder: 'Телескоп, обсерватория, тэрилтэ эбэтэр университет көрдөөһүн...',
    all: 'Барыта', ground: 'Сир', space: 'Космос', universitiesOnly: 'Университет обсерваториялара',
    allTypes: 'Бары көрүҥнэр', allBands: 'Бары частотылар', allCountries: 'Бары дойдулар', allStatuses: 'Бары туруктар', allSources: 'Бары төрүттэр', sourceCurated: '★ Сүрүн',
    sortFeatured: 'Бэрээдэк: Сүрүн', sortSize: 'Бэрээдэк: Саамай улахан', sortNewest: 'Бэрээдэк: Саамай саҥа', sortAZ: 'Бэрээдэк: А → Я',
    resetFilters: 'Ыраастаа', ledgerView: 'Таабылысса', cardsView: 'Сетка', matchedCount: 'суруйуу',
    size: 'Кээмэйэ', frequency: 'Частота', wavelength: 'Долгун уһуна', institution: 'Тэрилтэ', website: 'Саайт', officialSite: 'Официальнай саайт',
    prev: 'Урукку', next: 'Аныгыскы', page: 'Сирэй', loading: 'Хачайданар...', close: 'Сап',
    mapTitle: 'Аан дойду обсерваторияларын каартата', flagshipsOnly: 'Сүрүн эрэ',
    turkicGroup: 'Түүр тыллара', worldGroup: 'Аан дойду 20 сүрүн тыла',
    statusActive: 'Үлэлиир', statusConstruction: 'Тутуллар', statusPlanned: 'Былааннанар',
    visObsNight: 'Кэтээн көрүү түүнэ', visPhase: 'Көстөр кэмэ', visMoon: 'Ый', visSun: 'Күн', visNight: 'Түүн',
  },
  crh: {
    siteTitle: 'Dünya Teleskop Atlası', siteSubtitle: 'Faal ve Planlaştırılğan Yer ve Feza Rasathaneleri İndeksi',
    tabCatalog: 'İndeks', tabMap: 'Harita ve Yörüngeler', tabCountries: 'Memleketler', tabSpectrum: 'Spektr', tabOrganizations: 'Teşkilâtlar ve Bazalar', tabRetired: 'Arhiv', tabVisibility: 'Körüñüv',
    visibilityTitle: 'Kök Cisminiñ Körüñüv ve Ava Kütlesi Planlayıcısı', checkVisibility: 'Bu Rasathaneden Körüñüv Esapla',
    retiredTitle: 'Faaliyetini Bitirgen ve Tarihiy Teleskoplar', statusRetired: 'Arhiv',
    statTotal: 'Qayd', statGround: 'Yer', statSpace: 'Feza', statCountries: 'Memleket',
    searchPlaceholder: 'Teleskop, rasathane, teşkilât ya da universitet qıdır...',
    all: 'Episi', ground: 'Yer', space: 'Feza', universitiesOnly: 'Universitet Rasathaneleri',
    allTypes: 'Bütün Türler', allBands: 'Bütün Frekanslar', allCountries: 'Bütün Memleketler', allStatuses: 'Bütün Vaziyetler', allSources: 'Bütün Menbalar', sourceCurated: '★ Esas',
    sortFeatured: 'Sırala: Esas', sortSize: 'Sırala: Eñ Büyük', sortNewest: 'Sırala: Eñ Yañı', sortAZ: 'Sırala: A → Z',
    resetFilters: 'Sıfırla', ledgerView: 'Cedvel', cardsView: 'Tor', matchedCount: 'qayd',
    size: 'Ölçü', frequency: 'Frekans', wavelength: 'Dalğa Uzunlığı', institution: 'Teşkilât', website: 'Sayt', officialSite: 'Resmiy Sayt',
    prev: 'Evelki', next: 'Soñraki', page: 'Saife', loading: 'Yüklene...', close: 'Qapat',
    mapTitle: 'Dünya Rasathaneleri Haritası', flagshipsOnly: 'Tek Esaslar',
    turkicGroup: 'Türkiy tiller', worldGroup: 'Dünyada eñ çoq laf etilgen 20 til',
    statusActive: 'Faal', statusConstruction: 'Qurula', statusPlanned: 'Planlaştırılğan',
    visObsNight: 'Közetüv Gecesi', visPhase: 'Közetüv Devri', visMoon: 'Ay', visSun: 'Küneş', visNight: 'Gece',
  },

  // ======================== TOP 20 WORLD LANGUAGES ========================
  zh: {
    siteTitle: '全球望远镜图谱', siteSubtitle: '现役与规划地面及空间天文台参考目录',
    tabCatalog: '总目录', tabMap: '地图与轨道', tabCountries: '国家与地区', tabSpectrum: '电磁波谱', tabOrganizations: '机构与数据库', tabRetired: '退役与历史', tabVisibility: '天体可见性',
    visibilityTitle: '天体可见性与大气质量 (Airmass) 计算器', visibilitySubtitle: '含 J2000→JNow 岁差与大气折射的 24 小时高度曲线、大气质量 (X)、月距与天文暗夜窗口。', checkVisibility: '计算该天文台可见性',
    retiredTitle: '退役、停用与历史望远镜档案', retiredSubtitle: '已退役空间任务及历史天文台（Gaia、Arecibo、Spitzer、Kepler、Herschel、Planck、SOFIA）。', statusRetired: '已退役',
    statTotal: '总计', statGround: '地面', statSpace: '空间', statCountries: '国家',
    searchPlaceholder: '搜索望远镜、天文台、机构（ESO、NASA、IAU）或高校...',
    all: '全部', ground: '地面', space: '空间', universitiesOnly: '高校天文台',
    allTypes: '所有类型', allBands: '所有频段', allCountries: '所有国家', allStatuses: '所有状态', allSources: '所有来源', sourceCurated: '★ 精选',
    sortFeatured: '排序：精选', sortSize: '排序：最大口径', sortNewest: '排序：最新', sortAZ: '排序：A → Z',
    resetFilters: '重置', ledgerView: '表格', cardsView: '网格', matchedCount: '条记录',
    size: '口径 / 尺寸', frequency: '频率', wavelength: '波长', institution: '运营机构', instruments: '下属望远镜与仪器',
    website: '官网', officialSite: '官方网站', researchAreas: '研究领域', subInstitutions: '下属与合作机构', orbitOrLocation: '位置 / 轨道', year: '初光 / 发射',
    prev: '上一页', next: '下一页', page: '页', loading: '加载中...', close: '关闭', zoomIn: '放大', zoomOut: '缩小',
    mapTitle: '全球天文台地图', mapHint: '滚轮缩放，拖动平移，点击标记查看详细参数。',
    spaceOrbitsTitle: '空间望远镜 — 轨道分布', flagshipsOnly: '仅显示旗舰设施',
    countriesTitle: '世界各国与国际天文联盟', countriesSubtitle: '各国本土天文台、空间任务参与情况及ESO、ESA、SKAO、ALMA、EHT、IAU成员资格。', onlyWithObs: '仅显示拥有天文台的国家',
    orgsTitle: '航天机构、学会、联盟与天文数据库', orgsSubtitle: 'Stellarium、SDSS、LAMOST、MAST、NED、SIMBAD、IAU、ESO、EAS、AAS、TAD、NASA、ESA等。', operatorsTitle: '天文台运营机构与高校',
    spectrumTitle: '电磁波谱与多信使波段', spectrumSubtitle: '按伽马射线、X射线、光学、红外、射电、引力波与中微子波段筛选。',
    turkicGroup: '突厥语族', worldGroup: '世界前20大母语',
    statusActive: '运行中', statusConstruction: '建设中', statusPlanned: '规划中',
    visObsNight: '观测日期', visPhase: '观测时段', visCustom: '自定义', visLat: '纬度 (°)', visLon: '经度 (° 东+)',
    visMinAlt: '最小高度', visMaxAlt: '最大高度', visMinAirmass: '最小大气质量', visTransit: '中天时间',
    visDarkHours: '暗夜时长', visMoon: '月球', visSep: '月距', visNight: '暗夜', visTarget: '目标', visSun: '太阳', visWindow: '窗口',
    visAirmassAxis: '大气质量 (X)', visBestObsTitle: '该天体全球最佳观测台（光学 / 红外 / 射电 / 伽马）', visDaytimeNote: '注：射电天文台亦可在白天进行观测。',
  },
  es: {
    siteTitle: 'Atlas Global de Telescopios', siteSubtitle: 'Índice de Referencia de Observatorios Terrestres y Espaciales Activos',
    tabCatalog: 'Índice', tabMap: 'Mapa y Órbitas', tabCountries: 'Países', tabSpectrum: 'Espectro', tabOrganizations: 'Agencias y Bases de Datos', tabRetired: 'Retirados / Archivo', tabVisibility: 'Visibilidad',
    visibilityTitle: 'Calculadora de Visibilidad y Masa de Aire (Airmass)', visibilitySubtitle: 'Curva de altitud de 24 h con precesión J2000→JNow, refracción atmosférica, masa de aire (X), Luna y noche astronómica.', checkVisibility: 'Calcular visibilidad aquí',
    retiredTitle: 'Telescopios Retirados e Históricos', retiredSubtitle: 'Misiones espaciales concluidas y observatorios históricos (Gaia, Arecibo, Spitzer, Kepler, Herschel, Planck, SOFIA).', statusRetired: 'Retirado',
    statTotal: 'Registros', statGround: 'Tierra', statSpace: 'Espacio', statCountries: 'Países',
    searchPlaceholder: 'Buscar telescopio, observatorio, agencia (ESO, NASA) o universidad...',
    all: 'Todos', ground: 'Tierra', space: 'Espacio', universitiesOnly: 'Universidades',
    allTypes: 'Todos los tipos', allBands: 'Todas las bandas', allCountries: 'Todos los países', allStatuses: 'Todos los estados', allSources: 'Todas las fuentes', sourceCurated: '★ Destacados',
    sortFeatured: 'Ordenar: Destacados', sortSize: 'Ordenar: Mayor apertura', sortNewest: 'Ordenar: Más recientes', sortAZ: 'Ordenar: A → Z',
    resetFilters: 'Restablecer', ledgerView: 'Tabla', cardsView: 'Cuadrícula', matchedCount: 'registros',
    size: 'Apertura / Tamaño', frequency: 'Frecuencia', wavelength: 'Longitud de onda', institution: 'Institución', instruments: 'Telescopios e Instrumentos',
    website: 'Web', officialSite: 'Sitio Oficial', researchAreas: 'Áreas de Investigación', subInstitutions: 'Instituciones Afiliadas', orbitOrLocation: 'Ubicación / Órbita', year: 'Primera Luz / Lanzamiento',
    prev: 'Anterior', next: 'Siguiente', page: 'Página', loading: 'Cargando...', close: 'Cerrar', zoomIn: 'Acercar', zoomOut: 'Alejar',
    mapTitle: 'Mapa Global de Observatorios', mapHint: 'Rueda para acercar, arrastra para mover, clic en un marcador para ver detalles.',
    spaceOrbitsTitle: 'Telescopios Espaciales — Órbitas', flagshipsOnly: 'Solo instalaciones principales',
    countriesTitle: 'Todos los Países y Consorcios Internacionales', countriesSubtitle: 'Observatorios nacionales y membresías en ESO, ESA, SKAO, ALMA, EHT e IAU.', onlyWithObs: 'Solo países con observatorios',
    orgsTitle: 'Agencias Espaciales, Sociedades, Consorcios y Bases de Datos', orgsSubtitle: 'Stellarium, SDSS, LAMOST, MAST, NED, SIMBAD, IAU, ESO, EAS, AAS, TAD, NASA, ESA y más.', operatorsTitle: 'Operadores y Universidades',
    spectrumTitle: 'Espectro Electromagnético y Multimensajero', spectrumSubtitle: 'Filtra observatorios desde rayos gamma hasta radio, ondas gravitacionales y neutrinos.',
    turkicGroup: 'Lenguas túrquicas', worldGroup: '20 idiomas maternos más hablados',
    statusActive: 'Activo', statusConstruction: 'En construcción', statusPlanned: 'Planificado',
    visObsNight: 'Noche de Observación', visPhase: 'Fase de Observación', visCustom: 'Personalizado', visLat: 'Latitud (°)', visLon: 'Longitud (° E+)',
    visMinAlt: 'Alt. Mín', visMaxAlt: 'Alt. Máx', visMinAirmass: 'Masa de Aire Mín (X)', visTransit: 'Tránsito',
    visDarkHours: 'Oscuridad', visMoon: 'Luna', visSep: 'Sep.', visNight: 'Noche', visTarget: 'Objetivo', visSun: 'Sol', visWindow: 'Ventana',
    visAirmassAxis: 'Masa de Aire (X)', visBestObsTitle: 'Mejores Observatorios del Mundo para este Objeto', visDaytimeNote: 'Nota: Los radioobservatorios también pueden observar de día.',
  },
  ar: {
    siteTitle: 'الأطلس العالمي للتلسكوبات', siteSubtitle: 'فهرس المراصد الأرضية والفضائية النشطة والمخطط لها',
    tabCatalog: 'الفهرس', tabMap: 'الخريطة والمدارات', tabCountries: 'الدول', tabSpectrum: 'الطيف', tabOrganizations: 'الوكالات وقواعد البيانات', tabRetired: 'الأرشيف / المتقاعدة', tabVisibility: 'الرصد والوضوح',
    visibilityTitle: 'حاسبة رؤية الأجرام السماوية والكتلة الهوائية', visibilitySubtitle: 'منحنى الارتفاع خلال 24 ساعة مع مبادرة J2000→JNow والانكسار الجوي والكتلة الهوائية (X) والقمر.', checkVisibility: 'احسب الرؤية من هذا المرصد',
    retiredTitle: 'التلسكوبات المتقاعدة والتاريخية', retiredSubtitle: 'المهام الفضائية المنتهية والمراصد التاريخية.', statusRetired: 'متقاعد',
    statTotal: 'سجل', statGround: 'أرضي', statSpace: 'فضائي', statCountries: 'دولة',
    searchPlaceholder: 'ابحث عن تلسكوب أو مرصد أو وكالة أو جامعة...',
    all: 'الكل', ground: 'أرضي', space: 'فضائي', universitiesOnly: 'مراصد الجامعات',
    allTypes: 'كل الأنواع', allBands: 'كل النطاقات', allCountries: 'كل الدول', allStatuses: 'كل الحالات', allSources: 'كل المصادر', sourceCurated: '★ مختارة',
    sortFeatured: 'ترتيب: مميز', sortSize: 'ترتيب: الأكبر قطراً', sortNewest: 'ترتيب: الأحدث', sortAZ: 'ترتيب: أ ← ي',
    resetFilters: 'إعادة تعيين', ledgerView: 'جدول', cardsView: 'شبكة', matchedCount: 'سجل',
    size: 'القطر / الحجم', frequency: 'التردد', wavelength: 'الطول الموجي', institution: 'المؤسسة', instruments: 'التلسكوبات والأجهزة',
    website: 'الموقع', officialSite: 'الموقع الرسمي', researchAreas: 'مجالات البحث', subInstitutions: 'المؤسسات التابعة', orbitOrLocation: 'الموقع / المدار', year: 'الضوء الأول / الإطلاق',
    prev: 'السابق', next: 'التالي', page: 'صفحة', loading: 'جارٍ التحميل...', close: 'إغلاق', zoomIn: 'تكبير', zoomOut: 'تصغير',
    mapTitle: 'خريطة المراصد العالمية', mapHint: 'مرر للتكبير، اسحب للتحريك، انقر على أي نقطة للتفاصيل.', spaceOrbitsTitle: 'التلسكوبات الفضائية — المدارات', flagshipsOnly: 'المراصد الرئيسية فقط',
    countriesTitle: 'جميع الدول والاتحادات الدولية', countriesSubtitle: 'المراصد المحلية والمشاركات الفضائية وعضويات ESO وESA وIAU.', onlyWithObs: 'الدول التي تضم مراصد فقط',
    orgsTitle: 'وكالات الفضاء والجمعيات وقواعد البيانات', orgsSubtitle: 'Stellarium وSDSS وLAMOST وIAU وESO وNASA وESA وغيرها.', operatorsTitle: 'مشغلو التلسكوبات والجامعات',
    spectrumTitle: 'الطيف الكهرومغناطيسي والرسل المتعددة', spectrumSubtitle: 'تصفية المراصد من أشعة غاما إلى الراديو وموجات الجاذبية والنيوترينو.',
    turkicGroup: 'اللغات التركية', worldGroup: 'أكثر 20 لغة أماً في العالم',
    statusActive: 'نشط', statusConstruction: 'قيد الإنشاء', statusPlanned: 'مخطط',
    visObsNight: 'ليلة الرصد', visPhase: 'فترة الرصد', visCustom: 'مخصص', visLat: 'خط العرض (°)', visLon: 'خط الطول (°)',
    visMinAlt: 'أدنى ارتفاع', visMaxAlt: 'أقصى ارتفاع', visMinAirmass: 'أدنى كتلة هوائية', visTransit: 'العبور',
    visDarkHours: 'ساعات الظلام', visMoon: 'القمر', visSep: 'البعد', visNight: 'الليل', visTarget: 'الهدف', visSun: 'الشمس', visWindow: 'النافذة',
    visAirmassAxis: 'الكتلة الهوائية (X)', visBestObsTitle: 'أفضل المراصد العالمية لرصد هذا الجرم', visDaytimeNote: 'ملاحظة: يمكن للمراصد الراديوية الرصد نهاراً أيضاً.',
  },
  de: {
    siteTitle: 'Globaler Teleskop-Atlas', siteSubtitle: 'Referenzverzeichnis aktiver & geplanter Erd- und Weltraumobservatorien',
    tabCatalog: 'Index', tabMap: 'Karte & Orbits', tabCountries: 'Länder', tabSpectrum: 'Spektrum', tabOrganizations: 'Agenturen & Datenbanken', tabRetired: 'Archiv', tabVisibility: 'Sichtbarkeit',
    visibilityTitle: 'Sichtbarkeits- & Luftmassen-Rechner (Airmass)', visibilitySubtitle: '24-Stunden-Höhenkurve mit J2000→JNow-Präzession, Refraktion, Luftmasse (X), Mondabstand und astronomischer Nacht.', checkVisibility: 'Sichtbarkeit hier berechnen',
    retiredTitle: 'Außer Dienst gestellte & historische Teleskope', retiredSubtitle: 'Abgeschlossene Weltraummissionen und historische Observatorien.', statusRetired: 'Archiv',
    statTotal: 'Einträge', statGround: 'Erde', statSpace: 'Weltraum', statCountries: 'Länder',
    searchPlaceholder: 'Teleskop, Observatorium, Agentur oder Universität suchen...',
    all: 'Alle', ground: 'Erde', space: 'Weltraum', universitiesOnly: 'Universitäten',
    allTypes: 'Alle Typen', allBands: 'Alle Bänder', allCountries: 'Alle Länder', allStatuses: 'Alle Status', allSources: 'Alle Quellen', sourceCurated: '★ Kuratiert',
    sortFeatured: 'Sort.: Auswahl', sortSize: 'Sort.: Größte Öffnung', sortNewest: 'Sort.: Neueste', sortAZ: 'Sort.: A → Z',
    resetFilters: 'Zurücksetzen', ledgerView: 'Tabelle', cardsView: 'Raster', matchedCount: 'Einträge',
    size: 'Öffnung / Größe', frequency: 'Frequenz', wavelength: 'Wellenlänge', institution: 'Institution', instruments: 'Teleskope & Instrumente', website: 'Web', officialSite: 'Offizielle Website',
    researchAreas: 'Forschungsgebiete', subInstitutions: 'Partnerinstitutionen', orbitOrLocation: 'Standort / Orbit', year: 'Erstes Licht / Start',
    prev: 'Zurück', next: 'Weiter', page: 'Seite', loading: 'Laden...', close: 'Schließen', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern',
    mapTitle: 'Globale Observatorien-Karte', mapHint: 'Scrollen zum Zoomen, Ziehen zum Verschieben, Klick für Details.', spaceOrbitsTitle: 'Weltraumteleskope — Orbits', flagshipsOnly: 'Nur Großanlagen',
    countriesTitle: 'Alle Länder & Internationale Konsortien', onlyWithObs: 'Nur Länder mit Observatorien',
    orgsTitle: 'Raumfahrtagenturen, Gesellschaften & Datenbanken', operatorsTitle: 'Betreiber & Universitäten',
    spectrumTitle: 'Elektromagnetisches Spektrum & Multi-Messenger',
    turkicGroup: 'Turksprachen', worldGroup: 'Top 20 Muttersprachen weltweit',
    statusActive: 'Aktiv', statusConstruction: 'Im Bau', statusPlanned: 'Geplant',
    visObsNight: 'Beobachtungsnacht', visPhase: 'Beobachtungsphase', visCustom: 'Benutzerdefiniert', visLat: 'Breite (°)', visLon: 'Länge (° O+)',
    visMinAlt: 'Min. Höhe', visMaxAlt: 'Max. Höhe', visMinAirmass: 'Min. Luftmasse', visTransit: 'Kulmination',
    visDarkHours: 'Dunkelheit', visMoon: 'Mond', visSep: 'Abstand', visNight: 'Nacht', visTarget: 'Ziel', visSun: 'Sonne', visWindow: 'Fenster',
    visAirmassAxis: 'Luftmasse (X)', visBestObsTitle: 'Beste Observatorien weltweit für dieses Ziel', visDaytimeNote: 'Hinweis: Radioobservatorien können auch tagsüber beobachten.',
  },
  fr: {
    siteTitle: 'Atlas Mondial des Télescopes', siteSubtitle: 'Répertoire des observatoires terrestres et spatiaux actifs et en projet',
    tabCatalog: 'Index', tabMap: 'Carte & Orbites', tabCountries: 'Pays', tabSpectrum: 'Spectre', tabOrganizations: 'Agences & Bases de données', tabRetired: 'Archives', tabVisibility: 'Visibilité',
    visibilityTitle: 'Calculateur de Visibilité & Masse d’Air (Airmass)', visibilitySubtitle: 'Courbe d’altitude sur 24 h avec précession J2000→JNow, réfraction, masse d’air (X), Lune et nuit astronomique.', checkVisibility: 'Calculer la visibilité ici',
    retiredTitle: 'Télescopes retirés et historiques', retiredSubtitle: 'Missions spatiales achevées et observatoires historiques.', statusRetired: 'Retiré',
    statTotal: 'Entrées', statGround: 'Sol', statSpace: 'Espace', statCountries: 'Pays',
    searchPlaceholder: 'Rechercher télescope, observatoire, agence ou université...',
    all: 'Tous', ground: 'Sol', space: 'Espace', universitiesOnly: 'Universités',
    allTypes: 'Tous types', allBands: 'Toutes bandes', allCountries: 'Tous pays', allStatuses: 'Tous statuts', allSources: 'Toutes sources', sourceCurated: '★ Sélection',
    sortFeatured: 'Trier : Sélection', sortSize: 'Trier : Diamètre', sortNewest: 'Trier : Récents', sortAZ: 'Trier : A → Z',
    resetFilters: 'Réinitialiser', ledgerView: 'Registre', cardsView: 'Grille', matchedCount: 'entrées',
    size: 'Diamètre / Taille', frequency: 'Fréquence', wavelength: 'Longueur d’onde', institution: 'Institution', instruments: 'Télescopes & Instruments', website: 'Site', officialSite: 'Site Officiel',
    researchAreas: 'Domaines de recherche', subInstitutions: 'Institutions affiliées', orbitOrLocation: 'Lieu / Orbite', year: 'Première lumière / Lancement',
    prev: 'Préc.', next: 'Suiv.', page: 'Page', loading: 'Chargement...', close: 'Fermer', zoomIn: 'Zoomer', zoomOut: 'Dézoomer',
    mapTitle: 'Carte Mondiale des Observatoires', mapHint: 'Molette pour zoomer, glisser pour déplacer, cliquer pour les détails.', spaceOrbitsTitle: 'Télescopes Spatiaux — Orbites', flagshipsOnly: 'Installations majeures',
    countriesTitle: 'Tous les Pays & Consortiums Internationaux', onlyWithObs: 'Seulement les pays avec observatoires',
    orgsTitle: 'Agences Spatiales, Sociétés & Bases de Données', operatorsTitle: 'Opérateurs & Universités',
    spectrumTitle: 'Spectre Électromagnétique & Multi-Messagers',
    turkicGroup: 'Langues turciques', worldGroup: '20 langues maternelles les plus parlées',
    statusActive: 'Actif', statusConstruction: 'En construction', statusPlanned: 'Planifié',
    visObsNight: 'Nuit d’observation', visPhase: 'Phase d’observation', visCustom: 'Personnalisé', visLat: 'Latitude (°)', visLon: 'Longitude (° E+)',
    visMinAlt: 'Alt. Min', visMaxAlt: 'Alt. Max', visMinAirmass: 'Masse d’air Min', visTransit: 'Transit',
    visDarkHours: 'Nuit', visMoon: 'Lune', visSep: 'Écart', visNight: 'Nuit', visTarget: 'Cible', visSun: 'Soleil', visWindow: 'Fenêtre',
    visAirmassAxis: 'Masse d’air (X)', visBestObsTitle: 'Meilleurs observatoires mondiaux pour cette cible', visDaytimeNote: 'Note : les radio-observatoires observent aussi de jour.',
  },
  ja: {
    siteTitle: '世界望遠鏡アトラス', siteSubtitle: '稼働中・計画中の地上および宇宙天文台リファレンス一覧',
    tabCatalog: '索引', tabMap: '地図と軌道', tabCountries: '国・地域', tabSpectrum: 'スペクトル', tabOrganizations: '機関・データベース', tabRetired: '退役・アーカイブ', tabVisibility: '可視性計算',
    visibilityTitle: '天体可視性・エアマス (Airmass) 計算機', visibilitySubtitle: 'J2000→JNow歳差・大気差補正済みの24時間高度曲線、エアマス (X)、月離角と天文薄明。', checkVisibility: 'この天文台で可視性を計算',
    retiredTitle: '退役・歴史的望遠鏡アーカイブ', statusRetired: '退役',
    statTotal: '総数', statGround: '地上', statSpace: '宇宙', statCountries: '国・地域',
    searchPlaceholder: '望遠鏡、天文台、機関、大学を検索...',
    all: 'すべて', ground: '地上', space: '宇宙', universitiesOnly: '大学天文台',
    allTypes: '全種別', allBands: '全周波数帯', allCountries: '全国・地域', allStatuses: '全ステータス', allSources: '全データ源', sourceCurated: '★ 主要',
    sortFeatured: '並び替え：主要', sortSize: '並び替え：口径順', sortNewest: '並び替え：新しい順', sortAZ: '並び替え：A → Z',
    resetFilters: 'リセット', ledgerView: '一覧表', cardsView: 'グリッド', matchedCount: '件',
    size: '口径 / サイズ', frequency: '周波数', wavelength: '波長', institution: '運営機関', instruments: '望遠鏡・観測装置', website: '公式', officialSite: '公式ウェブサイト',
    researchAreas: '研究分野', subInstitutions: '関連機関', orbitOrLocation: '場所 / 軌道', year: 'ファーストライト / 打上げ',
    prev: '前へ', next: '次へ', page: 'ページ', loading: '読み込み中...', close: '閉じる', zoomIn: '拡大', zoomOut: '縮小',
    mapTitle: '世界天文台マップ', mapHint: 'スクロールで拡大、ドラッグで移動、マーカーをクリックして詳細表示。', spaceOrbitsTitle: '宇宙望遠鏡 — 軌道別', flagshipsOnly: '主要施設のみ',
    countriesTitle: '世界の国・地域と国際コンソーシアム', onlyWithObs: '天文台のある国のみ表示',
    orgsTitle: '宇宙機関・学会・コンソーシアム・データベース', operatorsTitle: '運営機関・大学',
    spectrumTitle: '電磁スペクトルとマルチメッセンジャー',
    turkicGroup: 'テュルク諸語', worldGroup: '世界の上位20母語',
    statusActive: '稼働中', statusConstruction: '建設中', statusPlanned: '計画中',
    visObsNight: '観測日', visPhase: '観測時間帯', visCustom: 'カスタム', visLat: '緯度 (°)', visLon: '経度 (° 東+)',
    visMinAlt: '最小高度', visMaxAlt: '最大高度', visMinAirmass: '最小エアマス', visTransit: '南中',
    visDarkHours: '暗夜時間', visMoon: '月', visSep: '離角', visNight: '暗夜', visTarget: '天体', visSun: '太陽', visWindow: '観測窓',
    visAirmassAxis: 'エアマス (X)', visBestObsTitle: 'この天体に最適な世界の主要天文台', visDaytimeNote: '注：電波天文台は昼間でも観測可能です。',
  },
  ko: {
    siteTitle: '글로벌 망원경 아틀라스', siteSubtitle: '가동 중 및 계획된 지상·우주 천문대 참조 색인',
    tabCatalog: '색인', tabMap: '지도 및 궤도', tabCountries: '국가별', tabSpectrum: '스펙트럼', tabOrganizations: '기관 및 데이터베이스', tabRetired: '퇴역 / 아카이브', tabVisibility: '관측 가능성',
    visibilityTitle: '천체 관측 가능성 및 대기질량 (Airmass) 계산기', visibilitySubtitle: 'J2000→JNow 세차 및 대기굴절이 반영된 24시간 고도 곡선, 대기질량(X), 달 이각 및 천문 박명.', checkVisibility: '이 천문대에서 관측 계산',
    retiredTitle: '퇴역 및 역사적 망원경 아카이브', statusRetired: '퇴역',
    statTotal: '총계', statGround: '지상', statSpace: '우주', statCountries: '국가',
    searchPlaceholder: '망원경, 천문대, 기관 또는 대학 검색...',
    all: '전체', ground: '지상', space: '우주', universitiesOnly: '대학 천문대',
    allTypes: '전체 유형', allBands: '전체 대역', allCountries: '전체 국가', allStatuses: '전체 상태', allSources: '전체 출처', sourceCurated: '★ 주요',
    sortFeatured: '정렬: 주요', sortSize: '정렬: 최대 구경', sortNewest: '정렬: 최신순', sortAZ: '정렬: A → Z',
    resetFilters: '초기화', ledgerView: '표', cardsView: '격자', matchedCount: '건',
    size: '구경 / 크기', frequency: '주파수', wavelength: '파장', institution: '운영 기관', instruments: '망원경 및 관측 기기', website: '웹사이트', officialSite: '공식 웹사이트',
    researchAreas: '연구 분야', subInstitutions: '소속 및 협력 기관', orbitOrLocation: '위치 / 궤도', year: '퍼스트 라이트 / 발사',
    prev: '이전', next: '다음', page: '페이지', loading: '로딩 중...', close: '닫기', zoomIn: '확대', zoomOut: '축소',
    mapTitle: '전 세계 천문대 지도', mapHint: '스크롤로 확대, 드래그로 이동, 마커 클릭 시 상세 정보 표시.', spaceOrbitsTitle: '우주 망원경 — 궤도별', flagshipsOnly: '주요 시설만 보기',
    countriesTitle: '전 세계 국가 및 국제 컨소시엄', onlyWithObs: '천문대가 있는 국가만 표시',
    orgsTitle: '우주 기구, 학회, 컨소시엄 및 데이터베이스', operatorsTitle: '운영 기관 및 대학',
    spectrumTitle: '전자기 스펙트럼 및 다중신호 대역',
    turkicGroup: '튀르크어족', worldGroup: '세계 상위 20개 모국어',
    statusActive: '가동 중', statusConstruction: '건설 중', statusPlanned: '계획됨',
    visObsNight: '관측일', visPhase: '관측 시간대', visCustom: '사용자 지정', visLat: '위도 (°)', visLon: '경도 (° 동+)',
    visMinAlt: '최소 고도', visMaxAlt: '최대 고도', visMinAirmass: '최소 대기질량', visTransit: '남중',
    visDarkHours: '암흑 시간', visMoon: '달', visSep: '이각', visNight: '밤', visTarget: '대상', visSun: '태양', visWindow: '관측창',
    visAirmassAxis: '대기질량 (X)', visBestObsTitle: '이 천체에 가장 적합한 세계 주요 천문대', visDaytimeNote: '참고: 전파 천문대는 주간에도 관측할 수 있습니다.',
  },
  pt: {
    siteTitle: 'Atlas Global de Telescópios', siteSubtitle: 'Índice de Referência de Observatórios Terrestres e Espaciais Ativos',
    tabCatalog: 'Índice', tabMap: 'Mapa e Órbitas', tabCountries: 'Países', tabSpectrum: 'Espectro', tabOrganizations: 'Agências e Bancos de Dados', tabRetired: 'Arquivo', tabVisibility: 'Visibilidade',
    visibilityTitle: 'Calculadora de Visibilidade e Massa de Ar (Airmass)', checkVisibility: 'Calcular visibilidade aqui',
    retiredTitle: 'Telescópios Retirados e Históricos', statusRetired: 'Retirado',
    statTotal: 'Registros', statGround: 'Terra', statSpace: 'Espaço', statCountries: 'Países',
    searchPlaceholder: 'Buscar telescópio, observatório, agência ou universidade...',
    all: 'Todos', ground: 'Terra', space: 'Espaço', universitiesOnly: 'Universidades', allTypes: 'Todos os tipos', allBands: 'Todas as bandas', allCountries: 'Todos os países', allStatuses: 'Todos os status', allSources: 'Todas as fontes', sourceCurated: '★ Destaques',
    sortFeatured: 'Ordenar: Destaques', sortSize: 'Ordenar: Maior abertura', sortNewest: 'Ordenar: Mais recentes', sortAZ: 'Ordenar: A → Z',
    resetFilters: 'Limpar', ledgerView: 'Tabela', cardsView: 'Grade', matchedCount: 'registros',
    size: 'Abertura / Tamanho', frequency: 'Frequência', wavelength: 'Comprimento de onda', institution: 'Instituição', website: 'Site', officialSite: 'Site Oficial',
    prev: 'Anterior', next: 'Próximo', page: 'Página', loading: 'Carregando...', close: 'Fechar',
    mapTitle: 'Mapa Global de Observatórios', flagshipsOnly: 'Apenas principais',
    turkicGroup: 'Línguas túrquicas', worldGroup: '20 línguas maternas mais faladas',
    statusActive: 'Ativo', statusConstruction: 'Em construção', statusPlanned: 'Planejado',
    visObsNight: 'Noite de Observação', visPhase: 'Fase de Observação', visCustom: 'Personalizado', visMoon: 'Lua', visSun: 'Sol', visNight: 'Noite',
  },
  it: {
    siteTitle: 'Atlante Globale dei Telescopi', siteSubtitle: 'Indice di Riferimento degli Osservatori Terrestri e Spaziali Attivi',
    tabCatalog: 'Indice', tabMap: 'Mappa e Orbite', tabCountries: 'Paesi', tabSpectrum: 'Spettro', tabOrganizations: 'Agenzie e Database', tabRetired: 'Archivio', tabVisibility: 'Visibilità',
    visibilityTitle: 'Calcolatore di Visibilità e Massa d’Aria (Airmass)', visibilitySubtitle: 'Curva di altitudine 24h con precessione J2000→JNow, rifrazione, massa d’aria (X), Luna e notte astronomica.', checkVisibility: 'Calcola visibilità qui',
    retiredTitle: 'Telescopi Ritirati e Storici', statusRetired: 'Ritirato',
    statTotal: 'Voci', statGround: 'Terra', statSpace: 'Spazio', statCountries: 'Paesi',
    searchPlaceholder: 'Cerca telescopio, osservatorio, agenzia o università...',
    all: 'Tutti', ground: 'Terra', space: 'Spazio', universitiesOnly: 'Università', allTypes: 'Tutti i tipi', allBands: 'Tutte le bande', allCountries: 'Tutti i paesi', allStatuses: 'Tutti gli stati', allSources: 'Tutte le fonti', sourceCurated: '★ Principali',
    sortFeatured: 'Ordina: Principali', sortSize: 'Ordina: Apertura', sortNewest: 'Ordina: Più recenti', sortAZ: 'Ordina: A → Z',
    resetFilters: 'Reimposta', ledgerView: 'Tabella', cardsView: 'Griglia', matchedCount: 'voci',
    size: 'Apertura / Dimensione', frequency: 'Frequenza', wavelength: 'Lunghezza d’onda', institution: 'Istituzione', instruments: 'Telescopi e Strumenti', website: 'Sito', officialSite: 'Sito Ufficiale',
    researchAreas: 'Aree di Ricerca', subInstitutions: 'Istituzioni Affiliate', orbitOrLocation: 'Posizione / Orbita', year: 'Prima Luce / Lancio',
    prev: 'Prec.', next: 'Succ.', page: 'Pagina', loading: 'Caricamento...', close: 'Chiudi', zoomIn: 'Ingrandisci', zoomOut: 'Riduci',
    mapTitle: 'Mappa Globale degli Osservatori', mapHint: 'Scorri per ingrandire, trascina per spostarti, clicca per i dettagli.',
    spaceOrbitsTitle: 'Telescopi Spaziali — Orbite', flagshipsOnly: 'Solo principali',
    countriesTitle: 'Tutti i Paesi e Consorzi Internazionali', onlyWithObs: 'Solo paesi con osservatori',
    orgsTitle: 'Agenzie Spaziali, Società e Database', operatorsTitle: 'Operatori e Università',
    spectrumTitle: 'Spettro Elettromagnetico e Multimessaggero',
    turkicGroup: 'Lingue turche', worldGroup: '20 lingue madri più parlate',
    statusActive: 'Attivo', statusConstruction: 'In costruzione', statusPlanned: 'Pianificato',
    visObsNight: 'Notte di Osservazione', visPhase: 'Fase di Osservazione', visCustom: 'Personalizzato', visLat: 'Latitudine (°)', visLon: 'Longitudine (° E+)',
    visMinAlt: 'Alt. Min', visMaxAlt: 'Alt. Max', visMinAirmass: 'Massa d’Aria Min', visTransit: 'Transito',
    visDarkHours: 'Buio', visMoon: 'Luna', visSep: 'Sep.', visNight: 'Notte', visTarget: 'Oggetto', visSun: 'Sole', visWindow: 'Finestra',
    visAirmassAxis: 'Massa d’Aria (X)', visBestObsTitle: 'Migliori Osservatori al Mondo per questo Oggetto', visDaytimeNote: 'Nota: I radiotelescopi possono osservare anche di giorno.',
  },
  hi: {
    siteTitle: 'वैश्विक दूरबीन एटलस', siteSubtitle: 'सक्रिय और प्रस्तावित पृथ्वी व अंतरिक्ष वेधशालाओं की संदर्भ सूची',
    tabCatalog: 'सूची', tabMap: 'मानचित्र व कक्षाएँ', tabCountries: 'देश', tabSpectrum: 'स्पेक्ट्रम', tabOrganizations: 'एजेंसियाँ व डेटाबेस', tabRetired: 'अभिलेखागार', tabVisibility: 'दृश्यता',
    visibilityTitle: 'खगोलीय पिंड दृश्यता व एयरमास कैलकुलेटर', checkVisibility: 'यहाँ से दृश्यता गणना करें',
    all: 'सभी', ground: 'पृथ्वी', space: 'अंतरिक्ष', universitiesOnly: 'विश्वविद्यालय वेधशालाएँ', allTypes: 'सभी प्रकार', allBands: 'सभी बैंड', allCountries: 'सभी देश', allStatuses: 'सभी स्थिति', allSources: 'सभी स्रोत',
    resetFilters: 'रीसेट', ledgerView: 'तालिका', cardsView: 'ग्रिड', prev: 'पिछला', next: 'अगला', page: 'पृष्ठ', loading: 'लोड हो रहा है...', close: 'बंद करें', officialSite: 'आधिकारिक वेबसाइट',
    turkicGroup: 'तुर्की भाषाएँ', worldGroup: 'विश्व की शीर्ष 20 मातृभाषाएँ',
    statusActive: 'सक्रिय', statusConstruction: 'निर्माणाधीन', statusPlanned: 'प्रस्तावित',
    visObsNight: 'अवलोकन रात', visPhase: 'अवलोकन अवधि', visMoon: 'चंद्रमा', visSun: 'सूर्य', visNight: 'रात',
  },
  bn: {
    siteTitle: 'বৈশ্বিক টেলিস্কোপ অ্যাটলাস', tabCatalog: 'তালিকা', tabMap: 'মানচিত্র', tabCountries: 'দেশসমূহ', tabSpectrum: 'বর্ণালী', tabOrganizations: 'সংস্থা ও ডেটাবেস', tabRetired: 'আর্কাইভ', tabVisibility: 'দৃশ্যমানতা',
    all: 'সব', ground: 'পৃথিবী', space: 'মহাকাশ', universitiesOnly: 'বিশ্ববিদ্যালয়', ledgerView: 'সারণি', cardsView: 'গ্রিড', prev: 'পূর্ববর্তী', next: 'পরবর্তী', page: 'পৃষ্ঠা', loading: 'লোড হচ্ছে...', close: 'বন্ধ করুন',
    turkicGroup: 'তুর্কিক ভাষাসমূহ', worldGroup: 'বিশ্বের শীর্ষ ২০ মাতৃভাষা',
  },
  pa: {
    siteTitle: 'ਗਲੋਬਲ ਟੈਲੀਸਕੋਪ ਐਟਲਸ', tabCatalog: 'ਸੂਚੀ', tabMap: 'ਨਕਸ਼ਾ', tabCountries: 'ਦੇਸ਼', tabSpectrum: 'ਸਪੈਕਟ੍ਰਮ', tabOrganizations: 'ਸੰਸਥਾਵਾਂ ਅਤੇ ਡੇਟਾਬੇਸ', tabRetired: 'ਪੁਰਾਲੇਖ', tabVisibility: 'ਦਿੱਖ',
    all: 'ਸਭ', ground: 'ਧਰਤੀ', space: 'ਪੁਲਾੜ', universitiesOnly: 'ਯੂਨੀਵਰਸਿਟੀਆਂ', ledgerView: 'ਸਾਰਣੀ', cardsView: 'ਗਰਿੱਡ', loading: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...', close: 'ਬੰਦ ਕਰੋ',
    turkicGroup: 'ਤੁਰਕਿਕ ਭਾਸ਼ਾਵਾਂ', worldGroup: 'ਦੁਨੀਆ ਦੀਆਂ ਸਿਖਰ 20 ਮਾਤ-ਭਾਸ਼ਾਵਾਂ',
  },
  jv: {
    siteTitle: 'Atlas Teleskop Global', tabCatalog: 'Indeks', tabMap: 'Peta & Orbit', tabCountries: 'Negara', tabSpectrum: 'Spektrum', tabOrganizations: 'Lembaga & Basis Data', tabRetired: 'Arsip', tabVisibility: 'Visibilitas',
    all: 'Kabeh', ground: 'Bumi', space: 'Antariksa', universitiesOnly: 'Universitas', ledgerView: 'Tabel', cardsView: 'Kothak', loading: 'Muat...', close: 'Tutup',
    turkicGroup: 'Basa Turkik', worldGroup: '20 Basa Ibu Paling Akèh Dipigunakaké',
  },
  te: {
    siteTitle: 'గ్లోబల్ టెలిస్కోప్ అట్లాస్', tabCatalog: 'జాబితా', tabMap: 'మ్యాప్ & కక్ష్యలు', tabCountries: 'దేశాలు', tabSpectrum: 'స్పెక్ట్రమ్', tabOrganizations: 'సంస్థలు & డేటాబేస్‌లు', tabRetired: 'ఆర్కైవ్', tabVisibility: 'దృశ్యమానత',
    all: 'అన్నీ', ground: 'భూమి', space: 'అంతరిక్షం', universitiesOnly: 'విశ్వవిద్యాలయాలు', ledgerView: 'పట్టిక', cardsView: 'గ్రిడ్', loading: 'లోడ్ అవుతోంది...', close: 'మూసివేయి',
    turkicGroup: 'తుర్కిక్ భాషలు', worldGroup: 'ప్రపంచంలోని టాప్ 20 మాతృభాషలు',
  },
  mr: {
    siteTitle: 'जागतिक दुर्बीण ॲटलस', tabCatalog: 'सूची', tabMap: 'नकाशा व कक्षा', tabCountries: 'देश', tabSpectrum: 'वर्णपट', tabOrganizations: 'संस्था व डेटाबेस', tabRetired: 'संग्रह', tabVisibility: 'दृश्यमानता',
    all: 'सर्व', ground: 'पृथ्वी', space: 'अंतराळ', universitiesOnly: 'विद्यापीठे', ledgerView: 'तक्ता', cardsView: 'ग्रिड', loading: 'लोड होत आहे...', close: 'बंद करा',
    turkicGroup: 'तुर्की भाषा', worldGroup: 'जगातील शीर्ष २० मातृभाषा',
  },
  ta: {
    siteTitle: 'உலகளாவிய தொலைநோக்கி அட்லஸ்', tabCatalog: 'பட்டியல்', tabMap: 'வரைபடம்', tabCountries: 'நாடுகள்', tabSpectrum: 'நிறமாலை', tabOrganizations: 'நிறுவனங்கள் & தரவுத்தளங்கள்', tabRetired: 'காப்பகம்', tabVisibility: 'தெரிவுநிலை',
    all: 'அனைத்தும்', ground: 'பூமி', space: 'விண்வெளி', universitiesOnly: 'பல்கலைக்கழகங்கள்', ledgerView: 'அட்டவணை', cardsView: 'கட்டம்', loading: 'ஏற்றுகிறது...', close: 'மூடு',
    turkicGroup: 'துருக்கிய மொழிகள்', worldGroup: 'உலகின் முதல் 20 தாய்மொழிகள்',
  },
  vi: {
    siteTitle: 'Bản đồ Kính thiên văn Toàn cầu', siteSubtitle: 'Danh mục tham khảo các đài thiên văn mặt đất và không gian',
    tabCatalog: 'Danh mục', tabMap: 'Bản đồ & Quỹ đạo', tabCountries: 'Quốc gia', tabSpectrum: 'Quang phổ', tabOrganizations: 'Cơ quan & Cơ sở dữ liệu', tabRetired: 'Lưu trữ', tabVisibility: 'Khả năng quan sát',
    visibilityTitle: 'Tính toán Khả năng Quan sát & Khối lượng Khí quyển', checkVisibility: 'Tính khả năng quan sát tại đây',
    all: 'Tất cả', ground: 'Mặt đất', space: 'Không gian', universitiesOnly: 'Đại học', allTypes: 'Mọi loại', allBands: 'Mọi băng tần', allCountries: 'Mọi quốc gia', allStatuses: 'Mọi trạng thái', allSources: 'Mọi nguồn',
    resetFilters: 'Đặt lại', ledgerView: 'Bảng', cardsView: 'Lưới', prev: 'Trước', next: 'Sau', page: 'Trang', loading: 'Đang tải...', close: 'Đóng', officialSite: 'Trang chính thức',
    turkicGroup: 'Ngữ hệ Turk', worldGroup: '20 ngôn ngữ mẹ đẻ phổ biến nhất',
    visObsNight: 'Đêm quan sát', visPhase: 'Giai đoạn quan sát', visMoon: 'Mặt Trăng', visSun: 'Mặt Trời', visNight: 'Đêm',
  },
  ur: {
    siteTitle: 'عالمی ٹیلی سکوپ اٹلس', siteSubtitle: 'فعال اور مجوزہ زمینی و خلائی رصدگاہوں کا حوالہ جاتی اشاریہ',
    tabCatalog: 'فہرست', tabMap: 'نقشہ اور مدار', tabCountries: 'ممالک', tabSpectrum: 'سپیکٹرم', tabOrganizations: 'ادارے اور ڈیٹابیس', tabRetired: 'آرکائیو', tabVisibility: 'مشاہدہ',
    visibilityTitle: 'فلکیاتی اجسام کے مشاہدے کا کیلکولیٹر', checkVisibility: 'یہاں سے مشاہدہ حساب کریں',
    all: 'سب', ground: 'زمین', space: 'خلا', universitiesOnly: 'یونیورسٹیاں', allTypes: 'تمام اقسام', allBands: 'تمام بینڈز', allCountries: 'تمام ممالک', allStatuses: 'تمام حیثیت', allSources: 'تمام ذرائع',
    resetFilters: 'ری سیٹ', ledgerView: 'جدول', cardsView: 'گرڈ', prev: 'پچھلا', next: 'اگلا', page: 'صفحہ', loading: 'لوڈ ہو رہا ہے...', close: 'بند کریں', officialSite: 'سرکاری ویب سائٹ',
    turkicGroup: 'ترک زبانیں', worldGroup: 'دنیا کی 20 بڑی مادری زبانیں',
    visObsNight: 'مشاہدے کی رات', visPhase: 'مشاہدے کا وقت', visMoon: 'چاند', visSun: 'سورج', visNight: 'رات',
  },
};

const CYRILLIC_TURKIC_LANGS = new Set<LangCode>(['kk', 'ky', 'tt', 'ba', 'cv', 'sah']);

export function getUi(lang: LangCode): UiStrings {
  if (lang === 'tr') return TR;
  if (lang === 'en') return EN;
  if (lang === 'ru') return RU;
  // Cyrillic Turkic languages fall back to Cyrillic RU (never Turkish Latin!)
  if (CYRILLIC_TURKIC_LANGS.has(lang)) {
    return { ...RU, ...(TRANSLATIONS[lang] || {}) };
  }
  const isTurkic = LANGUAGES.find((l) => l.code === lang)?.group === 'turkic';
  const base = isTurkic ? TR : EN;
  return { ...base, ...(TRANSLATIONS[lang] || {}) };
}

export function isTurkicLang(lang: LangCode): boolean {
  return LANGUAGES.find((l) => l.code === lang)?.group === 'turkic';
}

export function getLangDir(lang: LangCode): 'ltr' | 'rtl' {
  return LANGUAGES.find((l) => l.code === lang)?.dir || 'ltr';
}

export const CATEGORY_META: Record<
  TelescopeCategory,
  { tr: string; en: string; zh?: string; badge: string; hex: string }
> = {
  optical: { tr: 'Optik', en: 'Optical', zh: '光学', badge: 'text-[#1d4ed8] border-[#1d4ed8]/30 bg-[#1d4ed8]/8', hex: '#1d4ed8' },
  infrared: { tr: 'Kızılötesi', en: 'Infrared', zh: '红外', badge: 'text-[#b43e1b] border-[#b43e1b]/30 bg-[#b43e1b]/8', hex: '#b43e1b' },
  radio: { tr: 'Radyo / mm', en: 'Radio / mm', zh: '射电', badge: 'text-[#9a5b0c] border-[#9a5b0c]/30 bg-[#9a5b0c]/8', hex: '#b4690e' },
  xray: { tr: 'X-Işını', en: 'X-Ray', zh: 'X射线', badge: 'text-[#4338ca] border-[#4338ca]/30 bg-[#4338ca]/8', hex: '#4338ca' },
  gamma: { tr: 'Gama Işını', en: 'Gamma-Ray', zh: '伽马射线', badge: 'text-[#7e22ce] border-[#7e22ce]/30 bg-[#7e22ce]/8', hex: '#7e22ce' },
  uv: { tr: 'Morötesi (UV)', en: 'Ultraviolet', zh: '紫外', badge: 'text-[#6d28d9] border-[#6d28d9]/30 bg-[#6d28d9]/8', hex: '#6d28d9' },
  solar: { tr: 'Güneş', en: 'Solar', zh: '太阳', badge: 'text-[#a16207] border-[#a16207]/30 bg-[#a16207]/8', hex: '#ca8a04' },
  gravitational_wave: { tr: 'Kütleçekim', en: 'Gravitational Wave', zh: '引力波', badge: 'text-[#0f766e] border-[#0f766e]/30 bg-[#0f766e]/8', hex: '#0f766e' },
  neutrino: { tr: 'Nötrino', en: 'Neutrino', zh: '中微子', badge: 'text-[#0e7490] border-[#0e7490]/30 bg-[#0e7490]/8', hex: '#0e7490' },
  cosmic_ray: { tr: 'Kozmik Işın', en: 'Cosmic Ray', zh: '宇宙线', badge: 'text-[#c2410c] border-[#c2410c]/30 bg-[#c2410c]/8', hex: '#c2410c' },
  multi_wavelength: { tr: 'Çoklu Bant', en: 'Multi-Wavelength', zh: '多波段', badge: 'text-[#141619] border-[#141619]/30 bg-[#141619]/8', hex: '#141619' },
};

export const ACTIVE_STATUSES: TelescopeStatus[] = ['active', 'under_construction', 'planned'];

export function getStatusLabel(status: TelescopeStatus, lang: LangCode): string {
  const ui = getUi(lang);
  if (status === 'under_construction') return ui.statusConstruction;
  if (status === 'planned') return ui.statusPlanned;
  if (status === 'decommissioned' || status === 'historical') return ui.statusRetired;
  return ui.statusActive;
}

export const STATUS_DOT: Record<TelescopeStatus, string> = {
  active: 'bg-[#15803d]',
  under_construction: 'bg-[#b4690e]',
  planned: 'bg-[#1d4ed8]',
  decommissioned: 'bg-[#737373]',
  historical: 'bg-[#991b1b]',
};

export const SPECTRUM_INFO: Array<{
  band: SpectrumBand;
  tr: string;
  en: string;
  wavelength: string;
  frequency: string;
  atmosphereTr: string;
  atmosphereEn: string;
  swatch: string;
}> = [
  { band: 'gamma', tr: 'Gama Işınları', en: 'Gamma Rays', wavelength: '< 0.01 nm', frequency: '> 30 EHz (> 124 keV – PeV)', atmosphereTr: 'Atmosfer engeller (Uzay uyduları veya yer Çerenkov dizileri)', atmosphereEn: 'Blocked by atmosphere (Space satellites or ground Cherenkov arrays)', swatch: '#7e22ce' },
  { band: 'xray', tr: 'X-Işınları', en: 'X-Rays', wavelength: '0.01 nm – 10 nm', frequency: '30 PHz – 30 EHz', atmosphereTr: 'Atmosfer tamamen soğurur (Yalnızca uzay teleskopları)', atmosphereEn: 'Fully absorbed by atmosphere (Space telescopes only)', swatch: '#4338ca' },
  { band: 'uv', tr: 'Morötesi (UV)', en: 'Ultraviolet', wavelength: '10 nm – 380 nm', frequency: '790 THz – 30 PHz', atmosphereTr: 'Ozon tabakası çoğunu engeller (Ağırlıklı uzay)', atmosphereEn: 'Mostly blocked by ozone layer (Primarily space)', swatch: '#6d28d9' },
  { band: 'optical', tr: 'Görünür Işık (Optik)', en: 'Optical / Visible', wavelength: '380 nm – 750 nm', frequency: '400 THz – 790 THz', atmosphereTr: 'Atmosferik pencere açık (Dağ zirveleri & uzay)', atmosphereEn: 'Atmospheric window open (Mountain observatories & space)', swatch: '#1d4ed8' },
  { band: 'near_ir', tr: 'Yakın Kızılötesi', en: 'Near-Infrared', wavelength: '0.75 µm – 5 µm', frequency: '60 THz – 400 THz', atmosphereTr: 'Kısmen açık (Yüksek kuru dağlar & uzay)', atmosphereEn: 'Partially open (High dry peaks & space)', swatch: '#b43e1b' },
  { band: 'mid_ir', tr: 'Orta Kızılötesi', en: 'Mid-Infrared', wavelength: '5 µm – 30 µm', frequency: '10 THz – 60 THz', atmosphereTr: 'Su buharı engeller (JWST & çok kuru sahalar)', atmosphereEn: 'Blocked by water vapor (JWST & ultra-dry sites)', swatch: '#991b1b' },
  { band: 'far_ir', tr: 'Uzak Kızılötesi', en: 'Far-Infrared', wavelength: '30 µm – 300 µm', frequency: '1 THz – 10 THz', atmosphereTr: 'Atmosfer kapalı (Uzay platformları)', atmosphereEn: 'Opaque atmosphere (Space platforms)', swatch: '#9a3412' },
  { band: 'submm', tr: 'Milimetre-Altı', en: 'Submillimeter', wavelength: '0.3 mm – 1 mm', frequency: '300 GHz – 1 THz', atmosphereTr: 'Atacama (5.000 m) ve Güney Kutbu gibi aşırı kuru yerler', atmosphereEn: 'Only ultra-dry high sites like Atacama (5,000 m) & South Pole', swatch: '#b45309' },
  { band: 'microwave', tr: 'Mikrodalga / mm', en: 'Microwave / mm', wavelength: '1 mm – 1 cm', frequency: '30 GHz – 300 GHz', atmosphereTr: 'Geniş ölçüde açık (CMB & milimetre radyo)', atmosphereEn: 'Largely open (CMB & millimeter radio)', swatch: '#a16207' },
  { band: 'radio', tr: 'Radyo Dalgaları', en: 'Radio Waves', wavelength: '1 cm – 30 m', frequency: '10 MHz – 30 GHz', atmosphereTr: 'Geniş radyo penceresi açık (FAST, VLA, SKA, LOFAR)', atmosphereEn: 'Wide radio window open (FAST, VLA, SKA, LOFAR)', swatch: '#4d7c0f' },
  { band: 'gravitational', tr: 'Kütleçekim Dalgaları', en: 'Gravitational Waves', wavelength: '~30 km – 10 ly (h)', frequency: 'nHz – 10 kHz', atmosphereTr: 'Maddeyle neredeyse etkileşmez (LIGO, Virgo, KAGRA, LISA, PTA)', atmosphereEn: 'Pass unimpeded through matter (LIGO, Virgo, KAGRA, LISA, PTA)', swatch: '#0f766e' },
  { band: 'neutrino', tr: 'Kozmik Nötrinolar', en: 'Cosmic Neutrinos', wavelength: 'ν Particles', frequency: 'MeV – PeV', atmosphereTr: '< 40 TeV’de Dünya’dan geçer; PeV enerjide çekirdekte soğurulur (IceCube, KM3NeT, Super-K)', atmosphereEn: 'Pass through Earth below ~40 TeV; attenuated in core at PeV (IceCube, KM3NeT, Super-K)', swatch: '#0e7490' },
  { band: 'cosmic_ray', tr: 'Kozmik Işınlar', en: 'Cosmic Rays', wavelength: 'p⁺ / Heavy Nuclei', frequency: '10¹⁴ – 10²⁰ eV', atmosphereTr: 'Atmosferde hava sağanağı oluşturur (Pierre Auger, LHAASO)', atmosphereEn: 'Create atmospheric air showers (Pierre Auger, LHAASO)', swatch: '#c2410c' },
];
