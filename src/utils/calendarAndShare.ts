import type { InvitationConfig, InvitationLang } from '../types/invitation';

export function buildGoogleMapsUrl(coordsOrQuery: string): string {
  const clean = coordsOrQuery.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean)}`;
}

function toIcsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function downloadIcsFile(inv: InvitationConfig): void {
  const start = new Date(inv.eventDateIso);
  if (Number.isNaN(start.getTime())) return;
  const configuredEnd = inv.eventEndIso ? new Date(inv.eventEndIso) : null;
  const end =
    configuredEnd && !Number.isNaN(configuredEnd.getTime()) && configuredEnd > start
      ? configuredEnd
      : new Date(start.getTime() + 3 * 60 * 60 * 1000);

  const summary = `${inv.groomEn} & ${inv.brideEn} Wedding`;
  const location = `${inv.venueNameEn}${inv.venueAddressEn ? `, ${inv.venueAddressEn}` : ''}`;
  const description = `${inv.heroSubtitleEn} — ${buildGoogleMapsUrl(inv.venueCoords)}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//da3oa//Luxury 3D Wedding Invitations//EN',
    'BEGIN:VEVENT',
    `UID:${inv.slug}-${start.getTime()}@da3oa.web.app`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${inv.slug}-wedding.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function shareInvitation(
  inv: InvitationConfig,
  lang: InvitationLang
): Promise<'shared' | 'whatsapp'> {
  const shareUrl = window.location.href;
  const title =
    lang === 'ar'
      ? `دعوة زفاف ${inv.groomAr} و ${inv.brideAr}`
      : `${inv.groomEn} & ${inv.brideEn} — Wedding Invitation`;
  const text =
    lang === 'ar'
      ? `يسعدنا دعوتكم لحضور حفل زفاف ${inv.groomAr} و ${inv.brideAr}`
      : `You're invited to celebrate the wedding of ${inv.groomEn} & ${inv.brideEn}`;

  if (navigator.share) {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return 'shared';
    } catch {
      // User cancelled or share unsupported; fall back to WhatsApp link
    }
  }

  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${text}\n${shareUrl}`)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  return 'whatsapp';
}
