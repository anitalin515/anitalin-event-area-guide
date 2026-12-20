import { ROUTES, RouteKey } from '../data/routes';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildStandaloneHtml(embeddedDataUrl: string, activeRoute: RouteKey): string {
  const safeDataUrl = escapeHtmlAttr(embeddedDataUrl);
  const serializedRoutes = JSON.stringify(
    Object.fromEntries(
      Object.entries(ROUTES).map(([k, r]) => [
        k,
        {
          title: r.title,
          start: r.start,
          points: r.points,
          toE: r.toE,
          steps: r.steps,
        },
      ]),
    ),
  );

  return `<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>1F 六條路線導覽</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f4f6f9;color:#102a43;font-family:system-ui,"Microsoft JhengHei","Noto Sans TC",sans-serif}
main{max-width:1200px;margin:auto;padding:16px}
.card{background:#fff;padding:20px;border-radius:12px;border:1px solid #dce3ec;margin-bottom:16px}
h1{font-size:24px;margin:0 0 8px}
h2{font-size:19px;margin:0 0 12px}
p,li{line-height:1.75}
.routes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:14px}
button{padding:12px 16px;border:1px solid #b9cad9;border-radius:8px;background:#fff;color:#102a43;font:inherit;cursor:pointer}
button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
.routes button[aria-pressed="true"]{background:#075fbd;color:#fff;border-color:#075fbd;font-weight:600}
.note{font-size:14px;color:#486581}
.status{padding:10px 14px;background:#fff8e6;border:1px solid #f1d48a;border-radius:8px;color:#6e4e06;font-size:14px}
.map-scroll{overflow:auto;border:1px solid #dce3ec;border-radius:10px;background:#eef2f6}
.map-board{position:relative;width:100%;min-width:960px;aspect-ratio:2048/930;isolation:isolate}
#mapImage{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:1}
#overlay{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;display:block}
.legend{display:flex;gap:20px;flex-wrap:wrap;margin-top:12px;font-size:14px}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:middle}
.blue{background:#075fbd}
.red{background:#df243b}
@media(max-width:600px){.routes{grid-template-columns:1fr}}
@media print{body{background:#fff}main{max-width:none;padding:0}.no-print{display:none}.card{border:0;margin:0;padding:8px}.map-scroll{overflow:visible;border:0}.map-board{min-width:0}}
</style>
</head>
<body>
<main>
<section class="card">
  <h1>1F 導覽｜E 展區與吸菸區</h1>
  <p id="routeTitle" aria-live="polite" style="font-weight:600;color:#075fbd;margin:4px 0 12px"></p>
  <p class="status no-print">已內嵌原圖，可離線開啟或直接部署使用。</p>
  <div class="routes no-print" aria-label="選擇路線">
    <button type="button" data-route="plaza-e">戶外廣場出入口 → E 展區</button>
    <button type="button" data-route="main-e">展覽館出入口 → E 展區</button>
    <button type="button" data-route="plaza-smoking">戶外廣場出入口 → 吸菸區</button>
    <button type="button" data-route="main-smoking">展覽館出入口 → 吸菸區</button>
    <button type="button" data-route="e-smoking">E 展區 → 吸菸區</button>
    <button type="button" data-route="f-smoking">F 展區 → 吸菸區</button>
  </div>
  <p class="note">掃描含路線參數（?route=...）的 QR Code，會自動切換對應路線。本頁不提供室內即時定位。</p>
</section>
<section class="card">
  <div class="map-scroll">
    <div class="map-board">
      <img id="mapImage" src="${safeDataUrl}" alt="1F 場館原始區域圖">
      <svg id="overlay" viewBox="0 0 2048 930" role="img" aria-labelledby="svgTitle svgDesc">
        <title id="svgTitle">導覽路線</title>
        <desc id="svgDesc"></desc>
        <defs>
          <marker id="arrow" markerWidth="24" markerHeight="24" refX="19" refY="12" orient="auto" markerUnits="userSpaceOnUse">
            <path d="M0 0 L24 12 L0 24 Z" fill="#df243b"/>
          </marker>
        </defs>
        <polyline id="routeHalo" fill="none" stroke="white" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline id="routeLine" fill="none" stroke="#df243b" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#arrow)"/>
        <circle id="startDot" r="14" fill="#075fbd" stroke="white" stroke-width="4"/>
        <g id="startLabel">
          <rect x="-80" y="-56" width="160" height="36" rx="8" fill="#075fbd"/>
          <text x="0" y="-31" text-anchor="middle" fill="white" font-size="22" font-weight="bold">導覽起點</text>
        </g>
        <g id="eLabel">
          <rect x="1480" y="286" width="190" height="40" rx="8" fill="#df243b"/>
          <text x="1575" y="314" text-anchor="middle" fill="white" font-size="23" font-weight="bold">E 展區入口</text>
        </g>
        <g id="smokingLabel">
          <rect x="1690" y="602" width="150" height="40" rx="8" fill="#ea580c"/>
          <text x="1765" y="630" text-anchor="middle" fill="white" font-size="22" font-weight="bold">指定吸菸區</text>
        </g>
      </svg>
    </div>
  </div>
  <div class="legend">
    <span><i class="dot blue"></i>起點</span>
    <span><i class="dot red"></i>路線與終點箭頭</span>
  </div>
</section>
<section class="card">
  <h2>行走指引</h2>
  <ol id="steps" aria-live="polite"></ol>
  <p class="note">E、F 展區的起點為原圖箭頭所示入口；前往吸菸區統一經展覽館出入口出館，目的地為右側橘色吸菸區標記。實際通行請依現場標示及工作人員指引。</p>
  <p class="note">請抵達指定吸菸區後再吸菸，勿於館內或沿途吸菸。</p>
  <button class="no-print" type="button" onclick="window.print()">列印／另存 PDF</button>
</section>
</main>
<script>
"use strict";
const routes = ${serializedRoutes};
const $ = id => document.getElementById(id);
function showRoute(key, updateURL = true) {
  if (!Object.prototype.hasOwnProperty.call(routes, key)) key = "${activeRoute}";
  const r = routes[key];
  $("routeTitle").textContent = "目前路線：" + r.title;
  $("svgTitle").textContent = r.title;
  $("svgDesc").textContent = r.steps.join(" ");
  $("routeHalo").setAttribute("points", r.points);
  $("routeLine").setAttribute("points", r.points);
  $("startDot").setAttribute("cx", r.start[0]);
  $("startDot").setAttribute("cy", r.start[1]);
  $("startLabel").setAttribute("transform", "translate(" + r.start[0] + "," + r.start[1] + ")");
  $("eLabel").style.display = r.toE ? "" : "none";
  $("smokingLabel").style.display = r.toE ? "none" : "";
  $("steps").replaceChildren();
  r.steps.forEach(text => { const li = document.createElement("li"); li.textContent = text; $("steps").appendChild(li); });
  document.querySelectorAll("[data-route]").forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.route === key)));
  if (updateURL) {
    try { const u = new URL(location.href); u.searchParams.set("route", key); u.searchParams.delete("start"); history.replaceState(null, "", u); } catch (_) {}
  }
}
document.querySelectorAll("[data-route]").forEach(btn => btn.addEventListener("click", () => showRoute(btn.dataset.route)));
function readRouteURL() {
  const params = new URLSearchParams(location.search);
  const key = params.get("route") || (params.get("start") === "main" ? "main-e" : "${activeRoute}");
  showRoute(key, false);
}
window.addEventListener("popstate", readRouteURL);
readRouteURL();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(embeddedDataUrl: string, activeRoute: RouteKey): void {
  const html = buildStandaloneHtml(embeddedDataUrl, activeRoute);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = '1f-wayfinding-embedded.html';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
