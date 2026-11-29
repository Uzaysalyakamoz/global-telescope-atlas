/**
 * Pure client-side spherical astronomy & visibility engine (zero external APIs).
 * - J2000 -> JNow precession (IAU 1976 / Lieske 1979)
 * - Julian Date (JD), GMST, Local Sidereal Time (LST)
 * - Target Altitude, Saemundsson (1986) Atmospheric Refraction, zenith-stable atan2 Azimuth,
 *   Hour Angle, Kasten & Young (1989) Airmass (using apparent refracted altitude)
 * - Exact analytical max/min altitude & circumpolar/never-rises classification
 * - Solar RA/Dec & Astronomical/Nautical/Civil Twilight (-18° / -12° / 0°)
 * - Lunar RA/Dec with 4 major perturbations (Evection, Variation, 2M, Annual Eq., ~0.3° accuracy)
 *   + topocentric horizontal parallax (~0.95° cos h)
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export interface PresetTarget {
  id: string;
  name: string;
  raDeg: number;
  decDeg: number;
  raStr: string;
  decStr: string;
  type: string;
}

export const PRESET_TARGETS: PresetTarget[] = [
  { id: 'm31', name: 'M31 — Andromeda Galaxy', raDeg: 10.6847, decDeg: 41.2687, raStr: '00 42 44.3', decStr: '+41 16 09', type: 'Galaxy' },
  { id: 'm42', name: 'M42 — Orion Nebula', raDeg: 83.8221, decDeg: -5.3911, raStr: '05 35 17.3', decStr: '-05 23 28', type: 'Nebula' },
  { id: 'sgra', name: 'Sagittarius A* (Galactic Center)', raDeg: 266.4168, decDeg: -29.0078, raStr: '17 45 40.0', decStr: '-29 00 28', type: 'SMBH' },
  { id: 'm87', name: 'M87* (Virgo A)', raDeg: 187.7059, decDeg: 12.3911, raStr: '12 30 49.4', decStr: '+12 23 28', type: 'AGN / SMBH' },
  { id: 'm1', name: 'M1 — Crab Nebula', raDeg: 83.6331, decDeg: 22.0145, raStr: '05 34 31.9', decStr: '+22 00 52', type: 'SNR / Pulsar' },
  { id: 'lmc', name: 'Large Magellanic Cloud (LMC)', raDeg: 80.8942, decDeg: -69.7561, raStr: '05 23 34.6', decStr: '-69 45 22', type: 'Galaxy' },
  { id: 'carina', name: 'NGC 3372 — Carina Nebula', raDeg: 161.2650, decDeg: -59.8678, raStr: '10 45 03.6', decStr: '-59 52 04', type: 'Nebula' },
  { id: 'cena', name: 'Centaurus A (NGC 5128)', raDeg: 201.3651, decDeg: -43.0191, raStr: '13 25 27.6', decStr: '-43 01 09', type: 'Radio Galaxy' },
  { id: 'vega', name: 'Vega (α Lyrae)', raDeg: 279.2347, decDeg: 38.7837, raStr: '18 36 56.3', decStr: '+38 47 01', type: 'Star' },
  { id: 'sirius', name: 'Sirius (α Canis Majoris)', raDeg: 101.2872, decDeg: -16.7161, raStr: '06 45 08.9', decStr: '-16 42 58', type: 'Star' },
  { id: 'trappist1', name: 'TRAPPIST-1', raDeg: 346.6223, decDeg: -5.0414, raStr: '23 06 29.3', decStr: '-05 02 29', type: 'Exoplanet Host' },
  { id: 'proxima', name: 'Proxima Centauri', raDeg: 217.4290, decDeg: -62.6795, raStr: '14 29 43.0', decStr: '-62 40 46', type: 'Star / Exoplanet' },
  { id: 'cygx1', name: 'Cygnus X-1', raDeg: 299.5903, decDeg: 35.2016, raStr: '19 58 21.7', decStr: '+35 12 06', type: 'X-Ray Binary' },
  { id: '3c273', name: '3C 273 (Quasar)', raDeg: 187.2779, decDeg: 2.0524, raStr: '12 29 06.7', decStr: '+02 03 09', type: 'Quasar' },
  { id: 'polaris', name: 'Polaris (α Ursae Minoris)', raDeg: 37.9546, decDeg: 89.2641, raStr: '02 31 49.1', decStr: '+89 15 51', type: 'Star' },
];

function normalizeCoords(s: string): string {
  return s
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/[\u2032\u2033\u2019\u201d]/g, ' ')
    .trim();
}

export function parseRA(input: string): number | null {
  const s = normalizeCoords(input);
  if (!s) return null;
  if (/^[+-]?\d+(\.\d+)?°?$/.test(s)) {
    const val = Number.parseFloat(s.replace(/°$/, ''));
    if (!Number.isFinite(val)) return null;
    return ((val % 360) + 360) % 360;
  }
  const hasH = /h/i.test(s);
  const parts = s.replace(/[hms°'"]/gi, ' ').trim().split(/[\s:]+/).map(Number);
  if (parts.length === 1 && hasH && Number.isFinite(parts[0]) && parts[0] >= 0 && parts[0] < 24) {
    return parts[0] * 15;
  }
  if (parts.length < 2 || parts.some((n) => !Number.isFinite(n))) return null;
  const h = parts[0];
  const m = parts[1] || 0;
  const sec = parts[2] || 0;
  if (h < 0 || h >= 24 || m < 0 || m >= 60 || sec < 0 || sec >= 60) return null;
  return (h + m / 60 + sec / 3600) * 15;
}

export function parseDec(input: string): number | null {
  const s = normalizeCoords(input);
  if (!s) return null;
  if (/^[+-]?\d+(\.\d+)?°?$/.test(s)) {
    const val = Number.parseFloat(s.replace(/°$/, ''));
    if (!Number.isFinite(val) || val < -90 || val > 90) return null;
    return val;
  }
  const sign = s.startsWith('-') ? -1 : 1;
  const cleaned = s.replace(/^[+-]/, '').replace(/[d°'"]/gi, ' ').trim();
  const parts = cleaned.split(/[\s:]+/).map(Number);
  if (parts.length < 2 || parts.some((n) => !Number.isFinite(n))) return null;
  const d = parts[0];
  const m = parts[1] || 0;
  const sec = parts[2] || 0;
  if (d < 0 || d > 90 || m < 0 || m >= 60 || sec < 0 || sec >= 60) return null;
  const deg = sign * (d + m / 60 + sec / 3600);
  if (deg < -90 || deg > 90) return null;
  return deg;
}

export function dateToJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/** IAU 1976 / Lieske (1979) precession from J2000.0 to mean equinox of date (JNow) */
export function precessJ2000ToJNow(raDeg: number, decDeg: number, jd: number): { raDeg: number; decDeg: number } {
  const T = (jd - 2451545.0) / 36525.0;
  const zeta = ((2306.2181 * T + 0.30188 * T * T + 0.017998 * T * T * T) / 3600) * DEG2RAD;
  const z = ((2306.2181 * T + 1.09468 * T * T + 0.018203 * T * T * T) / 3600) * DEG2RAD;
  const theta = ((2004.3109 * T - 0.42665 * T * T - 0.041833 * T * T * T) / 3600) * DEG2RAD;

  const ra0 = raDeg * DEG2RAD;
  const dec0 = decDeg * DEG2RAD;

  const A = Math.cos(dec0) * Math.sin(ra0 + zeta);
  const B = Math.cos(theta) * Math.cos(dec0) * Math.cos(ra0 + zeta) - Math.sin(theta) * Math.sin(dec0);
  const C = Math.sin(theta) * Math.cos(dec0) * Math.cos(ra0 + zeta) + Math.cos(theta) * Math.sin(dec0);

  const ra = ((Math.atan2(A, B) + z) * RAD2DEG % 360 + 360) % 360;
  const dec = Math.asin(Math.max(-1, Math.min(1, C))) * RAD2DEG;
  return { raDeg: ra, decDeg: dec };
}

export function gmstDegrees(jd: number): number {
  const d = jd - 2451545.0;
  const T = d / 36525.0;
  const gmst = 280.46061837 + 360.98564736629 * d + 0.000387933 * T * T;
  return ((gmst % 360) + 360) % 360;
}

export function solarEquatorial(jd: number): { raDeg: number; decDeg: number } {
  const n = jd - 2451545.0;
  const L = ((280.46 + 0.9856474 * n) % 360 + 360) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360 + 360) % 360;
  const gRad = g * DEG2RAD;
  const lambda = (L + 1.915 * Math.sin(gRad) + 0.02 * Math.sin(2 * gRad)) * DEG2RAD;
  const eps = (23.439 - 0.0000004 * n) * DEG2RAD;

  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)) * RAD2DEG;
  const dec = Math.asin(Math.sin(eps) * Math.sin(lambda)) * RAD2DEG;
  return { raDeg: ((ra % 360) + 360) % 360, decDeg: dec };
}

/** Geocentric lunar RA/Dec with 4 major perturbations (~0.3° accuracy) */
export function lunarEquatorial(jd: number): { raDeg: number; decDeg: number } {
  const d = jd - 2451545.0;
  const L = ((218.316 + 13.176396 * d) % 360 + 360) % 360; // Mean longitude
  const M = ((134.963 + 13.064993 * d) % 360 + 360) % 360; // Moon mean anomaly
  const F = ((93.272 + 13.229350 * d) % 360 + 360) % 360;  // Argument of latitude
  const D = ((297.850 + 12.190749 * d) % 360 + 360) % 360; // Mean elongation
  const Ms = ((357.529 + 0.985600 * d) % 360 + 360) % 360; // Sun mean anomaly

  const mRad = M * DEG2RAD;
  const dRad = D * DEG2RAD;
  const msRad = Ms * DEG2RAD;
  const fRad = F * DEG2RAD;

  const lon =
    (L +
      6.289 * Math.sin(mRad) +
      1.274 * Math.sin(2 * dRad - mRad) +
      0.658 * Math.sin(2 * dRad) +
      0.214 * Math.sin(2 * mRad) -
      0.186 * Math.sin(msRad)) *
    DEG2RAD;
  const lat = (5.128 * Math.sin(fRad) + 0.280 * Math.sin(mRad + fRad)) * DEG2RAD;
  const eps = (23.439 - 0.0000004 * d) * DEG2RAD;

  const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon)) * RAD2DEG;
  const dec = Math.asin(Math.max(-1, Math.min(1, Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon)))) * RAD2DEG;
  return { raDeg: ((ra % 360) + 360) % 360, decDeg: dec };
}

/** Great-circle angular separation in degrees */
export function angularSeparationDeg(ra1: number, dec1: number, ra2: number, dec2: number): number {
  const d1 = dec1 * DEG2RAD;
  const d2 = dec2 * DEG2RAD;
  const dra = (ra1 - ra2) * DEG2RAD;
  const cosSep = Math.sin(d1) * Math.sin(d2) + Math.cos(d1) * Math.cos(d2) * Math.cos(dra);
  return Math.acos(Math.max(-1, Math.min(1, cosSep))) * RAD2DEG;
}

/** Standard optical atmospheric refraction (Saemundsson 1986, degrees) */
export function applyRefraction(geomAltDeg: number): number {
  if (geomAltDeg < -1.0) return geomAltDeg;
  const h = Math.max(-1.0, geomAltDeg);
  const rArcmin = 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG2RAD);
  return geomAltDeg + Math.max(0, rArcmin) / 60;
}

/** Kasten & Young (1989) airmass formula (expects apparent refracted altitude) */
export function airmassFromAltitude(apparentAltDeg: number): number | null {
  if (apparentAltDeg <= 0.5) return null;
  const zDeg = Math.max(0, 90 - apparentAltDeg);
  return 1 / (Math.cos(zDeg * DEG2RAD) + 0.50572 * Math.pow(96.07995 - zDeg, -1.6364));
}

export function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lonDeg: number,
  jd: number,
  refract = true
): { altDeg: number; azDeg: number; lstHours: number; airmass: number | null } {
  const lstDeg = ((gmstDegrees(jd) + lonDeg) % 360 + 360) % 360;
  const haRad = (lstDeg - raDeg) * DEG2RAD;
  const latRad = latDeg * DEG2RAD;
  const decRad = decDeg * DEG2RAD;

  const sinAlt = Math.sin(latRad) * Math.sin(decRad) + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const geomAltDeg = altRad * RAD2DEG;
  const altDeg = refract ? applyRefraction(geomAltDeg) : geomAltDeg;

  // Zenith-stable atan2 azimuth (N=0, E=90, S=180, W=270)
  const azRad = Math.atan2(
    -Math.cos(decRad) * Math.sin(haRad),
    Math.sin(decRad) * Math.cos(latRad) - Math.cos(decRad) * Math.sin(latRad) * Math.cos(haRad)
  );
  const azDeg = ((azRad * RAD2DEG) % 360 + 360) % 360;

  return { altDeg, azDeg, lstHours: lstDeg / 15, airmass: airmassFromAltitude(altDeg) };
}

export interface VisibilitySample {
  date: Date;
  offsetHours: number;
  altDeg: number;
  azDeg: number;
  airmass: number | null;
  sunAltDeg: number;
  moonAltDeg: number;
  lstHours: number;
  isDark: boolean; // sunAlt <= -18°
  isNautical: boolean; // -18° < sunAlt <= -12°
  isCivil: boolean; // -12° < sunAlt <= 0°
}

export type ObservingPhase =
  | 'all_night'
  | 'evening'
  | 'midnight'
  | 'pre_dawn'
  | 'brief'
  | 'below_min_alt'
  | 'white_night'
  | 'daytime_only'
  | 'never_rises';

export interface VisibilityReport {
  samples: VisibilitySample[];
  maxAltDeg: number;
  minAltDeg: number;
  minAirmass: number | null;
  transitTime: Date | null;
  circumpolar: boolean;
  neverRises: boolean;
  hoursAboveMinAlt: number;
  darkHoursAboveMinAlt: number;
  totalDarkHours: number;
  observingPhase: ObservingPhase;
  bestWindowStart: Date | null;
  bestWindowEnd: Date | null;
  astroDusk: Date | null;
  astroDawn: Date | null;
  moonIlluminationPct: number;
  moonSeparationDeg: number;
}

const LUNAR_MEAN_HORIZONTAL_PARALLAX_DEG = 0.9507;

export function computeVisibility(
  raDegJ2000: number,
  decDegJ2000: number,
  latDeg: number,
  lonDeg: number,
  dateStr: string,
  minAltDeg = 30
): VisibilityReport {
  const [y, m, d] = dateStr.split('-').map(Number);
  // Snap local midnight to nearest 10-minute UTC boundary for clean ticks
  const rawMidnightMs = Date.UTC(y, (m || 1) - 1, (d || 1) + 1, 0, 0, 0) - (lonDeg / 15) * 3600000;
  const localMidnightUtcMs = Math.round(rawMidnightMs / 600000) * 600000;
  const midJd = dateToJulianDate(new Date(localMidnightUtcMs));

  // Precess J2000 input coordinates to mean equinox of observing night (JNow)
  const targetNow = precessJ2000ToJNow(raDegJ2000, decDegJ2000, midJd);

  const stepMinutes = 10;
  const totalIntervals = (24 * 60) / stepMinutes; // 144 intervals
  const samples: VisibilitySample[] = [];

  let bestSampleAlt = -90;
  let transitTime: Date | null = null;
  let aboveIntervals = 0;
  let darkAboveIntervals = 0;
  let darkAboveHorizonIntervals = 0;
  let totalDarkIntervals = 0;

  let astroDusk: Date | null = null;
  let astroDawn: Date | null = null;

  const darkAboveFlags: boolean[] = [];

  for (let i = 0; i <= totalIntervals; i++) {
    const offsetHours = -12 + (i * stepMinutes) / 60;
    const t = new Date(localMidnightUtcMs + offsetHours * 3600000);
    const jd = dateToJulianDate(t);
    const eq = equatorialToHorizontal(targetNow.raDeg, targetNow.decDeg, latDeg, lonDeg, jd, true);
    const sunEq = solarEquatorial(jd);
    const sunHor = equatorialToHorizontal(sunEq.raDeg, sunEq.decDeg, latDeg, lonDeg, jd, false);
    const moonEq = lunarEquatorial(jd);
    const moonGeo = equatorialToHorizontal(moonEq.raDeg, moonEq.decDeg, latDeg, lonDeg, jd, false);
    // Apply topocentric horizontal parallax and optical refraction to Moon altitude
    const moonTopoAlt = applyRefraction(
      moonGeo.altDeg - LUNAR_MEAN_HORIZONTAL_PARALLAX_DEG * Math.cos(Math.max(-90, Math.min(90, moonGeo.altDeg)) * DEG2RAD)
    );

    const isDark = sunHor.altDeg <= -18;
    const isNautical = sunHor.altDeg > -18 && sunHor.altDeg <= -12;
    const isCivil = sunHor.altDeg > -12 && sunHor.altDeg <= 0;

    if (eq.altDeg > bestSampleAlt) {
      bestSampleAlt = eq.altDeg;
      transitTime = t;
    }

    if (i > 0) {
      const prevDark = samples[i - 1].isDark;
      if (!prevDark && isDark && !astroDusk) astroDusk = t;
      // Only latch astroDawn after dusk (or when starting in darkness for polar winter)
      if (prevDark && !isDark && !astroDawn && (astroDusk || samples[0].isDark)) astroDawn = t;
    }

    if (i < totalIntervals) {
      if (isDark) totalDarkIntervals++;
      if (isDark && eq.altDeg > 0) darkAboveHorizonIntervals++;
      const ok = eq.altDeg >= minAltDeg;
      if (ok) aboveIntervals++;
      const darkOk = ok && isDark;
      if (darkOk) darkAboveIntervals++;
      darkAboveFlags.push(darkOk);
    }

    samples.push({
      date: t,
      offsetHours,
      altDeg: eq.altDeg,
      azDeg: eq.azDeg,
      airmass: eq.airmass,
      sunAltDeg: sunHor.altDeg,
      moonAltDeg: moonTopoAlt,
      lstHours: eq.lstHours,
      isDark,
      isNautical,
      isCivil,
    });
  }

  // Find longest contiguous dark window (including wrap-around for 24h polar darkness)
  let bestStart: Date | null = null;
  let bestEnd: Date | null = null;
  let bestLen = 0;

  const isPolarWrap = totalDarkIntervals === totalIntervals && darkAboveFlags[0] && darkAboveFlags[totalIntervals - 1];
  const loopLen = isPolarWrap ? totalIntervals * 2 : totalIntervals;
  let curStartIdx = -1;
  let curLen = 0;

  for (let k = 0; k < loopLen; k++) {
    const flag = darkAboveFlags[k % totalIntervals];
    if (flag) {
      if (curStartIdx === -1) curStartIdx = k;
      curLen++;
      const cappedLen = Math.min(curLen, totalIntervals);
      if (cappedLen > bestLen) {
        bestLen = cappedLen;
        bestStart = samples[curStartIdx % totalIntervals].date;
        bestEnd = new Date(bestStart.getTime() + cappedLen * stepMinutes * 60000);
      }
    } else {
      curStartIdx = -1;
      curLen = 0;
    }
  }

  // Exact analytical culmination max/min altitude (eliminates 10-min zenith sampling error)
  const geomMaxAlt = 90 - Math.abs(latDeg - targetNow.decDeg);
  const geomMinAlt = -90 + Math.abs(latDeg + targetNow.decDeg);
  const maxAltDeg = applyRefraction(geomMaxAlt);
  const minAltDegFound = applyRefraction(geomMinAlt);
  const minAirmass = airmassFromAltitude(maxAltDeg);

  // Moon phase & separation at local midnight (using precessed target JNow)
  const midSun = solarEquatorial(midJd);
  const midMoon = lunarEquatorial(midJd);
  const sunMoonElong = angularSeparationDeg(midSun.raDeg, midSun.decDeg, midMoon.raDeg, midMoon.decDeg);
  const moonIlluminationPct = Math.round(((1 - Math.cos(sunMoonElong * DEG2RAD)) / 2) * 100);
  const moonSeparationDeg = angularSeparationDeg(targetNow.raDeg, targetNow.decDeg, midMoon.raDeg, midMoon.decDeg);

  const totalDarkHours = (totalDarkIntervals * stepMinutes) / 60;
  const darkHoursAboveMinAlt = (darkAboveIntervals * stepMinutes) / 60;

  let observingPhase: ObservingPhase = 'daytime_only';
  if (maxAltDeg <= 0) {
    observingPhase = 'never_rises';
  } else if (totalDarkHours <= 0) {
    observingPhase = 'white_night';
  } else if (darkHoursAboveMinAlt <= 0) {
    observingPhase = darkAboveHorizonIntervals > 0 ? 'below_min_alt' : 'daytime_only';
  } else if (darkHoursAboveMinAlt / totalDarkHours >= 0.8) {
    observingPhase = 'all_night';
  } else if (darkHoursAboveMinAlt < 1.0) {
    observingPhase = 'brief';
  } else if (bestStart && bestEnd) {
    const windowMidMs = (bestStart.getTime() + bestEnd.getTime()) / 2;
    const relHoursFromMidnight = (windowMidMs - localMidnightUtcMs) / 3600000;
    if (relHoursFromMidnight <= -1.5) observingPhase = 'evening';
    else if (relHoursFromMidnight >= 1.5) observingPhase = 'pre_dawn';
    else observingPhase = 'midnight';
  }

  return {
    samples,
    maxAltDeg,
    minAltDeg: minAltDegFound,
    minAirmass,
    transitTime,
    circumpolar: geomMinAlt > 0,
    neverRises: maxAltDeg <= 0,
    hoursAboveMinAlt: (aboveIntervals * stepMinutes) / 60,
    darkHoursAboveMinAlt,
    totalDarkHours,
    observingPhase,
    bestWindowStart: bestStart,
    bestWindowEnd: bestEnd,
    astroDusk,
    astroDawn,
    moonIlluminationPct,
    moonSeparationDeg,
  };
}

export function formatUtcTime(date: Date | null): string {
  if (!date) return '—';
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm} UTC`;
}

export function formatLst(lstHours: number): string {
  const totalMins = Math.round(((lstHours % 24) + 24) % 24 * 60) % (24 * 60);
  const hh = String(Math.floor(totalMins / 60)).padStart(2, '0');
  const mm = String(totalMins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatHours(h: number): string {
  const totalMins = Math.round(h * 60);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0 && mins === 0) return '0h';
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export interface MonthlyVisibility {
  month: number; // 1..12
  dateStr: string;
  darkHoursAboveMinAlt: number;
  maxAltDeg: number;
}

/** 12-month seasonal visibility summary (evaluated on the 15th of each month) */
export function computeAnnualVisibility(
  raDegJ2000: number,
  decDegJ2000: number,
  latDeg: number,
  lonDeg: number,
  year: number,
  minAltDeg = 30
): MonthlyVisibility[] {
  const out: MonthlyVisibility[] = [];
  for (let m = 1; m <= 12; m++) {
    const dStr = `${year}-${String(m).padStart(2, '0')}-15`;
    const rep = computeVisibility(raDegJ2000, decDegJ2000, latDeg, lonDeg, dStr, minAltDeg);
    out.push({
      month: m,
      dateStr: dStr,
      darkHoursAboveMinAlt: rep.darkHoursAboveMinAlt,
      maxAltDeg: rep.maxAltDeg,
    });
  }
  return out;
}

const EXTRA_OFFLINE_CATALOG: Array<{ aliases: string[]; name: string; raDeg: number; decDeg: number }> = [
  { aliases: ['m13', 'ngc 6205', 'hercules cluster'], name: 'M13 — Hercules Globular Cluster', raDeg: 250.4235, decDeg: 36.4613 },
  { aliases: ['m45', 'pleiades', 'seven sisters'], name: 'M45 — Pleiades', raDeg: 56.75, decDeg: 24.1167 },
  { aliases: ['m51', 'ngc 5194', 'whirlpool'], name: 'M51 — Whirlpool Galaxy', raDeg: 202.4696, decDeg: 47.1953 },
  { aliases: ['m81', 'ngc 3031', 'bode'], name: 'M81 — Bode’s Galaxy', raDeg: 148.8882, decDeg: 69.0653 },
  { aliases: ['m82', 'ngc 3034', 'cigar'], name: 'M82 — Cigar Galaxy', raDeg: 148.9685, decDeg: 69.6797 },
  { aliases: ['m101', 'ngc 5457', 'pinwheel'], name: 'M101 — Pinwheel Galaxy', raDeg: 210.8024, decDeg: 54.3488 },
  { aliases: ['m104', 'ngc 4594', 'sombrero'], name: 'M104 — Sombrero Galaxy', raDeg: 189.9976, decDeg: -11.6231 },
  { aliases: ['betelgeuse', 'alpha ori'], name: 'Betelgeuse (α Orionis)', raDeg: 88.7929, decDeg: 7.4071 },
  { aliases: ['rigel', 'beta ori'], name: 'Rigel (β Orionis)', raDeg: 78.6345, decDeg: -8.2016 },
  { aliases: ['smc', 'small magellanic cloud'], name: 'Small Magellanic Cloud (SMC)', raDeg: 13.1866, decDeg: -72.8286 },
  { aliases: ['cygnus a', 'cyg a', '3c 405'], name: 'Cygnus A (3C 405)', raDeg: 299.8682, decDeg: 40.7339 },
  { aliases: ['ngc 1068', 'm77'], name: 'NGC 1068 (M77)', raDeg: 40.6696, decDeg: -0.0133 },
  { aliases: ['ngc 1275', 'perseus a'], name: 'NGC 1275 (Perseus A)', raDeg: 49.9507, decDeg: 41.5117 },
  { aliases: ['ngc 4993', 'gw170817'], name: 'NGC 4993 (GW170817 Host)', raDeg: 197.4487, decDeg: -23.3838 },
  { aliases: ['v404 cyg', 'v404 cygni'], name: 'V404 Cygni', raDeg: 306.0159, decDeg: 33.8672 },
  { aliases: ['ss 433', 'ss433'], name: 'SS 433', raDeg: 287.9565, decDeg: 4.9827 },
  { aliases: ['eta car', 'eta carinae'], name: 'Eta Carinae', raDeg: 161.2648, decDeg: -59.6844 },
  { aliases: ['omega cen', 'ngc 5139'], name: 'Omega Centauri (NGC 5139)', raDeg: 201.697, decDeg: -47.4795 },
  { aliases: ['47 tuc', 'ngc 104'], name: '47 Tucanae (NGC 104)', raDeg: 6.0236, decDeg: -72.0813 },
  { aliases: ['51 peg', '51 pegasi'], name: '51 Pegasi', raDeg: 344.3666, decDeg: 20.7688 },
  { aliases: ['hr 8799', 'hr8799'], name: 'HR 8799', raDeg: 346.8696, decDeg: 21.1343 },
];

export function formatRaHMS(raDeg: number): string {
  const norm = ((raDeg % 360) + 360) % 360;
  const totalTenths = Math.round((norm / 15) * 36000) % 864000;
  const h = Math.floor(totalTenths / 36000);
  const m = Math.floor((totalTenths % 36000) / 600);
  const s = (totalTenths % 600) / 10;
  return `${String(h).padStart(2, '0')} ${String(m).padStart(2, '0')} ${s.toFixed(1).padStart(4, '0')}`;
}

export function formatDecDMS(decDeg: number): string {
  const sign = decDeg < 0 ? '-' : '+';
  const totalSec = Math.min(324000, Math.round(Math.abs(decDeg) * 3600));
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${sign}${String(d).padStart(2, '0')} ${String(m).padStart(2, '0')} ${String(s).padStart(2, '0')}`;
}

/** Resolve any astronomical object name via instant local catalog + CDS Sesame (SIMBAD/NED/VizieR) */
export async function resolveObjectName(
  query: string
): Promise<{ name: string; raDeg: number; decDeg: number; source: 'local' | 'sesame' } | null> {
  const q = query.trim();
  if (!q) return null;
  const low = q.toLowerCase();

  const preset = PRESET_TARGETS.find(
    (p) => p.id === low || p.name.toLowerCase() === low || p.name.toLowerCase().split('—')[0].trim() === low
  );
  if (preset) return { name: preset.name, raDeg: preset.raDeg, decDeg: preset.decDeg, source: 'local' };

  const local = EXTRA_OFFLINE_CATALOG.find(
    (x) => x.name.toLowerCase() === low || x.aliases.some((a) => a === low)
  );
  if (local) return { name: local.name, raDeg: local.raDeg, decDeg: local.decDeg, source: 'local' };

  try {
    const url = `https://cds.unistra.fr/cgi-bin/nph-sesame/-oI/SNV?${encodeURIComponent(q)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const text = await res.text();
    const match = text.match(/%J\s+([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)/);
    if (!match) return null;
    const raDeg = Number.parseFloat(match[1]);
    const decDeg = Number.parseFloat(match[2]);
    if (!Number.isFinite(raDeg) || !Number.isFinite(decDeg)) return null;
    return { name: q, raDeg, decDeg, source: 'sesame' };
  } catch {
    return null;
  }
}
