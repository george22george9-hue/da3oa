import type { InvitationConfig } from '../types/invitation';

export function slugifyInvitation(groom: string, bride: string): string {
  const clean = `${groom}-${bride}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return clean || `wedding-${Date.now()}`;
}
export function normalizeSlug(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
}
export function isPubliclyVisible(inv: Pick<InvitationConfig,'status'> | null | undefined): boolean {
  // Backward compatible: old invitations have no status and remain published.
  return !inv?.status || inv.status === 'published';
}
export function eventEndDate(inv: Pick<InvitationConfig,'eventDateIso'|'eventEndIso'>): Date | null {
  const start = new Date(inv.eventDateIso);
  if (Number.isNaN(start.getTime())) return null;
  if (inv.eventEndIso) {
    const end = new Date(inv.eventEndIso);
    if (!Number.isNaN(end.getTime()) && end > start) return end;
  }
  return new Date(start.getTime() + 3 * 60 * 60 * 1000);
}
export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export function randomToken(bytes = 24): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return btoa(String.fromCharCode(...arr)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
