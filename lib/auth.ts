const APP_ORIGIN = 'https://orindle.invalid';

/** Only accepts same-origin absolute paths. Auth callbacks must revalidate this server-side. */
export function safeReturnPath(value: string | string[] | undefined): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\u0000-\u001f]/.test(value)) return '/';
  try {
    const parsed = new URL(value, APP_ORIGIN);
    if (parsed.origin !== APP_ORIGIN || parsed.username || parsed.password) return '/';
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/';
  }
}

export function withReturnPath(path: string, next: string): string {
  return `${path}?next=${encodeURIComponent(safeReturnPath(next))}`;
}
