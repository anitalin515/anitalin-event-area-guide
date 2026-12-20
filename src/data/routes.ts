export const MAP_VIEWBOX_WIDTH = 2048;
export const MAP_VIEWBOX_HEIGHT = 930;
export const MAP_ASPECT_RATIO = MAP_VIEWBOX_WIDTH / MAP_VIEWBOX_HEIGHT;

export type RouteKey =
  | 'plaza-e'
  | 'main-e'
  | 'plaza-smoking'
  | 'main-smoking'
  | 'e-smoking'
  | 'f-smoking';

export interface RouteDefinition {
  key: RouteKey;
  index: string;
  title: string;
  origin: string;
  destination: string;
  destinationGroup: 'E' | 'smoking';
  start: [number, number];
  end: [number, number];
  waypoints: [number, number][];
  points: string;
  toE: boolean;
  steps: string[];
  estimatedNote: string;
}

export const ROUTES: Record<RouteKey, RouteDefinition> = {
  'plaza-e': {
    key: 'plaza-e',
    index: '01',
    title: '戶外廣場出入口 → E 展區',
    origin: '戶外廣場出入口',
    destination: 'E 展區入口',
    destinationGroup: 'E',
    start: [435, 375],
    end: [1447, 335],
    waypoints: [
      [435, 375],
      [490, 375],
      [490, 430],
      [1447, 430],
      [1447, 335],
    ],
    points: '435,375 490,375 490,430 1447,430 1447,335',
    toE: true,
    steps: [
      '由戶外廣場出入口進入館內。',
      '往圖面下方接上公共走道。',
      '沿公共走道往圖面右側前進。',
      '抵達紫色箭頭處，進入 E 展區。',
    ],
    estimatedNote: '館內直行路線',
  },
  'main-e': {
    key: 'main-e',
    index: '02',
    title: '展覽館出入口 → E 展區',
    origin: '展覽館出入口',
    destination: 'E 展區入口',
    destinationGroup: 'E',
    start: [1126, 515],
    end: [1447, 335],
    waypoints: [
      [1126, 515],
      [1126, 430],
      [1447, 430],
      [1447, 335],
    ],
    points: '1126,515 1126,430 1447,430 1447,335',
    toE: true,
    steps: [
      '由展覽館出入口進入館內公共走道。',
      '沿公共走道往圖面右側行走。',
      '抵達紫色箭頭處，進入 E 展區。',
    ],
    estimatedNote: '最短入館動線',
  },
  'plaza-smoking': {
    key: 'plaza-smoking',
    index: '03',
    title: '戶外廣場出入口 → 吸菸區',
    origin: '戶外廣場出入口',
    destination: '指定吸菸區',
    destinationGroup: 'smoking',
    start: [435, 375],
    end: [1755, 570],
    waypoints: [
      [435, 375],
      [490, 375],
      [490, 430],
      [1126, 430],
      [1126, 550],
      [1710, 550],
      [1755, 570],
    ],
    points: '435,375 490,375 490,430 1126,430 1126,550 1710,550 1755,570',
    toE: false,
    steps: [
      '由戶外廣場出入口進入館內。',
      '往圖面下方接上公共走道，再往圖面右側前進。',
      '抵達展覽館出入口，往圖面下方出館。',
      '沿館外通道往圖面右側，抵達橘色標示的吸菸區。',
    ],
    estimatedNote: '經展覽館出入口出館',
  },
  'main-smoking': {
    key: 'main-smoking',
    index: '04',
    title: '展覽館出入口 → 吸菸區',
    origin: '展覽館出入口',
    destination: '指定吸菸區',
    destinationGroup: 'smoking',
    start: [1126, 515],
    end: [1755, 570],
    waypoints: [
      [1126, 515],
      [1126, 550],
      [1710, 550],
      [1755, 570],
    ],
    points: '1126,515 1126,550 1710,550 1755,570',
    toE: false,
    steps: [
      '由展覽館出入口往館外行走。',
      '沿館外通道往圖面右側前進。',
      '抵達橘色標示的指定吸菸區。',
    ],
    estimatedNote: '館外右側直達',
  },
  'e-smoking': {
    key: 'e-smoking',
    index: '05',
    title: 'E 展區 → 吸菸區',
    origin: 'E 展區入口',
    destination: '指定吸菸區',
    destinationGroup: 'smoking',
    start: [1447, 335],
    end: [1755, 570],
    waypoints: [
      [1447, 335],
      [1447, 430],
      [1126, 430],
      [1126, 550],
      [1710, 550],
      [1755, 570],
    ],
    points: '1447,335 1447,430 1126,430 1126,550 1710,550 1755,570',
    toE: false,
    steps: [
      '由紫色箭頭處的 E 展區入口離開展區。',
      '接上公共走道，往圖面左側行走。',
      '抵達展覽館出入口，往圖面下方出館。',
      '沿館外通道往圖面右側，抵達橘色標示的吸菸區。',
    ],
    estimatedNote: '經展覽館出入口出館',
  },
  'f-smoking': {
    key: 'f-smoking',
    index: '06',
    title: 'F 展區 → 吸菸區',
    origin: 'F 展區入口',
    destination: '指定吸菸區',
    destinationGroup: 'smoking',
    start: [740, 335],
    end: [1755, 570],
    waypoints: [
      [740, 335],
      [740, 430],
      [1126, 430],
      [1126, 550],
      [1710, 550],
      [1755, 570],
    ],
    points: '740,335 740,430 1126,430 1126,550 1710,550 1755,570',
    toE: false,
    steps: [
      '由藍色箭頭處的 F 展區入口離開展區。',
      '接上公共走道，往圖面右側行走。',
      '抵達展覽館出入口，往圖面下方出館。',
      '沿館外通道往圖面右側，抵達橘色標示的吸菸區。',
    ],
    estimatedNote: '經展覽館出入口出館',
  },
};

export const ROUTE_LIST: RouteDefinition[] = Object.values(ROUTES);

export function isValidRouteKey(value: string | null): value is RouteKey {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(ROUTES, value);
}

export function resolveRouteFromSearch(search: string): RouteKey {
  const params = new URLSearchParams(search);
  const routeParam = params.get('route');
  if (isValidRouteKey(routeParam)) {
    return routeParam;
  }
  if (params.get('start') === 'main') {
    return 'main-e';
  }
  return 'plaza-e';
}

export function getPolylineLength(waypoints: [number, number][]): number {
  let total = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    const dx = waypoints[i][0] - waypoints[i - 1][0];
    const dy = waypoints[i][1] - waypoints[i - 1][1];
    total += Math.hypot(dx, dy);
  }
  return total;
}

export function samplePointAlongPolyline(
  waypoints: [number, number][],
  progress: number,
): [number, number] {
  const clamped = Math.max(0, Math.min(1, progress));
  const total = getPolylineLength(waypoints);
  if (total === 0 || waypoints.length === 0) {
    return waypoints[0] ?? [0, 0];
  }
  const target = total * clamped;
  let traversed = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    const [x1, y1] = waypoints[i - 1];
    const [x2, y2] = waypoints[i];
    const segLen = Math.hypot(x2 - x1, y2 - y1);
    if (traversed + segLen >= target) {
      const t = segLen === 0 ? 0 : (target - traversed) / segLen;
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    }
    traversed += segLen;
  }
  return waypoints[waypoints.length - 1];
}

export function getStartLabelOffset(route: RouteDefinition): [number, number] {
  // Position start label cleanly without overlapping the E/F walls or the line itself
  if (route.key === 'main-e') {
    return [route.start[0], route.start[1] + 64];
  }
  if (route.key === 'main-smoking') {
    return [route.start[0], route.start[1] - 28];
  }
  if (route.key === 'e-smoking') {
    return [route.start[0], route.start[1] - 28];
  }
  if (route.key === 'f-smoking') {
    return [route.start[0], route.start[1] - 28];
  }
  return [route.start[0], route.start[1] - 28];
}
