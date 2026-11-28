# Küresel Teleskop Atlası (Global Telescope Atlas)

Dünyadaki ve uzaydaki **4.869** teleskop ve gözlemevini, **199 ülke/bölge** kapsamıyla, teknik özellikleriyle (tür, açıklık/büyüklük, frekans & dalga boyu, çalışma alanları, yörünge/konum, bağlı kurumlar ve alt kuruluşlar, resmi web siteleri) birlikte sunan, **32 dilli** ve **API gerektirmeyen** bilimsel atlas.

## Özellikler
- **32 Dil Desteği (`src/lib/i18n.ts`):**
  - **12 Türk Dili:** Türkçe, Azerbaycan Türkçesi, Kazakça, Özbekçe, Kırgızca, Türkmence, Tatarca, Uygurca (RTL), Başkurtça, Çuvaşça, Sahaca (Yakutça), Kırım Tatarcası.
  - **Dünyada En Çok Konuşulan 20 Anadil:** Çince, İspanyolca, İngilizce, Hintçe, Arapça (RTL), Bengalce, Portekizce, Rusça, Japonca, Pencapça, Almanca, Cavaca, Korece, Fransızca, Telugu, Marathi, Tamilce, Vietnamca, Urduca (RTL), İtalyanca.
- **API Gerektirmeyen İnteraktif Dünya Vektör Haritası (`src/components/WorldMapView.tsx`):**
  - `world-atlas` + `topojson-client` + `d3-geo` (Natural Earth projeksiyonu) ile tamamen istemci tarafında çalışan, dış harita sunucusu veya API anahtarı gerektirmeyen zoom/pan destekli gözlemevi haritası.
- **Uluslararası Birlikler, Dernekler & Konsorsiyumlar (`src/data/organizations.ts`):**
  - IAU, ESO, EAS, AAS, TAD (Türk Astronomi Derneği), TUA, TUG/ATASAM, ESA, NASA, SKAO, NOIRLab/AURA, NRAO, EVN/ASTRON, CTAO ERIC, EGO/LVK, RAS, ASJ, ASI, ASA, AfAS, COSPAR, CDS/SIMBAD, NASA ADS.
- **Arşivsel Bilimsel Atlas Tasarımı:**
  - `Source Serif 4` + `IBM Plex Sans` + `IBM Plex Mono` tipografi, neon parlamasız mat obsidian (`#0c0d10`) ve pirinç (`#d49b4b`) gözlemevi enstrüman estetiği.
