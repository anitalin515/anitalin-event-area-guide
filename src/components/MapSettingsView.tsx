import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Layers,
  Upload,
} from 'lucide-react';
import {
  MAP_VIEWBOX_HEIGHT,
  MAP_VIEWBOX_WIDTH,
  ROUTE_LIST,
} from '../data/routes';
import { MapSourceState } from './InteractiveMap';

interface MapSettingsViewProps {
  mapSource: MapSourceState;
  statusMessage: string;
  canDownloadStandalone: boolean;
  onUploadFile: (file: File) => void;
  onLoadDefaultJpg: () => void;
  onUseSchematic: () => void;
  onDownloadStandalone: () => void;
}

export const MapSettingsView: React.FC<MapSettingsViewProps> = ({
  mapSource,
  statusMessage,
  canDownloadStandalone,
  onUploadFile,
  onLoadDefaultJpg,
  onUseSchematic,
  onDownloadStandalone,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onUploadFile(file);
    }
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-6 items-start">
        {/* Upload & Source Switch Panel */}
        <div className="bg-white border border-[#dce3ec] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-[#102a43]">
              底圖管理與離線匯出
            </h2>
            <p className="text-sm text-[#486581] mt-1 leading-relaxed">
              支援載入您提供的現場原始照片（JPG、PNG、WebP），或隨時切回內建建築比例示意圖與網站{' '}
              <code className="font-mono-num text-xs bg-[#eef2f6] px-1.5 py-0.5 rounded text-[#102a43]">
                map.jpg
              </code>
              。
            </p>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors duration-150 ${
              isDragOver
                ? 'border-[#075fbd] bg-[#eff6ff]'
                : 'border-[#cbd5e1] bg-[#fafbfd]'
            }`}
          >
            <Upload className="w-7 h-7 mx-auto text-[#075fbd] mb-2" />
            <p className="text-sm font-semibold text-[#102a43]">
              拖曳原圖至此，或點擊選取檔案
            </p>
            <p className="text-xs text-[#627d98] mt-1">
              建議使用未裁切完整原圖 · 基準比例 {MAP_VIEWBOX_WIDTH} ×{' '}
              {MAP_VIEWBOX_HEIGHT}（2.20 : 1）
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#075fbd] text-white text-sm font-semibold hover:bg-[#054b96] transition-colors duration-150"
            >
              <ImageIcon className="w-4 h-4" />
              <span>選取原圖</span>
            </button>
          </div>

          {/* Source Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onUseSchematic}
              aria-pressed={mapSource.type === 'schematic'}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border text-sm font-medium transition-colors duration-150 ${
                mapSource.type === 'schematic'
                  ? 'border-[#075fbd] bg-[#eff6ff] text-[#075fbd] font-semibold'
                  : 'border-[#dce3ec] bg-white text-[#102a43] hover:bg-[#eef2f6]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>使用內建建築示意圖</span>
            </button>

            <button
              type="button"
              onClick={onLoadDefaultJpg}
              aria-pressed={mapSource.type === 'default-jpg'}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border text-sm font-medium transition-colors duration-150 ${
                mapSource.type === 'default-jpg'
                  ? 'border-[#075fbd] bg-[#eff6ff] text-[#075fbd] font-semibold'
                  : 'border-[#dce3ec] bg-white text-[#102a43] hover:bg-[#eef2f6]'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>載入網站 map.jpg</span>
            </button>
          </div>

          {/* Standalone HTML Export */}
          <div className="pt-5 border-t border-[#eef2f6] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#102a43]">
                  下載含照片的完整網頁
                </h3>
                <p className="text-xs text-[#627d98] mt-0.5">
                  將已選取的照片直接內嵌進單一 HTML 檔案，離線開啟無須另外附上 map.jpg。
                </p>
              </div>
              <button
                type="button"
                onClick={onDownloadStandalone}
                disabled={!canDownloadStandalone}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#102a43] bg-[#102a43] text-white text-sm font-semibold hover:bg-[#243b53] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>下載獨立 HTML</span>
              </button>
            </div>
            {!canDownloadStandalone && (
              <p className="text-xs text-[#627d98]">
                提示：請先透過上方「選取原圖」載入照片後，即可啟用內嵌照片匯出。
              </p>
            )}
          </div>
        </div>

        {/* Status & Ratio Diagnostics */}
        <div className="bg-white border border-[#dce3ec] rounded-xl p-6 space-y-5">
          <h3 className="text-base font-bold text-[#102a43]">目前底圖狀態</h3>

          <dl className="divide-y divide-[#eef2f6] text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#627d98]">來源類型</dt>
              <dd className="font-semibold text-[#102a43] text-right">
                {mapSource.label}
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#627d98]">底圖尺寸</dt>
              <dd className="font-mono-num text-[#102a43]">
                {mapSource.naturalWidth} × {mapSource.naturalHeight} px
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#627d98]">基準比例座標</dt>
              <dd className="font-mono-num text-[#102a43]">
                {MAP_VIEWBOX_WIDTH} × {MAP_VIEWBOX_HEIGHT} px
              </dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#627d98]">比例對位檢查</dt>
              <dd className="inline-flex items-center gap-1.5 font-medium">
                {mapSource.ratioMismatch ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#b45309]" />
                    <span className="text-[#92400e] font-mono-num">
                      偏差 {mapSource.ratioDeviationPct.toFixed(1)}%
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#0f766e]" />
                    <span className="text-[#0f766e]">比例一致</span>
                  </>
                )}
              </dd>
            </div>
          </dl>

          <div
            role="status"
            className="rounded-lg bg-[#fff8e6] border border-[#f1d48a] px-4 py-3 text-xs text-[#6e4e06] leading-relaxed"
          >
            {statusMessage}
          </div>
        </div>
      </div>

      {/* Route Coordinate Reference Table */}
      <div className="bg-white border border-[#dce3ec] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#eef2f6]">
          <h3 className="text-base font-bold text-[#102a43]">
            六條路線座標參考表
          </h3>
          <p className="text-xs text-[#627d98] mt-0.5">
            固定對應 2048 × 930 SVG 座標系，方便核對自訂照片與路線轉折位置。
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#fafbfd] border-b border-[#dce3ec] text-xs font-semibold text-[#486581]">
                <th className="py-3 px-6 whitespace-nowrap">編號</th>
                <th className="py-3 px-4 whitespace-nowrap">路線名稱</th>
                <th className="py-3 px-4 whitespace-nowrap">起點座標</th>
                <th className="py-3 px-4 whitespace-nowrap">終點座標</th>
                <th className="py-3 px-6 whitespace-nowrap">網址參數</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f6]">
              {ROUTE_LIST.map((r) => (
                <tr key={r.key} className="hover:bg-[#fafbfd]">
                  <td className="py-3 px-6 font-mono-num text-xs text-[#627d98]">
                    {r.index}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#102a43] whitespace-nowrap">
                    {r.title}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-xs text-[#486581] whitespace-nowrap">
                    ({r.start[0]}, {r.start[1]})
                  </td>
                  <td className="py-3 px-4 font-mono-num text-xs text-[#486581] whitespace-nowrap">
                    ({r.end[0]}, {r.end[1]})
                  </td>
                  <td className="py-3 px-6 font-mono-num text-xs text-[#075fbd] whitespace-nowrap">
                    ?route={r.key}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
