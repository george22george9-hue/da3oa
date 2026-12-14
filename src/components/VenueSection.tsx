import { CalendarPlus, MapPin, Share2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';
import {
  buildGoogleMapsUrl,
  downloadIcsFile,
  shareInvitation,
} from '../utils/calendarAndShare';

interface VenueSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

export function VenueSection({ invitation, lang }: VenueSectionProps) {
  const strings = TRANSLATIONS[lang];
  const mapsUrl = buildGoogleMapsUrl(invitation.venueCoords || invitation.venueNameEn);

  return (
    <section
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-labelledby="venue-heading"
      style={{
        padding: 'clamp(4.5rem, 10vh, 8rem) 1.5rem',
        backgroundColor: 'var(--ivory)',
        textAlign: 'center',
        position: 'relative',
      }}
    >
      <div
        className="reveal-item"
        style={{
          maxWidth: 780,
          margin: '0 auto',
          padding: 'clamp(2.5rem, 6vw, 4.2rem) clamp(1.4rem, 4vw, 3.5rem)',
          border: '1px solid rgba(198, 167, 105, 0.36)',
          background: 'var(--surface-card)',
          position: 'relative',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 8,
            border: '1px solid rgba(198, 167, 105, 0.2)',
            pointerEvents: 'none',
          }}
        />

        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
          style={{
            margin: '0 0 0.85rem',
            fontSize: lang === 'ar' ? '1.05rem' : '0.64rem',
            color: 'var(--gold-deep)',
          }}
        >
          {strings.locationTag}
        </p>

        <h2
          id="venue-heading"
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: '0 auto 1.6rem',
            fontSize: 'clamp(1.7rem, 4.4vw, 2.55rem)',
            fontWeight: 400,
            fontStyle: lang === 'ar' ? 'normal' : 'italic',
            color: 'var(--brown)',
            lineHeight: 1.35,
            maxWidth: '26ch',
          }}
        >
          {strings.meetUs}
        </h2>

        <div className="hairline-gold" style={{ width: 120, margin: '0 auto 1.75rem' }} />

        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: 0,
            fontSize: 'clamp(1.55rem, 4vw, 2.25rem)',
            fontWeight: 400,
            letterSpacing: lang === 'ar' ? '0' : '0.14em',
            color: 'var(--brown)',
          }}
        >
          {lang === 'ar' ? invitation.venueNameAr : invitation.venueNameEn}
        </p>

        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: '0.5rem auto 2.2rem',
            fontSize: 'clamp(1.05rem, 2.6vw, 1.25rem)',
            color: 'var(--brown-soft)',
            maxWidth: '38ch',
          }}
        >
          {lang === 'ar' ? invitation.venueAddressAr : invitation.venueAddressEn}
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.9rem',
          }}
        >
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury"
            style={{
              fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)',
              fontSize: lang === 'ar' ? '1.02rem' : '0.7rem',
              letterSpacing: lang === 'ar' ? '0' : '0.2em',
              textTransform: lang === 'ar' ? 'none' : 'uppercase',
            }}
          >
            <MapPin size={15} strokeWidth={1.6} style={{ color: 'var(--gold-deep)' }} />
            <span>{strings.findVenue}</span>
          </a>

          <button
            type="button"
            onClick={() => downloadIcsFile(invitation)}
            className="btn-luxury"
            style={{
              background: 'var(--btn-secondary-bg)',
              fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)',
              fontSize: lang === 'ar' ? '1.02rem' : '0.7rem',
              letterSpacing: lang === 'ar' ? '0' : '0.18em',
              textTransform: lang === 'ar' ? 'none' : 'uppercase',
            }}
          >
            <CalendarPlus size={15} strokeWidth={1.6} style={{ color: 'var(--gold-deep)' }} />
            <span>{strings.addToCalendar}</span>
          </button>

          <button
            type="button"
            onClick={() => void shareInvitation(invitation, lang)}
            className="btn-luxury"
            style={{
              background: 'var(--btn-secondary-bg)',
              fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)',
              fontSize: lang === 'ar' ? '1.02rem' : '0.7rem',
              letterSpacing: lang === 'ar' ? '0' : '0.18em',
              textTransform: lang === 'ar' ? 'none' : 'uppercase',
            }}
          >
            <Share2 size={15} strokeWidth={1.6} style={{ color: 'var(--gold-deep)' }} />
            <span>{strings.shareWhatsapp}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
