import { ChevronDown, RotateCcw } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';
import { BotanicalCrest } from './BotanicalOrnament';

interface HeroSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
  onReplayEnvelope: () => void;
}

export function HeroSection({
  invitation,
  lang,
  onReplayEnvelope,
}: HeroSectionProps) {
  const strings = TRANSLATIONS[lang];
  const eventDate = new Date(invitation.eventDateIso);
  const dateCompact = Number.isNaN(eventDate.getTime())
    ? '12 . 12 . 2026'
    : `${String(eventDate.getDate()).padStart(2, '0')} . ${String(eventDate.getMonth() + 1).padStart(2, '0')} . ${eventDate.getFullYear()}`;

  const blessingLines = invitation.heroBlessingAr.split('\n');
  const layout = invitation.layout || 'editorial-classic';

  return (
    <header
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      style={{
        position: 'relative',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(5rem, 11vh, 7.5rem) 1.5rem clamp(3.5rem, 8vh, 5.5rem)',
        textAlign: 'center',
        background: 'var(--hero-bg)',
      }}
    >
      {/* Top-left Replay Envelope */}
      <button
        type="button"
        onClick={onReplayEnvelope}
        aria-label={strings.replayEnvelope}
        style={{
          position: 'absolute',
          top: 'max(1.2rem, env(safe-area-inset-top))',
          left: 'clamp(1rem, 3vw, 2.2rem)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          minHeight: 40,
          padding: '0.45rem 0.9rem',
          borderRadius: '999px',
          border: '1px solid rgba(198, 167, 105, 0.42)',
          background: 'var(--surface-pill)',
          color: 'var(--brown-muted)',
          fontFamily: lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)',
          fontSize: lang === 'ar' ? '0.92rem' : '0.62rem',
          letterSpacing: lang === 'ar' ? '0' : '0.18em',
          textTransform: lang === 'ar' ? 'none' : 'uppercase',
          cursor: 'pointer',
          zIndex: 2,
        }}
      >
        <RotateCcw size={12} strokeWidth={1.6} />
        <span>{strings.replayEnvelope}</span>
      </button>

      {/* Layout-specific Architectural Frame */}
      {layout === 'royal-arch' ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 'clamp(1rem, 3vw, 2.2rem)',
            maxWidth: 760,
            margin: '0 auto',
            border: '1px solid rgba(198, 167, 105, 0.36)',
            borderRadius: '999px 999px 14px 14px',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 10,
              border: '1px solid rgba(198, 167, 105, 0.18)',
              borderRadius: '999px 999px 10px 10px',
            }}
          />
        </div>
      ) : layout === 'modern-split' ? (
        <div
          aria-hidden="true"
          className="font-editorial"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'clamp(8rem, 28vw, 20rem)',
            fontWeight: 300,
            color: 'var(--gold)',
            opacity: 0.055,
            pointerEvents: 'none',
            userSelect: 'none',
            letterSpacing: '0.06em',
          }}
        >
          {invitation.monogram}
        </div>
      ) : (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 'clamp(0.9rem, 2.5vw, 2rem)',
            border: '1px solid rgba(198, 167, 105, 0.24)',
            pointerEvents: 'none',
          }}
        />
      )}

      <div style={{ maxWidth: 920, width: '100%', position: 'relative', zIndex: 1 }}>
        <p
          className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
          style={{
            margin: 0,
            fontSize: lang === 'ar' ? '1.05rem' : 'clamp(0.62rem, 1.7vw, 0.74rem)',
            color: 'var(--brown-muted)',
          }}
        >
          {strings.saveTheDate} &nbsp;•&nbsp; {dateCompact}
        </p>

        <div style={{ margin: '1.35rem auto 1.5rem', display: 'flex', justifyContent: 'center' }}>
          <BotanicalCrest />
        </div>

        {invitation.couplePhotoUrl && (
          <div
            style={{
              width: 'clamp(132px, 28vw, 184px)',
              height: 'clamp(164px, 34vw, 224px)',
              margin: '0 auto 1.75rem',
              padding: 6,
              borderRadius: '999px 999px 14px 14px',
              border: '1px solid rgba(198, 167, 105, 0.58)',
              backgroundColor: 'rgba(255, 253, 249, 0.85)',
              boxShadow: '0 18px 36px -18px rgba(44, 34, 30, 0.25)',
            }}
          >
            <img
              src={invitation.couplePhotoUrl}
              alt={`${invitation.groomEn} & ${invitation.brideEn}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '999px 999px 10px 10px',
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Couple Names */}
        <h1
          className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
          style={{
            margin: 0,
            fontWeight: 400,
            color: 'var(--brown)',
            lineHeight: lang === 'ar' ? 1.15 : 0.96,
            letterSpacing: lang === 'ar' ? '0' : '0.09em',
          }}
        >
          <span
            style={{
              display: 'block',
              fontSize: 'clamp(3.3rem, 11vw, 6.4rem)',
            }}
          >
            {lang === 'ar' ? invitation.groomAr : invitation.groomEn}
          </span>
          <span
            style={{
              display: 'block',
              marginBlock: 'clamp(0.25rem, 1.2vh, 0.75rem)',
              fontSize: 'clamp(1.9rem, 5.5vw, 3.1rem)',
              fontStyle: lang === 'ar' ? 'normal' : 'italic',
              fontWeight: 300,
              color: 'var(--gold-deep)',
            }}
          >
            {lang === 'ar' ? 'و' : '&'}
          </span>
          <span
            style={{
              display: 'block',
              fontSize: 'clamp(3.3rem, 11vw, 6.4rem)',
            }}
          >
            {lang === 'ar' ? invitation.brideAr : invitation.brideEn}
          </span>
        </h1>

        <div
          className="hairline-gold"
          style={{ width: 'min(240px, 52%)', margin: '2rem auto 1.8rem' }}
        />

        {/* Arabic Blessing */}
        <p
          className="font-arabic"
          lang="ar"
          style={{
            margin: '0 auto 0.95rem',
            fontSize: 'clamp(1.32rem, 3.8vw, 1.78rem)',
            color: 'var(--brown)',
            lineHeight: 1.75,
          }}
        >
          {blessingLines.map((line, i) => (
            <span key={i}>
              {line}
              {i < blessingLines.length - 1 && <br />}
            </span>
          ))}
        </p>

        {/* English Subtitle */}
        <p
          className="font-editorial"
          style={{
            margin: '0 auto',
            fontSize: 'clamp(1.04rem, 2.5vw, 1.28rem)',
            fontStyle: 'italic',
            color: 'var(--brown-soft)',
            lineHeight: 1.65,
            maxWidth: '42ch',
          }}
        >
          {invitation.heroSubtitleEn}
        </p>
      </div>

      <a
        href="#wedding-details"
        aria-label={strings.detailsCue}
        className="animate-gentle-float"
        style={{
          position: 'absolute',
          bottom: 'clamp(1.2rem, 4vh, 2.2rem)',
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.25rem',
          color: 'var(--brown-muted)',
          textDecoration: 'none',
          padding: '0.5rem',
        }}
      >
        <span
          className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
          style={{ fontSize: lang === 'ar' ? '0.92rem' : '0.58rem', letterSpacing: lang === 'ar' ? '0' : '0.28em' }}
        >
          {strings.detailsCue}
        </span>
        <ChevronDown size={16} strokeWidth={1.3} style={{ color: 'var(--gold-deep)' }} />
      </a>
    </header>
  );
}
