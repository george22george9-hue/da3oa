import { buildWhatsAppUrl } from '../config/site';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';
import { FloralSpray } from './BotanicalOrnament';

const WHATSAPP_URL = buildWhatsAppUrl(
  'مرحبًا، أعجبتني الدعوة وأرغب في الاستفادة من عرض خصم الـ 75% لتصميم دعوتي / موقعي الخاص'
);

interface ClosingSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

export function ClosingSection({ invitation, lang }: ClosingSectionProps) {
  const strings = TRANSLATIONS[lang];
  const dateObj = new Date(invitation.eventDateIso);
  const formattedDate = Number.isNaN(dateObj.getTime())
    ? 'December 12, 2026'
    : dateObj.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  return (
    <footer
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-label="Romantic Closing"
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding: 'clamp(5.5rem, 13vh, 9.5rem) 1.5rem clamp(6rem, 14vh, 9.5rem)',
        background: 'var(--closing-bg)',
        textAlign: 'center',
        borderTop: '1px solid rgba(198, 167, 105, 0.25)',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-1rem',
          bottom: '-0.5rem',
          pointerEvents: 'none',
        }}
      >
        <FloralSpray />
      </div>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '-1rem',
          bottom: '-0.5rem',
          pointerEvents: 'none',
        }}
      >
        <FloralSpray flip />
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <p
          className={`reveal-item ${lang === 'ar' ? 'font-arabic' : 'font-editorial'}`}
          style={{
            margin: '0 0 2rem',
            fontSize: 'clamp(1.75rem, 4.8vw, 2.75rem)',
            fontWeight: 400,
            fontStyle: lang === 'ar' ? 'normal' : 'italic',
            lineHeight: 1.45,
            color: 'var(--brown)',
          }}
        >
          {lang === 'ar' ? invitation.closingQuoteAr : invitation.closingQuoteEn}
        </p>

        <div
          className="reveal-item hairline-gold"
          style={{ width: 100, margin: '0 auto 2rem', transitionDelay: '120ms' }}
        />

        <p
          className={`reveal-item ${lang === 'ar' ? 'font-arabic' : 'font-editorial'}`}
          style={{
            margin: '0 0 0.45rem',
            fontSize: 'clamp(1.35rem, 3.2vw, 1.85rem)',
            letterSpacing: lang === 'ar' ? '0' : '0.12em',
            color: 'var(--brown)',
            transitionDelay: '220ms',
          }}
        >
          {lang === 'ar'
            ? `${invitation.groomAr} و ${invitation.brideAr}`
            : `${invitation.groomEn.charAt(0).toUpperCase() + invitation.groomEn.slice(1).toLowerCase()} & ${invitation.brideEn.charAt(0).toUpperCase() + invitation.brideEn.slice(1).toLowerCase()}`}
        </p>

        <p
          className={`reveal-item ${lang === 'ar' ? 'font-arabic' : 'font-micro'}`}
          style={{
            margin: 0,
            fontSize: lang === 'ar' ? '1rem' : '0.7rem',
            color: 'var(--gold-deep)',
            transitionDelay: '320ms',
          }}
        >
          {formattedDate}
        </p>

        <div
          className="reveal-item"
          style={{
            marginTop: 'clamp(2.8rem, 7vh, 4.2rem)',
            transitionDelay: '420ms',
          }}
        >
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-arabic colophon-link"
            lang="ar"
            style={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.55rem',
              minHeight: 44,
              padding: '0.35rem 0.85rem',
              fontSize: '0.96rem',
              color: 'var(--brown-muted)',
              textDecoration: 'none',
              borderBottom: '1px solid rgba(198, 167, 105, 0.36)',
              transition: 'color 0.35s ease, border-color 0.35s ease',
            }}
          >
            <span>{strings.colophon}</span>
            <span
              style={{
                fontSize: '0.78rem',
                padding: '0.1rem 0.55rem',
                borderRadius: '999px',
                border: '1px solid rgba(198, 167, 105, 0.52)',
                backgroundColor: 'rgba(232, 220, 200, 0.42)',
                color: 'var(--gold-deep)',
              }}
            >
              خصم يصل إلى 75%
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
