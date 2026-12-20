import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { ROUTE_LIST, RouteDefinition, RouteKey } from '../data/routes';

interface QrSignageViewProps {
  onSelectRoute: (key: RouteKey) => void;
}

function buildRouteUrl(baseUrl: string, key: RouteKey): string {
  const trimmed = baseUrl.trim();
  if (!trimmed) return `?route=${key}`;
  try {
    const parsed = new URL(trimmed);
    parsed.searchParams.set('route', key);
    parsed.searchParams.delete('start');
    return parsed.toString();
  } catch {
    const separator = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${separator}route=${encodeURIComponent(key)}`;
  }
}

function getDefaultBaseUrl(): string {
  if (typeof window === 'undefined') return 'https://example.com/';
  try {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return window.location.origin + window.location.pathname;
  }
}

interface QrCardProps {
  route: RouteDefinition;
  targetUrl: string;
  onSelectRoute: (key: RouteKey) => void;
}

const QrCard: React.FC<QrCardProps> = ({ route, targetUrl, onSelectRoute }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;

    QRCode.toCanvas(
      canvas,
      targetUrl,
      {
        width: 240,
        margin: 1,
        errorCorrectionLevel: 'Q',
        color: {
          dark: '#102a43',
          light: '#ffffff',
        },
      },
      (err) => {
        if (!active) return;
        setQrError(err ? 'QR Code 產生失敗，請確認網址格式。' : null);
      },
    );

    return () => {
      active = false;
    };
  }, [targetUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const temp = document.createElement('textarea');
      temp.value = targetUrl;
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        temp.remove();
      }
    }
  };

  const handleDownloadPng = async () => {
    try {
      const qrDataUrl = await QRCode.toDataURL(targetUrl, {
        width: 640,
        margin: 2,
        errorCorrectionLevel: 'Q',
        color: {
          dark: '#102a43',
          light: '#ffffff',
        },
      });

      const qrImage = new Image();
      await new Promise<void>((resolve, reject) => {
        qrImage.onload = () => resolve();
        qrImage.onerror = () => reject(new Error('QR image decode failed'));
        qrImage.src = qrDataUrl;
      });

      const out = document.createElement('canvas');
      out.width = 840;
      out.height = 1080;
      const ctx = out.getContext('2d');
      if (!ctx) return;

      // Crisp architectural signage poster background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, out.width, out.height);

      // Top color bar aligned to destination group
      ctx.fillStyle = route.toE ? '#df243b' : '#ea580c';
      ctx.fillRect(0, 0, out.width, 22);

      // Header metadata
      ctx.fillStyle = '#486581';
      ctx.font = '600 24px "Noto Sans TC", system-ui, sans-serif';
      ctx.fillText(`1F 展館導覽 · 路線 ${route.index}`, 64, 86);

      // Route title
      ctx.fillStyle = '#102a43';
      ctx.font = '700 40px "Noto Sans TC", system-ui, sans-serif';
      ctx.fillText(route.title, 64, 148);

      // Subtitle
      ctx.fillStyle = '#627d98';
      ctx.font = '400 24px "Noto Sans TC", system-ui, sans-serif';
      ctx.fillText(`掃描即可查看由「${route.origin}」出發的行走指引`, 64, 198);

      // Subtle hairline divider
      ctx.strokeStyle = '#dce3ec';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 232);
      ctx.lineTo(776, 232);
      ctx.stroke();

      // QR frame
      ctx.drawImage(qrImage, 120, 272, 600, 600);

      // Footer note
      ctx.fillStyle = '#102a43';
      ctx.font = '700 24px "Noto Sans TC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('請使用手機相機掃描開啟路線圖', 420, 932);

      ctx.fillStyle = '#627d98';
      ctx.font = '400 18px "JetBrains Mono", monospace';
      const displayUrl =
        targetUrl.length > 62 ? `${targetUrl.slice(0, 59)}...` : targetUrl;
      ctx.fillText(displayUrl, 420, 976);

      ctx.fillStyle = '#627d98';
      ctx.font = '400 18px "Noto Sans TC", system-ui, sans-serif';
      ctx.fillText(
        route.toE
          ? '本頁不提供室內即時定位 · 實際通行請依現場指標'
          : '請抵達指定吸菸區後再吸菸 · 勿於館內或沿途吸菸',
        420,
        1026,
      );

      // Outer border
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, out.width - 4, out.height - 4);

      const pngUrl = out.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `1f-route-${route.index}-${route.key}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setQrError('PNG 匯出失敗，請重試。');
    }
  };

  return (
    <article className="bg-white border border-[#dce3ec] rounded-xl p-5 flex flex-col justify-between print-qr-card">
      <div>
        <div className="flex items-center justify-between gap-2 text-xs text-[#627d98] mb-2">
          <span className="font-mono-num font-semibold text-[#102a43]">
            路線 {route.index}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{route.estimatedNote}</span>
        </div>

        <h3 className="text-base font-bold text-[#102a43] leading-snug">
          {route.title}
        </h3>
        <p className="text-xs text-[#486581] mt-1">
          起點：{route.origin} · 終點：{route.destination}
        </p>

        <div className="mt-4 flex flex-col items-center justify-center rounded-lg border border-[#eef2f6] bg-white p-3">
          <canvas
            ref={canvasRef}
            width={240}
            height={240}
            className="w-[180px] h-[180px] print:w-[44mm] print:h-[44mm]"
            aria-label={`${route.title} 的 QR Code`}
          />
          {qrError && (
            <p className="text-xs text-[#df243b] mt-2 text-center">{qrError}</p>
          )}
        </div>

        <p className="font-mono-num text-[11px] text-[#627d98] mt-3 break-all leading-relaxed text-center">
          {targetUrl}
        </p>
      </div>

      <div className="no-print mt-4 pt-3 border-t border-[#eef2f6] grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1 min-h-[40px] px-2 rounded-lg border border-[#dce3ec] bg-white text-xs font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors duration-150 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#0f766e]" />
              <span>已複製</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>複製連結</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center justify-center gap-1 min-h-[40px] px-2 rounded-lg border border-[#dce3ec] bg-white text-xs font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors duration-150 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>下載圖檔</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectRoute(route.key)}
          className="inline-flex items-center justify-center gap-1 min-h-[40px] px-2 rounded-lg border border-[#075fbd] bg-[#075fbd] text-xs font-medium text-white hover:bg-[#054b96] transition-colors duration-150 whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>預覽</span>
        </button>
      </div>
    </article>
  );
};

export const QrSignageView: React.FC<QrSignageViewProps> = ({
  onSelectRoute,
}) => {
  const [baseUrl, setBaseUrl] = useState<string>(() => getDefaultBaseUrl());

  const urlIsValid = useMemo(() => {
    try {
      const u = new URL(baseUrl.trim());
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, [baseUrl]);

  return (
    <section className="space-y-6">
      {/* Configuration Header (hidden in print) */}
      <div className="no-print bg-white border border-[#dce3ec] rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl font-bold text-[#102a43]">
              六條路線 QR Code 導視牌
            </h2>
            <p className="text-sm text-[#486581] leading-relaxed">
              所有 QR Code 均於本機瀏覽器即時產生，掃描後會自動帶入{' '}
              <code className="font-mono-num text-xs text-[#102a43] bg-[#eef2f6] px-1.5 py-0.5 rounded">
                ?route=
              </code>{' '}
              參數開啟對應路線。列印時將自動排版為 A4 橫式 3 × 2 導視牌。
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#075fbd] text-white text-sm font-semibold hover:bg-[#054b96] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>列印 6 張 QR 導視牌</span>
          </button>
        </div>

        <div className="mt-5 pt-5 border-t border-[#eef2f6]">
          <label
            htmlFor="qrBaseUrlInput"
            className="block text-xs font-semibold text-[#102a43] mb-2"
          >
            導覽頁面基礎網址（部署至正式網域時可在此替換）
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="qrBaseUrlInput"
              type="url"
              value={baseUrl}
              onChange={(event) => setBaseUrl(event.target.value)}
              placeholder="https://your-venue.example/1f-map/"
              className="flex-1 min-h-[44px] px-3.5 rounded-lg border border-[#dce3ec] bg-[#fafbfd] text-sm text-[#102a43] font-mono-num focus:outline-none focus:border-[#075fbd] focus:bg-white transition-colors"
            />
            <button
              type="button"
              onClick={() => setBaseUrl(getDefaultBaseUrl())}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#dce3ec] bg-white text-sm font-medium text-[#102a43] hover:bg-[#eef2f6] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設目前網址</span>
            </button>
          </div>
          {!urlIsValid && (
            <p className="text-xs text-[#b45309] mt-2">
              提醒：目前網址不是完整的 http/https 位址，外部手機掃描時可能無法直接開啟。
            </p>
          )}
        </div>
      </div>

      {/* Print-only Sheet Heading */}
      <div className="print-only mb-4">
        <h1 className="text-xl font-bold text-[#102a43]">
          1F 展館導覽｜六條路線 QR Code 導視牌
        </h1>
        <p className="text-xs text-[#486581] mt-1">
          掃描各張導視牌即可開啟對應路線圖 · 本系統不提供室內即時定位 · 實際通行請依現場標示
        </p>
      </div>

      {/* 6 QR Code Signage Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 print-qr-grid">
        {ROUTE_LIST.map((route) => (
          <QrCard
            key={route.key}
            route={route}
            targetUrl={buildRouteUrl(baseUrl, route.key)}
            onSelectRoute={onSelectRoute}
          />
        ))}
      </div>
    </section>
  );
};
