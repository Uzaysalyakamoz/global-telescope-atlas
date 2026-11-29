/**
 * Live site weather & cloud-cover helper using Open-Meteo (free, zero API key, CORS-enabled).
 * Caches responses per rounded coordinate for 15 minutes.
 */

export interface SiteWeather {
  cloudCoverPct: number;
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  fetchedAt: number;
}

const cache = new Map<string, SiteWeather>();
const TTL_MS = 15 * 60 * 1000;

export async function fetchSiteWeather(lat: number, lon: number, signal?: AbortSignal): Promise<SiteWeather | null> {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.fetchedAt < TTL_MS) return cached;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=cloud_cover,temperature_2m,relative_humidity_2m,wind_speed_10m`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data?.current;
    if (
      !cur ||
      typeof cur.cloud_cover !== 'number' ||
      typeof cur.temperature_2m !== 'number' ||
      typeof cur.relative_humidity_2m !== 'number' ||
      typeof cur.wind_speed_10m !== 'number'
    ) {
      return null;
    }

    const weather: SiteWeather = {
      cloudCoverPct: Math.round(cur.cloud_cover),
      temperatureC: Math.round(cur.temperature_2m * 10) / 10,
      humidityPct: Math.round(cur.relative_humidity_2m),
      windKmh: Math.round(cur.wind_speed_10m),
      fetchedAt: Date.now(),
    };
    cache.set(key, weather);
    return weather;
  } catch {
    return null;
  }
}
