import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import type { Telescope, TelescopeCategory } from '../types/telescope';
import { CATEGORY_META, getUi, type LangCode } from '../lib/i18n';
import { getLocalizedCategory, getLocalizedOrbitBucket } from '../lib/localizeData';

interface Props {
  telescopes: Telescope[];
  lang: LangCode;
  theme?: 'light' | 'dark';
  onSelectTelescope: (t: Telescope) => void;
}

const WORLD_GEO = feature(
  worldAtlas as unknown as Topology,
  (worldAtlas as unknown as Topology).objects.countries as GeometryCollection
);
const GRATICULE = geoGraticule10();

const BASE_W = 1120;
const BASE_H = 560;

export function WorldMapView({ telescopes, lang, theme = 'light', onSelectTelescope }: Props) {
  const ui = getUi(lang);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [curatedOnly, setCuratedOnly] = useState<boolean>(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number; moved: boolean }>({
    dragging: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false,
  });

  const [hovered, setHovered] = useState<{ t: Telescope; x: number; y: number; boxW: number } | null>(null);

  // Re-clamp pan whenever zoom changes so zooming out never strands the map off-screen
  useEffect(() => {
    const maxPanX = (BASE_W * (zoom - 1)) / 2 + (zoom > 1 ? 120 : 0);
    const maxPanY = (BASE_H * (zoom - 1)) / 2 + (zoom > 1 ? 80 : 0);
    setPan((p) => ({
      x: Math.max(-maxPanX, Math.min(maxPanX, p.x)),
      y: Math.max(-maxPanY, Math.min(maxPanY, p.y)),
    }));
  }, [zoom]);

  // Native non-passive wheel listener so map zoom never scrolls the page
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setZoom((z) => Math.max(1, Math.min(12, z * (e.deltaY < 0 ? 1.25 : 0.8))));
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  const groundMappable = useMemo(() => {
    return telescopes.filter((t) => {
      if (t.domain !== 'ground') return false;
      if (t.location.lat == null || t.location.lon == null) return false;
      if (curatedOnly && t.source !== 'curated') return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    });
  }, [telescopes, categoryFilter, curatedOnly]);

  const spaceList = useMemo(() => {
    return telescopes.filter((t) => {
      if (t.domain !== 'space') return false;
      if (curatedOnly && t.source !== 'curated') return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    });
  }, [telescopes, categoryFilter, curatedOnly]);

  const projection = useMemo(
    () => geoNaturalEarth1().fitExtent([[16, 16], [BASE_W - 16, BASE_H - 16]], { type: 'Sphere' }),
    []
  );

  const projectedPoints = useMemo(() => {
    const pts: Array<{ t: Telescope; px: number; py: number; isCurated: boolean; color: string }> = [];
    for (const t of groundMappable) {
      const p = projection([t.location.lon!, t.location.lat!]);
      if (!p) continue;
      const meta = CATEGORY_META[t.category] || CATEGORY_META.optical;
      pts.push({ t, px: p[0], py: p[1], isCurated: t.source === 'curated', color: meta.hex });
    }
    pts.sort((a, b) => Number(a.isCurated) - Number(b.isCurated));
    return pts;
  }, [groundMappable, projection]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = BASE_W * dpr;
    canvas.height = BASE_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = theme === 'dark';

    // Daylight parchment vs Night cartographic canvas
    ctx.fillStyle = isDark ? '#0e1116' : '#f6f4ee';
    ctx.fillRect(0, 0, BASE_W, BASE_H);

    ctx.save();
    ctx.translate(BASE_W / 2 + pan.x, BASE_H / 2 + pan.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-BASE_W / 2, -BASE_H / 2);

    const path = geoPath(projection, ctx);

    // Ocean sphere
    ctx.beginPath();
    path({ type: 'Sphere' });
    ctx.fillStyle = isDark ? '#121821' : '#eef1f4';
    ctx.fill();
    ctx.strokeStyle = isDark ? '#3a4252' : '#9e9789';
    ctx.lineWidth = 1 / zoom;
    ctx.stroke();

    // Graticule lines
    ctx.beginPath();
    path(GRATICULE);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(20, 22, 25, 0.08)';
    ctx.lineWidth = 0.6 / zoom;
    ctx.stroke();

    // Landmass polygons
    ctx.beginPath();
    path(WORLD_GEO);
    ctx.fillStyle = isDark ? '#202733' : '#e7e2d7';
    ctx.fill();
    ctx.strokeStyle = isDark ? '#3b4556' : '#b4ada0';
    ctx.lineWidth = 0.7 / zoom;
    ctx.stroke();

    // Observatory pins
    const baseRadius = Math.max(1.5, 2.3 / Math.sqrt(zoom));
    const curatedRadius = Math.max(2.8, 4.6 / Math.sqrt(zoom));

    for (const pt of projectedPoints) {
      ctx.beginPath();
      const r = pt.isCurated ? curatedRadius : baseRadius;
      ctx.arc(pt.px, pt.py, r, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = pt.isCurated ? 0.95 : 0.72;
      ctx.fill();
      if (pt.isCurated) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2 / zoom;
        ctx.stroke();
      }
    }

    if (hovered) {
      const p = projection([hovered.t.location.lon!, hovered.t.location.lat!]);
      if (p) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(p[0], p[1], 7 / Math.sqrt(zoom), 0, Math.PI * 2);
        ctx.strokeStyle = '#141619';
        ctx.lineWidth = 2 / zoom;
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [projectedPoints, projection, zoom, pan, hovered, theme]);

  const toMapCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const sx = ((clientX - rect.left) / rect.width) * BASE_W;
      const sy = ((clientY - rect.top) / rect.height) * BASE_H;
      const mx = (sx - (BASE_W / 2 + pan.x)) / zoom + BASE_W / 2;
      const my = (sy - (BASE_H / 2 + pan.y)) / zoom + BASE_H / 2;
      return { mx, my, relX: clientX - rect.left, relY: clientY - rect.top, boxW: rect.width };
    },
    [pan, zoom]
  );

  const findNearest = useCallback(
    (mx: number, my: number) => {
      const threshold = 9 / Math.sqrt(zoom);
      let best: { t: Telescope; dist: number } | null = null;
      for (let i = projectedPoints.length - 1; i >= 0; i--) {
        const pt = projectedPoints[i];
        const dist = Math.hypot(pt.px - mx, pt.py - my);
        if (dist <= threshold && (!best || dist < best.dist - (pt.isCurated ? 0 : 1.5))) {
          best = { t: pt.t, dist };
        }
      }
      return best?.t || null;
    },
    [projectedPoints, zoom]
  );

  const orbitBuckets = useMemo(() => {
    const buckets: Record<string, Telescope[]> = {
      'Sun-Earth L2': [],
      'Sun-Earth L1': [],
      'LEO': [],
      'HEO / GEO': [],
      'Heliocentric / Orbit': [],
    };
    for (const t of spaceList) {
      const orb = (t.location.orbit || '').toLowerCase();
      if (orb.includes('l2')) buckets['Sun-Earth L2'].push(t);
      else if (orb.includes('l1')) buckets['Sun-Earth L1'].push(t);
      else if (orb.includes('leo')) buckets['LEO'].push(t);
      else if (orb.includes('heo') || orb.includes('geo')) buckets['HEO / GEO'].push(t);
      else buckets['Heliocentric / Orbit'].push(t);
    }
    return buckets;
  }, [spaceList]);

  return (
    <div className="space-y-5">
      {/* Category & Flagship Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border border-[#d4cfc4] bg-white p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-2.5 py-1 text-xs border transition cursor-pointer ${
              categoryFilter === 'all'
                ? 'border-[#141619] bg-[#141619] text-[#f6f4ee] font-medium'
                : 'border-[#d4cfc4] bg-white text-[#525866] hover:border-[#141619]'
            }`}
          >
            {ui.all}
          </button>
          {(Object.keys(CATEGORY_META) as TelescopeCategory[]).map((catKey) => {
            const m = CATEGORY_META[catKey];
            const active = categoryFilter === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setCategoryFilter(catKey)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border transition cursor-pointer ${
                  active
                    ? 'border-[#141619] bg-[#141619] text-[#f6f4ee]'
                    : 'border-[#d4cfc4] bg-white text-[#525866] hover:border-[#141619]'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.hex }} />
                {getLocalizedCategory(catKey, lang)}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#141619] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={curatedOnly}
            onChange={(e) => setCuratedOnly(e.target.checked)}
            className="accent-[#b43e1b] h-3.5 w-3.5"
          />
          {ui.flagshipsOnly}
        </label>
      </div>

      {/* Cartographic Vector Map */}
      <div className="border border-[#d4cfc4] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4cfc4] px-4 py-3">
          <div>
            <h2 className="font-serif-editorial text-lg font-semibold text-[#141619]">{ui.mapTitle}</h2>
            <p className="text-xs text-[#525866]">{ui.mapHint}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs text-[#b43e1b] me-2">
              {groundMappable.length.toLocaleString(lang)} {ui.ground}
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(12, z * 1.4))}
              className="p-1.5 border border-[#d4cfc4] bg-[#f6f4ee] hover:border-[#141619] text-[#141619] cursor-pointer"
              title={ui.zoomIn}
              aria-label={ui.zoomIn}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(1, z / 1.4))}
              className="p-1.5 border border-[#d4cfc4] bg-[#f6f4ee] hover:border-[#141619] text-[#141619] cursor-pointer"
              title={ui.zoomOut}
              aria-label={ui.zoomOut}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
              className="p-1.5 border border-[#d4cfc4] bg-[#f6f4ee] hover:border-[#141619] text-[#141619] cursor-pointer"
              title={ui.resetFilters}
              aria-label={ui.resetFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="relative bg-[#f6f4ee] select-none" dir="ltr">
          <canvas
            ref={canvasRef}
            onMouseDown={(e) => {
              dragRef.current = { dragging: true, startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y, moved: false };
            }}
            onMouseMove={(e) => {
              const canvas = canvasRef.current;
              if (dragRef.current.dragging && canvas) {
                const rect = canvas.getBoundingClientRect();
                const scaleX = BASE_W / Math.max(1, rect.width);
                const scaleY = BASE_H / Math.max(1, rect.height);
                const dx = (e.clientX - dragRef.current.startX) * scaleX;
                const dy = (e.clientY - dragRef.current.startY) * scaleY;
                if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true;
                const maxPanX = (BASE_W * (zoom - 1)) / 2 + 120;
                const maxPanY = (BASE_H * (zoom - 1)) / 2 + 80;
                setPan({
                  x: Math.max(-maxPanX, Math.min(maxPanX, dragRef.current.origX + dx)),
                  y: Math.max(-maxPanY, Math.min(maxPanY, dragRef.current.origY + dy)),
                });
                return;
              }
              const coords = toMapCoords(e.clientX, e.clientY);
              if (!coords) return;
              const hit = findNearest(coords.mx, coords.my);
              setHovered(hit ? { t: hit, x: coords.relX, y: coords.relY, boxW: coords.boxW } : null);
            }}
            onMouseUp={(e) => {
              const wasMoved = dragRef.current.moved;
              dragRef.current.dragging = false;
              if (!wasMoved) {
                const coords = toMapCoords(e.clientX, e.clientY);
                if (coords) {
                  const hit = findNearest(coords.mx, coords.my);
                  if (hit) onSelectTelescope(hit);
                }
              }
            }}
            onMouseLeave={() => { dragRef.current.dragging = false; setHovered(null); }}
            className="w-full h-auto block cursor-grab active:cursor-grabbing"
            style={{ aspectRatio: `${BASE_W} / ${BASE_H}` }}
          />

          {hovered && (
            <div
              className="pointer-events-none absolute z-20 max-w-xs border border-[#141619] bg-white px-3 py-2 shadow-md"
              style={{
                left: Math.max(8, Math.min(hovered.x + 14, hovered.boxW - 260)),
                top: Math.max(hovered.y - 54, 12),
              }}
            >
              <div className="text-xs font-semibold text-[#141619]">{hovered.t.name}</div>
              <div className="text-[11px] text-[#525866] mt-0.5">
                {getLocalizedCategory(hovered.t.category, lang)}
                {hovered.t.sizeLabel ? ` · ${hovered.t.sizeLabel}` : ''}
              </div>
              <div className="font-mono text-[10px] text-[#b43e1b] mt-0.5">
                {hovered.t.location.lat?.toFixed(2)}°, {hovered.t.location.lon?.toFixed(2)}°
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Space Orbits Index */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-[#141619] pb-2">
          <h3 className="font-serif-editorial text-lg font-semibold text-[#141619]">{ui.spaceOrbitsTitle}</h3>
          <span className="font-mono text-xs text-[#525866]">{spaceList.length}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(orbitBuckets).map(([orbitName, list]) => (
            <div key={orbitName} className="border border-[#d4cfc4] bg-white p-4">
              <div className="flex items-center justify-between border-b border-[#e5e1d8] pb-2 mb-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#141619]">
                  {getLocalizedOrbitBucket(orbitName, lang)}
                </span>
                <span className="font-mono text-xs text-[#b43e1b]">{list.length}</span>
              </div>
              <div className="divide-y divide-[#efece4] max-h-52 overflow-y-auto pe-1">
                {list.slice(0, 40).map((t) => {
                  const m = CATEGORY_META[t.category] || CATEGORY_META.optical;
                  return (
                    <button
                      key={t.id}
                      onClick={() => onSelectTelescope(t)}
                      className="w-full text-start flex items-center justify-between gap-2 py-1.5 hover:text-[#b43e1b] transition cursor-pointer"
                    >
                      <span className="text-xs text-[#141619] truncate">{t.name}</span>
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: m.hex }} />
                    </button>
                  );
                })}
                {list.length === 0 && <div className="text-xs text-[#8b919e] py-2">—</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
