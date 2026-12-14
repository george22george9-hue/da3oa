import type { InvitationConfig } from '../types/invitation';

export const DEFAULT_INVITATION: InvitationConfig = {
  slug: 'ahmed-menna',
  groomEn: 'AHMED',
  groomAr: 'أحمد',
  brideEn: 'MENNA',
  brideAr: 'منة',
  monogram: 'A & M',
  sealTone: 'champagne-gold',
  eventDateIso: '2026-12-12T15:00:00+02:00',
  timeLabelEn: '3:00 PM – 6:00 PM',
  timeLabelAr: '٣:٠٠ – ٦:٠٠ مساءً',
  venueNameEn: 'ALMASA OPEN AIR',
  venueNameAr: 'الماسة أوبن إير',
  venueAddressEn: 'Almasa Open Air, Banha – Qalyubia',
  venueAddressAr: 'الماسة أوبن إير، بنها – القليوبية',
  venueCoords: '30.478821250909,31.172504425049',
  heroSubtitleEn: 'Together with our families, we invite you to celebrate our wedding',
  heroBlessingAr: 'بكل الحب، ندعوكم لتشاركونا\nأجمل لحظات العمر',
  closingQuoteEn: 'One day. Two hearts. A lifetime together.',
  closingQuoteAr: 'يومٌ واحد، قلبان، وعمرٌ كامل معًا.',
  postWeddingEn:
    'Our wedding day has passed, yet the warmth of your presence and love stays with us forever. Thank you for being part of our beginning.',
  postWeddingAr:
    'مضى يوم زفافنا، لكن دفء حضوركم ومحبتكم سيبقى معنا طوال العمر. شكرًا لكل من شاركنا بداية حكايتنا.',
  defaultLang: 'en',
  showRsvp: true,
  showGallery: false,
  galleryUrls: [],
  musicUrl: '',
  createdAt: 1764363600000,
  updatedAt: 1765584000000,
};
