import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { InvitationConfig, InvitationLang } from '../types/invitation';

interface CountdownSectionProps {
  invitation: InvitationConfig;
  lang: InvitationLang;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTimeRemaining(targetMs: number): TimeRemaining {
  const diff = targetMs - Date.now();
  if (diff <= 0 || Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function CountdownSection({ invitation, lang }: CountdownSectionProps) {
  const targetMs = new Date(invitation.eventDateIso).getTime();
  const [remaining, setRemaining] = useState<TimeRemaining>(() => getTimeRemaining(targetMs));
  const strings = TRANSLATIONS[lang];

  useEffect(() => {
    const id = window.setInterval(() => {
      setRemaining(getTimeRemaining(targetMs));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const units = [
    { label: strings.days, value: pad2(remaining.days) },
    { label: strings.hours, value: pad2(remaining.hours) },
    { label: strings.minutes, value: pad2(remaining.minutes) },
    { label: strings.seconds, value: pad2(remaining.seconds) },
  ];

  return (
    <section
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      aria-labelledby="countdown-heading"
      style={{
        padding: 'clamp(4rem, 9vh, 6.5rem) 1.5rem',
        backgroundColor: 'var(--ivory-deep)',
        borderTop: '1px solid rgba(198, 167, 105, 0.24)',
        borderBottom: '1px solid rgba(198, 167, 105, 0.24)',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 940, margin: '0 auto' }}>
        {remaining.isPast ? (
          /* Post-Wedding Gratitude & Memories State */
          <div className="reveal-item">
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
              style={{
                margin: '0 0 0.7rem',
                fontSize: lang === 'ar' ? '1.08rem' : '0.66rem',
                color: 'var(--gold-deep)',
              }}
            >
              {strings.celebratedTag}
            </p>
            <h2
              id="countdown-heading"
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: '0 auto 1.35rem',
                fontSize: 'clamp(1.85rem, 4.6vw, 2.9rem)',
                fontWeight: 400,
                fontStyle: lang === 'ar' ? 'normal' : 'italic',
                color: 'var(--brown)',
                maxWidth: '28ch',
              }}
            >
              {strings.celebratedTitle}
            </h2>
            <div className="hairline-gold" style={{ width: 110, margin: '0 auto 1.5rem' }} />
            <p
              className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
              style={{
                margin: '0 auto',
                fontSize: 'clamp(1.1rem, 2.6vw, 1.35rem)',
                lineHeight: 1.75,
                color: 'var(--brown-soft)',
                maxWidth: '48ch',
              }}
            >
              {lang === 'ar' ? invitation.postWeddingAr : invitation.postWeddingEn}
            </p>
          </div>
        ) : (
          <>
            <div className="reveal-item">
              <p
                className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                style={{
                  margin: '0 0 0.65rem',
                  fontSize: lang === 'ar' ? '1.05rem' : '0.66rem',
                  color: 'var(--gold-deep)',
                }}
              >
                {strings.countingMoments}
              </p>
              <h2
                id="countdown-heading"
                className={lang === 'ar' ? 'font-arabic' : 'font-editorial'}
                style={{
                  margin: '0 0 clamp(2.4rem, 6vh, 3.6rem)',
                  fontSize: 'clamp(1.85rem, 4.6vw, 2.85rem)',
                  fontWeight: 400,
                  fontStyle: lang === 'ar' ? 'normal' : 'italic',
                  color: 'var(--brown)',
                }}
              >
                {strings.untilWeSay}
              </h2>
            </div>

            <div
              className="reveal-item"
              role="timer"
              aria-live="polite"
              dir="ltr"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 'clamp(0.5rem, 2.5vw, 1.5rem)',
                maxWidth: 760,
                margin: '0 auto',
              }}
            >
              {units.map((unit, idx) => (
                <div
                  key={unit.label}
                  style={{
                    position: 'relative',
                    paddingBlock: '0.5rem',
                    borderRight:
                      idx < units.length - 1 ? '1px solid rgba(198, 167, 105, 0.34)' : 'none',
                  }}
                >
                  <span
                    key={unit.value}
                    className="font-editorial animate-digit"
                    style={{
                      display: 'block',
                      fontSize: 'clamp(2.35rem, 8vw, 4.6rem)',
                      fontWeight: 300,
                      lineHeight: 1.05,
                      color: 'var(--brown)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {unit.value}
                  </span>
                  <span
                    className={lang === 'ar' ? 'font-arabic' : 'font-micro'}
                    style={{
                      display: 'block',
                      marginTop: '0.55rem',
                      fontSize: lang === 'ar' ? '0.98rem' : 'clamp(0.54rem, 1.4vw, 0.66rem)',
                      color: 'var(--brown-muted)',
                    }}
                  >
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
