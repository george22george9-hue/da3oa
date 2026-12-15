/**
 * Central site configuration.
 *
 * The WhatsApp number below is the number already used by the invitation
 * closing section. Update it here only; every order CTA reads from this file.
 */
export const SITE_CONFIG = {
  brandName: 'da3oa',
  demoSlug: 'ahmed-menna',
  whatsappNumber: '201202074649',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const DEMO_PATH = `/i/${SITE_CONFIG.demoSlug}`;
