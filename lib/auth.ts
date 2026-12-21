const APP_ORIGIN = 'https://orindle.invalid';

/** Only accepts same-origin absolute paths. Auth callbacks must revalidate this server-side. */
export function safeReturnPath(value: string | string[] | undefined): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\u0000-\u001f\u007f]/.test(value)) return '/';

  try {
    const rawPath = value.split(/[?#]/, 1)[0];
    let decodedPath = rawPath;
    for (let depth = 0; depth < 4; depth += 1) {
      decodedPath = decodeURIComponent(decodedPath);
      if (decodedPath.startsWith('//') || decodedPath.includes('\\') || /[\u0000-\u001f\u007f]/.test(decodedPath)) return '/';
    }
    if (decodedPath.split('/').some((segment) => segment === '.' || segment === '..')) return '/';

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
