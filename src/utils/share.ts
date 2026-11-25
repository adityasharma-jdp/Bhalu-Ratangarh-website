export async function sharePage(title: string, text: string, url?: string): Promise<'shared' | 'copied' | 'failed'> {
  const targetUrl = url ?? window.location.href;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text, url: targetUrl });
      return 'shared';
    } catch {
      // Fall through to clipboard if user cancelled or share unavailable
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(targetUrl);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}
