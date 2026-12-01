// 登录后的回跳目标：只允许本站根相对路径，其余一律回首页。
export function sanitizeRedirect(value: unknown): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}
