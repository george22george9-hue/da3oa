export type SealTone = 'champagne-gold' | 'muted-burgundy' | 'emerald-sage';
export type InvitationLang = 'en' | 'ar';
export type RsvpMode = 'rsvp' | 'guestbook';
export type InvitationTheme =
  | 'ivory-gold'
  | 'midnight-noir'
  | 'emerald-botanical'
  | 'blush-rose'
  | 'royal-sapphire'
  | 'terracotta-linen';

export type InvitationStatus = 'draft' | 'published' | 'archived';

export interface ScheduleItem {
  timeEn: string;
  timeAr: string;
  titleEn: string;
  titleAr: string;
  placeEn?: string;
  placeAr?: string;
  mapsUrl?: string;
}

export type InvitationLayout = 'editorial-classic' | 'royal-arch' | 'modern-split';

export interface RsvpCustomConfig {
  mode?: RsvpMode;
  titleEn?: string;
  titleAr?: string;
  subtitleEn?: string;
  subtitleAr?: string;
  yesLabelEn?: string;
  yesLabelAr?: string;
  noLabelEn?: string;
  noLabelAr?: string;
  submitLabelEn?: string;
  submitLabelAr?: string;
  successYesEn?: string;
  successYesAr?: string;
  maxGuests?: number;
  showGuestsCount?: boolean;
  showNote?: boolean;
}

export interface InvitationConfig {
  slug: string;
  groomEn: string;
  groomAr: string;
  brideEn: string;
  brideAr: string;
  monogram: string;
  sealTone: SealTone;
  theme?: InvitationTheme;
  layout?: InvitationLayout;
  eventDateIso: string; // e.g. '2026-12-12T15:00:00+02:00'
  eventEndIso?: string; // Optional; ICS falls back to start + 3 hours
  timeLabelEn: string;
  timeLabelAr: string;
  venueNameEn: string;
  venueNameAr: string;
  venueAddressEn: string;
  venueAddressAr: string;
  venueCoords: string; // e.g. '30.478821250909,31.172504425049' or search query
  heroSubtitleEn: string;
  heroBlessingAr: string;
  closingQuoteEn: string;
  closingQuoteAr: string;
  postWeddingEn: string;
  postWeddingAr: string;
  defaultLang: InvitationLang;
  showRsvp: boolean;
  rsvpConfig?: RsvpCustomConfig;
  couplePhotoUrl?: string;
  showGallery: boolean;
  galleryUrls: string[];
  musicUrl?: string;
  status?: InvitationStatus; // undefined = published (backward compatible)
  schedule?: ScheduleItem[];
  clientTokenHash?: string; // SHA-256 hex only; plaintext token is shown once in admin
  createdAt: number;
  updatedAt: number;
}

export interface RsvpEntry {
  id: string;
  name: string;
  attending: boolean;
  guests: number;
  note?: string;
  createdAt: number;
}
