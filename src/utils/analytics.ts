// Privacy-light analytics: no-op unless VITE_ANALYTICS_ENDPOINT is configured.
// Sends only event name + slug + timestamp; never names, notes, or tokens.
export function trackEvent(name: string, slug?: string): void {
  const endpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT as string | undefined;
  if (!endpoint) return;
  try {
    const payload = JSON.stringify({ event: name, slug: slug || null, at: Date.now() });
    if (navigator.sendBeacon) navigator.sendBeacon(endpoint, payload);
    else void fetch(endpoint, { method: 'POST', body: payload, keepalive: true }).catch(() => undefined);
  } catch { /* analytics must never break the invitation */ }
}
