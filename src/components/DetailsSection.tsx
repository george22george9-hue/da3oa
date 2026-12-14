import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';
import { BotanicalCrest } from './BotanicalOrnament';

interface DetailsSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

export function DetailsSection({ invitation, lang }: DetailsSectionProps) {
  const strings = TRANSLATIONS[lang];
  const dateObj = new Date(invitation.eventDateIso);

  const dateDisplay = Number.isNaN(dateObj.getTime())
    ? '12 December 2026'
    : dateObj.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  const weekdayDisplay = Number.isNaN(dateObj.getTime())
    ? ''
    : dateObj.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        weekday: 'long',
      });

  const layout = invitation.layout || 'editorial-classic';

  return (
    <section
      id="wedding-details"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-labelledby="details-heading"
      style={{
        padding: 'clamp(4.5rem, 11vh, 8rem) 1.5rem',
        backgroundColor: 'var(--ivory)',
        position: 'relative',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div
          className="reveal-item"
          style={{ textAlign: 'center', marginBottom: 'clamp(3rem, 7vh, 4.8rem)' }}
        >
          <p
            className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
            style={{
              margin: '0 0 0.65rem',
              fontSize: lang === 'ar' ? '1.05rem' : '0.68rem',
              color: 'var(--gold-deep)',
            }}
          >
            {strings.theCelebration}
          </p>
          <h2
            id="details-heading"
            className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
            style={{
              margin: 0,
              fontSize: 'clamp(2rem, 5vw, 3.2rem)',
              fontWeight: 400,
              letterSpacing: lang === 'ar' ? '0' : '0.04em',
              color: 'var(--brown)',
            }}
          >
            {strings.weddingDetails}
          </h2>
        </div>

        {/* Wide Editorial Fine-Ruled Grid (adapts cleanly to layout style) */}
        <div
          className="reveal-item"
          style={{
            borderTop:
              layout === 'modern-split'
                ? 'none'
                : '1px solid rgba(198, 167, 105, 0.42)',
            borderBottom:
              layout === 'modern-split'
                ? 'none'
                : '1px solid rgba(198, 167, 105, 0.42)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: layout === 'modern-split' ? '1.25rem' : 0,
          }}
        >
          {/* Date */}
          <div
            style={{
              padding: 'clamp(2.2rem, 5vw, 3.6rem) 1.5rem',
              textAlign: 'center',
              border:
                layout === 'royal-arch'
                  ? '1px solid rgba(198, 167, 105, 0.34)'
                  : layout === 'modern-split'
                    ? '1px solid rgba(198, 167, 105, 0.25)'
                    : 'none',
              borderRadius: layout === 'royal-arch' ? '999px 999px 8px 8px' : 0,
              borderBottom: '1px solid rgba(198, 167, 105, 0.25)',
              backgroundColor: layout === 'modern-split' ? 'var(--surface-card)' : 'transparent',
            }}
          >
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
              style={{
                margin: '0 0 1rem',
                fontSize: lang === 'ar' ? '1rem' : '0.64rem',
                color: 'var(--brown-muted)',
              }}
            >
              {strings.dateLabel}
            </p>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: 0,
                fontSize: 'clamp(1.65rem, 3.8vw, 2.2rem)',
                fontWeight: 400,
                color: 'var(--brown)',
                lineHeight: 1.3,
              }}
            >
              {dateDisplay}
            </p>
            {weekdayDisplay && (
              <p
                className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                style={{
                  margin: '0.65rem 0 0',
                  fontSize: lang === 'ar' ? '1.1rem' : '0.68rem',
                  color: 'var(--gold-deep)',
                  textTransform: lang === 'ar' ? 'none' : 'uppercase',
                }}
              >
                {weekdayDisplay}
              </p>
            )}
          </div>

          {/* Time */}
          <div
            style={{
              padding: 'clamp(2.2rem, 5vw, 3.6rem) 1.5rem',
              textAlign: 'center',
              border:
                layout === 'royal-arch'
                  ? '1px solid rgba(198, 167, 105, 0.34)'
                  : layout === 'modern-split'
                    ? '1px solid rgba(198, 167, 105, 0.25)'
                    : 'none',
              borderRadius: layout === 'royal-arch' ? '999px 999px 8px 8px' : 0,
              borderBottom: '1px solid rgba(198, 167, 105, 0.25)',
              background:
                layout === 'modern-split'
                  ? 'var(--surface-card)'
                  : 'linear-gradient(180deg, rgba(232,220,200,0.12) 0%, transparent 100%)',
            }}
          >
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
              style={{
                margin: '0 0 1rem',
                fontSize: lang === 'ar' ? '1rem' : '0.64rem',
                color: 'var(--brown-muted)',
              }}
            >
              {strings.timeLabel}
            </p>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: 0,
                fontSize: 'clamp(1.65rem, 3.8vw, 2.2rem)',
                fontWeight: 400,
                color: 'var(--brown)',
                lineHeight: 1.3,
              }}
            >
              {lang === 'ar' ? invitation.timeLabelAr : invitation.timeLabelEn}
            </p>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: '0.65rem 0 0',
                fontSize: lang === 'ar' ? '1.08rem' : '1.05rem',
                fontStyle: lang === 'ar' ? 'normal' : 'italic',
                color: 'var(--brown-soft)',
              }}
            >
              {strings.ceremonyNote}
            </p>
          </div>

          {/* Venue */}
          <div
            style={{
              padding: 'clamp(2.2rem, 5vw, 3.6rem) 1.5rem',
              textAlign: 'center',
              border:
                layout === 'royal-arch'
                  ? '1px solid rgba(198, 167, 105, 0.34)'
                  : layout === 'modern-split'
                    ? '1px solid rgba(198, 167, 105, 0.25)'
                    : 'none',
              borderRadius: layout === 'royal-arch' ? '999px 999px 8px 8px' : 0,
              borderBottom: '1px solid rgba(198, 167, 105, 0.25)',
              backgroundColor: layout === 'modern-split' ? 'var(--surface-card)' : 'transparent',
            }}
          >
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
              style={{
                margin: '0 0 1rem',
                fontSize: lang === 'ar' ? '1rem' : '0.64rem',
                color: 'var(--brown-muted)',
              }}
            >
              {strings.venueLabel}
            </p>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: 0,
                fontSize: 'clamp(1.55rem, 3.4vw, 2rem)',
                fontWeight: 400,
                letterSpacing: lang === 'ar' ? '0' : '0.07em',
                color: 'var(--brown)',
                lineHeight: 1.3,
              }}
            >
              {lang === 'ar' ? invitation.venueNameAr : invitation.venueNameEn}
            </p>
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: '0.55rem auto 0',
                fontSize: lang === 'ar' ? '1.05rem' : '1rem',
                color: 'var(--brown-soft)',
                maxWidth: '28ch',
              }}
            >
              {lang === 'ar' ? invitation.venueAddressAr : invitation.venueAddressEn}
            </p>
          </div>
        </div>

        <div className="reveal-item" style={{ marginTop: '3rem', display: 'flex', justifyContent: 'center' }}>
          <BotanicalCrest />
        </div>
      </div>
    </section>
  );
}
