import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, MapPin, Printer } from 'lucide-react';
import {
  MAP_ASPECT_RATIO,
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
  ROUTES,
  ROUTE_LIST,
  RouteKey,
  resolveRouteFromSearch,
} from './data/routes';
import { InteractiveMap, MapSourceState } from './components/InteractiveMap';
import { QrSignageView } from './components/QrSignageView';
import { MapSettingsView } from './components/MapSettingsView';
import { downloadStandaloneHtml } from './utils/exportStandaloneHtml';

type ActiveView = 'map' | 'qr' | 'settings';

const SCHEMATIC_SOURCE: MapSourceState = {
  type: 'schematic',
  src: '',
  label: '內建 1F 建築示意圖',
  naturalWidth: MAP_VIEWBOX_WIDTH,
  naturalHeight: MAP_VIEWBOX_HEIGHT,
  ratioMismatch: false,
  ratioDeviationPct: 0,
};

export default function App() {
  const [activeRouteKey, setActiveRouteKey] = useState<RouteKey>(() =>
    typeof window !== 'undefined'
      ? resolveRouteFromSearch(window.location.search)
      : 'plaza-e',
  );
  const [activeView, setActiveView] = useState<ActiveView>('map');
  const [mapSource, setMapSource] = useState<MapSourceState>(SCHEMATIC_SOURCE);
  const [statusMessage, setStatusMessage] = useState<string>(
    '目前使用內建 1F 建築比例示意圖。如需使用現場照片，請點選「選取原圖」。',
  );
  const [animEnabled, setAnimEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const activeRoute = ROUTES[activeRouteKey];

  const selectRoute = useCallback(
    (key: RouteKey, updateUrl = true, switchToMap = false) => {
      setActiveRouteKey(key);
      if (switchToMap) {
        setActiveView('map');
      }
      if (updateUrl && typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('route', key);
          url.searchParams.delete('start');
          window.history.replaceState(null, '', url);
        } catch {
          // Ignore URL history errors in restricted frames
        }
      }
    },
    [],
  );

  // Sync route changes on browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setActiveRouteKey(resolveRouteFromSearch(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load external image URL (map.jpg) or uploaded data URL with natural ratio probe
  const probeAndApplyImage = useCallback(
    (src: string, label: string, type: 'default-jpg' | 'upload') => {
      setStatusMessage(`正在載入：${label}`);
      const probe = new Image();
      probe.onload = () => {
        const ratio = probe.naturalWidth / probe.naturalHeight;
        const deviationPct = Math.abs(ratio / MAP_ASPECT_RATIO - 1) * 100;
        const ratioMismatch = deviationPct > 2;
        setMapSource({
          type,
          src,
          label,
          naturalWidth: probe.naturalWidth,
          naturalHeight: probe.naturalHeight,
          ratioMismatch,
          ratioDeviationPct: deviationPct,
        });
        setStatusMessage(
          ratioMismatch
            ? `已載入「${label}」（${probe.naturalWidth} × ${probe.naturalHeight} px）。照片比例偏差 ${deviationPct.toFixed(1)}%，路線可能偏移，請使用未裁切的完整原圖。`
            : `已載入「${label}」（${probe.naturalWidth} × ${probe.naturalHeight} px），比例對位正常，可切換六條路線查看。`,
        );
      };
      probe.onerror = () => {
        setMapSource(SCHEMATIC_SOURCE);
        setStatusMessage(
          `無法載入「${label}」（可能尚未放置 map.jpg）。已自動切換回內建 1F 建築示意圖，您也可按「選取原圖」上傳照片。`,
        );
      };
      probe.src = src;
    },
    [],
  );

  const handleUploadFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      setStatusMessage(`正在讀取：${file.name}`);
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          probeAndApplyImage(reader.result, file.name, 'upload');
        }
      };
      reader.onerror = () => {
        setStatusMessage('照片讀取失敗，請重新選取。');
      };
      reader.readAsDataURL(file);
    },
    [probeAndApplyImage],
  );

  const handleLoadDefaultJpg = useCallback(() => {
    probeAndApplyImage('map.jpg', '網站原圖 map.jpg', 'default-jpg');
  }, [probeAndApplyImage]);

  const handleUseSchematic = useCallback(() => {
    setMapSource(SCHEMATIC_SOURCE);
    setStatusMessage('已切換為內建 1F 建築比例示意圖（2048 × 930）。');
  }, []);

  const handleImageRuntimeError = useCallback(() => {
    setMapSource(SCHEMATIC_SOURCE);
    setStatusMessage('原圖載入失敗，已自動退回內建 1F 建築示意圖。');
  }, []);

  const canDownloadStandalone =
    mapSource.type === 'upload' && mapSource.src.startsWith('data:image/');

  const handleDownloadStandalone = useCallback(() => {
    if (!canDownloadStandalone) {
      setStatusMessage('請先按「選取原圖」，再下載含照片的完整網頁。');
      return;
    }
    downloadStandaloneHtml(mapSource.src, activeRouteKey);
    setStatusMessage('已下載內嵌原圖的獨立網頁檔案（1f-wayfinding-embedded.html）。');
  }, [canDownloadStandalone, mapSource.src, activeRouteKey]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'map', label: '路線導覽' },
    { id: 'qr', label: 'QR 條碼' },
    { id: 'settings', label: '底圖設定' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-[#102a43]">
      {/* 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-[#dce3ec]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('map')}
            className="text-base sm:text-lg font-bold tracking-tight text-[#102a43] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
          >
            1F 展館導覽
          </button>

          {/* Zone 2: Clean single-line view navigation */}
          <nav
            aria-label="主要功能"
            className="flex items-center gap-1 sm:gap-6 overflow-x-auto"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 sm:px-1 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#075fbd] font-semibold'
                      : 'text-[#486581] hover:text-[#102a43]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[9px] h-[2px] bg-[#075fbd] hidden sm:block"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0 hidden sm:flex items-center">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102a43] text-white text-xs font-semibold hover:bg-[#243b53] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>列印指引</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeView === 'map' && (
          <div className="space-y-5">
            {/* Compact Title & Current Route Header */}
            <div
              key={activeRouteKey}
              className="notranslate flex flex-col md:flex-row md:items-end justify-between gap-3"
              translate="no"
            >
              <div>
                <p className="text-xs text-[#627d98] mb-1">
                  E 展區與指定吸菸區 · 路線{' '}
                  <span className="font-mono-num font-semibold text-[#102a43]">
                    {activeRoute.index} / 06
                  </span>
                </p>
                <h1
                  aria-live="polite"
                  className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#102a43] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeRoute.title}
                </h1>
              </div>

              <div className="no-print text-xs text-[#486581] flex items-center gap-2">
                <span>起點：{activeRoute.origin}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#627d98]" />
                <span>終點：{activeRoute.destination}</span>
              </div>
            </div>

            {/* Asymmetric 2-Column Split on Desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
              {/* Primary Interactive Map Viewport */}
              <InteractiveMap
                route={activeRoute}
                mapSource={mapSource}
                animEnabled={animEnabled}
                onToggleAnim={() => setAnimEnabled((prev) => !prev)}
                onImageError={handleImageRuntimeError}
                onOpenSettings={() => setActiveView('settings')}
              />

              {/* Right Column: Route Selector & Walking Steps */}
              <aside className="space-y-5">
                {/* 6 Route Selector Buttons */}
                <section
                  aria-label="選擇導覽路線"
                  className="no-print bg-white border border-[#dce3ec] rounded-xl p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#102a43]">
                      選擇路線
                    </h2>
                    <span className="text-xs text-[#627d98]">共 6 條動線</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {ROUTE_LIST.map((r) => {
                      const selected = r.key === activeRouteKey;
                      return (
                        <button
                          key={r.key}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => selectRoute(r.key)}
                          className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors duration-150 ${
                            selected
                              ? 'border-[#075fbd] bg-[#075fbd] text-white font-semibold'
                              : 'border-[#dce3ec] bg-white text-[#102a43] hover:bg-[#f4f7fa]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`font-mono-num text-xs shrink-0 ${
                                selected ? 'text-white/85' : 'text-[#627d98]'
                              }`}
                            >
                              {r.index}
                            </span>
                            <span className="text-sm truncate">{r.title}</span>
                          </span>
                          <span
                            className={`text-[11px] shrink-0 whitespace-nowrap ${
                              selected
                                ? 'text-white/90'
                                : r.toE
                                  ? 'text-[#5b21b6]'
                                  : 'text-[#c2410c]'
                            }`}
                          >
                            {r.toE ? 'E 展區' : '吸菸區'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Step-by-Step Walking Directions */}
                <section className="bg-white border border-[#dce3ec] rounded-xl p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#102a43] inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#075fbd]" />
                      <span>行走指引</span>
                    </h2>
                    <span className="text-xs text-[#627d98] font-mono-num">
                      {activeRoute.steps.length} 個步驟
                    </span>
                  </div>

                  <ol
                    aria-live="polite"
                    className="space-y-3 text-sm text-[#102a43] leading-relaxed"
                  >
                    {activeRoute.steps.map((step, idx) => (
                      <li key={step} className="flex items-start gap-3">
                        <span className="font-mono-num text-xs font-semibold text-[#075fbd] bg-[#eff6ff] w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-4 pt-4 border-t border-[#eef2f6] space-y-2 text-xs text-[#486581] leading-relaxed">
                    <p>
                      E、F 展區的起點為原圖箭頭所示入口；前往吸菸區統一經展覽館出入口出館，目的地為右側橘色吸菸區標記。實際通行請依現場標示及工作人員指引。
                    </p>
                    <p className="font-medium text-[#102a43]">
                      請抵達指定吸菸區後再吸菸，勿於館內或沿途吸菸。
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="no-print mt-4 w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#dce3ec] bg-white text-sm font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors duration-150"
                  >
                    <Printer className="w-4 h-4" />
                    <span>列印／另存 PDF</span>
                  </button>
                </section>
              </aside>
            </div>
          </div>
        )}

        {activeView === 'qr' && (
          <QrSignageView
            onSelectRoute={(key) => selectRoute(key, true, true)}
          />
        )}

        {activeView === 'settings' && (
          <MapSettingsView
            mapSource={mapSource}
            statusMessage={statusMessage}
            canDownloadStandalone={canDownloadStandalone}
            onUploadFile={handleUploadFile}
            onLoadDefaultJpg={handleLoadDefaultJpg}
            onUseSchematic={handleUseSchematic}
            onDownloadStandalone={handleDownloadStandalone}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-[#dce3ec] bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#627d98]">
          <span>
            掃描含路線參數（?route=）的 QR Code，會自動切換對應路線。本頁不提供室內即時定位。
          </span>
          <span className="font-mono-num shrink-0">
            座標基準 2048 × 930
          </span>
        </div>
      </footer>
    </div>
  );
}
