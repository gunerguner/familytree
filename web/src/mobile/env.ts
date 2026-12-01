// 端型判断：媒体查询决定走哪个页面，不做手动切换、不记偏好。
export function isMobileTarget(coarse: boolean, shortEdge: number): boolean {
  return coarse && shortEdge < 600;
}

export function detectMobileTarget(): boolean {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const shortEdge = Math.min(window.innerWidth, window.innerHeight);
  return isMobileTarget(coarse, shortEdge);
}

export interface CrossEntryInput {
  entry: 'desktop' | 'mobile';
  pathname: string;
  search: string;
  mobileTarget: boolean;
}

// 所在入口与端型不符时给出对面入口的地址；相符返回 null。
export function crossEntryTarget(input: CrossEntryInput): string | null {
  if (input.entry === 'desktop') {
    if (!input.mobileTarget) return null;
    const target = input.pathname === '/login' ? '/m/login' : '/m';
    return `${target}${input.search}`;
  }
  if (input.mobileTarget) return null;
  if (input.pathname === '/m/login') return `/login${input.search}`;
  return `/${input.search}`;
}
