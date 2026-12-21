export function safeReturnTo(value: string | null, fallback = '/dashboard') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u0020]/.test(value)) return fallback;
  try { const url = new URL(value, 'https://qbold.invalid'); return url.origin === 'https://qbold.invalid' ? url.pathname + url.search + url.hash : fallback; } catch { return fallback; }
}
