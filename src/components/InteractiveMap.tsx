import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
  RouteDefinition,
  getPolylineLength,
  getStartLabelOffset,
  samplePointAlongPolyline,
} from '../data/routes';
import { DefaultFloorplan } from './DefaultFloorplan';

export interface MapSourceState {
  type: 'schematic' | 'default-jpg' | 'upload';
  src: string;
  label: string;
  naturalWidth: number;
  naturalHeight: number;
  ratioMismatch: boolean;
  ratioDeviationPct: number;
}

interface InteractiveMapProps {
  route: RouteDefinition;
  mapSource: MapSourceState;
  animEnabled: boolean;
  onToggleAnim: () => void;
  onImageError: () => void;
  onOpenSettings: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const ZOOM_STEP = 0.35;

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  route,
  mapSource,
  animEnabled,
  onToggleAnim,
  onImageError,
  onOpenSettings,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [animNonce, setAnimNonce] = useState(0);
  const [guidePoint, setGuidePoint] = useState<[number, number] | null>(null);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const pinchRef = useRef<{
    initialDistance: number;
    initialScale: number;
  } | null>(null);

  const totalLength = useMemo(
    () => Math.ceil(getPolylineLength(route.waypoints)),
    [route.waypoints],
  );

  const clampPan = useCallback((nextX: number, nextY: number, nextScale: number) => {
    const el = viewportRef.current;
    if (!el || nextScale <= 1) {
      return { x: 0, y: 0 };
    }
    const maxOffsetX = (el.clientWidth * (nextScale - 1)) / 2;
    const maxOffsetY = (el.clientHeight * (nextScale - 1)) / 2;
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
    };
  }, []);

  const applyZoom = useCallback(
    (targetScale: number) => {
      const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Number(targetScale.toFixed(2))));
      setScale(clampedScale);
      setPan((prev) => clampPan(prev.x, prev.y, clampedScale));
    },
    [clampPan],
  );

  const resetView = useCallback(() => {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const replayRoute = useCallback(() => {
    setAnimNonce((prev) => prev + 1);
  }, []);

  // Re-trigger animation when route changes
  useEffect(() => {
    setAnimNonce((prev) => prev + 1);
  }, [route.key]);

  // Moving traveler beacon synced with route animation (respects prefers-reduced-motion)
  useEffect(() => {
    if (!animEnabled) {
      setGuidePoint(null);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setGuidePoint(null);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const cycleDuration = 2800;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      // Pause gently on first 950ms while stroke draws, then loop smoothly along path
      if (elapsed < 950) {
        const progress = elapsed / 950;
        const eased = 1 - Math.pow(1 - progress, 3);
        setGuidePoint(samplePointAlongPolyline(route.waypoints, eased));
      } else {
        const loopElapsed = (elapsed - 950) % cycleDuration;
        if (loopElapsed <= 2000) {
          const progress = loopElapsed / 2000;
          setGuidePoint(samplePointAlongPolyline(route.waypoints, progress));
        } else {
          setGuidePoint(null);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [animEnabled, route.waypoints, animNonce]);

  // Keyboard shortcuts (+ / - / 0)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        applyZoom(scale + ZOOM_STEP);
      } else if (event.key === '-') {
        event.preventDefault();
        applyZoom(scale - ZOOM_STEP);
      } else if (event.key === '0') {
        event.preventDefault();
        resetView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyZoom, resetView, scale]);

  // Wheel zoom with Ctrl/meta or direct wheel inside map viewport when zoomed / hovering
  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaY) < 4) return;
    // Allow natural page scrolling unless user zooms via ctrl/pinch or already zoomed in
    if (event.ctrlKey || event.metaKey || scale > 1) {
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      applyZoom(scale + delta);
    }
  };

  // Pointer drag pan
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1 || event.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    setPan(clampPan(dragRef.current.originX + dx, dragRef.current.originY + dy, scale));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  // Touch pinch zoom
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2) {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      pinchRef.current = {
        initialDistance: Math.hypot(dx, dy),
        initialScale: scale,
      };
    }
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2 && pinchRef.current) {
      event.preventDefault();
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.initialDistance > 0) {
        const nextScale =
          pinchRef.current.initialScale * (dist / pinchRef.current.initialDistance);
        applyZoom(nextScale);
      }
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length < 2) {
      pinchRef.current = null;
    }
  };

  const [labelX, labelY] = getStartLabelOffset(route);
  const startLabelBelow = labelY > route.start[1];
  const svgDesc = route.steps.join(' ');

  return (
    <div className="bg-white border border-[#dce3ec] rounded-xl overflow-hidden print-sheet">
      {/* Toolbar (hidden in print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#dce3ec] bg-[#fafbfd]">
        <div className="flex items-center gap-2 text-xs text-[#486581] min-w-0">
          <span className="font-semibold text-[#102a43] whitespace-nowrap">
            {mapSource.label}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num whitespace-nowrap">
            {mapSource.naturalWidth} × {mapSource.naturalHeight}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="text-[#075fbd] hover:underline font-medium whitespace-nowrap shrink-0 ml-1 focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
          >
            更換底圖
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => applyZoom(scale - ZOOM_STEP)}
            disabled={scale <= MIN_SCALE}
            aria-label="縮小地圖"
            title="縮小 (-)"
            className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-lg border border-[#dce3ec] bg-white text-[#102a43] hover:bg-[#eef2f6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span
            className="notranslate font-mono-num text-xs font-semibold text-[#102a43] w-12 text-center select-none"
            aria-live="polite"
            translate="no"
          >
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={() => applyZoom(scale + ZOOM_STEP)}
            disabled={scale >= MAX_SCALE}
            aria-label="放大地圖"
            title="放大 (+)"
            className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-lg border border-[#dce3ec] bg-white text-[#102a43] hover:bg-[#eef2f6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="符合視窗"
            title="符合視窗 (0)"
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg border border-[#dce3ec] bg-white text-xs font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>符合視窗</span>
          </button>

          <span className="h-5 w-px bg-[#dce3ec] mx-0.5 hidden sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={replayRoute}
            aria-label="重播路線動畫"
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg border border-[#dce3ec] bg-white text-xs font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重播</span>
          </button>

          <button
            type="button"
            onClick={onToggleAnim}
            aria-pressed={animEnabled}
            className={`inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg border text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              animEnabled
                ? 'border-[#075fbd] bg-[#075fbd] text-white hover:bg-[#054b96]'
                : 'border-[#dce3ec] bg-white text-[#486581] hover:bg-[#eef2f6]'
            }`}
          >
            {animEnabled ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            <span>動態引導</span>
          </button>
        </div>
      </div>

      {/* Ratio mismatch notice (non-blocking) */}
      {mapSource.ratioMismatch && (
        <div
          role="alert"
          className="no-print flex items-start gap-2.5 px-4 py-2.5 bg-[#fff8e6] border-b border-[#f1d48a] text-xs text-[#6e4e06]"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#b45309]" />
          <span>
            目前底圖比例與建議比例（2048 × 930）偏差{' '}
            <strong className="font-mono-num">
              {mapSource.ratioDeviationPct.toFixed(1)}%
            </strong>
            ，路線標記可能偏移，建議使用未裁切的完整原圖。
          </span>
        </div>
      )}

      {/* Map Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative w-full overflow-hidden bg-[#eef2f6] print-map-frame touch-none sm:touch-auto ${
          scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
        style={{ aspectRatio: `${MAP_VIEWBOX_WIDTH} / ${MAP_VIEWBOX_HEIGHT}` }}
      >
        <div
          className="relative w-full h-full origin-center print-map-inner"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Base Floorplan Layer */}
          {mapSource.type === 'schematic' ? (
            <DefaultFloorplan />
          ) : (
            <img
              src={mapSource.src}
              alt="1F 場館原始區域圖"
              referrerPolicy="no-referrer"
              onError={onImageError}
              draggable={false}
              className="absolute inset-0 w-full h-full object-contain select-none"
            />
          )}

          {/* Accessible SVG Route Overlay */}
          <svg
            viewBox={`0 0 ${MAP_VIEWBOX_WIDTH} ${MAP_VIEWBOX_HEIGHT}`}
            role="img"
            aria-labelledby="routeSvgTitle routeSvgDesc"
            className="absolute inset-0 w-full h-full pointer-events-none block"
          >
            <title id="routeSvgTitle">{route.title}</title>
            <desc id="routeSvgDesc">{svgDesc}</desc>

            <defs>
              <marker
                id="routeArrow"
                markerWidth="26"
                markerHeight="26"
                refX="20"
                refY="13"
                orient="auto"
                markerUnits="userSpaceOnUse"
              >
                <path d="M0 0 L26 13 L0 26 Z" fill="#df243b" />
              </marker>
            </defs>

            {/* White Halo & Route Polyline */}
            <polyline
              key={`halo-${route.key}-${animNonce}-${animEnabled ? 'a' : 's'}`}
              points={route.points}
              fill="none"
              stroke="#ffffff"
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={animEnabled ? 'route-halo-animate' : undefined}
              style={
                animEnabled
                  ? ({ '--route-length': `${totalLength}` } as React.CSSProperties)
                  : undefined
              }
            />

            <polyline
              key={`line-${route.key}-${animNonce}-${animEnabled ? 'a' : 's'}`}
              points={route.points}
              fill="none"
              stroke="#df243b"
              strokeWidth="8.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              markerEnd="url(#routeArrow)"
              className={animEnabled ? 'route-line-animate' : undefined}
              style={
                animEnabled
                  ? ({ '--route-length': `${totalLength}` } as React.CSSProperties)
                  : undefined
              }
            />

            {/* Moving Wayfinding Guide Dot */}
            {guidePoint && (
              <g
                transform={`translate(${guidePoint[0]}, ${guidePoint[1]})`}
                className="no-print"
              >
                <circle r="13" fill="#ffffff" fillOpacity="0.92" />
                <circle r="7.5" fill="#df243b" />
              </g>
            )}

            {/* Start Point Dot */}
            <circle
              cx={route.start[0]}
              cy={route.start[1]}
              r="15"
              fill="#075fbd"
              stroke="#ffffff"
              strokeWidth="4.5"
            />

            {/* Start Badge */}
            <g transform={`translate(${labelX}, ${labelY})`}>
              <rect
                x="-82"
                y={startLabelBelow ? '-18' : '-28'}
                width="164"
                height="38"
                rx="7"
                fill="#075fbd"
              />
              <text
                x="0"
                y={startLabelBelow ? '8' : '-2'}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="22"
                fontWeight="700"
              >
                導覽起點
              </text>
            </g>

            {/* E Exhibition Zone Destination Badge */}
            {route.toE && (
              <g
                key={`elabel-${route.key}-${animNonce}`}
                className={animEnabled ? 'route-end-badge-animate' : undefined}
              >
                <rect
                  x="1478"
                  y="286"
                  width="188"
                  height="42"
                  rx="7"
                  fill="#df243b"
                />
                <text
                  x="1572"
                  y="315"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="23"
                  fontWeight="700"
                >
                  E 展區入口
                </text>
              </g>
            )}

            {/* Smoking Area Destination Badge */}
            {!route.toE && (
              <g
                key={`slabel-${route.key}-${animNonce}`}
                className={animEnabled ? 'route-end-badge-animate' : undefined}
              >
                <rect
                  x="1698"
                  y="646"
                  width="176"
                  height="40"
                  rx="7"
                  fill="#ea580c"
                />
                <text
                  x="1786"
                  y="674"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="22"
                  fontWeight="700"
                >
                  指定吸菸區
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 border-t border-[#dce3ec] text-xs text-[#486581]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="inline-flex items-center gap-2 font-medium text-[#102a43]">
            <span className="inline-block w-3 h-3 rounded-full bg-[#075fbd]" aria-hidden="true" />
            導覽起點
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-[#102a43]">
            <span className="inline-block w-5 h-1 rounded-full bg-[#df243b]" aria-hidden="true" />
            路線與終點箭頭
          </span>
          {mapSource.type === 'schematic' && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#c680b0]" aria-hidden="true" />
                E 展區入口
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#579ce0]" aria-hidden="true" />
                F 展區入口
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 rounded-sm bg-[#f5820d]" aria-hidden="true" />
                指定吸菸區
              </span>
            </>
          )}
        </div>
        <span className="no-print text-[#627d98]">
          放大後可拖曳平移 · 支援雙指縮放 · 按鍵 +/- 縮放、0 重設
        </span>
      </div>
    </div>
  );
};
